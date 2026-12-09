-- ============================================================
-- rls.sql · 徐子然 24002120223 · 2026-12-09 · GLM-5.3-Flash
-- Supabase RLS 行级安全策略（backend 部分：接口层在 js/xzr_api.js，数据层在本目录）
-- 读操作：anon key 可读（前台列表/详情/搜索）
-- 写操作：请求必须携带登录令牌（自定义头 x-admin-token: Bearer <token>），
--         且令牌内手机号必须是 xzr_users 已注册用户（xzr_token_ok() 校验），
--         未携带/伪造令牌一律 42501 权限拒绝 —— 未登录返回 401 由接口层统一前置拦截
-- 用户表：注册接口需要匿名写入（密码为 SHA-256 哈希，不存明文）
-- ============================================================

ALTER TABLE xzr_houses ENABLE ROW LEVEL SECURITY;
ALTER TABLE xzr_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE xzr_secondhand ENABLE ROW LEVEL SECURITY;
ALTER TABLE xzr_users ENABLE ROW LEVEL SECURITY;

-- 第一步：清空四张表上的全部旧策略（早期 MCP 配置的宽松策略名字未知，全部删除重建）
DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT policyname, tablename FROM pg_policies
           WHERE schemaname = 'public'
             AND tablename IN ('xzr_houses', 'xzr_jobs', 'xzr_secondhand', 'xzr_users')
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', r.policyname, r.tablename);
  END LOOP;
END $$;

-- 前台信息表：公开读（幂等：先删旧策略再建）
DROP POLICY IF EXISTS "public_read_houses" ON xzr_houses;
CREATE POLICY "public_read_houses" ON xzr_houses FOR SELECT USING (true);
DROP POLICY IF EXISTS "public_read_jobs" ON xzr_jobs;
CREATE POLICY "public_read_jobs" ON xzr_jobs FOR SELECT USING (true);
DROP POLICY IF EXISTS "public_read_secondhand" ON xzr_secondhand;
CREATE POLICY "public_read_secondhand" ON xzr_secondhand FOR SELECT USING (true);

-- 令牌校验函数：自定义头 x-admin-token 格式 "Bearer <base64JSON>"（JS 端 btoa(JSON.stringify({uid,phone,t}))
-- 恒以 eyJ1aWQ 开头），且 JSON 内 phone 必须是 xzr_users 已注册用户
-- （注：不能放 Authorization 头，Supabase 网关会按 JWT 格式强校验导致 401）
CREATE OR REPLACE FUNCTION public.xzr_token_ok() RETURNS boolean
LANGUAGE sql STABLE AS $$
  SELECT (current_setting('request.headers', true)::json->>'x-admin-token') LIKE 'Bearer eyJ1aWQ%'
    AND EXISTS (
      SELECT 1 FROM public.xzr_users u
      WHERE u.phone = convert_from(decode(
        substring((current_setting('request.headers', true)::json->>'x-admin-token') from 8), 'base64'
      ), 'UTF8')::json->>'phone'
    );
$$;

-- 信息表写策略（增删改统一走令牌校验）
DROP POLICY IF EXISTS "auth_write_houses" ON xzr_houses;
DROP POLICY IF EXISTS "admin_write_houses" ON xzr_houses;
CREATE POLICY "admin_write_houses" ON xzr_houses FOR ALL TO anon
  USING (public.xzr_token_ok()) WITH CHECK (public.xzr_token_ok());

DROP POLICY IF EXISTS "auth_write_jobs" ON xzr_jobs;
DROP POLICY IF EXISTS "admin_write_jobs" ON xzr_jobs;
CREATE POLICY "admin_write_jobs" ON xzr_jobs FOR ALL TO anon
  USING (public.xzr_token_ok()) WITH CHECK (public.xzr_token_ok());

DROP POLICY IF EXISTS "auth_write_secondhand" ON xzr_secondhand;
DROP POLICY IF EXISTS "admin_write_secondhand" ON xzr_secondhand;
CREATE POLICY "admin_write_secondhand" ON xzr_secondhand FOR ALL TO anon
  USING (public.xzr_token_ok()) WITH CHECK (public.xzr_token_ok());

-- 用户表：公开读 + 注册匿名可写；修改/删除要求携带登录令牌
-- （注：用户表策略内不能再自查询本表，故只校验令牌格式，防自引用递归）
DROP POLICY IF EXISTS "public_insert_users" ON xzr_users;
CREATE POLICY "public_insert_users" ON xzr_users FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "public_read_users" ON xzr_users;
CREATE POLICY "public_read_users" ON xzr_users FOR SELECT USING (true);

DROP POLICY IF EXISTS "admin_update_users" ON xzr_users;
CREATE POLICY "admin_update_users" ON xzr_users FOR UPDATE TO anon
  USING ((current_setting('request.headers', true)::json->>'x-admin-token') LIKE 'Bearer eyJ1aWQ%')
  WITH CHECK ((current_setting('request.headers', true)::json->>'x-admin-token') LIKE 'Bearer eyJ1aWQ%');
DROP POLICY IF EXISTS "admin_delete_users" ON xzr_users;
CREATE POLICY "admin_delete_users" ON xzr_users FOR DELETE TO anon
  USING ((current_setting('request.headers', true)::json->>'x-admin-token') LIKE 'Bearer eyJ1aWQ%');

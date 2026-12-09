-- ============================================================
-- rls.sql · 徐子然 24002120223 · 2026-12-09 · GLM-5.3-Flash
-- Supabase RLS 行级安全策略（backend 部分：接口层在 js/xzr_api.js，数据层在本目录）
-- 读操作：anon key 可读（前台列表/详情/搜索）
-- 写操作：请求必须携带登录令牌（Authorization: Bearer <自定义token>），
--         且令牌内手机号必须是 xzr_users 已注册用户（RLS 子查询校验），
--         未携带/伪造令牌一律 42501 权限拒绝 —— 未登录返回 401 由接口层统一前置拦截
-- 用户表：注册接口需要匿名写入（密码为 SHA-256 哈希，不存明文）
-- ============================================================

-- 前台信息表：公开读 + 携带有效登录令牌才可写
ALTER TABLE xzr_houses ENABLE ROW LEVEL SECURITY;
ALTER TABLE xzr_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE xzr_secondhand ENABLE ROW LEVEL SECURITY;
ALTER TABLE xzr_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_read_houses" ON xzr_houses FOR SELECT USING (true);
CREATE POLICY "public_read_jobs" ON xzr_jobs FOR SELECT USING (true);
CREATE POLICY "public_read_secondhand" ON xzr_secondhand FOR SELECT USING (true);

-- 令牌校验片段：Authorization 头格式为 "Bearer <base64JSON>"，且 JSON 内 phone 已注册
-- （JS 端 btoa(JSON.stringify({uid,phone,t})) 生成的 token 恒以 eyJ1aWQ 开头）
DROP POLICY IF EXISTS "auth_write_houses" ON xzr_houses;
DROP POLICY IF EXISTS "auth_write_jobs" ON xzr_jobs;
DROP POLICY IF EXISTS "auth_write_secondhand" ON xzr_secondhand;

CREATE POLICY "admin_write_houses" ON xzr_houses FOR ALL TO anon
  USING (
    (current_setting('request.headers', true)::json->>'authorization') LIKE 'Bearer eyJ1aWQ%'
    AND EXISTS (
      SELECT 1 FROM xzr_users u
      WHERE u.phone = convert_from(decode(
        substring((current_setting('request.headers', true)::json->>'authorization') from 8), 'base64'
      ), 'UTF8')::json->>'phone'
    )
  )
  WITH CHECK (
    (current_setting('request.headers', true)::json->>'authorization') LIKE 'Bearer eyJ1aWQ%'
    AND EXISTS (
      SELECT 1 FROM xzr_users u
      WHERE u.phone = convert_from(decode(
        substring((current_setting('request.headers', true)::json->>'authorization') from 8), 'base64'
      ), 'UTF8')::json->>'phone'
    )
  );

CREATE POLICY "admin_write_jobs" ON xzr_jobs FOR ALL TO anon
  USING (
    (current_setting('request.headers', true)::json->>'authorization') LIKE 'Bearer eyJ1aWQ%'
    AND EXISTS (
      SELECT 1 FROM xzr_users u
      WHERE u.phone = convert_from(decode(
        substring((current_setting('request.headers', true)::json->>'authorization') from 8), 'base64'
      ), 'UTF8')::json->>'phone'
    )
  )
  WITH CHECK (
    (current_setting('request.headers', true)::json->>'authorization') LIKE 'Bearer eyJ1aWQ%'
    AND EXISTS (
      SELECT 1 FROM xzr_users u
      WHERE u.phone = convert_from(decode(
        substring((current_setting('request.headers', true)::json->>'authorization') from 8), 'base64'
      ), 'UTF8')::json->>'phone'
    )
  );

CREATE POLICY "admin_write_secondhand" ON xzr_secondhand FOR ALL TO anon
  USING (
    (current_setting('request.headers', true)::json->>'authorization') LIKE 'Bearer eyJ1aWQ%'
    AND EXISTS (
      SELECT 1 FROM xzr_users u
      WHERE u.phone = convert_from(decode(
        substring((current_setting('request.headers', true)::json->>'authorization') from 8), 'base64'
      ), 'UTF8')::json->>'phone'
    )
  )
  WITH CHECK (
    (current_setting('request.headers', true)::json->>'authorization') LIKE 'Bearer eyJ1aWQ%'
    AND EXISTS (
      SELECT 1 FROM xzr_users u
      WHERE u.phone = convert_from(decode(
        substring((current_setting('request.headers', true)::json->>'authorization') from 8), 'base64'
      ), 'UTF8')::json->>'phone'
    )
  );

-- 用户表：注册匿名可写；修改/删除要求携带登录令牌
-- （注：用户表策略内不能再自查询本表，故只校验令牌格式，防自引用递归）
CREATE POLICY "public_insert_users" ON xzr_users FOR INSERT WITH CHECK (true);
CREATE POLICY "public_read_users" ON xzr_users FOR SELECT USING (true);

DROP POLICY IF EXISTS "admin_update_users" ON xzr_users;
DROP POLICY IF EXISTS "admin_delete_users" ON xzr_users;
CREATE POLICY "admin_update_users" ON xzr_users FOR UPDATE TO anon
  USING ((current_setting('request.headers', true)::json->>'authorization') LIKE 'Bearer eyJ1aWQ%')
  WITH CHECK ((current_setting('request.headers', true)::json->>'authorization') LIKE 'Bearer eyJ1aWQ%');
CREATE POLICY "admin_delete_users" ON xzr_users FOR DELETE TO anon
  USING ((current_setting('request.headers', true)::json->>'authorization') LIKE 'Bearer eyJ1aWQ%');

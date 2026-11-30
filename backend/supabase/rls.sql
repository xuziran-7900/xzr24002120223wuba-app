-- ============================================================
-- rls.sql · 徐子然 24002120223 · 2026-11-30 · GLM-5.3-Flash
-- Supabase RLS 行级安全策略（backend 部分：接口层在 js/xzr_api.js，数据层在本目录）
-- 读操作：anon key 可读（前台列表/详情/搜索）
-- 写操作：仅认证用户（后台管理接口统一校验 token，未登录返回 401）
-- ============================================================

-- 前台信息表：允许公开读，登录后可写
ALTER TABLE xzr_houses ENABLE ROW LEVEL SECURITY;
ALTER TABLE xzr_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE xzr_secondhand ENABLE ROW LEVEL SECURITY;
ALTER TABLE xzr_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_read_houses" ON xzr_houses FOR SELECT USING (true);
CREATE POLICY "public_read_jobs" ON xzr_jobs FOR SELECT USING (true);
CREATE POLICY "public_read_secondhand" ON xzr_secondhand FOR SELECT USING (true);

CREATE POLICY "auth_write_houses" ON xzr_houses FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_write_jobs" ON xzr_jobs FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_write_secondhand" ON xzr_secondhand FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- 用户表：注册接口需要匿名写入（密码为 SHA-256 哈希，不存明文）
CREATE POLICY "public_insert_users" ON xzr_users FOR INSERT WITH CHECK (true);
CREATE POLICY "public_read_users" ON xzr_users FOR SELECT USING (true);

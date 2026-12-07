/* ============================================================
 * xzr_config.js · 徐子然 24002120223 · 2026-11-30 · GLM-5.3-Flash
 * 全局配置：Supabase 项目地址与匿名 publishable key（公开密钥，可放前端）
 * ============================================================ */
const XZR_SUPABASE_URL = 'https://vrufqiqttyzwlrpvasjw.supabase.co';
const XZR_SUPABASE_KEY = 'sb_publishable_-gh70fbr1i8Lm5k5lgFdRg_a-M9o-M4';

/* 三张信息表 + 用户表（路径B：BAAS 真实云端数据库） */
const XZR_TABLES = {
  houses: 'xzr_houses',
  jobs: 'xzr_jobs',
  secondhand: 'xzr_secondhand',
  users: 'xzr_users'
};

/* ---------- LLM 配置（经 Supabase Edge Function 服务端代理转发硅基流动） ----------
 * AI 客服前端只调用本项目云端 ai-proxy 函数（ai.html → functions/v1/ai-proxy），
 * 硅基流动密钥仅存于云端函数，前端代码零密钥，不在任何前端文件中出现 */
const XZR_LLM_API = XZR_SUPABASE_URL + '/functions/v1/ai-proxy';

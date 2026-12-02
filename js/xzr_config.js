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

/* ---------- LLM 配置（硅基流动 SiliconFlow，OpenAI 兼容接口） ----------
 * 指导书允许前端直连调用大模型；此处为免费额度 Key，正式上线应由后端代理转发 */
const XZR_LLM_API = 'https://api.siliconflow.cn/v1/chat/completions';
const XZR_LLM_KEY = 'sk-vffyulclfdkwsaqzzqsaqxjjuqfibqmcphkpzbpxjvddcjxj';
const XZR_LLM_MODEL = 'zai-org/GLM-5.3-Flash';

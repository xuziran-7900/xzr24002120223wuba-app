// ============================================================
// ai-proxy · LLM 服务端代理 · 徐子然 24002120223 · 2026-12-07 · GLM-5.3-Flash
// 目的：AI 智能客服（ai.html）调用大模型时，密钥不暴露在前端。
// 前端仅 POST 本函数（携带 Supabase publishable key 校验），本函数在服务端
// 转发至硅基流动（SiliconFlow，OpenAI 兼容），SSE 流式透传。
// 部署：已通过 Supabase MCP 部署至项目 vrufqiqttyzwlrpvasjw（verify_jwt=false）。
// 密钥仅存于云端函数实例，本仓库存档不含密钥（<YOUR_SILICONFLOW_KEY> 占位）。
// ============================================================

const LLM_API = 'https://api.siliconflow.cn/v1/chat/completions';
const LLM_KEY = Deno.env.get('SILICONFLOW_KEY') ?? '<YOUR_SILICONFLOW_KEY>'; // 仅存于云端
const LLM_MODEL = 'zai-org/GLM-5.3-Flash';
const PUB_KEY = '<YOUR_SUPABASE_PUBLISHABLE_KEY>'; // 校验请求来自本项目前端

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });

  if (req.headers.get('apikey') !== PUB_KEY) {
    return new Response(JSON.stringify({ code: 401, message: '未授权：缺少有效 apikey' }), {
      status: 401, headers: { ...CORS, 'Content-Type': 'application/json' }
    });
  }

  let body: { messages?: unknown[] };
  try { body = await req.json(); } catch {
    return new Response(JSON.stringify({ code: 400, message: '请求体非 JSON' }), {
      status: 400, headers: { ...CORS, 'Content-Type': 'application/json' }
    });
  }
  if (!body.messages || !body.messages.length) {
    return new Response(JSON.stringify({ code: 400, message: '缺少 messages 参数' }), {
      status: 400, headers: { ...CORS, 'Content-Type': 'application/json' }
    });
  }

  const upstream = await fetch(LLM_API, {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + LLM_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: LLM_MODEL,
      messages: body.messages,
      stream: true,
      max_tokens: 2048, // GLM-5.3 为推理模型，tokens 覆盖 reasoning_content + 正式回答
      temperature: 0.7
    })
  });

  return new Response(upstream.body, {
    status: upstream.status,
    headers: { ...CORS, 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' }
  });
});

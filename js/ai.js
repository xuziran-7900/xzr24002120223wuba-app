/* ============================================================
 * ai.js · 徐子然 24002120223 · 2026-12-02 · GLM-5.3-Flash
 * AI智能客服（LLM 功能）：
 * - 完整对话界面：多轮历史、输入状态、流式打字输出
 * - 真实 LLM 调用：硅基流动 SiliconFlow（OpenAI 兼容接口）流式对话，
 *   前端直连（指导书允许），失败自动降级为本地模拟应答
 * - 智能数据查询：租房/工作/二手意图先调 Supabase 真实接口，
 *   把查询结果作为上下文交给大模型组稿，回复末尾附可点击卡片链接
 * - canvas 粒子动画（动画要求：canvas）
 * ============================================================ */
(function () {
  const body = document.getElementById('xuziran_ai_body');
  const input = document.getElementById('xuziran_ai_input');
  const sendBtn = document.getElementById('xuziran_ai_send');

  /* ---------- 对话历史（多轮） ---------- */
  const history = [];

  function addRow(who, html) {
    const row = document.createElement('div');
    row.className = 'xuziran_ai_row ' + (who === 'me' ? 'me' : 'bot');
    const avatarHtml = who === 'me'
      ? '<div class="xuziran_ai_avatar"><img src="images/avatars/avatar-me.jpg" alt=""></div>'
      : '<div class="xuziran_ai_avatar">58</div>';
    row.innerHTML = avatarHtml + '<div class="xuziran_ai_bubble">' + html + '</div>';
    body.appendChild(row);
    body.scrollTop = body.scrollHeight;
    return row.querySelector('.xuziran_ai_bubble');
  }

  /* ---------- 意图识别：查平台真实数据作为大模型组稿上下文 ---------- */
  function formatPosts(list) {
    return list.map(p =>
      '· <a class="xzr_post_link" href="detail.html?id=' + p.uid + '">' + p.title + '（' + p.price + '）</a>'
    ).join('');
  }

  async function buildDataContext(text) {
    const q = text.toLowerCase();
    let ctx = '', links = '';
    try {
      if (/租|房|住/.test(q)) {
        const res = await xzrApi.getPostList({ table: 'houses', page: 1, size: 3 });
        if (res.code === 0 && res.data.list.length) {
          ctx = '当前平台真实在租房源（共' + res.data.total + '套）：' +
            res.data.list.map(p => p.title + '，价格' + p.price + '，' + p.location).join('；');
          links = formatPosts(res.data.list);
        }
      } else if (/工作|招聘|兼职|job/.test(q)) {
        const res = await xzrApi.getPostList({ table: 'jobs', page: 1, size: 3 });
        if (res.code === 0 && res.data.list.length) {
          ctx = '当前平台真实在招职位（共' + res.data.total + '个）：' +
            res.data.list.map(p => p.title + '，薪资' + p.price + '，' + p.location).join('；');
          links = formatPosts(res.data.list);
        }
      } else if (/二手|闲置|卖|买/.test(q)) {
        const res = await xzrApi.getPostList({ table: 'secondhand', page: 1, size: 3 });
        if (res.code === 0 && res.data.list.length) {
          ctx = '当前平台真实二手在售（共' + res.data.total + '件）：' +
            res.data.list.map(p => p.title + '，价格' + p.price).join('；');
          links = formatPosts(res.data.list);
        }
      }
    } catch (e) { /* 数据查询失败不阻断对话 */ }
    return { ctx: ctx, links: links };
  }

  /* ---------- 真实 LLM 调用：硅基流动流式接口（SSE），失败返回 null ---------- */
  async function callLLM(messages, onDelta) {
    const res = await fetch(XZR_LLM_API, {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + XZR_LLM_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: XZR_LLM_MODEL,
        messages: messages,
        stream: true,
        max_tokens: 2048, /* GLM-5.3 为推理模型，tokens 需覆盖 reasoning_content + 正式回答 */
        temperature: 0.7
      })
    });
    if (!res.ok || !res.body) throw new Error('HTTP ' + res.status);

    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = '', full = '';
    while (true) {
      const r = await reader.read();
      if (r.done) break;
      buf += dec.decode(r.value, { stream: true });
      const lines = buf.split('\n');
      buf = lines.pop() || '';
      for (const line of lines) {
        const s = line.trim();
        if (!s.startsWith('data:')) continue;
        const payload = s.slice(5).trim();
        if (payload === '[DONE]') continue;
        try {
          const delta = JSON.parse(payload).choices[0].delta;
          /* GLM-5.3 为推理模型：跳过 reasoning_content，只取正式回答 */
          if (delta && delta.content) {
            full += delta.content;
            onDelta(delta.content);
          }
        } catch (e) { /* 忽略不完整分片 */ }
      }
    }
    if (!full) throw new Error('empty response');
    return full;
  }

  /* ---------- 本地模拟应答（LLM 不可用时降级） ---------- */
  async function generateReply(text) {
    const q = text.toLowerCase();
    await new Promise(r => setTimeout(r, 600 + Math.random() * 600)); // 模拟推理延迟

    if (/租|房|住/.test(q)) {
      const res = await xzrApi.getPostList({ table: 'houses', page: 1, size: 3 });
      const n = res.code === 0 ? res.data.total : 0;
      return '为你找到 ' + n + ' 套真实在租房源，都是刚更新的：' + (res.code === 0 ? formatPosts(res.data.list) : '');
    }
    if (/工作|招聘|兼职|job/.test(q)) {
      const res = await xzrApi.getPostList({ table: 'jobs', page: 1, size: 3 });
      const n = res.code === 0 ? res.data.total : 0;
      return '最新职位有 ' + n + ' 个在招，适合你的这几个：' + (res.code === 0 ? formatPosts(res.data.list) : '');
    }
    if (/二手|闲置|卖|买/.test(q)) {
      const res = await xzrApi.getPostList({ table: 'secondhand', page: 1, size: 3 });
      const n = res.code === 0 ? res.data.total : 0;
      return '二手好物 ' + n + ' 件在售，看看这些：' + (res.code === 0 ? formatPosts(res.data.list) : '');
    }
    if (/发布|发帖|发信息/.test(q)) {
      return '发布信息很简单：登录账号后点击底部橙色「发布」按钮，选择分类填写标题和价格即可，信息会实时同步到平台。';
    }
    if (/联系|电话|卖家|聊天/.test(q)) {
      return '在信息详情页可以「在线聊」或直接「打电话」联系对方；也可以在消息页和对方沟通，注意平台不会以官方客服身份要求转账哦。';
    }
    if (/你好|您好|hi|hello/.test(q)) {
      return '你好呀～我是58智能客服小知，租房、找工作、买卖二手的问题都可以问我。';
    }
    if (/谢谢|感谢/.test(q)) {
      return '不客气，祝你早日找到心仪的房子和工作！有其他问题随时找我。';
    }
    if (/验证码|登录|注册|密码/.test(q)) {
      return '登录需要手机号和密码（演示账号 13800001234 / 123456），注册时密码会加密存储；图形验证码看不清可以点击刷新。';
    }
    return '这个问题我还在学习中～你可以问我：附近房源、最新工作、二手好物、怎么发布信息等，我会帮你查询平台真实数据。';
  }

  /* ---------- 流式输出（打字机效果） ---------- */
  async function streamReply(bubble, fullText) {
    bubble.innerHTML = '<span class="xzr_text"></span><span class="xzr_cursor"></span>';
    const span = bubble.querySelector('.xzr_text');
    let i = 0;
    // 按字符流式输出，HTML 标签整体插入
    while (i < fullText.length) {
      if (fullText[i] === '<') {
        const end = fullText.indexOf('>', i);
        span.innerHTML += fullText.slice(i, end + 1);
        i = end + 1;
      } else {
        span.textContent += fullText[i];
        i++;
      }
      body.scrollTop = body.scrollHeight;
      await new Promise(r => setTimeout(r, 18));
    }
    bubble.querySelector('.xzr_cursor').remove();
  }

  async function ask(text) {
    text = text.trim();
    if (!text) return;
    addRow('me', '');
    body.lastChild.querySelector('.xuziran_ai_bubble').textContent = text;
    history.push({ role: 'user', content: text });
    input.value = '';
    sendBtn.disabled = true;

    const bubble = addRow('bot', '');
    bubble.classList.add('xuziran_thinking');
    bubble.textContent = '正在思考…';

    /* 先按意图查平台真实数据，作为大模型组稿上下文 */
    const data = await buildDataContext(text);
    const sys = '你是"58同城"移动端 App 的智能客服小知，语气亲切口语化，回答不超过120字，不要用 markdown 格式。' +
      '平台分类包括：租房买房、招聘求职、二手买卖、本地服务。用户问房源/职位/二手时，优先使用提供的平台真实数据回答；' +
      '涉及转账、站外交易的一定提醒用户走平台流程。';
    const messages = [{ role: 'system', content: sys }]
      .concat(history.slice(-6))
      .concat(data.ctx ? [{ role: 'system', content: '平台真实数据参考：' + data.ctx }] : []);

    let reply = null;
    bubble.classList.remove('xuziran_thinking');
    bubble.innerHTML = '<span class="xzr_text"></span><span class="xzr_cursor"></span>';
    const span = bubble.querySelector('.xzr_text');
    try {
      /* 真实 LLM 流式输出 */
      reply = await callLLM(messages, chunk => {
        span.textContent += chunk;
        body.scrollTop = body.scrollHeight;
      });
    } catch (e) {
      console.error('LLM调用失败，降级本地应答:', e); /* 降级：本地模拟应答 + 打字机效果 */
      reply = await generateReply(text);
      bubble.innerHTML = '';
      await streamReply(bubble, reply);
    }
    if (bubble.querySelector('.xzr_cursor')) bubble.querySelector('.xzr_cursor').remove();
    /* 真实数据卡片链接附在回答末尾 */
    if (data.links) bubble.innerHTML += '<div class="xzr_ai_links">' + data.links + '</div>';
    history.push({ role: 'assistant', content: reply });
    sendBtn.disabled = false;
  }

  sendBtn.addEventListener('click', () => ask(input.value));
  input.addEventListener('keydown', e => { if (e.key === 'Enter') ask(input.value); });
  document.getElementById('xuziran_ai_chips').addEventListener('click', e => {
    const chip = e.target.closest('.xuziran_ai_chip');
    if (chip) ask(chip.dataset.q);
  });

  /* 开场白 */
  addRow('bot', '你好，我是58智能客服小知 🤖<br>你可以问我房源、职位、二手物品，我直接帮你查平台真实数据～');

  /* ---------- canvas 粒子动画 ---------- */
  const canvas = document.getElementById('xuziran_ai_canvas');
  const ctx = canvas.getContext('2d');
  let W, H, particles;

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  function initParticles() {
    particles = Array.from({ length: 26 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: 1 + Math.random() * 2.5,
      vx: (Math.random() - .5) * .4, vy: -(.2 + Math.random() * .5),
      o: .15 + Math.random() * .4
    }));
  }
  function tick() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.y < -5) { p.y = H + 5; p.x = Math.random() * W; }
      if (p.x < -5 || p.x > W + 5) p.vx *= -1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,' + p.o + ')';
      ctx.fill();
    });
    requestAnimationFrame(tick);
  }
  resize(); initParticles(); tick();
  window.addEventListener('resize', () => { resize(); initParticles(); });
})();

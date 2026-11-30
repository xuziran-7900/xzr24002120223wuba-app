/* ============================================================
 * ai.js · 徐子然 24002120223 · 2026-11-30 · GLM-5.3-Flash
 * AI智能客服（LLM 功能）：
 * - 完整对话界面：多轮历史、输入状态、流式打字输出
 * - 模拟 LLM 调用：本地意图识别 + 关键词应答（密钥不暴露前端，
 *   报告中说明：正式接入时由后端代理转发大模型 API）
 * - 智能数据查询：租房/工作/二手意图会调用真实接口取数据作答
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

  /* ---------- 意图识别 + 应答生成（模拟 LLM） ---------- */
  function formatPosts(list) {
    return list.map(p =>
      '· <a class="xzr_post_link" href="detail.html?id=' + p.uid + '">' + p.title + '（' + p.price + '）</a>'
    ).join('');
  }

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
    const reply = await generateReply(text);
    bubble.classList.remove('xuziran_thinking');
    bubble.innerHTML = '';
    history.push({ role: 'assistant', content: reply });
    await streamReply(bubble, reply);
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

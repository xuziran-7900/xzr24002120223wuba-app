/* ============================================================
 * login.js · 徐子然 24002120223 · 2026-11-30 · GLM-5.3-Flash
 * 登录：正则表单校验 + canvas 图形验证码（高阶功能） + 登录接口 + token 保持
 * ============================================================ */
(function () {
  const $ = (s) => document.getElementById(s);

  /* ---------- 1. canvas 图形验证码 ---------- */
  const canvas = $('xuziran_captcha');
  const ctx = canvas.getContext('2d');
  let captchaText = '';

  function drawCaptcha() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    captchaText = '';
    for (let i = 0; i < 4; i++) captchaText += chars[Math.floor(Math.random() * chars.length)];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = ['#fff3ec', '#fff8e6', '#fdf0f5'][Math.floor(Math.random() * 3)];
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.font = 'bold ' + (20 + Math.random() * 6) + 'px Arial';
      ctx.fillStyle = ['#ff6600', '#e64d3d', '#2f7df6', '#1faa5c'][i % 4];
      ctx.translate(14 + i * 22, 28);
      ctx.rotate((Math.random() - 0.5) * 0.5);
      ctx.fillText(captchaText[i], 0, 0);
      ctx.restore();
    }
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = 'rgba(0,0,0,.15)';
      ctx.beginPath();
      ctx.moveTo(Math.random() * 100, Math.random() * 44);
      ctx.lineTo(Math.random() * 100, Math.random() * 44);
      ctx.stroke();
    }
  }
  drawCaptcha();
  canvas.addEventListener('click', drawCaptcha);

  /* 注册页跳转过来时预填手机号 */
  const back = new URLSearchParams(location.search).get('back') || '';
  const prePhone = new URLSearchParams(location.search).get('phone');
  if (prePhone) $('xuziran_login_phone').value = prePhone;
  /* 从后台跳转而来：预填演示管理员账号，输完验证码点登录即可进后台 */
  if (back.includes('admin')) {
    $('xuziran_login_phone').value = '13800001234';
    $('xuziran_login_pwd').value = '123456';
  }

  /* ---------- 2. 表单校验 + 登录接口 ---------- */
  function showError(msg) {
    $('xuziran_login_error').textContent = msg || '';
  }

  $('xuziran_login_form').addEventListener('submit', async e => {
    e.preventDefault();
    showError('');
    const phone = $('xuziran_login_phone').value.trim();
    const pwd = $('xuziran_login_pwd').value;
    const cap = $('xuziran_login_captcha').value.trim();
    if (!/^1\d{10}$/.test(phone)) return showError('请输入正确的11位手机号');
    if (!pwd || pwd.length < 6) return showError('密码至少6位');
    if (cap.toUpperCase() !== captchaText) { showError('图形验证码不正确'); drawCaptcha(); return; }

    const res = await xzrApi.login(phone, pwd);
    if (res.code !== 0) { showError(res.message); drawCaptcha(); return; }
    // token 已由接口层写入 localStorage，登录态保持
    xuziranToast('登录成功');
    /* 跳转目标页；600ms 后跳转，另有兜底：1.5s 内若仍在登录页则强制跳转，
       避免个别浏览器环境下定时器/导航异常导致登录成功却不跳转 */
    const goBack = function () { location.replace(back || 'mine.html'); };
    setTimeout(goBack, 600);
    setTimeout(function () {
      if (location.pathname.indexOf('login.html') > -1) {
        console.warn('登录跳转兜底触发');
        goBack();
      }
    }, 1500);
  });
})();

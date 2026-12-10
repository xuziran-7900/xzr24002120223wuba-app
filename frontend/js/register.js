/* ============================================================
 * register.js · 徐子然 24002120223 · 2026-12-10 · GLM-5.3-Flash
 * 注册（真机设计语言版）：正则校验 + 协议必勾 + 密码明文切换 + canvas 图形验证码 + 注册接口（SHA-256 加密入库）
 * ============================================================ */
(function () {
  const $ = (s) => document.getElementById(s);

  /* ---------- 密码明文/密文切换（真机眼睛图标） ---------- */
  const pwdInput = $('xuziran_reg_pwd');
  $('xuziran_reg_eye').addEventListener('click', function () {
    const show = pwdInput.type === 'password';
    pwdInput.type = show ? 'text' : 'password';
    this.classList.toggle('xuziran_show', show);
  });

  /* ---------- canvas 图形验证码 ---------- */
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

  function showError(msg) { $('xuziran_reg_error').textContent = msg || ''; }

  $('xuziran_reg_form').addEventListener('submit', async e => {
    e.preventDefault();
    showError('');
    const nick = $('xuziran_reg_nick').value.trim();
    const phone = $('xuziran_reg_phone').value.trim();
    const pwd = $('xuziran_reg_pwd').value;
    const pwd2 = $('xuziran_reg_pwd2').value;
    const cap = $('xuziran_reg_captcha').value.trim();

    if (nick && nick.length < 2) return showError('昵称至少2个字符');
    if (!/^1\d{10}$/.test(phone)) return showError('请输入正确的11位手机号');
    if (!pwd || pwd.length < 6) return showError('密码至少6位');
    if (pwd !== pwd2) return showError('两次输入的密码不一致');
    if (!$('xuziran_reg_ok').checked) return showError('请先勾选并同意相关协议');
    if (cap.toUpperCase() !== captchaText) { showError('图形验证码不正确'); drawCaptcha(); return; }

    const res = await xzrApi.register(phone, pwd, nick || '58新用户');
    if (res.code !== 0) { showError(res.message); drawCaptcha(); return; }
    xuziranToast('注册成功');
    setTimeout(() => location.href = 'login.html?phone=' + phone, 900);
  });
})();

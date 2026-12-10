/* ============================================================
 * login.js · 徐子然 24002120223 · 2026-12-10 · GLM-5.3-Flash
 * 登录及注册（一页两模式，按 IMG_2364 真机 1:1 还原）：
 * 密码登录（默认视图） ⇄ 验证码登录/注册模式（图形验证码 canvas）；
 * 正则校验 + 协议必勾 + 密码明文切换 + 登录/注册接口 + token 保持
 * ============================================================ */
(function () {
  const $ = (s) => document.getElementById(s);

  /* ---------- 1. 登录/注册模式切换（同一页面） ---------- */
  const loginForm = $('xuziran_login_form');
  const regForm = $('xuziran_reg_form');
  function showLogin() { loginForm.style.display = ''; regForm.style.display = 'none'; }
  function showReg() { loginForm.style.display = 'none'; regForm.style.display = ''; }
  $('xuziran_lg_toreg').addEventListener('click', showReg);   /* 验证码登录 → 注册模式 */
  $('xuziran_lg_tologin').addEventListener('click', showLogin); /* 已有账号 → 登录模式 */
  /* 带 ?mode=register 进入时直接打开注册模式 */
  if (new URLSearchParams(location.search).get('mode') === 'register') showReg();

  /* ---------- 2. 密码明文/密文切换（真机眼睛图标） ---------- */
  function bindEye(inputId, btnId) {
    const input = $(inputId);
    $(btnId).addEventListener('click', function () {
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      this.classList.toggle('xuziran_show', show);
    });
  }
  bindEye('xuziran_login_pwd', 'xuziran_login_eye');
  bindEye('xuziran_reg_pwd', 'xuziran_reg_eye');

  /* ---------- 3. canvas 图形验证码（高阶功能，注册模式使用） ---------- */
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

  /* ---------- 4. 进入参数：注册页跳转预填手机号；后台跳转预填演示管理员 ---------- */
  const params = new URLSearchParams(location.search);
  const back = params.get('back') || '';
  const prePhone = params.get('phone');
  if (prePhone) $('xuziran_login_phone').value = prePhone;
  if (back.includes('admin')) {
    $('xuziran_login_phone').value = '13800001234';
    $('xuziran_login_pwd').value = '123456';
    $('xuziran_login_ok').checked = true;
  }

  /* ---------- 5. 演示提示 ---------- */
  $('xuziran_lg_forget').addEventListener('click', () => xuziranToast('演示环境：请联系客服找回密码'));
  $('xuziran_lg_sms').addEventListener('click', () => xuziranToast('演示环境：请使用密码登录'));
  $('xuziran_lg_help').addEventListener('click', () => xuziranToast('演示账号：13800001234 / 123456'));
  $('xuziran_lg_quick').addEventListener('click', () => xuziranToast('演示环境：三方登录未开通'));

  /* ---------- 6. 登录：正则 + 协议必勾 + 登录接口 + token 保持 ---------- */
  function showError(el, msg) { el.textContent = msg || ''; }
  function loginSuccess(target) {
    xuziranToast('登录成功');
    const tip = document.createElement('div');
    tip.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:9999;background:#1faa5c;color:#fff;' +
      'padding:14px;font-size:15px;text-align:center;font-weight:600';
    tip.textContent = '✓ 登录成功，正在跳转…';
    document.body.appendChild(tip);
    const goBack = function () { location.replace(target); };
    setTimeout(goBack, 600);
    /* 兜底：个别浏览器定时器/导航异常时强制离开登录页 */
    setTimeout(function () {
      if (location.pathname.indexOf('login.html') > -1) goBack();
    }, 1500);
    setTimeout(function () {
      if (location.pathname.indexOf('login.html') > -1) {
        tip.style.background = '#ff552e';
        tip.textContent = '跳转异常！请按 Cmd+Shift+R 强制刷新后重试';
        try { location.href = target; } catch (e) {}
      }
    }, 3000);
  }

  loginForm.addEventListener('submit', async e => {
    e.preventDefault();
    showError($('xuziran_login_error'), '');
    const phone = $('xuziran_login_phone').value.trim();
    const pwd = $('xuziran_login_pwd').value;
    if (!/^1\d{10}$/.test(phone)) return showError($('xuziran_login_error'), '请输入正确的11位手机号');
    if (!pwd || pwd.length < 6) return showError($('xuziran_login_error'), '密码至少6位');
    if (!$('xuziran_login_ok').checked) return showError($('xuziran_login_error'), '请先勾选并同意相关协议');

    const res = await xzrApi.login(phone, pwd);
    if (res.code !== 0) return showError($('xuziran_login_error'), res.message);
    // token 已由接口层写入 localStorage，登录态保持
    loginSuccess(back || 'mine.html');
  });

  /* ---------- 7. 注册：正则 + 图形验证码 + 注册接口（SHA-256 加密入库） ---------- */
  regForm.addEventListener('submit', async e => {
    e.preventDefault();
    showError($('xuziran_reg_error'), '');
    const nick = $('xuziran_reg_nick').value.trim();
    const phone = $('xuziran_reg_phone').value.trim();
    const pwd = $('xuziran_reg_pwd').value;
    const pwd2 = $('xuziran_reg_pwd2').value;
    const cap = $('xuziran_reg_captcha').value.trim();

    if (nick && nick.length < 2) return showError($('xuziran_reg_error'), '昵称至少2个字符');
    if (!/^1\d{10}$/.test(phone)) return showError($('xuziran_reg_error'), '请输入正确的11位手机号');
    if (!pwd || pwd.length < 6) return showError($('xuziran_reg_error'), '密码至少6位');
    if (pwd !== pwd2) return showError($('xuziran_reg_error'), '两次输入的密码不一致');
    if (!$('xuziran_reg_ok').checked) return showError($('xuziran_reg_error'), '请先勾选并同意相关协议');
    if (cap.toUpperCase() !== captchaText) { showError($('xuziran_reg_error'), '图形验证码不正确'); drawCaptcha(); return; }

    const res = await xzrApi.register(phone, pwd, nick || '58新用户');
    if (res.code !== 0) { showError($('xuziran_reg_error'), res.message); drawCaptcha(); return; }
    xuziranToast('注册成功，请登录');
    /* 注册成功自动切回登录模式并预填手机号 */
    showLogin();
    $('xuziran_login_phone').value = phone;
    $('xuziran_login_pwd').value = '';
    $('xuziran_login_pwd').focus();
  });
})();

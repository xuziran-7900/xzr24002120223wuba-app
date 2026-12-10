/* ============================================================
 * login.js · 徐子然 24002120223 · 2026-12-10 · GLM-5.3-Flash
 * 登录（按 IMG_2364 真机 1:1 还原版）：正则校验 + 协议必勾 + 密码明文切换 + 登录接口 + token 保持
 * ============================================================ */
(function () {
  const $ = (s) => document.getElementById(s);

  /* ---------- 1. 密码明文/密文切换（真机眼睛图标） ---------- */
  const pwdInput = $('xuziran_login_pwd');
  $('xuziran_login_eye').addEventListener('click', function () {
    const show = pwdInput.type === 'password';
    pwdInput.type = show ? 'text' : 'password';
    this.classList.toggle('xuziran_show', show);
  });

  /* ---------- 2. 注册页跳转过来时预填手机号；后台跳转而来预填演示管理员 ---------- */
  const params = new URLSearchParams(location.search);
  const back = params.get('back') || '';
  const prePhone = params.get('phone');
  if (prePhone) $('xuziran_login_phone').value = prePhone;
  if (back.includes('admin')) {
    $('xuziran_login_phone').value = '13800001234';
    $('xuziran_login_pwd').value = '123456';
    $('xuziran_login_ok').checked = true;
  }

  /* ---------- 3. 无跳转链接的入口给出演示提示 ---------- */
  $('xuziran_lg_forget').addEventListener('click', () => xuziranToast('演示环境：请联系客服找回密码'));
  $('xuziran_lg_sms').addEventListener('click', () => xuziranToast('演示环境：请使用密码登录'));
  $('xuziran_lg_help').addEventListener('click', () => xuziranToast('演示账号：13800001234 / 123456'));
  $('xuziran_lg_quick').addEventListener('click', () => xuziranToast('演示环境：三方登录未开通'));

  /* ---------- 4. 表单校验 + 登录接口（协议必勾，正则校验手机号） ---------- */
  function showError(msg) {
    $('xuziran_login_error').textContent = msg || '';
  }

  $('xuziran_login_form').addEventListener('submit', async e => {
    e.preventDefault();
    showError('');
    const phone = $('xuziran_login_phone').value.trim();
    const pwd = $('xuziran_login_pwd').value;
    if (!/^1\d{10}$/.test(phone)) return showError('请输入正确的11位手机号');
    if (!pwd || pwd.length < 6) return showError('密码至少6位');
    if (!$('xuziran_login_ok').checked) return showError('请先勾选并同意相关协议');

    const res = await xzrApi.login(phone, pwd);
    if (res.code !== 0) return showError(res.message);
    // token 已由接口层写入 localStorage，登录态保持
    xuziranToast('登录成功');
    const target = back || 'mine.html';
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
  });
})();

/* ============================================
 * login.js · 徐子然 24002120223
 * 登录：验证码倒计时 + 提交
 * ============================================ */
const codeBtn = document.getElementById('xuziran_code_btn');
codeBtn.addEventListener('click', () => {
  const phone = document.getElementById('xuziran_login_phone').value.trim();
  if (!/^1\d{10}$/.test(phone)) return xuziranToast('请输入正确手机号');
  let s = 60;
  codeBtn.disabled = true;
  codeBtn.textContent = s + 's 后重发';
  const t = setInterval(() => {
    s--;
    if (s <= 0) { clearInterval(t); codeBtn.disabled = false; codeBtn.textContent = '获取验证码'; }
    else codeBtn.textContent = s + 's 后重发';
  }, 1000);
  xuziranToast('验证码已发送（演示）');
});

document.getElementById('xuziran_login_form').addEventListener('submit', e => {
  e.preventDefault();
  xuziranToast('登录成功');
  setTimeout(() => location.href = 'mine.html', 800);
});

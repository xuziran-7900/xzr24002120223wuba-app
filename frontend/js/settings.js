/* ============================================
 * settings.js · 徐子然 24002120223 · 2026-11-30 · GLM-5.3-Flash
 * 设置：开关切换、清缓存、退出登录
 * ============================================ */
document.querySelectorAll('.xuziran_switch').forEach(sw => {
  sw.addEventListener('click', () => sw.classList.toggle('xuziran_on'));
});
document.getElementById('xuziran_set_cache').addEventListener('click', () => xuziranToast('缓存已清除'));
document.getElementById('xuziran_set_about').addEventListener('click', () => xuziranToast('58同城模仿项目 v1.0'));
document.getElementById('xuziran_set_agreement').addEventListener('click', () => xuziranToast('用户协议（演示）'));
document.getElementById('xuziran_logout').addEventListener('click', () => {
  xuziranToast('已退出登录');
  setTimeout(() => location.href = 'login.html', 800);
});

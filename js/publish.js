/* ============================================
 * publish.js · 徐子然 24002120223
 * 发布：表单校验 + 提交（写入 localStorage）
 * ============================================ */
document.getElementById('xuziran_pub_form').addEventListener('submit', function (e) {
  e.preventDefault();
  const data = {
    cat: document.getElementById('xuziran_pub_cat').value,
    title: document.getElementById('xuziran_pub_title').value.trim(),
    price: document.getElementById('xuziran_pub_price').value.trim(),
    location: document.getElementById('xuziran_pub_loc').value.trim(),
    desc: document.getElementById('xuziran_pub_desc').value.trim(),
    name: document.getElementById('xuziran_pub_name').value.trim(),
    phone: document.getElementById('xuziran_pub_phone').value.trim(),
    time: new Date().toLocaleString()
  };
  if (!data.cat) return xuziranToast('请选择分类');
  if (data.title.length < 5) return xuziranToast('标题至少 5 个字');
  if (!/^1\d{10}$/.test(data.phone)) return xuziranToast('手机号格式不正确');

  // 写入 localStorage 供后台管理读取
  let my = [];
  try { my = JSON.parse(localStorage.getItem('xuziran_my_posts') || '[]'); } catch (e) {}
  my.unshift({ id: Date.now(), ...data, status: '审核中', views: 0 });
  localStorage.setItem('xuziran_my_posts', JSON.stringify(my));

  xuziranToast('发布成功，等待审核');
  setTimeout(() => location.href = 'mine.html', 1200);
});

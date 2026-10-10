/* ============================================
 * admin.js · 徐子然 24002120223
 * 后台管理：统计 + 我的发布增删改查（localStorage 持久化）
 * ============================================ */
(async function () {
  const STORAGE_KEY = 'xuziran_admin_posts';

  // 1. 先从 localStorage 读（用户可能已修改过），没有再用 mock
  let myPosts = [];
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try { myPosts = JSON.parse(saved); } catch (e) { myPosts = []; }
  }
  if (!myPosts.length) {
    const admin = await xuziranFetchJSON('data/admin.json');
    myPosts = admin.myPosts.slice();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(myPosts));
  }

  // 2. 合并 publish.html 新发布
  try {
    const local = JSON.parse(localStorage.getItem('xuziran_my_posts') || '[]');
    if (local.length) {
      myPosts = local.concat(myPosts);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(myPosts));
    }
  } catch (e) {}

  // 3. 统计
  const adminData = await xuziranFetchJSON('data/admin.json');
  function renderStats() {
    document.getElementById('xuziran_as_total').textContent = myPosts.length;
    document.getElementById('xuziran_as_review').textContent = myPosts.filter(p => p.status === '审核中').length;
    document.getElementById('xuziran_as_views').textContent = adminData.stats.totalViews + myPosts.reduce((s,p)=>s+(p.views||0),0);
    document.getElementById('xuziran_as_fav').textContent = adminData.stats.favCount;
    document.getElementById('xuziran_admin_count').textContent = '共 ' + myPosts.length + ' 条';
  }

  // 4. 渲染列表
  const box = document.getElementById('xuziran_admin_items');
  function statusClass(s) {
    if (s === '已上架') return 'xuziran_status_on';
    if (s === '审核中') return 'xuziran_status_review';
    return 'xuziran_status_off';
  }
  function render() {
    renderStats();
    if (!myPosts.length) {
      box.innerHTML = '<div style="text-align:center;padding:40px;color:#999">暂无发布，点击右上角"+发布"开始</div>';
      return;
    }
    box.innerHTML = myPosts.map((p, i) => `
      <div class="xuziran_admin_item" data-i="${i}">
        <div class="xuziran_admin_thumb"><img src="images/post-${(p.id || i+1)}.jpg" alt="" onerror="this.style.display='none'"></div>
        <div class="xuziran_admin_item_body">
          <div class="xuziran_admin_item_row1">
            <div class="xuziran_admin_item_title">${p.title}</div>
            <span class="xuziran_admin_status ${statusClass(p.status)}">${p.status}</span>
          </div>
          <div class="xuziran_admin_item_row2">
            <span>${p.cat} · ${p.price}</span>
            <span>👁 ${p.views || 0} · ${p.time}</span>
          </div>
          <div class="xuziran_admin_ops">
            <button class="xuziran_op_toggle" data-op="toggle">${p.status === '已上架' ? '下架' : '上架'}</button>
            <button data-op="edit">编辑</button>
            <button class="xuziran_op_del" data-op="del">删除</button>
          </div>
        </div>
      </div>`).join('');
  }
  render();

  // 5. 事件委托：上架/下架、编辑、删除（操作后写回 localStorage）
  box.addEventListener('click', e => {
    const btn = e.target.closest('button'); if (!btn) return;
    const item = btn.closest('.xuziran_admin_item');
    const i = Number(item.dataset.i);
    const op = btn.dataset.op;

    if (op === 'del') {
      if (!confirm('确认删除这条发布？')) return;
      myPosts.splice(i, 1);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(myPosts));
      render();
      xuziranToast('已删除');
    } else if (op === 'toggle') {
      myPosts[i].status = myPosts[i].status === '已上架' ? '已下架' : '已上架';
      localStorage.setItem(STORAGE_KEY, JSON.stringify(myPosts));
      render();
      xuziranToast(myPosts[i].status === '已上架' ? '已上架' : '已下架');
    } else if (op === 'edit') {
      xuziranToast('跳转到发布页修改');
      setTimeout(() => location.href = 'publish.html', 600);
    }
  });
})();

/* ============================================================
 * mine.js · 徐子然 24002120223 · 2026-11-30 · GLM-5.3-Flash
 * 个人中心：登录态展示（token → 用户信息）、我的收藏数、退出登录
 * ============================================================ */
(function () {
  const userRow = document.querySelector('.xuziran_user_row');
  const nameEl = document.querySelector('.xuziran_user_name');
  const otherBox = document.querySelector('.xuziran_other_func');

  function refresh() {
    let user = null;
    try { user = JSON.parse(localStorage.getItem('xzr_user') || 'null'); } catch (e) {}
    const logged = !!(user && xzrApi.getToken());
    /* 未登录按真机（IMG_2292）还原：头像换成占位吉祥物 + "点击登录"，钱包/功能区照常展示 */
    const statsEl = document.querySelector('.xuziran_user_stats');
    const avatarEl = document.querySelector('.xuziran_avatar');
    const realBtn = document.querySelector('.xuziran_realname_btn');
    if (avatarEl) {
      avatarEl.innerHTML = logged
        ? '<img src="images/avatars/avatar-me.jpg" alt="用户头像">'
        : '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="#b9c4d4" stroke-width="1.8"><circle cx="12" cy="8.2" r="4.2"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>';
    }
    if (nameEl) nameEl.textContent = logged ? user.nickname : '点击登录';
    if (statsEl) statsEl.style.display = logged ? '' : 'none';
    if (realBtn) realBtn.style.display = logged ? 'none' : '';
    if (!logged) {
      /* 未登录默认选中"求职"tab（还原真机默认态） */
      const tabs = document.querySelectorAll('.xuziran_mine_tab');
      let jobTab = null;
      tabs.forEach(t => { if (t.dataset.panel === 'job' && !jobTab) jobTab = t; });
      if (jobTab) {
        tabs.forEach(t => t.classList.remove('xuziran_active'));
        jobTab.classList.add('xuziran_active');
        const biz = document.getElementById('xuziran_panel_biz');
        const job = document.getElementById('xuziran_panel_job');
        const jobFunc = document.querySelector('.xuziran_job_func');
        if (biz) biz.style.display = 'none';
        if (job) job.style.display = '';
        if (jobFunc) jobFunc.style.display = '';
      }
    }
    /* 登录/退出入口文案 */
    if (otherBox) {
      const loginItem = otherBox.querySelector('a[href="login.html"]');
      if (loginItem) {
        loginItem.querySelector('span').textContent = logged ? '⚙️ 退出登录' : '🔐 登录 / 注册';
        loginItem.onclick = function (e) {
          if (logged) {
            e.preventDefault();
            xzrApi.logout();
            xuziranToast('已退出登录');
            setTimeout(refresh, 500);
          }
        };
      }
    }
    /* 收藏数 */
    const favItem = Array.prototype.find.call(
      document.querySelectorAll('.xuziran_func_item'),
      el => el.textContent.indexOf('我的收藏') > -1
    );
    if (favItem) {
      let favs = [];
      try { favs = JSON.parse(localStorage.getItem('xuziran_favs') || '[]'); } catch (e) {}
      const badge = favItem.querySelector('.xuziran_func_icon');
      if (badge) badge.dataset.count = favs.length;
    }
  }
  if (userRow) userRow.addEventListener('click', () => {
    if (!xzrApi.getToken()) location.href = 'login.html';
  });

  /* ---------- 分类tab切换：商业地产/求职面板 ---------- */
  const mineTabs = document.getElementById('xuziran_mine_tabs');
  if (mineTabs) {
    mineTabs.addEventListener('click', e => {
      const tab = e.target.closest('.xuziran_mine_tab');
      if (!tab) return;
      mineTabs.querySelectorAll('.xuziran_mine_tab').forEach(t => t.classList.remove('xuziran_active'));
      tab.classList.add('xuziran_active');
      const showBiz = tab.dataset.panel === 'biz';
      const biz = document.getElementById('xuziran_panel_biz');
      const job = document.getElementById('xuziran_panel_job');
      const jobFunc = document.querySelector('.xuziran_job_func');
      if (biz) biz.style.display = showBiz ? '' : 'none';
      if (job) job.style.display = showBiz ? 'none' : '';
      if (jobFunc) jobFunc.style.display = showBiz ? 'none' : '';
    });
    /* 默认显示商业地产面板（还原真机） */
    const job = document.getElementById('xuziran_panel_job');
    const jobFunc = document.querySelector('.xuziran_job_func');
    if (job) job.style.display = 'none';
    if (jobFunc) jobFunc.style.display = 'none';
  }

  /* ---------- 猜你喜欢：接口渲染双列卡片（数据驱动） ---------- */
  function guessCard(p) {
    return `
      <a class="xuziran_guess_card" href="detail.html?id=${p.uid}">
        <div class="xuziran_guess_cover">
          <img src="${p.image}" alt="${p.title}" loading="lazy">
          <span class="xuziran_guess_tag">${p.catName}</span>
        </div>
        <div class="xuziran_guess_title">${p.title}</div>
        <div class="xuziran_guess_price">${p.price}</div>
      </a>`;
  }
  const guessGrid = document.getElementById('xuziran_guess_grid');
  if (guessGrid) {
    xzrApi.getPostList({ page: 1, size: 6 }).then(res => {
      guessGrid.innerHTML = res.code === 0 && res.data.list.length
        ? res.data.list.map(guessCard).join('')
        : '<div class="xuziran_empty" style="grid-column:1/-1">暂无推荐</div>';
    });
    /* tab切换（JS效果：选项卡） */
    document.getElementById('xuziran_guess_tabs').addEventListener('click', e => {
      const tab = e.target.closest('.xuziran_guess_tab');
      if (!tab) return;
      document.querySelectorAll('.xuziran_guess_tab').forEach(t => t.classList.remove('xuziran_active'));
      tab.classList.add('xuziran_active');
      guessGrid.style.opacity = '0.4';
      xzrApi.getPostList({ page: 1, size: 6 }).then(res => {
        guessGrid.innerHTML = res.code === 0 ? res.data.list.map(guessCard).join('') : '';
        guessGrid.style.opacity = '1';
      });
    });
  }

  refresh();
})();

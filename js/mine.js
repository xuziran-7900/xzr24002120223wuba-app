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
    /* 未登录：整页只显示"去登录"空状态，不显示头像/昵称/钱包等任何内容 */
    const content = document.getElementById('xuziran_mine_content');
    const guest = document.getElementById('xuziran_mine_guest');
    if (content && guest) {
      content.style.display = logged ? '' : 'none';
      guest.style.display = logged ? 'none' : '';
    }
    if (nameEl) {
      if (logged) {
        nameEl.textContent = user.nickname;
        /* 已登录后隐藏"去实名认证"入口 */
        const realBtn = document.querySelector('.xuziran_realname_btn');
        if (realBtn) realBtn.style.display = 'none';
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

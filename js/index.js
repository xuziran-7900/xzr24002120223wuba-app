/* ============================================
 * index.js · 徐子然 24002120223
 * 首页：搜索历史、金刚区、信息流、城市选择、签到
 * ============================================ */
(function () {
  const $ = (s) => document.querySelector(s);

  /* ---------- 1. 城市选择 ---------- */
  const cityBtn = $('#xuziran_city_btn');
  const cityName = $('#xuziran_city_name');
  const cityPanel = xuziranInitCityPanel(c => { cityName.textContent = c; xuziranToast('已切换到 ' + c); });
  cityBtn.addEventListener('click', cityPanel.open);

  /* ---------- 2. 签到按钮 ---------- */
  $('#xuziran_sign_btn').addEventListener('click', () => xuziranToast('签到成功 +5积分'));
  $('#xuziran_avatar_btn').addEventListener('click', () => location.href = 'mine.html');

  /* ---------- 3. 搜索框聚焦 + 历史 ---------- */
  const box = $('#xuziran_searchbox');
  const input = $('#xuziran_search_input');
  const historyBox = $('#xuziran_history');
  const historyTags = $('#xuziran_history_tags');
  const historyClear = $('#xuziran_history_clear');

  function renderHistory() {
    let h = [];
    try { h = JSON.parse(localStorage.getItem('xuziran_search_hist') || '[]'); } catch (e) {}
    historyTags.innerHTML = '';
    if (!h.length) { historyBox.style.display = 'none'; return; }
    historyBox.style.display = 'block';
    h.slice(0, 10).forEach(word => {
      const s = document.createElement('span');
      s.textContent = word;
      s.addEventListener('click', () => { input.value = word; doSearch(); });
      historyTags.appendChild(s);
    });
  }
  input.addEventListener('focus', () => { box.style.background = '#fff'; box.style.boxShadow = '0 0 0 2px #ff6600'; renderHistory(); });
  input.addEventListener('blur', () => {
    box.style.background = ''; box.style.boxShadow = '';
    setTimeout(() => { historyBox.style.display = 'none'; }, 200);
  });
  historyClear.addEventListener('click', () => {
    localStorage.removeItem('xuziran_search_hist'); renderHistory();
  });
  input.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });
  function doSearch() {
    const w = input.value.trim();
    if (!w) return;
    let h = JSON.parse(localStorage.getItem('xuziran_search_hist') || '[]');
    h = [w, ...h.filter(x => x !== w)].slice(0, 10);
    localStorage.setItem('xuziran_search_hist', JSON.stringify(h));
    location.href = 'list.html?kw=' + encodeURIComponent(w);
  }

  /* ---------- 4. 金刚区 ---------- */
  async function loadKingkong() {
    try {
      const data = await xuziranFetchJSON('data/categories.json');
      const box = $('#xuziran_kingkong');
      box.innerHTML = data.kingkong.map(c => `
        <a class="xuziran_kingkong_item" href="${c.id === 'more' ? 'category.html' : 'list.html?cat=' + c.id}">
          <div class="xuziran_kingkong_icon" style="background:${c.color}">${xuziranIcon(c.icon)}</div>
          <div class="xuziran_kingkong_name">${c.name}</div>
        </a>`).join('');
    } catch (e) { console.warn('kingkong load fail', e); }
  }

  /* ---------- 5. 信息流 ---------- */
  async function loadFeed() {
    try {
      const list = await xuziranFetchJSON('data/posts.json');
      const feed = $('#xuziran_feed');
      feed.innerHTML = list.map(xuziranRenderFeedItem).join('');
    } catch (e) {
      $('#xuziran_feed').innerHTML = '<div class="xuziran_empty">加载失败，请刷新重试</div>';
    }
  }

  loadKingkong();
  loadFeed();
})();

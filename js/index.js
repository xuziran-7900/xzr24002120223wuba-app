/* ============================================
 * index.js · 徐子然 24002120223
 * 首页：搜索历史、金刚区、双列卡片信息流、城市选择
 * ============================================ */
(function () {
  const $ = (s) => document.querySelector(s);

  /* ---------- 1. 城市选择 ---------- */
  const cityBtn = $('#xuziran_city_btn');
  const cityName = $('#xuziran_city_name');
  const cityPanel = xuziranInitCityPanel(c => { cityName.textContent = c; xuziranToast('已切换到 ' + c); });
  cityBtn.addEventListener('click', cityPanel.open);

  /* ---------- 2. 搜索 ---------- */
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
  input.addEventListener('focus', () => { renderHistory(); });
  input.addEventListener('blur', () => { setTimeout(() => { historyBox.style.display = 'none'; }, 200); });
  historyClear.addEventListener('click', () => {
    localStorage.removeItem('xuziran_search_hist'); renderHistory();
  });
  input.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });
  $('#xuziran_search_btn').addEventListener('click', doSearch);
  function doSearch() {
    const w = input.value.trim();
    if (!w) return;
    let h = JSON.parse(localStorage.getItem('xuziran_search_hist') || '[]');
    h = [w, ...h.filter(x => x !== w)].slice(0, 10);
    localStorage.setItem('xuziran_search_hist', JSON.stringify(h));
    location.href = 'list.html?kw=' + encodeURIComponent(w);
  }

  /* ---------- 3. 金刚区 ---------- */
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

  /* ---------- 4. 双列卡片信息流 ---------- */
  function renderPostCard(p) {
    return `
      <a class="xuziran_post_card" href="detail.html?id=${p.id}">
        <div class="xuziran_post_cover">
          <img src="images/post-${p.id}.jpg" alt="${p.title}" loading="lazy">
          <span class="xuziran_post_tag">${p.catName || '租房'}</span>
        </div>
        <div class="xuziran_post_body">
          <div class="xuziran_post_title">${p.title}</div>
          <div class="xuziran_post_desc">${p.desc || ''}</div>
          <div class="xuziran_post_tags">
            ${(p.tags || []).slice(0, 3).map(t => `<span>${t}</span>`).join('')}
          </div>
          <div class="xuziran_post_price">${p.price.replace(/[^0-9]/g, '')}</div>
        </div>
      </a>`;
  }

  async function loadFeed() {
    try {
      let list = await xuziranFetchJSON('data/posts.json');
      list = xuziranFilterOffline(list);
      const feed = $('#xuziran_feed');
      feed.innerHTML = list.map(renderPostCard).join('');
    } catch (e) {
      $('#xuziran_feed').innerHTML = '<div class="xuziran_empty">加载失败，请刷新重试</div>';
    }
  }

  loadKingkong();
  loadFeed();
})();

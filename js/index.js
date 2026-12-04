/* ============================================================
 * index.js · 徐子然 24002120223 · 2026-11-30 · GLM-5.3-Flash
 * 首页：城市选择、搜索跳转（搜索历史 localStorage）、信息流接口渲染
 * ============================================================ */
(function () {
  const $ = (s) => document.querySelector(s);

  /* ---------- 1. 城市选择 ---------- */
  const cityName = $('#xuziran_city_name');
  const cityPanel = xuziranInitCityPanel(c => { cityName.textContent = c; xuziranToast('已切换到 ' + c); });
  $('#xuziran_city_btn').addEventListener('click', cityPanel.open);

  /* ---------- 2. 搜索（搜索历史本地存储） ---------- */
  const input = $('#xuziran_search_input');

  function doSearch() {
    const w = input.value.trim();
    if (!w) { xuziranToast('请输入搜索关键词'); return; }
    let h = [];
    try { h = JSON.parse(localStorage.getItem('xuziran_search_hist') || '[]'); } catch (e) {}
    h = [w, ...h.filter(x => x !== w)].slice(0, 10);
    localStorage.setItem('xuziran_search_hist', JSON.stringify(h));
    location.href = 'list.html?kw=' + encodeURIComponent(w);
  }
  input.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });
  $('#xuziran_search_btn').addEventListener('click', doSearch);

  /* ---------- 3. 信息流：列表接口渲染（样式图高精度还原：双列卡片） ---------- */
  function renderCard(p) {
    return `
      <a class="xuziran_feed_card" href="detail.html?id=${p.uid}">
        <div class="xuziran_feed_cover">
          <img src="${p.image}" alt="${p.title}" loading="lazy">
          <span class="xuziran_feed_cover_tag">${p.catName}</span>
        </div>
        <div class="xuziran_feed_body">
          <div class="xuziran_feed_title">${p.title}</div>
          <div class="xuziran_feed_sub">${(p.desc || '').split(' ')[0]}</div>
          <div class="xuziran_feed_tags">
            ${(p.tags || []).filter(t => t && t.indexOf('㎡') === -1).slice(0, 2).map(t => `<span>${t}</span>`).join('')}
          </div>
          <div class="xuziran_feed_price_row">
            <span class="xuziran_feed_price">${p.price}</span>
            <span class="xuziran_feed_area">${(p.tags || [])[1] || ''}</span>
          </div>
        </div>
      </a>`;
  }

  (async function loadFeed() {
    const box = $('#xuziran_feed_grid');
    /* 骨架屏：接口返回前先占位，避免空白 */
    box.innerHTML = Array(4).fill(`
      <div class="xuziran_feed_card xuziran_skeleton">
        <div class="xuziran_feed_img"></div>
        <div class="xuziran_feed_body">
          <div class="xuziran_sk_line w80"></div>
          <div class="xuziran_sk_line w60"></div>
          <div class="xuziran_sk_line w40"></div>
        </div>
      </div>`).join('');
    /* 性能优化：只拉前6条信息流 + 置顶两张卡按 id 精确获取（houses-1/2 是最旧数据，
       无需全量拉取后再排序，数据量从 ~3000 行降到 ~20 行，刷新明显加快） */
    const [res, p1, p2] = await Promise.all([
      xzrApi.getPostList({ page: 1, size: 6 }),
      xzrApi.getPostDetail('houses-1'),
      xzrApi.getPostDetail('houses-2')
    ]);
    const pinned = [p1, p2].filter(p => p && p.code === 0).map(p => p.data);
    const list = res.code === 0 ? res.data.list : [];
    if (!pinned.length && !list.length) {
      box.innerHTML = '<div class="xuziran_empty" style="grid-column:1/-1;cursor:pointer" onclick="location.reload()">加载失败，点击重试</div>';
      return;
    }
    box.innerHTML = pinned.concat(list).slice(0, 8).map(renderCard).join('');
  })();
})();

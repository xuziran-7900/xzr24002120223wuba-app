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

  /* ---------- 3. 信息流：列表接口渲染（瀑布流双列：左右列独立流动，高度参差，与样式图一致） ---------- */
  /* 图片高度档位（对齐样式图：吉他竖图加高、足球场横图压扁，其余正方形） */
  const COVER_CLS = { 'secondhand-5': 'xzr_h_tall', 'secondhand-4': 'xzr_h_short' };
  const EST_H = { 'secondhand-5': 322, 'secondhand-4': 220, __default: 264 };
  /* 标签定制（样式图：旺铺卡=临街/百货超市，餐饮铺卡=餐饮美食），其余取标签并去重 */
  const CHIPS = { 'houses-1': ['临街', '百货超市'], 'houses-2': ['餐饮美食'] };
  function renderCard(p) {
    const sub = (p.desc || '').split(' ')[0];
    const chips = CHIPS[p.uid] || (p.tags || []).filter(t => t && t.indexOf('㎡') === -1 && t !== sub).slice(0, 2);
    return `
      <a class="xuziran_feed_card" href="detail.html?id=${p.uid}">
        <div class="xuziran_feed_cover ${COVER_CLS[p.uid] || ''}">
          <img src="${p.image}" alt="${p.title}" loading="lazy">
          <span class="xuziran_feed_cover_tag">${p.catName}</span>
        </div>
        <div class="xuziran_feed_body">
          <div class="xuziran_feed_title">${p.title}</div>
          <div class="xuziran_feed_sub">${sub}</div>
          <div class="xuziran_feed_tags">
            ${chips.map(t => `<span>${t}</span>`).join('')}
          </div>
          <div class="xuziran_feed_price_row">
            <span class="xuziran_feed_price">${p.price}</span>
            <span class="xuziran_feed_area">${(p.tags || [])[1] || ''}</span>
          </div>
        </div>
      </a>`;
  }
  /* 瀑布流分列：每张卡放入当前较矮的一列（同高取左列），顺序与样式图一致 */
  function masonry(items) {
    const cols = [[], []], hs = [0, 0];
    items.forEach(p => {
      const h = EST_H[p.uid] || EST_H.__default;
      const i = hs[0] <= hs[1] ? 0 : 1;
      cols[i].push(p); hs[i] += h + 9;
    });
    return `<div class="xuziran_feed_col">${cols[0].map(renderCard).join('')}</div>` +
           `<div class="xuziran_feed_col">${cols[1].map(renderCard).join('')}</div>`;
  }

  (async function loadFeed() {
    const box = $('#xuziran_feed_grid');
    /* 骨架屏：接口返回前先占位，避免空白（瀑布流两列各两张） */
    const sk = `<div class="xuziran_feed_card xuziran_skeleton">
        <div class="xuziran_feed_img"></div>
        <div class="xuziran_feed_body">
          <div class="xuziran_sk_line w80"></div>
          <div class="xuziran_sk_line w60"></div>
          <div class="xuziran_sk_line w40"></div>
        </div>
      </div>`;
    box.innerHTML = `<div class="xuziran_feed_col">${sk}${sk}</div><div class="xuziran_feed_col">${sk}${sk}</div>`;
    /* 性能优化：样式图前5张卡按 id 精确获取（旺铺/餐饮铺/吉他/足球场/商超理货员），
       其余按列表接口取20条接在后面，无需全量拉取，数据量从 ~3000 行降到 ~25 行 */
    const [res, p1, p2, p3, p4, p5] = await Promise.all([
      xzrApi.getPostList({ page: 1, size: 20 }),
      xzrApi.getPostDetail('houses-1'),
      xzrApi.getPostDetail('houses-2'),
      xzrApi.getPostDetail('secondhand-5'),
      xzrApi.getPostDetail('secondhand-4'),
      xzrApi.getPostDetail('jobs-1')
    ]);
    const special = [p1, p2, p3, p4, p5].filter(p => p && p.code === 0).map(p => p.data);
    const list = res.code === 0 ? res.data.list : [];
    if (!special.length && !list.length) {
      box.innerHTML = '<div class="xuziran_empty" style="grid-column:1/-1;cursor:pointer" onclick="location.reload()">加载失败，点击重试</div>';
      return;
    }
    /* 样式图信息流顺序固定：旺铺卡→餐饮铺卡→吉他卡(高)→足球场卡(矮)→商超理货员卡，其余按接口顺序接在后面 */
    const firstUids = ['houses-1', 'houses-2', 'secondhand-5', 'secondhand-4', 'jobs-1'];
    const byUid = {};
    special.concat(list).forEach(p => { if (p && !byUid[p.uid]) byUid[p.uid] = p; });
    const ordered = firstUids.map(u => byUid[u]).filter(Boolean);
    Object.keys(byUid).forEach(u => { if (firstUids.indexOf(u) === -1) ordered.push(byUid[u]); });
    box.innerHTML = masonry(ordered.slice(0, 8));
  })();
})();

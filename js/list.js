/* ============================================
 * list.js · 徐子然 24002120223
 * 列表页：根据 cat/kw 过滤，支持排序，双列卡片
 * ============================================ */
(function () {
  const params = new URLSearchParams(location.search);
  const cat = params.get('cat') || '';
  const kw = params.get('kw') || '';
  document.getElementById('xuziran_list_kw').value = kw;

  let allPosts = [];
  let sort = 'default';

  function priceOf(p) {
    const m = String(p.price).match(/[\d.]+/);
    return m ? parseFloat(m[0]) : 0;
  }
  function filtered() {
    let list = allPosts.slice();
    if (cat) list = list.filter(p => p.cat === cat);
    if (kw) list = list.filter(p => p.title.includes(kw) || p.desc.includes(kw));
    if (sort === 'price_asc') list.sort((a, b) => priceOf(a) - priceOf(b));
    else if (sort === 'price_desc') list.sort((a, b) => priceOf(b) - priceOf(a));
    else if (sort === 'new') list.reverse();
    return list;
  }
  function renderCard(p) {
    return `
      <a class="xuziran_post_card" href="detail.html?id=${p.id}">
        <div class="xuziran_post_cover">
          <img src="images/post-${p.id}.jpg" alt="${p.title}" loading="lazy">
          <span class="xuziran_post_tag">${p.catName || '本地'}</span>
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
  function render() {
    const list = filtered();
    const box = document.getElementById('xuziran_list');
    const empty = document.getElementById('xuziran_list_empty');
    if (!list.length) { box.innerHTML = ''; empty.style.display = 'block'; return; }
    empty.style.display = 'none';
    box.innerHTML = list.map(renderCard).join('');
  }

  document.getElementById('xuziran_filter').addEventListener('click', e => {
    const it = e.target.closest('.xuziran_filter_item');
    if (!it) return;
    document.querySelectorAll('.xuziran_filter_item').forEach(x => x.classList.remove('xuziran_active'));
    it.classList.add('xuziran_active');
    sort = it.dataset.sort;
    render();
  });

  document.getElementById('xuziran_list_kw').addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const v = e.target.value.trim();
      location.href = 'list.html?kw=' + encodeURIComponent(v);
    }
  });

  xuziranFetchJSON('data/posts.json').then(list => { allPosts = xuziranFilterOffline(list); render(); });
})();

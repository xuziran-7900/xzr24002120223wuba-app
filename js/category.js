/* ============================================
 * category.js · 徐子然 24002120223
 * 分类页：左右联动
 * ============================================ */
(async function () {
  const sideBox = document.getElementById('xuziran_cat_side');
  const mainBox = document.getElementById('xuziran_cat_main');
  const data = await xuziranFetchJSON('data/categories.json');

  function renderSide(activeId) {
    sideBox.innerHTML = data.side.map(s =>
      `<div class="xuziran_cat_side_item ${s.id === activeId ? 'xuziran_active' : ''}" data-id="${s.id}">${s.name}</div>`
    ).join('');
  }
  function renderMain(id) {
    const subs = data.sub[id] || [];
    const name = (data.side.find(s => s.id === id) || {}).name || '';
    mainBox.innerHTML = `
      <h4>${name} · 全部子类</h4>
      <div class="xuziran_cat_grid">
        <a href="list.html?cat=${id}">全部${name}</a>
        ${subs.map(s => `<a href="list.html?cat=${id}&sub=${encodeURIComponent(s)}">${s}</a>`).join('')}
      </div>`;
  }
  function switchTo(id) { renderSide(id); renderMain(id); }

  sideBox.addEventListener('click', e => {
    const item = e.target.closest('.xuziran_cat_side_item');
    if (item) switchTo(item.dataset.id);
  });

  switchTo(data.side[0].id);
})();

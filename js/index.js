/* ============================================
 * index.js · 徐子然 24002120223
 * 首页：banner 轮播、金刚区、信息流、搜索历史、城市选择
 * ============================================ */
(function () {
  const $ = (s) => document.querySelector(s);

  /* ---------- 1. 城市选择 ---------- */
  const cityBtn = $('#xuziran_city_btn');
  const cityName = $('#xuziran_city_name');
  const cityPanel = xuziranInitCityPanel(c => { cityName.textContent = c; xuziranToast('已切换到 ' + c); });
  cityBtn.addEventListener('click', cityPanel.open);

  /* ---------- 2. 搜索框聚焦 + 历史 ---------- */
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
  input.addEventListener('focus', () => { box.classList.add('xuziran_focus'); renderHistory(); });
  input.addEventListener('blur', () => {
    box.classList.remove('xuziran_focus');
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

  /* ---------- 3. Banner 轮播 ---------- */
  async function loadBanners() {
    try {
      const list = await xuziranFetchJSON('data/banners.json');
      const track = $('#xuziran_banner_track');
      const dots = $('#xuziran_banner_dots');
      track.innerHTML = list.map(b =>
        `<a href="${b.link}"><img src="${b.img}" alt="${b.title}"></a>`).join('');
      dots.innerHTML = list.map((_, i) => `<i data-i="${i}" class="${i === 0 ? 'xuziran_active' : ''}"></i>`).join('');

      let idx = 0;
      const total = list.length;
      function go(i) {
        idx = (i + total) % total;
        track.style.transform = `translateX(-${idx * 100}%)`;
        dots.querySelectorAll('i').forEach((d, k) => d.classList.toggle('xuziran_active', k === idx));
      }
      setInterval(() => go(idx + 1), 3000);

      // 触摸滑动
      let startX = 0;
      track.addEventListener('touchstart', e => startX = e.touches[0].clientX, { passive: true });
      track.addEventListener('touchend', e => {
        const dx = e.changedTouches[0].clientX - startX;
        if (dx > 40) go(idx - 1);
        else if (dx < -40) go(idx + 1);
      });
    } catch (e) { console.warn('banner load fail', e); }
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

  loadBanners();
  loadKingkong();
  loadFeed();
})();

/* ============================================================
 * list.js · 徐子然 24002120223 · 2026-11-30 · GLM-5.3-Flash
 * 列表页：URL传参 cat/kw → 列表/搜索接口，分页加载，排序选项卡
 * 招聘类目用职位卡片样式（还原58找工作页），其余用双列卡片
 * ============================================================ */
(function () {
  const params = new URLSearchParams(location.search);
  const cat = params.get('cat') || '';
  let kw = params.get('kw') || '';
  let sort = 'default';
  let page = 1;
  const SIZE = 10;
  let allPosts = [];

  const isJobCat = ['job', 'part', 'store', 'food'].includes(cat);

  /* 找工作模式：标题行/搜索行/横幅/chips，隐藏通用搜索与右侧占位 */
  if (isJobCat) {
    document.getElementById('xuziran_list_page').classList.add('xuziran_jobmode');
    document.getElementById('xuziran_job_navtitle').style.display = 'flex';
    document.getElementById('xuziran_job_searchrow').style.display = 'block';
    document.getElementById('xuziran_job_recruit').style.display = 'flex';
    document.getElementById('xuziran_nav_spacer').style.display = 'none';
    document.getElementById('xuziran_norm_searchrow').style.display = 'none';
    document.getElementById('xuziran_job_banner').style.display = 'flex';
    document.getElementById('xuziran_job_toolbar').style.display = 'block';
    document.getElementById('xuziran_filter').style.display = 'none';
    document.title = '找工作 - 58同城 - 徐子然 24002120223';
    /* 职位chips排序（JS效果：选项卡） */
    document.getElementById('xuziran_job_chips').addEventListener('click', e => {
      const chip = e.target.closest('.xuziran_jchip');
      if (!chip) return;
      document.querySelectorAll('.xuziran_jchip').forEach(c => c.classList.remove('xuziran_active'));
      chip.classList.add('xuziran_active');
      sort = chip.dataset.sort;
      page = 1;
      render(false);
    });
  }
  const kwInput = document.getElementById('xuziran_list_kw');
  kwInput.value = kw;
  const normKw = document.getElementById('xuziran_norm_kw');
  if (normKw) normKw.value = kw;
  if (kw && !isJobCat) document.title = kw + ' - 58同城 - 徐子然 24002120223';

  function priceOf(p) {
    const m = String(p.price).match(/[\d.]+/);
    return m ? parseFloat(m[0]) : 0;
  }
  function sorted(list) {
    const arr = list.slice();
    if (sort === 'price_asc') arr.sort((a, b) => priceOf(a) - priceOf(b));
    else if (sort === 'price_desc') arr.sort((a, b) => priceOf(b) - priceOf(a));
    else if (sort === 'new') arr.sort((a, b) => new Date(b.time) - new Date(a.time));
    return arr;
  }

  /* ---------- 职位卡片（按58找工作真机1:1还原） ---------- */
  function jobCard(p, i) {
    const hr = (p.contact || '招聘者').split(/\s+/);
    const hrName = hr[0] || '招聘者';
    const actives = ['近期活跃', '今日活跃', '今日活跃'];
    const active = actives[i % actives.length];
    const company = p.company || (p.tags || []).join('·') || '招聘企业';
    const catName = (p.tags && p.tags[0]) || p.catName || '店员/营业员';
    const welfares = ['做六休一', '包吃包住', '商场', '月结薪资', '医药'];
    const welfare = welfares[i % welfares.length];
    const famous = i % 3 === 2 ? '<em class="xuziran_jc_famous">名企优岗</em>' : '';
    return `
      <a class="xuziran_job_card" href="detail.html?id=${p.uid}">
        <div class="xuziran_jc_top">
          <div class="xuziran_jc_title">${famous}${p.title}</div>
          <div class="xuziran_jc_salary">${p.price}</div>
        </div>
        <div class="xuziran_jc_company">${catName}·${company}</div>
        <div class="xuziran_jc_midrow">
          <div class="xuziran_jc_tags">
            <span class="xuziran_jc_tag_hot"><i>今</i>五险一金</span>
            <span>${welfare}</span>
          </div>
          <button class="xuziran_jc_apply" type="button">申请</button>
        </div>
        <div class="xuziran_jc_slogan">无需经验可入职，放心投递</div>
        <div class="xuziran_jc_footer">
          <div class="xuziran_jc_hr">
            <span class="xuziran_jc_hrimg">
              <svg viewBox="0 0 24 24" fill="#fff"><circle cx="12" cy="9" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5z"/></svg>
            </span>
            <div class="xuziran_jc_hrinfo">
              <div class="xuziran_jc_hrname">${hrName}</div>
              <div class="xuziran_jc_hract">${active}</div>
            </div>
          </div>
          <span class="xuziran_jc_dist">${p.location} <i class="xuziran_jc_close">×</i></span>
        </div>
      </a>`;
  }

  /* ---------- 通用双列卡片 ---------- */
  function normalCard(p) {
    return `
      <a class="xuziran_post_card" href="detail.html?id=${p.uid}">
        <div class="xuziran_post_cover">
          <img src="${p.image}" alt="${p.title}" loading="lazy">
          <span class="xuziran_post_tag">${p.catName}</span>
        </div>
        <div class="xuziran_post_body">
          <div class="xuziran_post_title">${p.title}</div>
          <div class="xuziran_post_desc">${p.desc || ''}</div>
          <div class="xuziran_post_tags">
            ${(p.tags || []).slice(0, 3).map(t => `<span>${t}</span>`).join('')}
          </div>
          <div class="xuziran_post_price">${p.price}</div>
        </div>
      </a>`;
  }

  const listEl = document.getElementById('xuziran_list');
  const moreBtn = document.getElementById('xuziran_list_more');

  function render(append) {
    const shown = sorted(allPosts).slice(0, page * SIZE);
    listEl.className = isJobCat ? 'xuziran_job_list' : 'xuziran_feed_grid';
    listEl.innerHTML = shown.map(isJobCat ? jobCard : normalCard).join('');
    moreBtn.style.display = shown.length < allPosts.length ? 'block' : 'none';
    const emptyEl = document.getElementById('xuziran_list_empty');
    emptyEl.style.display = allPosts.length ? 'none' : 'block';
    /* 搜索无结果时在空状态下方展示"为你推荐"（还原真实58：搜不到也给内容看） */
    if (!allPosts.length && kw) {
      xzrApi.getPostList({ page: 1, size: 4 }).then(res => {
        if (res.code === 0 && res.data.list.length) {
          listEl.className = 'xuziran_feed_grid';
          listEl.innerHTML = '<div class="xuziran_rec_title">为你推荐</div>' +
            res.data.list.map(normalCard).join('');
        }
      });
    }
  }

  /* 排序选项卡 */
  document.getElementById('xuziran_filter').addEventListener('click', e => {
    const it = e.target.closest('.xuziran_filter_item');
    if (!it) return;
    document.querySelectorAll('.xuziran_filter_item').forEach(x => x.classList.remove('xuziran_active'));
    it.classList.add('xuziran_active');
    sort = it.dataset.sort;
    page = 1;
    render(false);
  });

  /* 关键词搜索：回车/搜索按钮重新请求搜索接口 */
  async function doSearch(value) {
    kw = (value || kwInput.value || normKw.value || '').trim();
    page = 1;
    const res = kw ? await xzrApi.searchPosts(kw, 1, 1000) : await xzrApi.getPostList({ cat: cat, page: 1, size: 1000 });
    allPosts = res.code === 0 ? res.data.list : [];
    render(false);
    if (kw) {
      let h = [];
      try { h = JSON.parse(localStorage.getItem('xuziran_search_hist') || '[]'); } catch (err) {}
      h = [kw, ...h.filter(x => x !== kw)].slice(0, 10);
      localStorage.setItem('xuziran_search_hist', JSON.stringify(h));
    }
  }
  kwInput.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(e.target.value); });
  const jobBtn = document.getElementById('xuziran_job_searchbtn');
  if (jobBtn) jobBtn.addEventListener('click', () => doSearch());
  if (normKw) normKw.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(e.target.value); });

  /* 分页：加载更多 */
  moreBtn.addEventListener('click', () => { page++; render(true); });

  /* 首次加载 */
  (async function init() {
    const res = kw
      ? await xzrApi.searchPosts(kw, 1, 1000)
      : await xzrApi.getPostList({ cat: cat, page: 1, size: 1000 });
    allPosts = res.code === 0 ? res.data.list : [];
    render(false);
  })();
})();

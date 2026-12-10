/* ============================================================
 * list.js · 徐子然 24002120223 · 2026-12-10 · GLM-5.3-Flash
 * 列表页：URL传参 cat/kw → 列表/搜索接口，分页加载，排序选项卡
 * 招聘类目用职位卡片样式（还原58找工作页）；
 * 关键词搜索用搜索结果页样式（按 IMG_2370 真机 1:1 还原：橙框搜索头 + 全部/找工作/二手房 tab + 职位卡/二手房分组）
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
  /* 普通分类列表页已下线（仅保留找工作与搜索两种形态）：非职位类目直接回首页 */
  if (cat && !isJobCat) { location.replace('index.html'); return; }
  /* 搜索结果模式：带 kw 且非职位类目（首页搜索进来就是这个形态） */
  const isSearchMode = !!kw && !isJobCat;
  let sTab = 'all'; /* 全部 all / 找工作 job / 二手房 house */

  function setDisplay(id, show, flex) {
    const el = document.getElementById(id);
    if (el) el.style.display = show ? (flex || 'block') : 'none';
  }

  /* 搜索模式：隐藏默认导航/筛选/底部tabbar/页脚，显示橙框搜索头与三个tab */
  if (isSearchMode) {
    setDisplay('xuziran_norm_searchrow', false);
    setDisplay('xuziran_filter', false);
    setDisplay('xuziran_s_navrow', true, 'flex');
    setDisplay('xuziran_s_tabs', true, 'flex');
    document.querySelector('.xuziran_nav').style.display = 'none';
    document.getElementById('xuziran_s_kw').value = kw;
    document.title = kw + ' - 58同城 - 徐子然 24002120223';
    const css = document.createElement('style');
    css.textContent = '.xuziran_tabbar,.xuziran_footer{display:none!important}';
    document.head.appendChild(css);
  }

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

  /* ---------- 搜索模式：职位卡（按 IMG_2370 真机 1:1 还原：文案/热标/头像/徽章/标签组逐项对齐） ---------- */
  function sJobCard(p, i) {
    const hrName = (p.contact || '招聘者').split(/\s+/)[0] || '招聘者';
    const catName = (p.tags && p.tags[0]) || p.catName || '职位';
    const company = (p.tags && p.tags[1]) || catName;
    const salary = String(p.price).replace('/月', '');
    /* 参考图标签组：卡1 今五险一金+4项、卡2 2项、卡3 周末双休 */
    const tagSets = [
      ['饭补', '加班补助', '交通补助', '包吃'],
      ['饭补', '交通补助'],
      ['周末双休']
    ];
    const tags = tagSets[i % 3];
    const hot = i % 3 === 0 ? '<span class="xuziran_sj_tag_hot">今五险一金</span>' : '';
    /* 头像三变体：卡1 灰底默认人形、卡2 蓝底公司简称文字Logo、卡3 真人照片 */
    const avatar = i % 3 === 0
      ? '<span class="xuziran_sj_avatar xuziran_sj_defava"><svg viewBox="0 0 24 24" width="24" height="24" fill="#c9cdd4"><circle cx="12" cy="8.2" r="4.2"/><path d="M4 20.5c0-4 3.6-6.3 8-6.3s8 2.3 8 6.3v.5H4z"/></svg></span>'
      : i % 3 === 1
        ? '<span class="xuziran_sj_avatar xuziran_sj_textava">' + (company || '58').replace(/^大连/, '').slice(0, 3) + '</span>'
        : '<img class="xuziran_sj_avatar" src="images/avatars/avatar-' + ((i % 8) + 1) + '.jpg" alt="">';
    const badge = i % 3 === 0 ? '<em class="xuziran_sj_badge member">会员</em>' : '<em class="xuziran_sj_badge verify">验真</em>';
    const years = i % 3 !== 0 ? '<em class="xuziran_sj_years">入驻6年</em>' : '';
    const low = i % 3 === 0 ? '<div class="xuziran_sj_low"><i>符</i>低门槛职位，不要错过</div>' : '';
    return `
      <a class="xuziran_sj_card" href="detail.html?id=${p.uid}">
        <div class="xuziran_sj_top">
          <div class="xuziran_sj_title">${p.title}</div>
          <div class="xuziran_sj_loc">${p.location}</div>
        </div>
        <div class="xuziran_sj_salary">${salary}<span>· ${catName}</span></div>
        <div class="xuziran_sj_tags">
          ${hot}
          ${tags.map(t => `<span>${t}</span>`).join('')}
        </div>
        <div class="xuziran_sj_foot">
          ${avatar}
          <div class="xuziran_sj_hrinfo">
            <div class="xuziran_sj_hrname">${hrName}</div>
            <div class="xuziran_sj_company">${company} ${badge} ${years}</div>
          </div>
          <button class="xuziran_sj_apply" type="button">申请</button>
        </div>
        ${low}
      </a>`;
  }

  /* ---------- 搜索模式：二手房/闲置房源行卡（左图右文，按 IMG_2370） ---------- */
  function sHouseRow(p) {
    const meta = ((p.tags || []).filter(Boolean).join('·')) + '·' + p.location;
    return `
      <a class="xuziran_sh_row" href="detail.html?id=${p.uid}">
        <img class="xuziran_sh_img" src="${p.image}" alt="${p.title}" loading="lazy">
        <div class="xuziran_sh_body">
          <div class="xuziran_sh_title">${p.title}</div>
          <div class="xuziran_sh_meta">${meta}</div>
          <div class="xuziran_sh_price">${p.price}</div>
        </div>
      </a>`;
  }

  /* ---------- 搜索模式：分组头（暖色渐变条 + 蓝色文档图标 + 更多白胶囊，按 IMG_2370） ---------- */
  function sSectionHead(title) {
    return `
      <div class="xuziran_sh_head">
        <span class="xuziran_sh_ico">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h7"/></svg>
        </span>
        <b>${title}</b>
        <span class="xuziran_sh_more">更多</span>
      </div>`;
  }

  /* ---------- 搜索模式渲染：按 tab 过滤 + 分组（全部=职位卡→二手房→二手闲置；按 id 升序，顺序与参考图一致） ---------- */
  function renderSearch() {
    const byId = (a, b) => (a.id - b.id);
    const jobs = allPosts.filter(p => String(p.uid).indexOf('jobs') === 0).sort(byId);
    const houses = allPosts.filter(p => String(p.uid).indexOf('houses') === 0).sort(byId);
    const goods = allPosts.filter(p => String(p.uid).indexOf('secondhand') === 0).sort(byId);
    let html = '';
    if (sTab === 'all' || sTab === 'job') html += jobs.map(sJobCard).join('');
    if (sTab === 'house') {
      html += houses.map(sHouseRow).join('');
    } else if (sTab === 'all') {
      if (houses.length) html += sSectionHead('二手房') + houses.map(sHouseRow).join('');
      if (goods.length) html += sSectionHead('二手闲置') + goods.map(sHouseRow).join('');
    }
    listEl.className = 'xuziran_s_result';
    listEl.innerHTML = html;
    const emptyEl = document.getElementById('xuziran_list_empty');
    emptyEl.style.display = html ? 'none' : 'block';
    /* 搜索无结果时保留"为你推荐"（还原真实58：搜不到也给内容看） */
    if (!allPosts.length && kw) {
      xzrApi.getPostList({ page: 1, size: 4 }).then(res => {
        if (res.code === 0 && res.data.list.length) {
          listEl.innerHTML = '<div class="xuziran_rec_title">为你推荐</div>' +
            res.data.list.map(normalCard).join('');
        }
      });
    }
  }

  /* 搜索结果 tab 切换（JS效果：选项卡） */
  document.getElementById('xuziran_s_tabs').addEventListener('click', e => {
    const tab = e.target.closest('.xuziran_s_tab');
    if (!tab) return;
    document.querySelectorAll('.xuziran_s_tab').forEach(t => t.classList.remove('xuziran_active'));
    tab.classList.add('xuziran_active');
    sTab = tab.dataset.tab;
    renderSearch();
  });

  function render(append) {
    if (isSearchMode) return renderSearch();
    const shown = sorted(allPosts);
    listEl.className = isJobCat ? 'xuziran_job_list' : 'xuziran_feed_grid';
    listEl.innerHTML = shown.map(isJobCat ? jobCard : normalCard).join('');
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

  /* 关键词搜索：回车/搜索按钮重新请求搜索接口（搜索模式用橙框输入） */
  const sKw = document.getElementById('xuziran_s_kw');
  async function doSearch(value) {
    kw = (value || kwInput.value || sKw.value || normKw.value || '').trim();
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
  if (sKw) sKw.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(e.target.value); });

  /* 首次加载 */
  (async function init() {
    const res = kw
      ? await xzrApi.searchPosts(kw, 1, 1000)
      : await xzrApi.getPostList({ cat: cat, page: 1, size: 1000 });
    allPosts = res.code === 0 ? res.data.list : [];
    render(false);
  })();
})();

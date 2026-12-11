/* ============================================
 * xuziran-common.js · 徐子然 24002120223 · 2026-11-30 · GLM-5.3-Flash
 * 公共脚本：图标库、底部 tabbar（中间发布）、toast、fetch、收藏、城市弹层
 * 注意：双击 index.html 即可直接打开（数据走 Supabase 云端接口，支持 file:// 协议）；start.command 为可选的本地服务器方式
 * ============================================ */

/* ---------- SVG 图标库 ---------- */
const XUZIRAN_ICONS = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1z"/></svg>',
  publish: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M5 12h14"/></svg>',
  category: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
  message: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a8 8 0 0 1-8 8H4l2-3.2A8 8 0 1 1 21 12z"/></svg>',
  mine: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 6l-6 6 6 6"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6l6 6-6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 13 4 4L19 7"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',
  minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a8 8 0 0 1-8 8H4l2-3.2A8 8 0 1 1 21 12z"/></svg>',
  collect: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l2.7 5.5 6 .9-4.3 4.2 1 6L12 16.8 6.6 19.6l1-6L3.3 9.4l6-.9z"/></svg>',
  collectFill: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1"><path d="M12 3l2.7 5.5 6 .9-4.3 4.2 1 6L12 16.8 6.6 19.6l1-6L3.3 9.4l6-.9z"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/></svg>',
  location: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s-7-7.5-7-12a7 7 0 0 1 14 0c0 4.5-7 12-7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  time: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7 7 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z"/></svg>',
  order: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9z"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l2.7 5.5 6 .9-4.3 4.2 1 6L12 16.8 6.6 19.6l1-6L3.3 9.4l6-.9z"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h4L20 8l-4-4L4 16z"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
  admin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/></svg>',
  empty: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 7h13v10H3zM16 10h4l1 3v4h-5"/><circle cx="7.5" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>',
  shop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l1-5h16l1 5M4 9v11h16V9M9 21v-6h6v6"/></svg>'
};

function xuziranIcon(name) { return XUZIRAN_ICONS[name] || ''; }

/* ---------- Toast ---------- */
function xuziranToast(msg) {
  let el = document.querySelector('.xuziran_toast');
  if (!el) {
    el = document.createElement('div');
    el.className = 'xuziran_toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('xuziran_show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('xuziran_show'), 1500);
}

/* ---------- fetch JSON ---------- */
async function xuziranFetchJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}

/* ---------- 收藏 ---------- */
function xuziranGetFavs() {
  try { return JSON.parse(localStorage.getItem('xuziran_favs') || '[]'); }
  catch (e) { return []; }
}
function xuziranIsFav(id) { return xuziranGetFavs().includes(id); }
function xuziranToggleFav(id) {
  let f = xuziranGetFavs();
  if (f.includes(id)) { f = f.filter(x => x !== id); xuziranToast('已取消收藏'); }
  else { f.push(id); xuziranToast('已收藏'); }
  localStorage.setItem('xuziran_favs', JSON.stringify(f));
  return f.includes(id);
}

/* ---------- 底部 TabBar（图标全部为本文件内手写的内联 SVG，无任何第三方字体/图标库） ---------- */
function xuziranRenderTabbar(active, messageUnread) {
  /* 底部导航图标（对齐真机）：推荐=橙红包袋+黄钉，社区=土星环星球，消息=笑脸气泡(红点)，我的=波浪圆角脸 */
  const ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none"><path d="M5 9.8 12 4l7 5.8V19a1.2 1.2 0 0 1-1.2 1.2H6.2A1.2 1.2 0 0 1 5 19z" fill="#ff552e"/><path d="M9.5 9V6.8A2.5 2.5 0 0 1 12 4.3h1" stroke="#ff552e" stroke-width="1.6" stroke-linecap="round"/><circle cx="17.2" cy="6.2" r="2.6" fill="#ffb400" stroke="#fff" stroke-width="1.2"/></svg>',
    community: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="5"/><ellipse cx="12" cy="12" rx="9.6" ry="3.4" transform="rotate(-20 12 12)"/><circle cx="9.8" cy="10.2" r=".9" fill="currentColor" stroke="none"/><circle cx="13.6" cy="13.8" r=".7" fill="currentColor" stroke="none"/></svg>',
    message: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M12 3.6a8.4 8.4 0 1 1-7.3 12.6L3.6 20l3.9-.7A8.4 8.4 0 0 1 12 3.6z"/><path d="M8.6 11.3c.9 1.5 2 2.3 3.4 2.3s2.5-.8 3.4-2.3"/></svg>',
    mine: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.8c3 0 6.8-.3 7.8 1.2 1.1 1.7.9 4.3.9 7s.2 5.3-.9 7c-1 1.5-4.8 1.2-7.8 1.2s-6.8.3-7.8-1.2c-1.1-1.7-.9-4.3-.9-7s-.2-5.3.9-7C5.2 3.5 9 3.8 12 3.8z"/><circle cx="9.2" cy="10.6" r="1" fill="currentColor" stroke="none"/><circle cx="14.8" cy="10.6" r="1" fill="currentColor" stroke="none"/></svg>'
  };
  const items = [
    { key: 'index',    label: '推荐',   icon: ICONS.home,      href: 'index.html' },
    { key: 'category', label: '社区',   icon: ICONS.community, href: 'category.html' },
    { key: 'publish',  label: '发布',   publish: true,          href: 'javascript:void(0)' },
    { key: 'message',   label: '消息',   icon: ICONS.message,   href: 'message.html', badge: 'hi' },
    { key: 'mine',      label: '我的',   icon: ICONS.mine,      href: 'mine.html' }
  ];
  /* 未登录时最后一个tab按真机显示为"未登录"（还原IMG_2292参考图） */
  let notLogged = false;
  try { notLogged = !localStorage.getItem('xzr_token'); } catch (e) {}
  const items2 = items.map(it => (notLogged && it.key === 'mine') ? Object.assign({}, it, { label: '未登录' }) : it);
  const html = items2.map(it => {
    if (it.publish) {
      /* 发布按钮：仅还原 58 样式，纯展示不可点（点击无反应） */
      const inner = active === 'category'
        ? `<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M4 8h3l2-2.5h6L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.2"/></svg><i>全能发</i>`
        : it.label;
      return `<div class="xuziran_tabbar_publish">
        <span class="xuziran_publish_btn" aria-label="${it.label}">${inner}</span>
      </div>`;
    }
    /* 消息tab固定显示红色 hi 气泡（还原参考图） */
    return `<a class="xuziran_tabbar_item ${it.key === active ? 'xuziran_active' : ''}" href="${it.href}" data-key="${it.key}">
      <span class="xuziran_tabbar_icon">${it.icon}</span>
      <span class="xuziran_tabbar_label">${it.label}</span>
      ${it.badge ? `<span class="xuziran_tabbar_badge">${it.badge}</span>` : ''}
    </a>`;
  }).join('');
  const bar = document.createElement('nav');
  bar.className = 'xuziran_tabbar';
  bar.innerHTML = html;
  document.body.appendChild(bar);
}

/* ---------- 回到顶部 ---------- */
function xuziranInitBacktop() {
  const btn = document.createElement('div');
  btn.className = 'xuziran_backtop';
  btn.innerHTML = xuziranIcon('backtop') || '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  document.body.appendChild(btn);
  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) btn.classList.add('xuziran_show');
    else btn.classList.remove('xuziran_show');
  });
}

/* ---------- 城市选择弹层 ---------- */
function xuziranInitCityPanel(onSelect) {
  const cities = ['北京','上海','广州','深圳','杭州','成都','武汉','西安','南京','重庆','苏州','天津'];
  const mask = document.createElement('div');
  mask.className = 'xuziran_mask';
  const panel = document.createElement('div');
  panel.className = 'xuziran_city_panel';
  panel.innerHTML = `<div style="font-weight:600">选择城市</div>
    <div class="xuziran_city_grid">
      ${cities.map(c => `<div class="xuziran_city_item" data-city="${c}">${c}</div>`).join('')}
    </div>`;
  document.body.appendChild(mask);
  document.body.appendChild(panel);
  function open() { mask.classList.add('xuziran_show'); panel.classList.add('xuziran_show'); }
  function close() { mask.classList.remove('xuziran_show'); panel.classList.remove('xuziran_show'); }
  panel.addEventListener('click', e => {
    const item = e.target.closest('.xuziran_city_item');
    if (item) { onSelect && onSelect(item.dataset.city); close(); }
  });
  mask.addEventListener('click', close);
  return { open, close };
}

/* ---------- 信息流卡片渲染 ---------- */
function xuziranRenderFeedItem(p) {
  return `
    <a class="xuziran_feed_item" href="detail.html?id=${p.id}">
      <div class="xuziran_feed_cover">
        <img src="images/post-${(p.id - 1) % 20 + 1}.jpg" alt="${p.title}" loading="lazy">
      </div>
      <div class="xuziran_feed_body">
        <div class="xuziran_feed_title">${p.title}</div>
        <div class="xuziran_feed_desc xuziran_ellipsis_2">${p.desc}</div>
        <div style="flex:1"></div>
        <div class="xuziran_flex_between">
          <span class="xuziran_feed_price">${p.price}</span>
          <span class="xuziran_feed_meta"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s-7-7.5-7-12a7 7 0 0 1 14 0c0 4.5-7 12-7 12z"/></svg>${p.location}</span>
        </div>
      </div>
    </a>`;
}

/* ---------- DOMContentLoaded 通用初始化 ---------- */
document.addEventListener('DOMContentLoaded', function () {
  /* 未登录访问限制：标记 data-require-login="1" 的页面必须登录后才能查看 */
  if (document.body.dataset.requireLogin === '1' && !(window.xzrApi && xzrApi.getToken())) {
    const back = location.pathname.split('/').pop() + location.search;
    location.replace('login.html?back=' + encodeURIComponent(back));
    return;
  }
  const activeKey = document.body.dataset.tabbarActive;
  if (activeKey) {
    const unread = parseInt(localStorage.getItem('xuziran_msg_unread') || '2', 10);
    xuziranRenderTabbar(activeKey, unread);
  }
  xuziranInitBacktop();
  xuziranInitFooter();
});

/* ---------- 页脚（每页 页头/主体/页脚 结构完整，指导书要求） ---------- */
function xuziranInitFooter() {
  const page = document.querySelector('.xuziran_page') || document.querySelector('.xuziran_detail_wrap');
  if (!page || page.querySelector('.xuziran_footer')) return;
  const footer = document.createElement('footer');
  footer.className = 'xuziran_footer';
  footer.innerHTML =
    '<div class="xuziran_footer_brand">58同城 <em>·</em> 你的生活万能圈</div>' +
    '<div class="xuziran_footer_meta">高级网页设计I 三级项目 · 徐子然 24002120223</div>' +
    '<div class="xuziran_footer_meta">本页面仅用于课程作业演示，非商业用途</div>';
  page.appendChild(footer);
}

/* ---------- 公共：过滤后台已下架的商品 ---------- */
function xuziranFilterOffline(list) {
  let adminPosts = [];
  try { adminPosts = JSON.parse(localStorage.getItem('xuziran_admin_posts') || '[]'); } catch (e) {}
  if (!adminPosts.length) return list;
  // 建立 id -> status 映射
  const offlineMap = {};
  adminPosts.forEach(p => { if (p.id) offlineMap[p.id] = p.status; });
  // 过滤：id 在映射中且状态不是"已上架"的，隐藏
  return list.filter(p => {
    const st = offlineMap[p.id];
    if (st === '已下架' || st === '审核中') return false;
    return true;
  });
}

/* ============================================================
 * detail.js · 徐子然 24002120223 · 2026-11-30 · GLM-5.3-Flash
 * 详情页（三级页面）：location.search 解析 uid → 详情接口加载
 * 还原真机：纵向滚动信息流，每条信息一个完整卡片，当前条后接同表推荐
 * 功能：图集滑动计数、收藏(本地存储)、浏览历史、在线聊/打电话
 * ============================================================ */
(function () {
  const $ = (s) => document.getElementById(s);
  const uid = new URLSearchParams(location.search).get('id') || 'houses-1';

  /* 浏览历史（本地存储，供 history.html 展示） */
  function pushHistory(uid, title, image) {
    let h = [];
    try { h = JSON.parse(localStorage.getItem('xuziran_browse_hist') || '[]'); } catch (e) {}
    h = h.filter(x => x.uid !== uid);
    h.unshift({ uid: uid, title: title, image: image, time: Date.now() });
    localStorage.setItem('xuziran_browse_hist', JSON.stringify(h.slice(0, 50)));
  }

  /* 伪随机但稳定的辅助字段（同一uid每次一致） */
  function pickByUid(u, arr) {
    let h = 0;
    for (const ch of u) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return arr[h % arr.length];
  }
  const now = new Date();
  const dateStr = (now.getMonth() + 1) + '.' + now.getDate() + '更新';

  /* 三类信息的统计三栏 + 属性行 + 标签（还原58详情页） */
  function typeFields(p) {
    if (p.table === 'houses') {
      const area = parseInt((p.tags[1] || '').replace('㎡', '')) || 0;
      return {
        stats: [
          { num: p.price, label: '月租金' },
          { num: '面议', label: '转让费' },
          { num: area ? area + '㎡' : '-', label: '面积' }
        ],
        rows: [
          [['类型', p.tags[0] || pickByUid(p.uid, ['临街门面', '社区底商'])], ['楼层', pickByUid(p.uid, ['1层/共6层', '1层/共12层', '暂无数据'])]],
          [['转让类型', '整转'], ['状态', pickByUid(p.uid, ['空置中', '经营中'])]],
          [['行业', pickByUid(p.uid, ['便利店', '餐馆', '咖啡馆，茶艺馆', '小吃店'])], ['支付', '预付3个月，押金2个月']]
        ],
        tags: [p.tags[0] || '社区底商', '转让费可面议', '临街', '可餐饮', '上水'].filter(Boolean)
      };
    }
    if (p.table === 'jobs') {
      const [jobType, company] = p.tags;
      return {
        stats: [
          { num: p.price, label: '月薪' },
          { num: jobType || '全职', label: '工作类型' },
          { num: '5天', label: '工作日' }
        ],
        rows: [
          [['公司', company || '-'], ['性质', '企业直招']],
          [['经验', '经验不限'], ['学历', '学历不限']],
          [['区域', p.location.replace('大连·', '')], ['福利', '五险一金']]
        ],
        tags: ['五险一金', '包吃', '包住', '薪保障']
      };
    }
    const [cond, category] = p.tags;
    return {
      stats: [
        { num: p.price, label: '价格' },
        { num: cond || '-', label: '成色' },
        { num: category || '-', label: '分类' }
      ],
      rows: [
        [['成色', cond || '-'], ['交易方式', '当面交易']],
        [['区域', p.location.replace('大连·', '')], ['运费', '自取']]
      ],
      tags: ['当面交易', '可小刀', '真实可靠']
    };
  }

  /* 单条信息卡片（图集 + 内容 + 操作栏） */
  function cardHtml(p, idx) {
    const f = typeFields(p);
    /* 图集：真实商铺照（shop-N）走 shop 组图；其余走 post-N 轮换组图（置顶原图卡不变） */
    let imgs;
    if (p.image && p.image.indexOf('images/shop-') === 0) {
      const self = parseInt(p.image.replace(/\D/g, ''), 10) || 1;
      const others = [1, 2, 3, 4, 5, 6].filter(x => x !== self);
      imgs = [p.image].concat(others.slice(0, p.table === 'houses' ? 4 : 3).map(x => 'images/shop-' + x + '.jpg'));
    } else {
      const img2 = 'images/post-' + ((parseInt(p.uid.split('-')[1], 10) || idx) % 20 + 1) + '.jpg';
      const img3 = 'images/post-' + ((parseInt(p.uid.split('-')[1], 10) + 7) % 20 + 1) + '.jpg';
      imgs = p.table === 'houses' ? [p.image, img2, img3] : [p.image, img2];
    }
    return `
      <section class="xuziran_dcard" data-uid="${p.uid}">
        <div class="xuziran_detail_gallery">
          <div class="xuziran_gstrip">
            ${imgs.map(src => `<img src="${src}" alt="${p.title}" loading="lazy">`).join('')}
          </div>
          <div class="xuziran_gallery_update">${dateStr}</div>
          <div class="xuziran_gallery_count">1/${imgs.length}</div>
          <div class="xuziran_gdots">
            ${imgs.map((_, k) => `<span class="xuziran_gdot${k === 0 ? ' xuziran_gdot_on' : ''}"></span>`).join('')}
          </div>
        </div>
        <div class="xuziran_detail_main">
          <h1 class="xuziran_detail_h1">${p.title}</h1>
          <div class="xuziran_detail_price_row">
            ${f.stats.map(s => `
              <div class="xuziran_price_item">
                <div class="xuziran_price_num">${s.num}</div>
                <div class="xuziran_price_label">${s.label}</div>
              </div>`).join('')}
          </div>
          <div class="xuziran_detail_divider"></div>
          <div class="xuziran_detail_info">
            ${f.rows.map(pair => `
              <div class="xuziran_info_row">
                ${pair.map(kv => `<span class="xuziran_info_label">${kv[0]}</span><span class="xuziran_info_value">${kv[1]}</span>`).join('')}
              </div>`).join('')}
          </div>
          <div class="xuziran_detail_tags">
            ${f.tags.map(t => `<span>${t}</span>`).join('')}
          </div>
          <div class="xuziran_detail_address">
            <svg viewBox="0 0 24 24" fill="#ff5500" width="16" height="16"><path d="M12 22s-7-7.5-7-12a7 7 0 0 1 14 0c0 4.5-7 12-7 12z"/><circle cx="12" cy="10" r="2.5" fill="#fff"/></svg>
            <span>${p.location.replace('大连·', '')}</span>
          </div>
        </div>
        <div class="xuziran_detail_actionbar">
          <button class="xuziran_action_item xuziran_fav_btn" type="button">
            <svg viewBox="0 0 24 24" fill="none" stroke="#666" stroke-width="2"><path d="M12 3l2.7 5.5 6 .9-4.3 4.2 1 6L12 16.8 6.6 19.6l1-6L3.3 9.4l6-.9z"/></svg>
            <span>收藏</span>
          </button>
          <button class="xuziran_action_item xuziran_share_btn" type="button">
            <svg viewBox="0 0 24 24" fill="none" stroke="#666" stroke-width="2"><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/></svg>
            <span>分享</span>
          </button>
          <button class="xuziran_action_btn xuziran_btn_chat" type="button">在线聊</button>
          <button class="xuziran_action_btn xuziran_btn_phone" type="button">打电话</button>
        </div>
      </section>`;
  }

  /* 图集轮播：scroll-snap 吸附滑动 + 指示点 + 点击左右切换 + 自动循环播放（JS效果：轮播图） */
  function bindStrips() {
    document.querySelectorAll('.xuziran_gstrip').forEach(strip => {
      const card = strip.parentElement;
      const count = card.querySelector('.xuziran_gallery_count');
      const dots = Array.prototype.slice.call(card.querySelectorAll('.xuziran_gdot'));
      const N = strip.children.length;
      let timer = null;
      const idx = () => Math.round(strip.scrollLeft / strip.clientWidth);
      function sync() {
        const i = idx();
        if (count) count.textContent = (i + 1) + '/' + N;
        dots.forEach((d, k) => d.classList.toggle('xuziran_gdot_on', k === i));
      }
      function go(i) {
        const t = ((i % N) + N) % N;
        strip.scrollTo({ left: t * strip.clientWidth, behavior: 'smooth' });
      }
      function restart() { clearInterval(timer); timer = setInterval(() => go(idx() + 1), 5000); }
      strip.addEventListener('scroll', sync, { passive: true });
      /* 点击图片左半屏切上一张、右半屏切下一张 */
      strip.addEventListener('click', e => {
        const r = strip.getBoundingClientRect();
        go(idx() + (e.clientX - r.left < r.width / 2 ? -1 : 1));
        restart();
      });
      dots.forEach((d, k) => d.addEventListener('click', e => { e.stopPropagation(); go(k); restart(); }));
      sync(); restart();
    });
  }

  /* 事件委托：收藏/分享/在线聊/打电话 */
  function bindActions() {
    const feed = $('xuziran_detail_feed');
    feed.addEventListener('click', e => {
      const card = e.target.closest('.xuziran_dcard');
      if (!card) return;
      const cUid = card.dataset.uid;
      const favBtn = e.target.closest('.xuziran_fav_btn');
      if (favBtn) {
        xuziranToggleFav(cUid);
        favBtn.classList.toggle('faved', xuziranIsFav(cUid));
        favBtn.querySelector('svg').setAttribute('fill', xuziranIsFav(cUid) ? '#ff6600' : 'none');
        xuziranToast(xuziranIsFav(cUid) ? '已收藏' : '已取消收藏');
        return;
      }
      if (e.target.closest('.xuziran_share_btn')) { xuziranToast('链接已复制'); return; }
      const chatBtn = e.target.closest('.xuziran_btn_chat');
      if (chatBtn) { location.href = 'chat.html?uid=' + encodeURIComponent(cUid); return; }
      const phoneBtn = e.target.closest('.xuziran_btn_phone');
      if (phoneBtn) { xuziranToast('正在拨打卖家电话…'); }
    });
    /* 初始收藏状态 */
    feed.querySelectorAll('.xuziran_dcard').forEach(card => {
      if (xuziranIsFav(card.dataset.uid)) {
        const b = card.querySelector('.xuziran_fav_btn');
        b.classList.add('faved');
        b.querySelector('svg').setAttribute('fill', '#ff6600');
      }
    });
  }

  async function load() {
    try {
      const res = await xzrApi.getPostDetail(uid);
      if (res.code !== 0) {
        $('xuziran_detail_feed').innerHTML = '<div class="xuziran_empty">' + res.message + '</div>';
        return;
      }
      const p = res.data;
      document.title = p.title + ' - 58同城 - 徐子然 24002120223';
      pushHistory(p.uid, p.title, p.image);

      /* 同表更多信息 → 滚动信息流后续卡片 */
      const more = await xzrApi.getPostList({ table: p.table, page: 1, size: 6 });
      const others = (more.code === 0 ? more.data.list : []).filter(x => x.uid !== p.uid).slice(0, 4);
      $('xuziran_detail_feed').innerHTML = [p].concat(others).map((x, i) => cardHtml(x, i)).join('');
      bindStrips();
      bindActions();
    } catch (e) {
      $('xuziran_detail_feed').innerHTML = '<div class="xuziran_empty">加载失败，请刷新重试</div>';
    }
  }
  load();
})();

/* ============================================
 * detail.js · 徐子然 24002120223
 * 详情页：加载数据、主图切换、收藏、分享
 * ============================================ */
(function () {
  const params = new URLSearchParams(location.search);
  const id = params.get('id') || '1';

  async function load() {
    try {
      const all = await xuziranFetchJSON('data/post-detail.json');
      const p = all[id] || all['1'];
      if (!p) return;

      document.title = p.title + ' - 徐子然 24002120223';
      document.getElementById('xuziran_detail_h1').textContent = p.title;
      document.getElementById('xuziran_detail_price').textContent = p.price;
      document.getElementById('xuziran_detail_views').textContent = p.views + ' 次浏览';
      document.getElementById('xuziran_detail_location').textContent = '📍 ' + p.location;
      document.getElementById('xuziran_detail_time').textContent = '🕐 ' + p.time;
      document.getElementById('xuziran_detail_desc').textContent = p.desc;
      document.getElementById('xuziran_detail_tags').innerHTML =
        p.tags.map(t => `<span>${t}</span>`).join('');
      document.getElementById('xuziran_pub_name').textContent = p.publisher.name;
      document.getElementById('xuziran_pub_level').textContent = '信用等级 Lv.' + p.publisher.level;
      document.getElementById('xuziran_verified').style.display = p.publisher.verified ? 'inline-block' : 'none';

      // 主图切换
      const main = document.getElementById('xuziran_gallery_main');
      const thumbs = document.getElementById('xuziran_gallery_thumbs');
      main.src = p.images[0];
      thumbs.innerHTML = p.images.map((im, i) =>
        `<img src="${im}" data-i="${i}" class="${i === 0 ? 'xuziran_active' : ''}">`).join('');
      thumbs.addEventListener('click', e => {
        const t = e.target.closest('img'); if (!t) return;
        main.src = p.images[t.dataset.i];
        thumbs.querySelectorAll('img').forEach(x => x.classList.remove('xuziran_active'));
        t.classList.add('xuziran_active');
      });

      // 收藏
      const favBtn = document.getElementById('xuziran_fav_btn');
      function refreshFav() { favBtn.classList.toggle('faved', xuziranIsFav(id)); }
      refreshFav();
      favBtn.addEventListener('click', () => { xuziranToggleFav(id); refreshFav(); });

      // 分享
      document.getElementById('xuziran_detail_share').addEventListener('click', () => {
        if (navigator.share) navigator.share({ title: p.title, url: location.href }).catch(() => {});
        else { xuziranToast('链接已复制'); }
      });

      // 咨询
      document.getElementById('xuziran_chat_btn').addEventListener('click', () => {
        xuziranToast('正在连接卖家…');
      });
    } catch (e) {
      xuziranToast('加载失败');
    }
  }
  load();
})();

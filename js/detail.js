/* ============================================
 * detail.js · 徐子然 24002120223
 * 详情页：加载数据、收藏、分享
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

      // 主图
      const main = document.getElementById('xuziran_gallery_main');
      main.src = p.images[0];

      // 收藏
      const favBtn = document.getElementById('xuziran_fav_btn');
      function refreshFav() { favBtn.classList.toggle('faved', xuziranIsFav(id)); }
      refreshFav();
      favBtn.addEventListener('click', () => { xuziranToggleFav(id); refreshFav(); });

      // 分享
      document.getElementById('xuziran_share_btn').addEventListener('click', () => {
        xuziranToast('链接已复制');
      });

      // 在线聊
      document.querySelector('.xuziran_btn_chat').addEventListener('click', () => {
        xuziranToast('正在连接卖家…');
      });

      // 打电话
      document.querySelector('.xuziran_btn_phone').addEventListener('click', () => {
        xuziranToast('正在拨打电话…');
      });
    } catch (e) {
      xuziranToast('加载失败');
    }
  }
  load();
})();

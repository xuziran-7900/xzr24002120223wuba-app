/* ============================================
 * mine.js · 徐子然 24002120223
 * 个人中心：从 localStorage 统计我的发布/收藏
 * ============================================ */
(async function () {
  let myPosts = [];
  try { myPosts = JSON.parse(localStorage.getItem('xuziran_my_posts') || '[]'); } catch (e) {}
  let favs = [];
  try { favs = JSON.parse(localStorage.getItem('xuziran_favs') || '[]'); } catch (e) {}

  // 如果 localStorage 没有，用 admin.json 的数据兜底展示
  let views = 0;
  try {
    const admin = await xuziranFetchJSON('data/admin.json');
    views = admin.stats.totalViews;
    if (!myPosts.length) myPosts = admin.myPosts;
  } catch (e) {}

  document.getElementById('xuziran_stat_posts').textContent = myPosts.length;
  document.getElementById('xuziran_stat_favs').textContent = favs.length;
  document.getElementById('xuziran_stat_views').textContent = views;
})();

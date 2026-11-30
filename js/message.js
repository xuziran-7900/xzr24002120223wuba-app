/* ============================================================
 * message.js · 徐子然 24002120223 · 2026-11-30 · GLM-5.3-Flash
 * 消息页：全部/未读选项卡过滤、点击单条已读（本地存储未读数）
 * ============================================================ */
(function () {
  const tabs = document.getElementById('xuziran_msg_tabs');
  const box = document.getElementById('xuziran_msg_list');

  function syncUnread() {
    const n = box.querySelectorAll('.xuziran_msg_badge').length;
    localStorage.setItem('xuziran_msg_unread', String(n));
    /* 同步底部tabbar"消息"红点（事件通知 common.js） */
    document.dispatchEvent(new CustomEvent('xzr:unread-change', { detail: { count: n } }));
  }

  /* 已读状态持久化：点进对话后再回来红点不再显示 */
  function readIds() {
    try { return JSON.parse(localStorage.getItem('xzr_msg_read') || '[]'); } catch (e) { return []; }
  }
  function markRead(id) {
    const ids = readIds();
    if (!ids.includes(id)) {
      ids.push(id);
      localStorage.setItem('xzr_msg_read', JSON.stringify(ids));
    }
  }
  /* 载入时隐藏已读消息的红点 */
  box.querySelectorAll('.xuziran_msg_item').forEach(item => {
    const id = item.dataset.msgId;
    if (id && readIds().includes(id)) {
      const b = item.querySelector('.xuziran_msg_badge');
      if (b) b.remove();
    }
  });

  /* 选项卡：全部 / 未读 */
  tabs.addEventListener('click', e => {
    const tab = e.target.closest('.xuziran_msg_tab');
    if (!tab) return;
    tabs.querySelectorAll('.xuziran_msg_tab').forEach(t => t.classList.remove('xuziran_active'));
    tab.classList.add('xuziran_active');
    const filter = tab.dataset.filter;
    box.querySelectorAll('.xuziran_msg_item').forEach(item => {
      const unread = !!item.querySelector('.xuziran_msg_badge');
      item.style.display = (filter === 'all' || unread) ? '' : 'none';
    });
  });

  /* 点击单条 → 标为已读并持久化 */
  box.addEventListener('click', e => {
    const item = e.target.closest('.xuziran_msg_item');
    if (!item) return;
    const badge = item.querySelector('.xuziran_msg_badge');
    if (item.dataset.msgId) markRead(item.dataset.msgId);
    if (badge) { badge.remove(); syncUnread(); }
  });

  syncUnread();
})();

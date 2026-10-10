/* ============================================
 * message.js · 徐子然 24002120223
 * 消息列表 + 一键已读
 * ============================================ */
(async function () {
  const list = await xuziranFetchJSON('data/messages.json');
  const box = document.getElementById('xuziran_msg_list');

  function render(data) {
    box.innerHTML = data.map(m => `
      <div class="xuziran_msg_item" data-id="${m.id}">
        <div class="xuziran_msg_avatar"><img src="${m.avatar}" alt="${m.from}"></div>
        <div class="xuziran_msg_body">
          <div class="xuziran_msg_row">
            <span class="xuziran_msg_from">${m.from}${m.unread ? `<span class="xuziran_msg_unread">${m.unread}</span>` : ''}</span>
            <span class="xuziran_msg_time">${m.time}</span>
          </div>
          <div class="xuziran_msg_content">${m.content}</div>
        </div>
      </div>`).join('');
  }
  render(list);

  // 点击单条已读
  box.addEventListener('click', e => {
    const item = e.target.closest('.xuziran_msg_item');
    if (!item) return;
    const id = Number(item.dataset.id);
    const m = list.find(x => x.id === id);
    if (m && m.unread) { m.unread = 0; render(list); localStorage.setItem('xuziran_msg_unread', '0'); }
  });

  // 一键全部已读
  document.getElementById('xuziran_msg_readall').addEventListener('click', () => {
    list.forEach(m => m.unread = 0);
    render(list);
    localStorage.setItem('xuziran_msg_unread', '0');
    xuziranToast('已全部标记为已读');
  });
})();

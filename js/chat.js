/* ============================================================
 * chat.js · 徐子然 24002120223 · 2026-11-30 · GLM-5.3-Flash
 * 聊天页：发送消息、气泡追加、模拟对方自动回复（事件驱动 DOM 操作）
 * ============================================================ */
(function () {
  const body = document.querySelector('.xuziran_chat_body');
  const input = document.querySelector('.xuziran_chat_input_bar input');
  const btn = document.querySelector('.xuziran_chat_send_btn');
  const name = (document.querySelector('.xuziran_chat_name') || {}).textContent || '对方';

  function addRow(who, text) {
    const row = document.createElement('div');
    row.className = 'xuziran_chat_row ' + (who === 'me' ? 'me' : 'them');
    const avatar = who === 'me'
      ? 'images/avatars/avatar-me.jpg'
      : (document.querySelector('.xuziran_chat_avatar_sm img') || {}).src || 'images/avatars/avatar-1.jpg';
    row.innerHTML = `
      <div class="xuziran_chat_avatar"><img src="${avatar}" alt=""></div>
      <div class="xuziran_bubble"></div>`;
    row.querySelector('.xuziran_bubble').textContent = text;
    body.appendChild(row);
    body.scrollTop = body.scrollHeight;
    row.querySelector('.xuziran_bubble').classList.add('xuziran_bubble_in');
  }

  function send() {
    const text = input.value.trim();
    if (!text) return;
    addRow('me', text);
    input.value = '';
    // 模拟对方回复
    setTimeout(() => {
      const replies = [
        '好的，方便的话随时联系我～',
        '信息是真实的，可以线下面谈',
        '价格还可以商量，你什么时间方便？',
        '收到！稍后回复你',
        '可以的，明天白天都在'
      ];
      addRow('them', replies[Math.floor(Math.random() * replies.length)]);
    }, 1200 + Math.random() * 800);
  }

  btn.addEventListener('click', send);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
})();

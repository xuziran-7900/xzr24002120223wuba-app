/* ============================================================
 * admin.js · 徐子然 24002120223 · 2026-12-04 · GLM-5.3-Flash
 * 后台管理：
 * 1. 鉴权拦截：页面加载校验 token，未登录跳转登录页
 * 2. 仪表盘：手写 Canvas 图表（柱状图/折线图/饼图，无第三方库），
 *    图表数据来自统计接口（getStats）
 * 3. 实体管理：房产/招聘/二手/用户 4 个实体，各含列表、搜索、分页、增、改、删
 * 所有管理操作走 xzrApi.admin* 接口（未登录返回 401 统一拦截）
 * ============================================================ */
(function () {
  /* ---------- 1. 鉴权拦截 ---------- */
  if (!xzrApi.getToken()) {
    location.replace('login.html?back=' + encodeURIComponent('admin.html'));
    return;
  }
  document.getElementById('xuziran_admin_logout').addEventListener('click', () => {
    xzrApi.logout();
    xuziranToast('已退出登录');
    setTimeout(() => location.href = 'mine.html', 700);
  });

  /* ---------- 2. 实体配置：列表字段 + 表单字段 ---------- */
  const ENTITIES = {
    houses: {
      label: '房产',
      cols: [['id', 'ID'], ['title', '标题'], ['district', '区域'], ['layout', '户型'], ['area_sqm', '面积㎡'], ['rent_month', '月租'], ['contact', '联系方式']],
      form: [
        { key: 'title', label: '标题', required: true },
        { key: 'district', label: '区域', required: true },
        { key: 'layout', label: '户型（如 2室1厅）' },
        { key: 'area_sqm', label: '面积（㎡）', type: 'number' },
        { key: 'rent_month', label: '月租金（元）', type: 'number' },
        { key: 'contact', label: '联系方式' }
      ]
    },
    jobs: {
      label: '招聘',
      cols: [['id', 'ID'], ['title', '职位'], ['company', '公司'], ['salary', '薪资'], ['job_type', '类型'], ['district', '区域'], ['contact', '联系方式']],
      form: [
        { key: 'title', label: '职位名称', required: true },
        { key: 'company', label: '公司名称', required: true },
        { key: 'salary', label: '薪资（如 3000-5000元）' },
        { key: 'job_type', label: '类型（全职/兼职）' },
        { key: 'district', label: '区域' },
        { key: 'contact', label: '联系方式' }
      ]
    },
    secondhand: {
      label: '二手',
      cols: [['id', 'ID'], ['title', '标题'], ['category', '分类'], ['price', '价格'], ['item_condition', '成色'], ['district', '区域'], ['contact', '联系方式']],
      form: [
        { key: 'title', label: '标题', required: true },
        { key: 'category', label: '分类' },
        { key: 'price', label: '价格（元）', type: 'number' },
        { key: 'item_condition', label: '成色（如 95新）' },
        { key: 'district', label: '区域' },
        { key: 'contact', label: '联系方式' }
      ]
    },
    users: {
      label: '用户',
      cols: [['id', 'ID'], ['phone', '手机号'], ['nickname', '昵称'], ['created_at', '注册时间']],
      form: [
        { key: 'phone', label: '手机号', required: true },
        { key: 'nickname', label: '昵称', required: true }
      ]
    }
  };

  let entity = 'houses';
  let page = 1;
  const SIZE = 5;
  let total = 0;
  let editingId = null; // null=新增，数字=编辑

  const $ = (s) => document.getElementById(s);

  /* ---------- 3. 仪表盘（统计接口真实数据 → ECharts） ---------- */
  async function loadStats() {
    const res = await xzrApi.getStats();
    if (res.code === 401) { location.replace('login.html?back=admin.html'); return; }
    if (res.code !== 0) return;
    const d = res.data;
    $('xuziran_st_total').textContent = d.totalPosts;
    $('xuziran_st_users').textContent = d.userCount;
    $('xuziran_st_house').textContent = d.houseCount;
    $('xuziran_st_second').textContent = d.secondCount;

    /* ---------- 手写 Canvas 图表（无第三方库） ---------- */
    xzrBarChart($('xuziran_chart_cat'), '各分类信息数量', d.catCounts.map(c => c.name), d.catCounts.map(c => c.value));
    xzrLineChart($('xuziran_chart_week'), '近7天新增信息', d.weekDays, d.weekCounts);
    xzrPieChart($('xuziran_chart_dist'), '信息区域分布', d.districtData);
  }

  /* ---------- 3.5 自研图表绘制工具（Canvas 2D） ---------- */
  /* 画布按容器宽度和 dpr 适配，返回 2D 上下文与逻辑尺寸 */
  function xzrSetupCanvas(canvas, height) {
    const cssW = canvas.parentNode.clientWidth || 340;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = cssW * dpr;
    canvas.height = height * dpr;
    canvas.style.width = cssW + 'px';
    canvas.style.height = height + 'px';
    canvas.style.display = 'block';
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    return { ctx: ctx, w: cssW, h: height };
  }
  const XZR_CHART_COLORS = ['#ff6600', '#3d90ff', '#27c26c', '#ffb400', '#a06bff', '#ff5b7f'];

  /* 柱状图：标题 + 坐标轴 + 网格线 + 圆角柱 + 底部标签 */
  function xzrBarChart(canvas, title, labels, values) {
    const H = 240, { ctx, w } = xzrSetupCanvas(canvas, H);
    ctx.font = '13px -apple-system, "PingFang SC", sans-serif';
    ctx.fillStyle = '#222'; ctx.textAlign = 'left';
    ctx.fillText(title, 12, 20);
    const left = 44, right = w - 16, top = 40, bottom = H - 30;
    const maxV = Math.max.apply(null, values) || 1;
    const yMax = Math.ceil(maxV * 1.2) || 1;
    /* 横向网格 + y 轴刻度（整数） */
    for (let i = 0; i <= 4; i++) {
      const y = top + (bottom - top) * i / 4;
      ctx.strokeStyle = '#eee'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke();
      ctx.fillStyle = '#999'; ctx.font = '10px sans-serif'; ctx.textAlign = 'right';
      ctx.fillText(String(Math.round(yMax * (4 - i) / 4)), left - 6, y + 3);
    }
    /* 坐标轴 */
    ctx.strokeStyle = '#ccc';
    ctx.beginPath(); ctx.moveTo(left, top); ctx.lineTo(left, bottom); ctx.lineTo(right, bottom); ctx.stroke();
    /* 柱体（顶部圆角） */
    const n = values.length, slot = (right - left) / n, bw = Math.min(34, slot * 0.55);
    values.forEach((v, i) => {
      const x = left + slot * i + (slot - bw) / 2;
      const bh = (bottom - top) * v / yMax;
      const y = bottom - bh, r = Math.min(4, bw / 2);
      ctx.fillStyle = '#ff6600';
      ctx.beginPath();
      ctx.moveTo(x, bottom); ctx.lineTo(x, y + r);
      ctx.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
      ctx.lineTo(x + bw - r, y); ctx.arc(x + bw - r, y + r, r, Math.PI * 1.5, 0, false);
      ctx.lineTo(x + bw, bottom); ctx.closePath(); ctx.fill();
      /* 数值 + 标签 */
      ctx.fillStyle = '#ff6600'; ctx.textAlign = 'center'; ctx.font = '10px sans-serif';
      if (v > 0) ctx.fillText(String(v), x + bw / 2, y - 5);
      ctx.fillStyle = '#666';
      const lb = String(labels[i]);
      ctx.fillText(lb.length > 4 ? lb.slice(0, 4) : lb, x + bw / 2, bottom + 16);
    });
  }

  /* 折线图：平滑曲线 + 渐变面积 + 数据点 */
  function xzrLineChart(canvas, title, labels, values) {
    const H = 240, { ctx, w } = xzrSetupCanvas(canvas, H);
    ctx.font = '13px -apple-system, "PingFang SC", sans-serif';
    ctx.fillStyle = '#222'; ctx.textAlign = 'left';
    ctx.fillText(title, 12, 20);
    const left = 44, right = w - 16, top = 40, bottom = H - 30;
    const maxV = Math.max.apply(null, values) || 1;
    const yMax = Math.ceil(maxV * 1.2) || 1;
    for (let i = 0; i <= 4; i++) {
      const y = top + (bottom - top) * i / 4;
      ctx.strokeStyle = '#eee'; ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke();
      ctx.fillStyle = '#999'; ctx.font = '10px sans-serif'; ctx.textAlign = 'right';
      ctx.fillText(String(Math.round(yMax * (4 - i) / 4)), left - 6, y + 3);
    }
    ctx.strokeStyle = '#ccc';
    ctx.beginPath(); ctx.moveTo(left, top); ctx.lineTo(left, bottom); ctx.lineTo(right, bottom); ctx.stroke();
    const n = values.length;
    const px = i => left + (right - left) * i / Math.max(n - 1, 1);
    const py = v => bottom - (bottom - top) * v / yMax;
    /* 面积渐变（createLinearGradient） */
    const grad = ctx.createLinearGradient(0, top, 0, bottom);
    grad.addColorStop(0, 'rgba(255,102,0,.18)'); grad.addColorStop(1, 'rgba(255,102,0,0)');
    ctx.beginPath();
    ctx.moveTo(px(0), py(values[0]));
    for (let i = 1; i < n; i++) {
      const mx = (px(i - 1) + px(i)) / 2;
      ctx.quadraticCurveTo(px(i - 1), py(values[i - 1]), mx, (py(values[i - 1]) + py(values[i])) / 2);
    }
    ctx.quadraticCurveTo(px(n - 1), py(values[n - 1]), px(n - 1), py(values[n - 1]));
    ctx.lineTo(px(n - 1), bottom); ctx.lineTo(px(0), bottom); ctx.closePath();
    ctx.fillStyle = grad; ctx.fill();
    /* 曲线 */
    ctx.beginPath();
    ctx.moveTo(px(0), py(values[0]));
    for (let i = 1; i < n; i++) {
      const mx = (px(i - 1) + px(i)) / 2;
      ctx.quadraticCurveTo(px(i - 1), py(values[i - 1]), mx, (py(values[i - 1]) + py(values[i])) / 2);
    }
    ctx.quadraticCurveTo(px(n - 1), py(values[n - 1]), px(n - 1), py(values[n - 1]));
    ctx.strokeStyle = '#ff6600'; ctx.lineWidth = 2; ctx.stroke();
    /* 数据点 + x 轴标签 */
    values.forEach((v, i) => {
      ctx.fillStyle = '#ff6600';
      ctx.beginPath(); ctx.arc(px(i), py(v), 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#666'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(String(labels[i]).slice(-5), px(i), bottom + 16);
    });
  }

  /* 饼图：环形 + 图例（名称/数量/占比） */
  function xzrPieChart(canvas, title, data) {
    const H = 240, { ctx, w } = xzrSetupCanvas(canvas, H);
    ctx.font = '13px -apple-system, "PingFang SC", sans-serif';
    ctx.fillStyle = '#222'; ctx.textAlign = 'left';
    ctx.fillText(title, 12, 20);
    const total = data.reduce((s, it) => s + it.value, 0) || 1;
    const cx = w * 0.32, cy = (H + 26) / 2, r1 = 30, r2 = 62;
    let ang = -Math.PI / 2;
    data.forEach((it, i) => {
      const a = it.value / total * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r2, ang + 0.02, ang + a - 0.02);
      ctx.arc(cx, cy, r1, ang + a - 0.02, ang + 0.02, true);
      ctx.closePath();
      ctx.fillStyle = XZR_CHART_COLORS[i % XZR_CHART_COLORS.length];
      ctx.fill();
      ang += a;
    });
    /* 图例 */
    const lx = w * 0.58;
    data.forEach((it, i) => {
      const ly = 56 + i * 22;
      ctx.fillStyle = XZR_CHART_COLORS[i % XZR_CHART_COLORS.length];
      ctx.fillRect(lx, ly - 8, 10, 10);
      ctx.fillStyle = '#444'; ctx.font = '11px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(String(it.name).slice(0, 6) + '  ' + it.value + ' (' + Math.round(it.value / total * 100) + '%)', lx + 16, ly + 1);
    });
  }

  /* ---------- 4. 列表渲染（搜索 + 分页） ---------- */
  async function loadList() {
    const box = $('xuziran_admin_list');
    box.innerHTML = '<div class="xuziran_admin_empty">加载中…</div>';
    const kw = $('xuziran_admin_kw').value.trim();
    const res = await xzrApi.adminList(entity, { kw: kw, page: page, size: SIZE });
    if (res.code !== 0) { box.innerHTML = '<div class="xuziran_admin_empty">' + res.message + '</div>'; return; }
    const rows = res.data.list;
    total = res.data.total;
    const conf = ENTITIES[entity];

    if (!rows.length) {
      box.innerHTML = '<div class="xuziran_admin_empty">暂无数据</div>';
    } else {
      box.innerHTML = rows.map(r => `
        <div class="xuziran_admin_row" data-id="${r.id}">
          <div class="xuziran_row_top">
            <div class="xuziran_row_title">${r.title || r.nickname || r.phone || '-'}</div>
            <span class="xuziran_row_id">#${r.id}</span>
          </div>
          <div class="xuziran_row_meta">
            ${conf.cols.slice(1).filter(c => c[0] !== 'title').map(c => {
              let v = r[c[0]];
              if (c[0] === 'created_at') v = (v || '').slice(0, 10);
              if (c[0] === 'password_hash') v = '***';
              return v != null && v !== '' ? `<span>${c[1]}：${v}</span>` : '';
            }).join('')}
          </div>
          <div class="xuziran_admin_ops">
            <button class="xuziran_op_edit" data-act="edit">编辑</button>
            <button class="xuziran_op_del" data-act="del">删除</button>
          </div>
        </div>`).join('');
    }
    renderPager();
  }

  function renderPager() {
    const pages = Math.max(1, Math.ceil(total / SIZE));
    $('xuziran_pg_info').textContent = page + '/' + pages + '（共' + total + '条）';
    $('xuziran_pg_prev').disabled = page <= 1;
    $('xuziran_pg_next').disabled = page >= pages;
  }

  /* ---------- 5. 事件绑定 ---------- */
  $('xuziran_admin_tabs').addEventListener('click', e => {
    const tab = e.target.closest('.xuziran_admin_tab');
    if (!tab) return;
    document.querySelectorAll('.xuziran_admin_tab').forEach(t => t.classList.remove('xuziran_active'));
    tab.classList.add('xuziran_active');
    entity = tab.dataset.entity;
    page = 1;
    $('xuziran_admin_kw').value = '';
    loadList();
  });

  $('xuziran_admin_kw').addEventListener('keydown', e => {
    if (e.key === 'Enter') { page = 1; loadList(); }
  });

  $('xuziran_pg_prev').addEventListener('click', () => { if (page > 1) { page--; loadList(); } });
  $('xuziran_pg_next').addEventListener('click', () => { if (page < Math.ceil(total / SIZE)) { page++; loadList(); } });

  /* 列表操作（编辑 / 删除） */
  $('xuziran_admin_list').addEventListener('click', async e => {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const row = btn.closest('.xuziran_admin_row');
    const id = row.dataset.id;
    if (btn.dataset.act === 'del') {
      if (!confirm('确定删除 #' + id + ' 这条数据吗？')) return;
      const res = await xzrApi.adminDelete(entity, id);
      if (res.code !== 0) return xuziranToast(res.message);
      xuziranToast('删除成功');
      loadList(); loadStats();
    } else if (btn.dataset.act === 'edit') {
      openModal(id, row);
    }
  });

  /* ---------- 6. 新增 / 编辑弹层 ---------- */
  function fieldHtml(f, value) {
    return `
      <div class="xuziran_modal_field">
        <label>${f.label}${f.required ? ' *' : ''}</label>
        <input type="${f.type || 'text'}" data-key="${f.key}" value="${value != null ? String(value).replace(/"/g, '&quot;') : ''}">
      </div>`;
  }

  async function openModal(id, rowEl) {
    editingId = id ? Number(id) : null;
    const conf = ENTITIES[entity];
    $('xuziran_modal_title').textContent = (editingId ? '编辑 · ' : '新增 · ') + conf.label;

    /* 编辑时先取该行完整数据 */
    let data = {};
    if (editingId) {
      const res = await xzrApi.adminList(entity, { kw: '', page: 1, size: 1000 });
      const found = (res.data.list || []).find(r => String(r.id) === String(editingId));
      data = found || {};
    }
    $('xuziran_modal_fields').innerHTML = conf.form.map(f => fieldHtml(f, data[f.key])).join('');
    $('xuziran_admin_mask').classList.add('xuziran_show');
    $('xuziran_admin_modal').classList.add('xuziran_show');
  }

  function closeModal() {
    $('xuziran_admin_mask').classList.remove('xuziran_show');
    $('xuziran_admin_modal').classList.remove('xuziran_show');
  }
  $('xuziran_admin_mask').addEventListener('click', closeModal);
  $('xuziran_modal_cancel').addEventListener('click', closeModal);

  $('xuziran_admin_add').addEventListener('click', () => openModal(null));

  $('xuziran_modal_save').addEventListener('click', async () => {
    const inputs = document.querySelectorAll('#xuziran_modal_fields input');
    const row = {};
    for (const inp of inputs) row[inp.dataset.key] = inp.value.trim();
    for (const f of ENTITIES[entity].form) {
      if (f.required && !row[f.key]) return xuziranToast('请填写' + f.label);
      if (f.key === 'phone' && !/^1\d{10}$/.test(row.phone)) return xuziranToast('手机号格式不正确');
    }
    let res;
    if (editingId) res = await xzrApi.adminUpdate(entity, editingId, row);
    else res = await xzrApi.adminAdd(entity, row);
    if (res.code !== 0) return xuziranToast(res.message);
    xuziranToast(res.message);
    closeModal();
    loadList(); loadStats();
  });

  /* ---------- 7. 初始化 ---------- */
  loadStats();
  loadList();
})();

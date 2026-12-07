/* ============================================================
 * admin.js · 徐子然 24002120223 · 2026-12-04 · GLM-5.3-Flash
 * 后台管理（PC端独立管理后台）：
 * 1. 鉴权拦截：页面加载校验 token，未登录跳转登录页（login.html?back=admin.html）
 * 2. 视图切换：左侧边栏 → 数据仪表盘 / 房产 / 招聘 / 二手 / 用户 5个视图
 * 3. 仪表盘：手写 Canvas 图表（柱状图/折线图/饼图，无第三方库），
 *    图表数据来自统计接口（getStats），不写死；窗口尺寸变化自动重绘
 * 4. 实体管理：全宽PC表格（斑马纹/悬停），搜索 + 分页 + 增改（居中模态）删（confirm）
 * 所有管理操作走 xzrApi.admin* 接口（未登录返回 401 统一拦截）。
 * 本页不依赖 common.js，Toast 在本文件内独立实现。
 * ============================================================ */
(function () {
  /* ---------- 1. 鉴权拦截 ---------- */
  if (!xzrApi.getToken()) {
    location.replace('login.html?back=' + encodeURIComponent('admin.html'));
    return;
  }

  const $ = (s) => document.getElementById(s);

  /* ---------- Toast（PC 独立实现，不依赖 common.js） ---------- */
  function xzrToast(msg) {
    let el = document.querySelector('.xuziran_admin_toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'xuziran_admin_toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('xuziran_show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('xuziran_show'), 1600);
  }

  /* HTML 转义（表格/表单回显用户输入，防止破坏结构） */
  function xzrEsc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---------- 退出登录（侧边栏底部 + 顶栏按钮共用） ---------- */
  function xzrDoLogout() {
    xzrApi.logout();
    xzrToast('已退出登录');
    setTimeout(() => location.href = 'mine.html', 700);
  }
  $('xuziran_admin_logout').addEventListener('click', xzrDoLogout);
  $('xuziran_topbar_logout').addEventListener('click', xzrDoLogout);

  /* 顶栏管理员名（登录时存入 localStorage 的 xzr_user） */
  try {
    const u = JSON.parse(localStorage.getItem('xzr_user') || 'null');
    $('xuziran_admin_name').textContent = (u && u.nickname) ? u.nickname : '管理员';
  } catch (e) { $('xuziran_admin_name').textContent = '管理员'; }

  /* ---------- 2. 实体配置：表格列 + 表单字段 ---------- */
  const ENTITIES = {
    houses: {
      label: '房产',
      cols: [['id', 'ID'], ['title', '标题'], ['district', '区域'], ['layout', '户型'], ['area_sqm', '面积㎡'], ['rent_month', '月租'], ['contact', '联系方式'], ['status', '状态']],
      form: [
        { key: 'title', label: '标题', required: true },
        { key: 'district', label: '区域', required: true },
        { key: 'layout', label: '户型（如 2室1厅）' },
        { key: 'area_sqm', label: '面积（㎡）', type: 'number' },
        { key: 'rent_month', label: '月租金（元）', type: 'number' },
        { key: 'contact', label: '联系方式' },
        { key: 'status', label: '上架状态', type: 'select', options: [['on', '上架中（移动端可见）'], ['off', '已下架（移动端隐藏）']] }
      ]
    },
    jobs: {
      label: '招聘',
      cols: [['id', 'ID'], ['title', '职位'], ['company', '公司'], ['salary', '薪资'], ['job_type', '类型'], ['district', '区域'], ['contact', '联系方式'], ['status', '状态']],
      form: [
        { key: 'title', label: '职位名称', required: true },
        { key: 'company', label: '公司名称', required: true },
        { key: 'salary', label: '薪资（如 3000-5000元）' },
        { key: 'job_type', label: '类型（全职/兼职）' },
        { key: 'district', label: '区域' },
        { key: 'contact', label: '联系方式' },
        { key: 'status', label: '上架状态', type: 'select', options: [['on', '上架中（移动端可见）'], ['off', '已下架（移动端隐藏）']] }
      ]
    },
    secondhand: {
      label: '二手',
      cols: [['id', 'ID'], ['title', '标题'], ['category', '分类'], ['price', '价格'], ['item_condition', '成色'], ['district', '区域'], ['contact', '联系方式'], ['status', '状态']],
      form: [
        { key: 'title', label: '标题', required: true },
        { key: 'category', label: '分类' },
        { key: 'price', label: '价格（元）', type: 'number' },
        { key: 'item_condition', label: '成色（如 95新）' },
        { key: 'district', label: '区域' },
        { key: 'contact', label: '联系方式' },
        { key: 'status', label: '上架状态', type: 'select', options: [['on', '上架中（移动端可见）'], ['off', '已下架（移动端隐藏）']] }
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

  let view = 'dashboard';
  let entity = 'houses';
  let page = 1;
  const SIZE = 8;
  let total = 0;
  let editingId = null;   // null=新增，数字=编辑
  let xzrStatsData = null; // 缓存统计接口数据，切回仪表盘 / 窗口缩放时重绘图表

  /* ---------- 3. 仪表盘（统计接口真实数据 → 手写 Canvas 图表） ---------- */
  async function loadStats() {
    const res = await xzrApi.getStats();
    if (res.code === 401) { location.replace('login.html?back=admin.html'); return; }
    if (res.code !== 0) return;
    const d = res.data;
    xzrStatsData = d;
    $('xuziran_st_total').textContent = d.totalPosts;
    $('xuziran_st_users').textContent = d.userCount;
    $('xuziran_st_house').textContent = d.houseCount;
    $('xuziran_st_second').textContent = d.secondCount;
    xzrRenderCharts();
  }

  function xzrRenderCharts() {
    const d = xzrStatsData;
    if (!d) return;
    xzrBarChart($('xuziran_chart_cat'), '各分类信息数量', d.catCounts.map(c => c.name), d.catCounts.map(c => c.value));
    xzrLineChart($('xuziran_chart_week'), '近7天新增信息', d.weekDays, d.weekCounts);
    xzrPieChart($('xuziran_chart_dist'), '信息区域分布', d.districtData);
  }

  /* ---------- 3.5 自研图表绘制工具（Canvas 2D，无第三方库） ---------- */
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
    const H = 250, { ctx, w } = xzrSetupCanvas(canvas, H);
    ctx.font = '13px -apple-system, "PingFang SC", sans-serif';
    ctx.fillStyle = '#222'; ctx.textAlign = 'left';
    ctx.fillText(title, 16, 22);
    const left = 48, right = w - 20, top = 42, bottom = H - 30;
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
    const n = values.length, slot = (right - left) / n, bw = Math.min(48, slot * 0.55);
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
    const H = 250, { ctx, w } = xzrSetupCanvas(canvas, H);
    ctx.font = '13px -apple-system, "PingFang SC", sans-serif';
    ctx.fillStyle = '#222'; ctx.textAlign = 'left';
    ctx.fillText(title, 16, 22);
    const left = 48, right = w - 20, top = 42, bottom = H - 30;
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

  /* 饼图：环形 + 图例（名称/数量/占比）；图例按数量降序取前7项，其余合并为「其他」，避免超出画布 */
  function xzrPieChart(canvas, title, data) {
    const H = 250, { ctx, w } = xzrSetupCanvas(canvas, H);
    ctx.font = '13px -apple-system, "PingFang SC", sans-serif';
    ctx.fillStyle = '#222'; ctx.textAlign = 'left';
    ctx.fillText(title, 16, 22);
    const sorted = data.slice().sort((a, b) => b.value - a.value);
    const chartData = sorted.slice(0, 7);
    const restVal = sorted.slice(7).reduce((s, it) => s + it.value, 0);
    if (restVal > 0) chartData.push({ name: '其他', value: restVal });
    const total = chartData.reduce((s, it) => s + it.value, 0) || 1;
    const cx = w * 0.32, cy = (H + 26) / 2, r1 = 34, r2 = 66;
    let ang = -Math.PI / 2;
    chartData.forEach((it, i) => {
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
    const lx = Math.max(w * 0.58, cx + r2 + 18);
    chartData.forEach((it, i) => {
      const ly = 58 + i * 22;
      ctx.fillStyle = XZR_CHART_COLORS[i % XZR_CHART_COLORS.length];
      ctx.fillRect(lx, ly - 8, 10, 10);
      ctx.fillStyle = '#444'; ctx.font = '11px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(String(it.name).slice(0, 6) + '  ' + it.value + ' (' + Math.round(it.value / total * 100) + '%)', lx + 16, ly + 1);
    });
  }

  /* ---------- 4. 视图切换（侧边栏导航） ---------- */
  function xzrShowView(name) {
    view = name;
    const isDash = name === 'dashboard';
    $('xuziran_view_dashboard').classList.toggle('xuziran_active', isDash);
    $('xuziran_view_manage').classList.toggle('xuziran_active', !isDash);
    document.querySelectorAll('.xuziran_side_item').forEach(it => {
      it.classList.toggle('xuziran_active', it.dataset.view === name);
    });
    if (isDash) {
      $('xuziran_topbar_title').textContent = '数据仪表盘';
      xzrRenderCharts(); // 画布宽度随窗口变化，切回时按当前宽度重绘
    } else {
      entity = name;
      page = 1;
      $('xuziran_admin_kw').value = '';
      $('xuziran_topbar_title').textContent = ENTITIES[name].label + '管理';
      renderTableHead();
      loadList();
    }
  }

  $('xuziran_side_nav').addEventListener('click', e => {
    const item = e.target.closest('.xuziran_side_item');
    if (item && ENTITIES[item.dataset.view]) xzrShowView(item.dataset.view);
    else if (item && item.dataset.view === 'dashboard') xzrShowView('dashboard');
  });

  /* 窗口缩放：仪表盘可见时节流重绘图表 */
  let xzrResizeTimer = null;
  window.addEventListener('resize', () => {
    if (view !== 'dashboard') return;
    clearTimeout(xzrResizeTimer);
    xzrResizeTimer = setTimeout(xzrRenderCharts, 200);
  });

  /* ---------- 5. 列表渲染（PC表格：表头 + 数据行，搜索 + 分页） ---------- */
  function renderTableHead() {
    const conf = ENTITIES[entity];
    $('xuziran_table_head').innerHTML =
      '<tr>' + conf.cols.map(c => `<th>${c[1]}</th>`).join('') +
      '<th class="xuziran_th_ops">操作</th></tr>';
  }

  function cellText(col, r) {
    let v = r[col];
    if (col === 'created_at') v = (v || '').slice(0, 10);
    if (col === 'password_hash') v = '***';
    if (col === 'id') return '#' + xzrEsc(v);
    if (col === 'status') return v === 'off'
      ? '<span class="xuziran_st_off">已下架</span>'
      : '<span class="xuziran_st_on">上架中</span>';
    return (v == null || v === '') ? '-' : xzrEsc(v);
  }

  async function loadList() {
    const tbody = $('xuziran_admin_list');
    const span = ENTITIES[entity].cols.length + 1;
    tbody.innerHTML = `<tr><td class="xuziran_admin_empty" colspan="${span}">加载中…</td></tr>`;
    const kw = $('xuziran_admin_kw').value.trim();
    const res = await xzrApi.adminList(entity, { kw: kw, page: page, size: SIZE });
    if (res.code !== 0) { tbody.innerHTML = `<tr><td class="xuziran_admin_empty" colspan="${span}">${xzrEsc(res.message)}</td></tr>`; renderPager(); return; }
    const rows = res.data.list;
    total = res.data.total;

    if (!rows.length) {
      tbody.innerHTML = `<tr><td class="xuziran_admin_empty" colspan="${span}">暂无数据</td></tr>`;
    } else {
      tbody.innerHTML = rows.map(r => {
        const tds = ENTITIES[entity].cols.map(c => `<td>${cellText(c[0], r)}</td>`).join('');
        const stBtn = r.status === 'off'
          ? '<button class="xuziran_op_up" data-act="up">重新上架</button>'
          : '<button class="xuziran_op_down" data-act="down">下架</button>';
        return `<tr data-id="${r.id}">${tds}
          <td class="xuziran_td_ops">
            <button class="xuziran_op_edit" data-act="edit">编辑</button>
            ${stBtn}
            <button class="xuziran_op_del" data-act="del">删除</button>
          </td>
        </tr>`;
      }).join('');
    }
    renderPager();
  }

  function renderPager() {
    const pages = Math.max(1, Math.ceil(total / SIZE));
    $('xuziran_pg_info').textContent = page + ' / ' + pages + '（共' + total + '条）';
    $('xuziran_pg_prev').disabled = page <= 1;
    $('xuziran_pg_next').disabled = page >= pages;
  }

  /* ---------- 6. 事件绑定 ---------- */
  $('xuziran_admin_search').addEventListener('click', () => { page = 1; loadList(); });
  $('xuziran_admin_kw').addEventListener('keydown', e => {
    if (e.key === 'Enter') { page = 1; loadList(); }
  });

  $('xuziran_pg_prev').addEventListener('click', () => { if (page > 1) { page--; loadList(); } });
  $('xuziran_pg_next').addEventListener('click', () => { if (page < Math.ceil(total / SIZE)) { page++; loadList(); } });

  /* 列表操作（编辑 / 删除） */
  $('xuziran_admin_list').addEventListener('click', async e => {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const tr = btn.closest('tr[data-id]');
    const id = tr.dataset.id;
    if (btn.dataset.act === 'del') {
      if (!confirm('确定删除 #' + id + ' 这条数据吗？')) return;
      const res = await xzrApi.adminDelete(entity, id);
      if (res.code === 401) return location.replace('login.html?back=admin.html');
      if (res.code !== 0) return xzrToast(res.message);
      xzrToast('删除成功');
      loadList(); loadStats();
    } else if (btn.dataset.act === 'down' || btn.dataset.act === 'up') {
      /* 下架 / 重新上架：只改 status，不删数据，移动端实时同步 */
      const to = btn.dataset.act === 'down' ? 'off' : 'on';
      const res = await xzrApi.adminUpdate(entity, id, { status: to });
      if (res.code === 401) return location.replace('login.html?back=admin.html');
      if (res.code !== 0) return xzrToast(res.message);
      xzrToast(to === 'off' ? '已下架，移动端不再显示' : '已重新上架，移动端恢复显示');
      loadList();
    } else if (btn.dataset.act === 'edit') {
      openModal(id);
    }
  });

  /* ---------- 7. 新增 / 编辑（居中模态对话框） ---------- */
  function fieldHtml(f, value) {
    if (f.type === 'select') {
      const opts = f.options.map(o => {
        const sel = (value == null ? o[0] === 'on' : value === o[0]) ? ' selected' : '';
        return `<option value="${o[0]}"${sel}>${o[1]}</option>`;
      }).join('');
      return `
        <div class="xuziran_modal_field">
          <label>${f.label}</label>
          <select data-key="${f.key}">${opts}</select>
        </div>`;
    }
    return `
      <div class="xuziran_modal_field">
        <label>${f.label}${f.required ? ' *' : ''}</label>
        <input type="${f.type || 'text'}" data-key="${f.key}" value="${value != null ? xzrEsc(value) : ''}">
      </div>`;
  }

  async function openModal(id) {
    editingId = id ? Number(id) : null;
    const conf = ENTITIES[entity];
    $('xuziran_modal_title').textContent = (editingId ? '编辑 · ' : '新增 · ') + conf.label;

    /* 编辑时先取该行完整数据 */
    let data = {};
    if (editingId) {
      const res = await xzrApi.adminList(entity, { kw: '', page: 1, size: 1000 });
      if (res.code === 401) return location.replace('login.html?back=admin.html');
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
  $('xuziran_modal_close').addEventListener('click', closeModal);

  $('xuziran_admin_add').addEventListener('click', () => openModal(null));

  $('xuziran_modal_save').addEventListener('click', async () => {
    const inputs = document.querySelectorAll('#xuziran_modal_fields input, #xuziran_modal_fields select');
    const row = {};
    for (const inp of inputs) row[inp.dataset.key] = inp.value.trim();
    for (const f of ENTITIES[entity].form) {
      if (f.required && !row[f.key]) return xzrToast('请填写' + f.label);
      if (f.key === 'phone' && !/^1\d{10}$/.test(row.phone)) return xzrToast('手机号格式不正确');
    }
    let res;
    if (editingId) res = await xzrApi.adminUpdate(entity, editingId, row);
    else res = await xzrApi.adminAdd(entity, row);
    if (res.code === 401) return location.replace('login.html?back=admin.html');
    if (res.code !== 0) return xzrToast(res.message);
    xzrToast(res.message);
    closeModal();
    loadList(); loadStats();
  });

  /* ---------- 8. 初始化 ---------- */
  // 支持 hash 深链直达实体视图（如 admin.html#houses / #users），便于演示与截图
  const xzrHashView = (location.hash || '').replace('#', '');
  xzrShowView(ENTITIES[xzrHashView] ? xzrHashView : 'dashboard');
  loadStats();
})();

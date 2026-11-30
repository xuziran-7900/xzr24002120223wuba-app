/* ============================================================
 * admin.js · 徐子然 24002120223 · 2026-11-30 · GLM-5.3-Flash
 * 后台管理：
 * 1. 鉴权拦截：页面加载校验 token，未登录跳转登录页
 * 2. 仪表盘：ECharts 本地库，图表数据来自统计接口（getStats）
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

    /* 柱状图：各分类信息数量 */
    echarts.init($('xuziran_chart_cat')).setOption({
      title: { text: '各分类信息数量', textStyle: { fontSize: 13 }, left: 10, top: 8 },
      grid: { left: 50, right: 20, top: 45, bottom: 25 },
      tooltip: {},
      xAxis: { type: 'category', data: d.catCounts.map(c => c.name) },
      yAxis: { type: 'value', minInterval: 1 },
      series: [{ type: 'bar', data: d.catCounts.map(c => c.value), barWidth: 34, itemStyle: { color: '#ff6600', borderRadius: [4, 4, 0, 0] } }]
    });

    /* 折线图：近7天新增 */
    echarts.init($('xuziran_chart_week')).setOption({
      title: { text: '近7天新增信息', textStyle: { fontSize: 13 }, left: 10, top: 8 },
      grid: { left: 40, right: 20, top: 45, bottom: 25 },
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: d.weekDays },
      yAxis: { type: 'value', minInterval: 1 },
      series: [{ type: 'line', data: d.weekCounts, smooth: true, areaStyle: { opacity: .15 }, itemStyle: { color: '#ff6600' } }]
    });

    /* 饼图：区域分布 */
    echarts.init($('xuziran_chart_dist')).setOption({
      title: { text: '信息区域分布', textStyle: { fontSize: 13 }, left: 10, top: 8 },
      tooltip: {},
      series: [{
        type: 'pie', radius: ['32%', '62%'], center: ['50%', '58%'],
        data: d.districtData,
        label: { fontSize: 11 },
        itemStyle: { borderRadius: 4 }
      }]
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

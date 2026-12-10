/* ============================================================
 * xzr_api.js · 徐子然 24002120223 · 2026-11-30 · GLM-5.3-Flash
 * RESTful 接口层：统一响应 { code, message, data }
 * 接口清单（前端接口不少于5个，均走 Supabase REST 真实数据库）：
 *   1. GET  /api/posts/list     信息列表（分页、按分类）      → xzrApi.getPostList
 *   2. GET  /api/posts/detail   信息详情（按 id）             → xzrApi.getPostDetail
 *   3. GET  /api/posts/search   关键词搜索（分页）            → xzrApi.searchPosts
 *   4. POST /api/user/login     登录（校验密码，返回 token）  → xzrApi.login
 *   5. POST /api/user/register  注册（手机号唯一校验）        → xzrApi.register
 *   6. GET  /api/admin/list     后台列表（搜索+分页，需token）→ xzrApi.adminList
 *   7. POST /api/admin/add      新增（需token）               → xzrApi.adminAdd
 *   8. PUT  /api/admin/update   修改（需token）               → xzrApi.adminUpdate
 *   9. DELETE /api/admin/delete 删除（需token）               → xzrApi.adminDelete
 *  10. GET  /api/admin/stats    仪表盘统计（真实数据驱动图表）→ xzrApi.getStats
 * ============================================================ */
(function () {
  const BASE = XZR_SUPABASE_URL + '/rest/v1/';
  const HEADERS = {
    apikey: XZR_SUPABASE_KEY,
    Authorization: 'Bearer ' + XZR_SUPABASE_KEY,
    'Content-Type': 'application/json'
  };

  /* ---------- 底层请求：PostgREST（带超时控制 + GET自动重试，弱网/SSL抖动时快速失败重连，避免页面长时间卡骨架屏） ---------- */
  function xzrRequest(method, path, options) {
    options = options || {};
    const conf = { method: method, headers: Object.assign({}, HEADERS, options.headers || {}) };
    if (options.body !== undefined) conf.body = JSON.stringify(options.body);
    /* GET 幂等可安全重试；POST/PATCH/DELETE 默认不重试，防止重复写入 */
    const tries = options.retries !== undefined ? options.retries : (method === 'GET' ? 2 : 0);
    function attempt(n) {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = ctrl ? setTimeout(function () { ctrl.abort(); }, options.timeout || 8000) : null;
      if (ctrl) conf.signal = ctrl.signal;
      return fetch(BASE + path, conf).then(function (res) {
        if (timer) clearTimeout(timer);
        return res;
      }).catch(function (err) {
        if (timer) clearTimeout(timer);
        const msg = (err && err.name === 'AbortError') ? '请求超时' : (err && err.message ? err.message : '网络错误');
        if (n > 0) {
          return new Promise(function (r) { setTimeout(r, n === tries ? 300 : 800); }).then(function () { return attempt(n - 1); });
        }
        throw new Error(msg);
      });
    }
    return attempt(tries);
  }

  function xzrOk(data, message) {
    return { code: 0, message: message || 'ok', data: data };
  }
  function xzrErr(code, message) {
    return { code: code, message: message, data: null };
  }

  /* ---------- 鉴权：token 校验（管理接口未登录返回401） ---------- */
  function xzrGetToken() {
    return localStorage.getItem('xzr_token') || '';
  }
  function xzrRequireAuth() {
    if (!xzrGetToken()) return xzrErr(401, '未登录');
    return null;
  }

  /* ---------- 统一 id：表名-数字id，如 houses-3 ---------- */
  function xzrParseUid(uid) {
    const i = String(uid).indexOf('-');
    if (i < 0) return { table: null, id: uid };
    return { table: String(uid).slice(0, i), id: String(uid).slice(i + 1) };
  }

  /* ---------- 分类 → 表 映射（金刚区16个分类） ---------- */
  const XZR_CAT_TABLE = {
    job: 'jobs', part: 'jobs', store: 'jobs', food: 'jobs',
    rent: 'houses', house: 'houses', share: 'houses',
    car: 'secondhand', second: 'secondhand', local: 'secondhand',
    nanny: 'secondhand', shop: 'secondhand', transfer: 'secondhand',
    office: 'secondhand', repair: 'secondhand', money: 'secondhand'
  };
  const XZR_CAT_NAME = {
    rent: '租房', house: '二手房', share: '合租', job: '找工作', part: '兼职零工',
    store: '门店兼职', food: '餐饮招聘', car: '二手车', second: '二手物品',
    local: '本地服务', nanny: '家政保洁', shop: '租商铺', transfer: '生意转让',
    office: '商铺写字楼', repair: '维修服务', money: '借钱'
  };

  /* ---------- 行数据 → 统一信息体 ---------- */
  /* 指定房源/职位/商铺的真实配图（按内容精确匹配，未命中的走 post-N 轮换） */
  const XZR_IMG_OVERRIDES = {
    'houses-13': 'images/shop-1.jpg',
    'houses-14': 'images/shop-2.jpg',
    'jobs-13': 'images/shop-3.jpg',
    'jobs-14': 'images/shop-4.jpg',
    'secondhand-14': 'images/shop-5.jpg',
    'houses-15': 'images/shop-6.jpg'
  };
  function xzrImageOf(table, id) {
    const uid = table + '-' + id;
    if (XZR_IMG_OVERRIDES[uid]) return XZR_IMG_OVERRIDES[uid];
    const n = ((parseInt(id, 10) || 1) - 1) % 20 + 1;
    return 'images/post-' + n + '.jpg';
  }
  function xzrRowToPost(table, r) {
    const uid = table + '-' + r.id;
    if (table === 'houses') {
      /* 价格格式（对齐参考图）：租≥1万 → X万/月；≥100万 → X万（出售型）；否则 X元/月 */
      const priceText = r.rent_month == null ? '面议'
        : (r.rent_month >= 1000000 ? (r.rent_month / 10000).toString().replace(/\.0$/, '') + '万'
          : r.rent_month >= 10000 ? (r.rent_month / 10000).toString().replace(/\.0$/, '') + '万/月'
          : r.rent_month + '元/月');
      return {
        uid: uid, id: r.id, table: table, cat: 'transfer', catName: '商铺',
        title: r.title, price: priceText,
        location: r.district || '', contact: r.contact || '',
        desc: (r.layout || '') + ' ' + (r.district || ''),
        tags: [r.layout, r.area_sqm ? Number(r.area_sqm).toFixed(1).replace(/\.0$/, '') + '㎡' : ''].filter(Boolean),
        image: xzrImageOf(table, r.id), time: r.created_at
      };
    }
    if (table === 'jobs') {
      return {
        uid: uid, id: r.id, table: table, cat: 'job', catName: '找工作',
        title: r.title, price: r.salary || '面议',
        location: r.district || '', contact: r.contact || '',
        desc: (r.company || '') + ' · ' + (r.job_type || ''),
        tags: [r.job_type, r.company].filter(Boolean),
        image: xzrImageOf(table, r.id), time: r.created_at
      };
    }
    return {
      uid: uid, id: r.id, table: table, cat: 'second', catName: r.category || '二手物品',
      title: r.title, price: r.price != null ? '¥' + r.price : '面议',
      location: '大连·' + (r.district || ''), contact: r.contact || '',
      desc: (r.category || '') + ' · ' + (r.item_condition || ''),
      tags: [r.item_condition, r.category].filter(Boolean),
      image: xzrImageOf(table, r.id), time: r.created_at
    };
  }

  const XZR_TABLE_COLS = {
    houses: 'id,title,district,layout,area_sqm,rent_month,contact,status,created_at',
    jobs: 'id,title,company,salary,job_type,district,contact,status,created_at',
    secondhand: 'id,title,category,price,item_condition,district,contact,status,created_at'
  };

  /* ---------- 会话级缓存：同参数请求5分钟内直接复用（加速返回/翻页，后台增删改会清除） ---------- */
  function cacheGet(key) {
    try {
      const c = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (c && Date.now() - c.t < 5 * 60 * 1000) return c.v;
      if (c) sessionStorage.removeItem(key);
    } catch (e) {}
    return null;
  }
  function cacheSet(key, v) {
    try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), v: v })); } catch (e) {}
  }
  function cacheClearAll() {
    try {
      Object.keys(sessionStorage)
        .filter(k => k.indexOf('xzr_cache_') === 0)
        .forEach(k => sessionStorage.removeItem(k));
    } catch (e) {}
  }

  /* ---------- 接口1：列表（分页） ---------- */
  async function getPostList(opt) {
    opt = opt || {};
    const page = Math.max(1, parseInt(opt.page, 10) || 1);
    const size = parseInt(opt.size, 10) || 10;
    let tables = opt.table ? [opt.table] : (opt.cat && XZR_CAT_TABLE[opt.cat] ? [XZR_CAT_TABLE[opt.cat]] : ['houses', 'jobs', 'secondhand']);
    const ckey = 'xzr_cache_list_' + tables.join(',') + '_' + page + '_' + size;
    const cached = cacheGet(ckey);
    if (cached) return cached;
    try {
      /* 性能优化：多表合并只需每表前 page*size 行（按时间倒序），合并后取全局前 N 条即可保证分页正确，
         避免每次拉 3×1000 行导致页面加载缓慢 */
      const need = Math.min(page * size, 1000);
      const lists = await Promise.all(tables.map(async t => {
        const res = await xzrRequest('GET', XZR_TABLES[t] + '?select=' + XZR_TABLE_COLS[t] + '&status=eq.on&order=created_at.desc&limit=' + need);
        const rows = await res.json();
        return (Array.isArray(rows) ? rows : []).map(r => xzrRowToPost(t, r));
      }));
      let all = lists.flat();
      all.sort((a, b) => new Date(b.time) - new Date(a.time));
      const total = all.length;
      const list = all.slice((page - 1) * size, page * size);
      const out = xzrOk({ total: total, page: page, size: size, list: list });
      cacheSet(ckey, out);
      return out;
    } catch (e) {
      return xzrErr(500, '接口异常：' + e.message);
    }
  }

  /* ---------- 接口2：详情（URL 传参 uid → 按 id 加载） ---------- */
  async function getPostDetail(uid) {
    const p = xzrParseUid(uid);
    const table = p.table && XZR_TABLES[p.table] ? p.table : null;
    const targets = table ? [table] : ['houses', 'jobs', 'secondhand'];
    try {
      for (const t of targets) {
        const res = await xzrRequest('GET', XZR_TABLES[t] + '?select=' + XZR_TABLE_COLS[t] + '&id=eq.' + encodeURIComponent(p.id));
        const rows = await res.json();
        if (Array.isArray(rows) && rows.length) {
          if (rows[0].status === 'off') return xzrErr(404, '该信息已下架');
          return xzrOk(xzrRowToPost(t, rows[0]));
        }
      }
      return xzrErr(404, '信息不存在');
    } catch (e) {
      return xzrErr(500, '接口异常：' + e.message);
    }
  }

  /* ---------- 接口3：搜索（关键词过滤 + 分页，按表扩展搜索列） ---------- */
  const XZR_SEARCH_COLS = {
    houses: ['title', 'district', 'layout'],
    jobs: ['title', 'company', 'job_type', 'district'],
    secondhand: ['title', 'category', 'district']
  };
  async function searchPosts(kw, page, size) {
    kw = (kw || '').trim();
    page = Math.max(1, parseInt(page, 10) || 1);
    size = parseInt(size, 10) || 10;
    if (!kw) return getPostList({ page: page, size: size });
    try {
      const tables = ['houses', 'jobs', 'secondhand'];
      /* 注意：or=() 内的值不能再手动 encodeURIComponent——fetch 会对整个 URL 统一编码一次，
         二次编码会导致中文关键词匹配失败（PostgREST 收到的是编码串而非原文） */
      kw = kw.replace(/[(),"\\']/g, '');
      const lists = await Promise.all(tables.map(async t => {
        const orExpr = XZR_SEARCH_COLS[t].map(c => c + '.ilike.*' + kw + '*').join(',');
        const res = await xzrRequest('GET', XZR_TABLES[t] + '?select=' + XZR_TABLE_COLS[t] +
          '&status=eq.on&or=(' + orExpr + ')&limit=1000');
        const rows = await res.json();
        return (Array.isArray(rows) ? rows : []).map(r => xzrRowToPost(t, r));
      }));
      let all = lists.flat();
      all.sort((a, b) => new Date(b.time) - new Date(a.time));
      const total = all.length;
      return xzrOk({ total: total, kw: kw, page: page, size: size, list: all.slice((page - 1) * size, page * size) });
    } catch (e) {
      return xzrErr(500, '接口异常：' + e.message);
    }
  }

  /* ---------- sha256 摘要（密码加密存储，高阶功能） ---------- */
  async function xzrSha256(text) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  /* ---------- 接口4：登录（返回 token 与用户信息） ---------- */
  async function login(phone, password) {
    if (!/^1\d{10}$/.test(phone)) return xzrErr(400, '手机号格式不正确');
    try {
      const hash = await xzrSha256(password);
      const res = await xzrRequest('GET', 'xzr_users?select=id,phone,password_hash,nickname,avatar&phone=eq.' + encodeURIComponent(phone));
      const rows = await res.json();
      if (!Array.isArray(rows) || !rows.length) return xzrErr(404, '该手机号尚未注册');
      if (rows[0].password_hash !== hash) return xzrErr(402, '密码错误');
      const user = rows[0];
      const token = btoa(unescape(encodeURIComponent(JSON.stringify({ uid: user.id, phone: user.phone, t: Date.now() }))));
      localStorage.setItem('xzr_token', token);
      localStorage.setItem('xzr_user', JSON.stringify({ nickname: user.nickname, phone: user.phone, avatar: user.avatar }));
      return xzrOk({ token: token, user: { nickname: user.nickname, phone: user.phone, avatar: user.avatar } }, '登录成功');
    } catch (e) {
      return xzrErr(500, '接口异常：' + e.message);
    }
  }

  /* ---------- 接口5：注册（手机号唯一性校验） ---------- */
  async function register(phone, password, nickname) {
    if (!/^1\d{10}$/.test(phone)) return xzrErr(400, '手机号格式不正确');
    if (!password || password.length < 6) return xzrErr(400, '密码至少6位');
    try {
      const res = await xzrRequest('GET', 'xzr_users?select=id&phone=eq.' + encodeURIComponent(phone));
      const rows = await res.json();
      if (Array.isArray(rows) && rows.length) return xzrErr(409, '该手机号已注册，请直接登录');
      const hash = await xzrSha256(password);
      const ins = await xzrRequest('POST', 'xzr_users', {
        body: { phone: phone, password_hash: hash, nickname: nickname || '58新用户', avatar: '' }
      });
      if (!ins.ok) return xzrErr(500, '注册失败');
      return xzrOk({ phone: phone }, '注册成功');
    } catch (e) {
      return xzrErr(500, '接口异常：' + e.message);
    }
  }

  /* ---------- 接口6~9：后台增删改查（需 token，未登录返回401） ---------- */
  async function adminList(entity, opt) {
    const deny = xzrRequireAuth();
    if (deny) return deny;
    opt = opt || {};
    const table = XZR_TABLES[entity];
    if (!table) return xzrErr(400, '未知实体');
    const page = Math.max(1, parseInt(opt.page, 10) || 1);
    const size = parseInt(opt.size, 10) || 6;
    const kw = (opt.kw || '').trim();
    try {
      /* 每实体按自身列搜索（users 表无 title，按手机号/昵称搜，修复后台搜索不到的问题） */
      const XZR_ADMIN_SEARCH_COLS = {
        houses: ['title', 'district', 'contact'],
        jobs: ['title', 'company', 'district'],
        secondhand: ['title', 'category', 'district'],
        users: ['phone', 'nickname']
      };
      let query = table + '?select=*';
      if (kw) {
        const orExpr = (XZR_ADMIN_SEARCH_COLS[entity] || ['title'])
          .map(c => c + '.ilike.*' + encodeURIComponent(kw) + '*').join(',');
        query += '&or=(' + orExpr + ')';
      }
      const head = await xzrRequest('GET', query.replace('select=*', 'select=id') + '&limit=1000');
      const allRows = await head.json();
      const total = Array.isArray(allRows) ? allRows.length : 0;
      const res = await xzrRequest('GET', query + '&order=id.asc&limit=' + size + '&offset=' + (page - 1) * size);
      const rows = await res.json();
      return xzrOk({ total: total, page: page, size: size, list: Array.isArray(rows) ? rows : [] });
    } catch (e) {
      return xzrErr(500, '接口异常：' + e.message);
    }
  }

  async function adminAdd(entity, row) {
    const deny = xzrRequireAuth();
    if (deny) return deny;
    const table = XZR_TABLES[entity];
    if (!table) return xzrErr(400, '未知实体');
    try {
      /* 写操作请求头携带登录 token（接口层校验未登录返回401 + 云端RLS校验令牌双重防御；
         token 放自定义头 x-admin-token，Authorization 保持匿名密钥） */
      const res = await xzrRequest('POST', table, { body: row, headers: { Prefer: 'return=representation', 'x-admin-token': 'Bearer ' + xzrGetToken() } });
      if (!res.ok) return xzrErr(500, '新增失败');
      cacheClearAll();
      return xzrOk(null, '新增成功');
    } catch (e) {
      return xzrErr(500, '接口异常：' + e.message);
    }
  }

  async function adminUpdate(entity, id, row) {
    const deny = xzrRequireAuth();
    if (deny) return deny;
    const table = XZR_TABLES[entity];
    if (!table) return xzrErr(400, '未知实体');
    try {
      const res = await xzrRequest('PATCH', table + '?id=eq.' + encodeURIComponent(id), { body: row, headers: { 'x-admin-token': 'Bearer ' + xzrGetToken() } });
      if (!res.ok) return xzrErr(500, '修改失败');
      cacheClearAll();
      return xzrOk(null, '修改成功');
    } catch (e) {
      return xzrErr(500, '接口异常：' + e.message);
    }
  }

  async function adminDelete(entity, id) {
    const deny = xzrRequireAuth();
    if (deny) return deny;
    const table = XZR_TABLES[entity];
    if (!table) return xzrErr(400, '未知实体');
    try {
      const res = await xzrRequest('DELETE', table + '?id=eq.' + encodeURIComponent(id), { headers: { 'x-admin-token': 'Bearer ' + xzrGetToken() } });
      if (!res.ok) return xzrErr(500, '删除失败');
      cacheClearAll();
      return xzrOk(null, '删除成功');
    } catch (e) {
      return xzrErr(500, '接口异常：' + e.message);
    }
  }

  /* ---------- 接口10：仪表盘统计（真实数据驱动图表） ---------- */
  async function getStats() {
    const deny = xzrRequireAuth();
    if (deny) return deny;
    try {
      const parts = await Promise.all(['houses', 'jobs', 'secondhand'].map(async t => {
        const res = await xzrRequest('GET', XZR_TABLES[t] + '?select=' + XZR_TABLE_COLS[t] + '&limit=1000');
        return (await res.json()) || [];
      }));
      const [houses, jobs, seconds] = parts;
      const usersRes = await xzrRequest('GET', 'xzr_users?select=id,created_at&limit=1000');
      const users = await usersRes.json();

      // 各分类信息数量（柱状图）
      const catCounts = [
        { name: '租房', value: houses.length },
        { name: '招聘', value: jobs.length },
        { name: '二手', value: seconds.length }
      ];
      // 近7天新增（折线图，按 created_at 真实统计）
      const days = [];
      const counts = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(Date.now() - i * 86400000);
        const key = d.toISOString().slice(0, 10);
        days.push(key.slice(5));
        const n = parts.flat().filter(p => (p.created_at || '').slice(0, 10) === key).length;
        counts.push(n);
      }
      // 区域分布（饼图）
      const distMap = {};
      parts.flat().forEach(p => {
        const k = p.district || '其他';
        distMap[k] = (distMap[k] || 0) + 1;
      });
      const distData = Object.keys(distMap).map(k => ({ name: k, value: distMap[k] }));
      return xzrOk({
        totalPosts: houses.length + jobs.length + seconds.length,
        houseCount: houses.length, jobCount: jobs.length, secondCount: seconds.length,
        userCount: (users || []).length,
        catCounts: catCounts, weekDays: days, weekCounts: counts, districtData: distData
      });
    } catch (e) {
      return xzrErr(500, '接口异常：' + e.message);
    }
  }

  /* ---------- 登出 ---------- */
  function logout() {
    localStorage.removeItem('xzr_token');
    localStorage.removeItem('xzr_user');
  }

  /* ---------- 暴露到全局 ---------- */
  window.xzrApi = {
    getPostList: getPostList,
    getPostDetail: getPostDetail,
    searchPosts: searchPosts,
    login: login,
    register: register,
    adminList: adminList,
    adminAdd: adminAdd,
    adminUpdate: adminUpdate,
    adminDelete: adminDelete,
    getStats: getStats,
    logout: logout,
    requireAuth: xzrRequireAuth,
    getToken: xzrGetToken,
    catName: XZR_CAT_NAME
  };
})();

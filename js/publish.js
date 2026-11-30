/* ============================================================
 * publish.js · 徐子然 24002120223 · 2026-11-30 · GLM-5.3-Flash
 * 发布：表单校验 + 按分类写入 Supabase 对应表（新增接口，需登录）
 * 租房/二手房 → xzr_houses；招聘 → xzr_jobs；其他 → xzr_secondhand
 * ============================================================ */
(function () {
  const val = (id) => document.getElementById(id).value.trim();

  document.getElementById('xuziran_pub_form').addEventListener('submit', async function (e) {
    e.preventDefault();
    const cat = document.getElementById('xuziran_pub_cat').value;
    const title = val('xuziran_pub_title');
    const price = val('xuziran_pub_price');
    const loc = val('xuziran_pub_loc');
    const desc = val('xuziran_pub_desc');
    const name = val('xuziran_pub_name');
    const phone = val('xuziran_pub_phone');

    if (!cat) return xuziranToast('请选择分类');
    if (title.length < 5) return xuziranToast('标题至少 5 个字');
    if (!loc) return xuziranToast('请填写所在区域');
    if (!/^1\d{10}$/.test(phone)) return xuziranToast('手机号格式不正确');

    const district = loc.replace(/^大连[·•]*/, '');
    const contact = name + ' ' + phone;

    /* 按分类映射到数据库表字段 */
    let entity, row;
    if (cat === 'rent' || cat === 'house' || cat === 'share') {
      entity = 'houses';
      const m = price.match(/[\d.]+/);
      row = { title: title, district: district, layout: '2室1厅', area_sqm: 70, rent_month: m ? Math.round(parseFloat(m[0])) : null, contact: contact };
    } else if (cat === 'job') {
      entity = 'jobs';
      row = { title: title, company: name || '个人发布', salary: price || '面议', job_type: '全职', district: district, contact: contact };
    } else {
      entity = 'secondhand';
      const m = price.match(/[\d.]+/);
      row = { title: title, category: cat === 'second' ? '二手物品' : '其他', price: m ? parseFloat(m[0]) : null, item_condition: '9成新', district: district, contact: contact };
    }

    const res = await xzrApi.adminAdd(entity, row);
    if (res.code === 401) {
      xuziranToast('请先登录后发布');
      setTimeout(() => location.href = 'login.html?back=' + encodeURIComponent('publish.html'), 900);
      return;
    }
    if (res.code !== 0) return xuziranToast(res.message || '发布失败');

    xuziranToast('发布成功');
    setTimeout(() => location.href = 'list.html', 1000);
  });
})();

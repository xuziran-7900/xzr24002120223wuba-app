-- ============================================================
-- xzr_database.sql · 徐子然 24002120223 · 2026-11-30
-- 58同城三级项目 · Supabase 数据库导出（project: vrufqiqttyzwlrpvasjw）
-- 建表 + RLS + 测试数据，可据此重建数据库
-- ============================================================

-- ---------- 1. 建表 ----------
create table if not exists public.xzr_houses (
  id bigint generated always as identity primary key,
  title text not null,
  district text not null,
  layout text,
  area_sqm numeric,
  rent_month integer,
  contact text,
  status text not null default 'on',
  created_at timestamptz default now()
);

create table if not exists public.xzr_jobs (
  id bigint generated always as identity primary key,
  title text not null,
  company text not null,
  salary text,
  job_type text,
  district text,
  contact text,
  status text not null default 'on',
  created_at timestamptz default now()
);

create table if not exists public.xzr_secondhand (
  id bigint generated always as identity primary key,
  title text not null,
  category text,
  price numeric,
  item_condition text,
  district text,
  contact text,
  status text not null default 'on',
  created_at timestamptz default now()
);

create table if not exists public.xzr_users (
  id bigserial primary key,
  phone text not null unique,
  password_hash text not null,
  nickname text not null default '58用户',
  avatar text default '',
  created_at timestamptz default now()
);

-- ---------- 2. RLS 与权限 ----------
alter table public.xzr_houses enable row level security;
alter table public.xzr_jobs enable row level security;
alter table public.xzr_secondhand enable row level security;
alter table public.xzr_users enable row level security;

create policy "anon can read xzr_houses" on public.xzr_houses for select to anon using (true);
create policy "anon can insert xzr_houses" on public.xzr_houses for insert to anon with check (true);
create policy "anon can update xzr_houses" on public.xzr_houses for update to anon using (true);
create policy "anon can delete xzr_houses" on public.xzr_houses for delete to anon using (true);

create policy "anon can read xzr_jobs" on public.xzr_jobs for select to anon using (true);
create policy "anon can insert xzr_jobs" on public.xzr_jobs for insert to anon with check (true);
create policy "anon can update xzr_jobs" on public.xzr_jobs for update to anon using (true);
create policy "anon can delete xzr_jobs" on public.xzr_jobs for delete to anon using (true);

create policy "anon can read xzr_secondhand" on public.xzr_secondhand for select to anon using (true);
create policy "anon can insert xzr_secondhand" on public.xzr_secondhand for insert to anon with check (true);
create policy "anon can update xzr_secondhand" on public.xzr_secondhand for update to anon using (true);
create policy "anon can delete xzr_secondhand" on public.xzr_secondhand for delete to anon using (true);

create policy "anon can read xzr_users" on public.xzr_users for select to anon using (true);
create policy "anon can insert xzr_users" on public.xzr_users for insert to anon with check (true);
create policy "anon can update xzr_users" on public.xzr_users for update to anon using (true);
create policy "anon can delete xzr_users" on public.xzr_users for delete to anon using (true);

grant insert, update, delete on public.xzr_houses, public.xzr_jobs, public.xzr_secondhand, public.xzr_users to anon;
grant usage, select on all sequences in schema public to anon;


-- ---------- 4. 测试数据（2026-11-30 重新导出，与线上数据一致） ----------
-- ---------- 测试数据：xzr_houses（12 条） ----------
INSERT INTO public.xzr_houses (id,title,district,layout,area_sqm,rent_month,contact,created_at) VALUES (3,'整租 · 开间一居 · 近中关村','海淀区','1室0厅',42,4300,'房东王先生','2026-11-27T06:19:32.594631+00:00');
INSERT INTO public.xzr_houses (id,title,district,layout,area_sqm,rent_month,contact,created_at) VALUES (4,'整租 · 三室两厅 · 学区房','西城区','3室2厅',105,9800,'链家小刘','2026-11-27T06:19:32.864741+00:00');
INSERT INTO public.xzr_houses (id,title,district,layout,area_sqm,rent_month,contact,created_at) VALUES (5,'合租 · 次卧 · 女生合租优先','丰台区','3室1厅',14,1800,'房东赵姐','2026-11-27T06:19:33.134103+00:00');
INSERT INTO public.xzr_houses (id,title,district,layout,area_sqm,rent_month,contact,created_at) VALUES (6,'整租 · 两室一厅 · 精装修首次出租','通州区','2室1厅',85,3900,'房东孙先生','2026-11-27T06:19:33.37439+00:00');
INSERT INTO public.xzr_houses (id,title,district,layout,area_sqm,rent_month,contact,created_at) VALUES (7,'公寓 · 一居 · 民水民电可月付','大兴区','1室1厅',35,2300,'公寓管家','2026-11-27T06:19:33.9592+00:00');
INSERT INTO public.xzr_houses (id,title,district,layout,area_sqm,rent_month,contact,created_at) VALUES (8,'整租 · 复式两居 · 送露台','东城区','2室2厅',92,7600,'房东陈女士','2026-11-27T06:19:34.513902+00:00');
INSERT INTO public.xzr_houses (id,title,district,layout,area_sqm,rent_month,contact,created_at) VALUES (9,'万达广场旁精装一室 独立卫浴 近地铁','甘井子','1室1厅',45,1600,'王房东 13840011234','2026-11-30T05:31:57.883601+00:00');
INSERT INTO public.xzr_houses (id,title,district,layout,area_sqm,rent_month,contact,created_at) VALUES (10,'星海广场海景两室 拎包入住 视野开阔','沙河口','2室2厅',89,4200,'李女士 13940025678','2026-11-30T05:31:57.883601+00:00');
INSERT INTO public.xzr_houses (id,title,district,layout,area_sqm,rent_month,contact,created_at) VALUES (11,'西安路商圈合租主卧 限女生 拎包住','沙河口','4室1厅',22,1350,'赵中介 13640039876','2026-11-30T05:31:57.883601+00:00');
INSERT INTO public.xzr_houses (id,title,district,layout,area_sqm,rent_month,contact,created_at) VALUES (12,'奥林匹克广场旁两室 中等装修 家电齐','西岗','2室1厅',75,2900,'孙先生 13540046543','2026-11-30T05:31:57.883601+00:00');
INSERT INTO public.xzr_houses (id,title,district,layout,area_sqm,rent_month,contact,created_at) VALUES (1,'转让｜13年旺铺转让。客源稳定接受赚钱。','中山-友好广场','社区底商',100,10000,'房东张女士','2026-11-27T06:19:32.042625+00:00');
INSERT INTO public.xzr_houses (id,title,district,layout,area_sqm,rent_month,contact,created_at) VALUES (2,'转让｜科创大厦南侧临停车场50平餐饮铺出租','中山-友好广场','商业街店铺',50,NULL,'管家小李','2026-11-27T06:19:32.315347+00:00');
/* 2026-12-04 补充：写字楼类测试数据（保证"写字楼"等常用关键词可搜索到） */
INSERT INTO public.xzr_houses (title,district,layout,area_sqm,rent_month,contact,status) VALUES ('出租｜星海广场写字楼 精装100平拎包办公','沙河口-星海广场','开间',100,8000,'李经理','on');
INSERT INTO public.xzr_houses (title,district,layout,area_sqm,rent_month,contact,status) VALUES ('出租｜青泥洼桥写字楼工位 合租适合初创团队','中山-青泥洼桥','工位',30,1500,'陈经理','on');
INSERT INTO public.xzr_houses (title,district,layout,area_sqm,rent_month,contact,status) VALUES ('转让｜三八广场临街35㎡餐馆 紧邻学校医院','中山-三八广场','临街门面',35,4500,'孙女士','on');

-- ---------- 测试数据：xzr_jobs（12 条） ----------
INSERT INTO public.xzr_jobs (id,title,company,salary,job_type,district,contact,created_at) VALUES (1,'周末促销员','万达广场商户','150元/天','兼职','朝阳区','李经理 13800000001','2026-11-27T06:19:34.914717+00:00');
INSERT INTO public.xzr_jobs (id,title,company,salary,job_type,district,contact,created_at) VALUES (2,'外卖骑手（包吃）','蜂鸟众包','8000-12000元/月','全职','海淀区','站点王站长','2026-11-27T06:19:35.664448+00:00');
INSERT INTO public.xzr_jobs (id,title,company,salary,job_type,district,contact,created_at) VALUES (3,'家教（小学数学）','私人家庭','200元/小时','兼职','西城区','学生家长','2026-11-27T06:19:36.329006+00:00');
INSERT INTO public.xzr_jobs (id,title,company,salary,job_type,district,contact,created_at) VALUES (4,'仓库分拣员','顺丰速运','180元/天','兼职','丰台区','仓库刘主管','2026-11-27T06:19:37.198736+00:00');
INSERT INTO public.xzr_jobs (id,title,company,salary,job_type,district,contact,created_at) VALUES (5,'新媒体运营专员','青藤文化传媒','6000-9000元/月','全职','朝阳区','HR张女士','2026-11-27T06:19:37.584249+00:00');
INSERT INTO public.xzr_jobs (id,title,company,salary,job_type,district,contact,created_at) VALUES (6,'传单派发','新开业火锅店','120元/天','兼职','东城区','店长小周','2026-11-27T06:19:38.089235+00:00');
INSERT INTO public.xzr_jobs (id,title,company,salary,job_type,district,contact,created_at) VALUES (7,'客服专员（坐班）','京东客服中心','5500元/月','全职','通州区','HR陈先生','2026-11-27T06:19:38.704111+00:00');
INSERT INTO public.xzr_jobs (id,title,company,salary,job_type,district,contact,created_at) VALUES (8,'展会展台协助','中国国际展览中心','200元/天','兼职','顺义区','会展小郑','2026-11-27T06:19:39.053708+00:00');
INSERT INTO public.xzr_jobs (id,title,company,salary,job_type,district,contact,created_at) VALUES (9,'前厅接待员 双休 包吃住 五险','大连凯宾斯基饭店','4000-5500元','全职','中山区','人事部 0411-84329911','2026-11-30T05:31:57.883601+00:00');
INSERT INTO public.xzr_jobs (id,title,company,salary,job_type,district,contact,created_at) VALUES (10,'外卖骑手 多劳多得 时间自由','美团大连站点','6000-9000元','全职','甘井子','刘站长 13440071234','2026-11-30T05:31:57.883601+00:00');
INSERT INTO public.xzr_jobs (id,title,company,salary,job_type,district,contact,created_at) VALUES (11,'兼职传单派发 日结 当天结算','大连华臣影城','120元/天','兼职','中山区','张经理 13340084567','2026-11-30T05:31:57.883601+00:00');
INSERT INTO public.xzr_jobs (id,title,company,salary,job_type,district,contact,created_at) VALUES (12,'少儿英语老师 周末双休 带薪培训','大连励步英语培训学校','5000-7000元','全职','高新园','王老师 13240097788','2026-11-30T05:31:57.883601+00:00');
INSERT INTO public.xzr_jobs (title,company,salary,job_type,district,contact,status) VALUES ('写字楼保洁员 五险 双休 周末休息','大连洁士物业','3500-4500元/月','全职','中山-人民路','王主管','on');
INSERT INTO public.xzr_jobs (title,company,salary,job_type,district,contact,status) VALUES ('写字楼前台接待 形象好气质佳','大连鑫诚商贸','4000-5000元/月','全职','沙河口-西安路','刘经理','on');

-- ---------- 测试数据：xzr_secondhand（12 条） ----------
INSERT INTO public.xzr_secondhand (id,title,category,price,item_condition,district,contact,created_at) VALUES (1,'iPhone 14 Pro 256G 深空灰','手机数码',4999,'95新 无拆修','海淀区','小徐','2026-11-27T06:19:39.434174+00:00');
INSERT INTO public.xzr_secondhand (id,title,category,price,item_condition,district,contact,created_at) VALUES (2,'九成新电动自行车 48V锂电','电动车',1580,'9成新 已上牌','朝阳区','老李','2026-11-27T06:19:39.749953+00:00');
INSERT INTO public.xzr_secondhand (id,title,category,price,item_condition,district,contact,created_at) VALUES (3,'雅马哈民谣吉他 F310','乐器',450,'8成新 送教材','西城区','小赵','2026-11-27T06:19:39.986723+00:00');
INSERT INTO public.xzr_secondhand (id,title,category,price,item_condition,district,contact,created_at) VALUES (4,'小米扫地机器人 扫拖一体','家用电器',699,'9成新 保修半年','丰台区','王女士','2026-11-27T06:19:40.226397+00:00');
INSERT INTO public.xzr_secondhand (id,title,category,price,item_condition,district,contact,created_at) VALUES (5,'宜家实木书桌+椅子一套','家具',260,'自提限朝阳区','朝阳区','孙先生','2026-11-27T06:19:40.45668+00:00');
INSERT INTO public.xzr_secondhand (id,title,category,price,item_condition,district,contact,created_at) VALUES (6,'Switch 游戏机 + 5张卡带','游戏电玩',1100,'95新 双手柄','东城区','小钱','2026-11-27T06:19:41.103963+00:00');
INSERT INTO public.xzr_secondhand (id,title,category,price,item_condition,district,contact,created_at) VALUES (7,'山地车 27速 禧玛诺变速','自行车',380,'8成新 已保养','通州区','周先生','2026-11-27T06:19:41.377226+00:00');
INSERT INTO public.xzr_secondhand (id,title,category,price,item_condition,district,contact,created_at) VALUES (8,'格力1.5匹变频空调 挂机','家用电器',900,'9成新 包安装','大兴区','吴师傅','2026-11-27T06:19:42.264738+00:00');
INSERT INTO public.xzr_secondhand (id,title,category,price,item_condition,district,contact,created_at) VALUES (9,'九五新小米空气净化器 除甲醛','家用电器',299,'95新','甘井子','小周 15840112345','2026-11-30T05:31:57.883601+00:00');
INSERT INTO public.xzr_secondhand (id,title,category,price,item_condition,district,contact,created_at) VALUES (10,'雅马哈电钢琴88键重锤 成色好','乐器图书',1800,'9成新','沙河口','林先生 15740129876','2026-11-30T05:31:57.883601+00:00');
INSERT INTO public.xzr_secondhand (id,title,category,price,item_condition,district,contact,created_at) VALUES (11,'婴儿车 可坐可躺 轻便折叠','母婴用品',150,'9成新','中山区','陈女士 15640135566','2026-11-30T05:31:57.883601+00:00');
INSERT INTO public.xzr_secondhand (id,title,category,price,item_condition,district,contact,created_at) VALUES (12,'山地自行车 美利达勇士500','运动户外',420,'8成新','高新园','小吴 15540147788','2026-11-30T05:31:57.883601+00:00');
INSERT INTO public.xzr_secondhand (title,category,price,item_condition,district,contact,status) VALUES ('转让｜商铺写字楼转租 60平带装修 随时看房','商铺写字楼',2000,'九成新','中山-青泥洼桥','赵先生','on');

-- ---------- 测试数据：xzr_users（4 条） ----------
INSERT INTO public.xzr_users (id,phone,password_hash,nickname,avatar,created_at) VALUES (1,'13800001234','8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92','搓汤圆的手艺人','images/avatars/avatar-me.jpg','2026-11-30T05:31:12.862683+00:00');
INSERT INTO public.xzr_users (id,phone,password_hash,nickname,avatar,created_at) VALUES (2,'13900002345','8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92','大连本地向导','images/avatars/avatar-2.jpg','2026-11-30T07:21:04.362943+00:00');
INSERT INTO public.xzr_users (id,phone,password_hash,nickname,avatar,created_at) VALUES (3,'13700003456','8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92','滨城遛弯儿','images/avatars/avatar-3.jpg','2026-11-30T07:21:04.362943+00:00');
INSERT INTO public.xzr_users (id,phone,password_hash,nickname,avatar,created_at) VALUES (4,'13600004567','8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92','广场舞扛把子','images/avatars/avatar-4.jpg','2026-11-30T07:21:04.362943+00:00');

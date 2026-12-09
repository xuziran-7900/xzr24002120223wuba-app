# 24002120223-xuziran-database.md · 数据库文档 · 徐子然 24002120223

> 路径 B（BAAS）：数据库为 **Supabase（PostgreSQL）** 云端项目 `vrufqiqttyzwlrpvasjw`。
> 建表 SQL 与全部测试数据见 [24002120223-xuziran.sql](24002120223-xuziran.sql)，可据此重建数据库。
> 管理端：Supabase Dashboard / Supabase MCP（本项目中通过 MCP 建表、配置 RLS、灌入数据）。

## 一、实体关系

```
xzr_houses（房产信息）1 ──┐
xzr_jobs（招聘信息）  1 ──┼──▶ 前端统一信息体（接口层适配为列表/详情）
xzr_secondhand（二手） 1 ──┘
xzr_users（用户）1 ──▶ 登录 / 注册 / 个人中心
```

四个实体共 **4 张表**，满足"不少于 3 个实体"要求；后台管理页对应 4 个实体管理。

## 二、表结构

### xzr_houses（房产信息，12 条测试数据）

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| id | bigint | PK，identity 自增 | 主键 |
| title | text | NOT NULL | 房源标题（前台列表/详情标题） |
| district | text | NOT NULL | 所在区域 |
| layout | text | 可空 | 户型（2室1厅） |
| area_sqm | numeric | 可空 | 面积（㎡） |
| rent_month | integer | 可空 | 月租金（元） |
| contact | text | 可空 | 联系人/电话（详情页、打电话） |
| status | text | NOT NULL default 'on' | 上架状态：on=上架中（移动端可见）/ off=已下架（移动端隐藏，后台可重新上架） |
| created_at | timestamptz | default now() | 发布时间（排序、近7天图表） |

### xzr_jobs（招聘信息，12 条测试数据）

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| id | bigint | PK，identity 自增 | 主键 |
| title | text | NOT NULL | 职位名称 |
| company | text | NOT NULL | 公司名 |
| salary | text | 可空 | 薪资（3000-5000元） |
| job_type | text | 可空 | 全职/兼职 |
| district | text | 可空 | 工作区域 |
| contact | text | 可空 | 联系方式 |
| status | text | NOT NULL default 'on' | 上架状态：on/off（后台可下架与重新上架） |
| created_at | timestamptz | default now() | 发布时间 |

### xzr_secondhand（二手物品，12 条测试数据）

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| id | bigint | PK，identity 自增 | 主键 |
| title | text | NOT NULL | 物品标题 |
| category | text | 可空 | 分类（家用电器/乐器…） |
| price | numeric | 可空 | 价格（元） |
| item_condition | text | 可空 | 成色（95新） |
| district | text | 可空 | 所在区域 |
| contact | text | 可空 | 联系方式 |
| status | text | NOT NULL default 'on' | 上架状态：on/off（后台可下架与重新上架） |
| created_at | timestamptz | default now() | 发布时间 |

### xzr_users（用户，1 条测试账号）

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| id | bigserial | PK | 主键 |
| phone | text | NOT NULL UNIQUE | 手机号（登录账号，唯一性校验） |
| password_hash | text | NOT NULL | **SHA-256 密码摘要**（密码加密存储） |
| nickname | text | default '58用户' | 昵称 |
| avatar | text | default '' | 头像路径 |
| created_at | timestamptz | default now() | 注册时间 |

## 三、RLS 与权限

四张表均开启 **RLS（Row Level Security）**：anon 角色可读（前台列表/详情/搜索）；**写操作要求请求头携带登录令牌**（`Authorization: Bearer <token>`，token 为登录时生成的 base64 JSON），信息表策略还会通过 RLS 子查询校验令牌内手机号必须是 xzr_users 已注册用户，未携带/伪造令牌直接 42501 拒绝；用户表注册匿名可写、改删需令牌。策略全文见 [backend/supabase/rls.sql](backend/supabase/rls.sql)，表级 GRANT：

```sql
grant insert, update, delete on public.xzr_houses, public.xzr_jobs,
  public.xzr_secondhand, public.xzr_users to anon;
grant usage, select on all sequences in schema public to anon;
```

前端只使用 **publishable（anon）公开密钥**，service_role 私钥从未写入任何代码文件。

## 四、后台管理覆盖情况

| 实体 | 列表 | 搜索 | 分页 | 新增 | 编辑 | 删除 | 对应前台内容 |
|---|---|---|---|---|---|---|---|
| 房产 xzr_houses | √ | √(title ilike) | √(每页5条) | √ | √ | √ | 首页信息流、列表页、详情页 |
| 招聘 xzr_jobs | √ | √ | √ | √ | √ | √ | 找工作列表、职位详情 |
| 二手 xzr_secondhand | √ | √ | √ | √ | √ | √ | 社区二手、详情页 |
| 用户 xzr_users | √ | √(phone/nickname) | √ | √ | √ | √ | 登录注册、个人中心 |

## 五、与图表的对应

仪表盘三个 ECharts 图表均由统计接口 `xzrApi.getStats()` 聚合以上真实表数据生成：
1. **各分类信息数量**（柱状图）← 三表 count
2. **近7天新增信息**（折线图）← `created_at` 按天统计
3. **信息区域分布**（饼图）← `district` 聚合

## 数据更新记录（2026-11-30）

1. **首页高精度还原**：`xzr_houses` id=1、2 更新为样式图对应数据（13年旺铺转让 1万/月 100㎡ 社区底商 / 科创大厦餐饮铺 面议 50㎡ 商业街店铺，商圈均为中山-友好广场），对应 `images/post-1.jpg`、`images/post-2.jpg`，列表与详情共用同一条数据保证跳转一致。
2. **用户测试数据补齐**：`xzr_users` 由 1 条补充至 4 条（密码均为 `123456` 的 SHA-256 哈希 `8d969eef...c92`），满足后台用户实体管理与测试数据要求。
3. 最新全量导出见 [24002120223-xuziran.sql](24002120223-xuziran.sql)（40 条测试数据：房源12/职位12/二手12/用户4），RLS 策略见 [backend/supabase/rls.sql](backend/supabase/rls.sql)。

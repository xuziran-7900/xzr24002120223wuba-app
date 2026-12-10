# 58同城移动端网站 · 三级项目

> 大连东软信息学院 · 《高级网页设计I》三级项目 · 网站设计与实现
> 作者：徐子然　学号：24002120223　日期：2026-12-04

## 一、项目概况

模仿「58同城」App 的移动端分类信息网站，使用**原生 HTML5 / CSS3 / JavaScript (ES6+)** 独立开发。
后端采用**路径 B（BAAS）：Supabase 云端数据库**（PostgREST RESTful 接口），数据驱动渲染，前后端分离。

**项目发布地址（GitHub 公开仓库）**：https://github.com/xuziran-7900/xzr24002120223wuba-app
（发布方式：Git 持续推送，`git clone https://github.com/xuziran-7900/xzr24002120223wuba-app.git` 可完整获取项目）

- 前台页面 **10 个**（≥8 要求）：首页、列表页、详情页、登录及注册（一页两模式）、个人中心、社区、消息、聊天、AI客服、设置
- 后台管理 **1 套**：仪表盘（自研 Canvas 图表）+ 房产/招聘/二手/用户 4 实体增删改查
- **不使用任何第三方资源**：无第三方 JS/CSS 库（不用 ECharts）、无图标字体库（不用 iconfont）、无 CDN；所有图标为手写内联 SVG，图表为手写 Canvas 绘制，图片素材全部自有

## 二、技术架构

| 层次 | 技术 |
|---|---|
| 结构 | 原生 HTML5（每页 viewport、页头/主体/页脚结构完整） |
| 样式 | 原生 CSS3：Flex/Grid 布局、transition/animation 动效、系统字体栈（无第三方字体文件） |
| 脚本 | 原生 JS (ES6+)：fetch/AJAX、URLSearchParams、localStorage、addEventListener、Canvas |
| 图标 | common.js 内手写内联 SVG（tabbar 5 图标 + 各功能图标） |
| 图表 | 手写 Canvas 图表（柱状图/折线图/饼图），数据来自统计接口，不写死 |
| 数据 | Supabase BAAS 云数据库 4 张表（xzr_houses/xzr_jobs/xzr_secondhand/xzr_users），RLS 开启 |
| LLM | AI 智能客服（硅基流动真实流式调用 + 平台真实数据上下文组稿 + 失败降级本地应答） |

## 三、本地运行步骤

```bash
# 方式1（macOS）：双击 start.command
# 方式2：项目根目录执行
python3 -m http.server 8223
# 浏览器访问
http://localhost:8223/index.html
```

> 注意：**双击 index.html 即可直接打开使用**（数据全部走 Supabase 云端接口，支持 file:// 协议直开）。
> 也可用下方本地服务器方式访问，两种方式效果一致。
> 演示账号：`13800001234` / 密码 `123456`（后台管理与发布需登录）。

## 四、目录结构

```
wuba-app/
├── index.html            仓库根跳转页（自动进入 frontend/index.html）
├── frontend/             前端（静态站点根，本地服务器直接服务本目录）
│   ├── index.html        首页（一级）：金刚区15宫格、双列信息流
│   ├── list.html         列表页（二级）：分类筛选、卡片列表、分页加载
│   ├── detail.html       详情页（三级）：URL传参id、统计三栏、相关推荐
│   ├── login.html     登录及注册（一页两模式）：图形验证码、SHA-256密码、token保持
│   ├── mine.html         个人中心
│   ├── category/message/chat/ai.html  社区/消息/聊天/AI客服
│   ├── settings.html     扩展页
│   ├── admin.html        后台管理：鉴权拦截+4实体CRUD+自研Canvas仪表盘
│   ├── css/              reset.css + xuziran.css（公共）+ 各页样式
│   ├── js/               xzr_config.js + xzr_api.js（接口层）+ common.js + 各页脚本
│   ├── images/           帖子图20张 + 头像7张 + 金刚区图标（全部自有素材）
│   └── design-refs/      58同城原版样式参考截图（页面相似度依据）
├── backend/              后端（BAAS 云端数据层）
│   ├── supabase/         schema.sql（建表+测试数据）+ rls.sql（行级安全）+ functions/ai-proxy
│   └── 24002120223-xuziran.sql  数据库导出存档
├── agents.md             项目规则（命名/目录/代码风格约定）
├── 24002120223-xuziran-prompt.md         AI提示词记录（15条，含时间/模型）
├── 24002120223-xuziran-interface.md      接口文档（10个接口，含请求/响应示例）
├── 24002120223-xuziran-database.md       数据库文档（建表+RLS+测试数据）
└── start.command         双击启动本地服务器（服务 frontend/）
```

## 五、要求对照自检

| 评分项 | 情况 |
|---|---|
| 页面≥8、viewport、结构完整 | 11个前台页面，全部通过 |
| 前后端分离、资源分类、英文命名 | js/css/images/backend 分类，全英文命名 |
| agents.md、文件头注释（姓名/学号/时间/模型） | 全部具备 |
| 页面相似度 | 首页/找工作/详情/社区/消息/聊天/发布/我的按 design-refs 原版截图 1:1 还原 |
| 自定义图标≥3处 | 手写内联 SVG：tabbar 图标5处 + 回到顶部/客服/设置等图标若干 |
| 列表+详情 URL 传参 | detail.html?id=houses-3（URLSearchParams 解析） |
| JS效果≥6 | 轮播点、选项卡(社区/消息/列表筛选)、搜索过滤、滚动监听(返回顶部)、本地存储(收藏/历史/登录态)、表单校验、聊天收发 |
| 动画≥3处覆盖2种 | canvas(AI粒子+验证码+仪表盘图表)、animation(徽标呼吸/气泡入场/卡片入场)、transition(卡片按压/弹层滑入) |
| 接口≥5（列表/详情/搜索） | 10个接口，统一响应格式，RESTful，见 24002120223-xuziran-interface.md |
| 登录注册+状态保持+高阶 | token保持 + SHA-256加密存储 + 图形验证码（两项高阶） |
| 后台3实体CRUD+搜索分页+鉴权 | 4实体，含手写 Canvas 图表仪表盘（统计接口真实数据） |
| LLM实际调用 | AI智能客服：硅基流动 GLM-5.3-Flash 真实流式调用+平台数据上下文，失败自动降级 |
| 开发记录 | 提示词15条、接口文档、数据库文档齐全 |

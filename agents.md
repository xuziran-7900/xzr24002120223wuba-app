# agents.md · 项目规则 · 徐子然 24002120223

本项目（58同城移动端模仿 · 高级网页设计I 三级项目）的命名、目录与代码风格约定。AI 辅助开发时必须遵守本文件。

## 一、命名约定

| 对象 | 规则 | 示例 |
|---|---|---|
| CSS 类名 / id | `xuziran_` 前缀（姓名拼音小写 + 下划线） | `xuziran_feed_card`、`#xuziran_list` |
| JS 变量 / 函数 | `xuziran` 或 `xzr` 前缀驼峰 | `xuziranToast()`、`xzrApi.getPostList()` |
| 数据库表名 / 字段 | `xzr_` 前缀 + 小写下划线 | `xzr_houses`、`rent_month` |
| 文件 / 目录名 | 全英文小写，禁止中文 | `index.html`、`js/`、`design-refs/` |
| 常量 | 大写下划线，`XZR_` 前缀 | `XZR_SUPABASE_URL`、`XZR_TABLES` |

## 二、目录约定

```
wuba-app/
├── index.html          首页（一级）
├── list.html           栏目/列表页（二级，URL 传参 cat/kw）
├── detail.html         内容/详情页（三级，URL 传参 id）
├── login.html          登录（图形验证码 + token）
├── register.html       注册
├── profile→mine.html   个人中心
├── category.html       社区（二级）
├── message.html        消息
├── chat.html           聊天
├── publish.html        发布
├── ai.html             AI 智能客服（LLM 功能）
├── admin.html          后台管理（鉴权 + 4实体CRUD + ECharts仪表盘）
├── favorites/history/wallet/coupons/settings.html  扩展页
├── agents.md / README.md  项目规则与说明
├── 24002120223-xuziran-prompt.md       AI 提示词记录（只追加不覆盖）
├── 24002120223-xuziran-interface.md    接口文档
├── 24002120223-xuziran-database.md     数据库文档
├── css/                reset.css + xuziran.css（公共，姓名全拼）+ 各页样式
├── js/                 xzr_config.js + xzr_api.js（接口层）+ common.js + 各页脚本
├── lib/                echarts.min.js（本地，禁止CDN）
├── images/             图片素材（全部本地）
├── design-refs/        58同城原版样式参考截图
└── start.command       双击启动本地服务器（macOS）
```

## 三、代码风格

1. 原生 HTML5 / CSS3 / JavaScript (ES6+)，禁止 Vue、React、jQuery、Bootstrap、UI 组件库。
2. 允许的库仅限：ECharts（本地 `lib/`）、iconfont 本地字体。所有资源本地化，禁止任何 CDN 链接。
3. 前后端分离：表现层只负责结构样式，数据一律通过 `js/xzr_api.js` 接口层访问 Supabase（PostgREST）。
4. 接口统一响应格式：`{ code: 0, message: 'ok', data: {...} }`；未登录访问管理接口返回 `{ code: 401 }`。
5. 每个文件头部注释：姓名、学号、日期、创作所用大模型。
6. 提交信息使用 Conventional Commits：`feat:`、`fix:`、`docs:`、`style:` 前缀，功能粒度提交。
7. AI 提示词使用后立即追加到 `24002120223-xuziran-prompt.md`（时间 + 模型 + 提示词全文），只追加不覆盖。
8. 密钥安全：前端只允许使用 Supabase 匿名 publishable key；service_role 等私密密钥不得出现在任何代码文件。

# 58同城手机端模仿项目

> 大连东软信息学院 · 高级网页设计 I · 期末试题
> 作者：徐子然　学号：24002120223

## 一、项目介绍

本项目模仿「58同城」移动端 App，使用**原生 HTML / CSS / JavaScript** 从零实现一个本地分类信息网站（招聘、租房、二手房、二手车、二手物品、本地服务、教育培训、宠物、交友等）。共 **15 个页面**，满足试题"至少 8 页"要求。

不使用任何第三方框架（Bootstrap / jQuery / Vue / React / tailwind 等均未使用），不使用 `<table>` 表格布局；所有图片、CSS、JS、字体资源均为本地资源。

## 二、试题要求对照检查

| 试题要求 | 完成情况 |
|---|---|
| 页面至少 8 页 | ✅ 共 15 页（含一级/二级/三级/个人设置/后台） |
| 首页 index.html | ✅ index.html |
| 图片独立目录，无中文目录/文件名 | ✅ images/ 目录，全部英文命名 |
| README.md 说明文档 | ✅ 本文件 |
| id/class 以姓名拼音开头 | ✅ 全部使用 `xuziran_` 前缀 |
| JS 效果至少 6 个 | ✅ 13+ 个交互效果 |
| mock 数据至少 4 处，使用 fetch | ✅ 6 个 JSON 文件，13 处 fetch 调用 |
| GitHub/Gitee 公开仓库 + Git 提交历史 | ✅ 25 次 commit |
| 禁止 Bootstrap/jQuery/Vue/React/tailwind/Flash/表格 | ✅ 全部为 0 |
| 所有资源本地 | ✅ 图片/CSS/JS 全部本地 |
| 原生代码从零开发 | ✅ |

## 三、目录结构

```
wuba-app/
├── index.html            首页/推荐（一级页面）：城市tab、橙色搜索框、金刚区、双列卡片信息流
├── category.html         社区（二级页面）：58社区内容流、分类tab、双列瀑布流
├── list.html             信息列表（二级页面）：分类筛选、双列卡片、排序
├── detail.html            信息详情（三级页面）：主图切换、标签、发布者、收藏/电话/咨询
├── publish.html          发布信息：分类选择、表单校验、提交
├── message.html           消息列表：服务号横排、未读红点、7条真实聊天
├── chat.html             聊天界面：左右气泡、商品卡片消息、输入栏
├── mine.html             个人中心：用户信息、钱包、功能宫格、求职区
├── settings.html          设置：开关组、清除缓存
├── login.html             登录：手机号+验证码
├── admin.html             后台管理：数据概览、功能入口、我的发布增删改查
├── favorites.html         我的收藏
├── history.html           浏览历史
├── wallet.html            我的钱包
├── coupons.html            优惠券
├── css/                  reset.css + common.css + 各页独立样式（12个CSS文件）
├── js/                   common.js + 各页独立脚本（12个JS文件）
├── images/               20张帖子JPG + 7张头像JPG + SVG图标/banner
└── data/                 6个JSON mock数据文件
```

## 四、技术架构

- **HTML5**：语义化标签 + viewport 移动端适配（max-width:480px）
- **CSS3**：Flex/Grid 布局、渐变、圆角卡片、阴影、过渡动画
- **JavaScript (ES6+)**：DOM 操作、事件委托、fetch API、localStorage 持久化
- **SVG**：图标库（自定义 25+ 个 SVG 图标）
- **响应式**：纯移动端 375-480px 宽度适配

## 五、JS 交互效果（≥6，实际 13+）

1. 城市选择弹层切换
2. 搜索框聚焦动效 + 搜索历史记录（localStorage）
3. 金刚区图标点击跳转分类列表
4. 双列卡片信息流渲染
5. 列表筛选排序 Tab 切换
6. 详情页主图切换 + 收藏/分享
7. 发布表单校验 + 提交成功 Toast
8. 消息列表未读红点 + 聊天界面
9. 底部中间"发布"凸起按钮
10. 后台管理发布列表上架/下架/删除
11. 设置页开关切换
12. 回到顶部按钮
13. 收藏/浏览历史 localStorage 持久化

## 六、Mock 数据接口（fetch）

| 接口文件 | 用途 | 使用页面 |
|---|---|---|
| `data/banners.json` | 首页轮播广告 | index |
| `data/categories.json` | 金刚区15个分类图标 | index, category |
| `data/posts.json` | 20条帖子数据 | index, list, detail, favorites, history, admin |
| `data/post-detail.json` | 帖子详情 | detail |
| `data/messages.json` | 消息列表 | message |
| `data/admin.json` | 后台统计与发布 | admin |

## 七、命名规范

- 所有布局 id/class 均以作者姓名拼音 `xuziran_` 开头，例如：
  `xuziran_nav`、`xuziran_topbar`、`xuziran_kingkong`、`xuziran_feed_grid`、`xuziran_tabbar`
- JS 变量与函数小驼峰命名，如 `loadKingkong()`、`loadFeed()`、`renderCard()`
- 每个页面 `<title>` 及注释中均标注「徐子然 24002120223」
- 图片统一放在 `images/` 目录，文件名全部英文小写

## 八、运行方式

纯静态页面，无需构建：

```bash
cd wuba-app
python3 -m http.server 8765
# 浏览器访问 http://localhost:8765
```

> 因使用 fetch 加载本地 JSON，推荐本地服务器方式运行；也可双击 `双击启动项目.command` 一键启动。

## 九、Git 提交历史

共 25 次 commit，按真实开发流程分阶段提交：
- 初始化项目结构
- 公共样式与脚本
- 首页与金刚区
- 分类页与列表页
- 详情页与聊天
- 发布与消息
- 个人中心与设置
- 后台管理
- 真实图片下载（20张帖子+7张头像）
- 1:1 复刻58同城APP布局
- 新增收藏/历史/钱包/优惠券子页面

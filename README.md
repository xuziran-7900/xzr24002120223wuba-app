# 58同城手机端模仿项目

> 大连东软信息学院 · 高级网页设计 I · 期末试题
> 作者：徐子然　学号：24002120223

## 一、项目介绍

本项目模仿「58同城」移动端 App，使用**原生 HTML / CSS / JavaScript** 从零实现一个本地分类信息网站（招聘、租房、二手房、二手车、二手、本地服务等）。共 10 个页面，满足试题"至少 8 页"要求。

不使用任何第三方框架（Bootstrap / jQuery / Vue / React / tailwind 等均未使用），不使用表格布局；所有图片、CSS、JS、字体资源均为本地资源。

## 二、技术架构

```
wuba-app/
├── index.html            首页（一级页面）：城市、搜索、金刚区、推荐信息流
├── category.html         全部分类（二级页面）：左右联动分类导航
├── list.html             信息列表（二级页面）：分类下帖子 + 筛选
├── detail.html           信息详情（三级页面）：帖子详情、电话/咨询
├── publish.html          发布信息
├── message.html          消息列表
├── mine.html             个人中心（我的）
├── settings.html         个人设置
├── admin.html            后台管理：数据统计 + 我的发布增删改查
├── login.html            登录
├── css/                  全部样式（reset + 公共 + 各页独立）
├── js/                   全部脚本（公共 + 各页独立）
├── images/               本地 SVG 配图（banner、帖子封面）
└── data/                 Mock 数据（JSON），通过 fetch 访问
```

- **HTML5**：语义化标签 + viewport 移动端适配
- **CSS3**：Flex 布局、渐变、阴影、过渡动画、媒体查询
- **JavaScript (ES6+)**：DOM 操作、事件委托、fetch、localStorage
- **SVG**：图标与帖子配图均为本地 SVG
- **Mock**：`data/*.json` 模拟后端接口，前端 `fetch()` 加载

## 三、页面清单与 JS 效果

| 页面 | 文件 | 层级 |
|---|---|---|
| 首页 | index.html | 一级 |
| 全部分类 | category.html | 二级 |
| 信息列表 | list.html | 二级 |
| 信息详情 | detail.html | 三级 |
| 发布信息 | publish.html | 功能页 |
| 消息 | message.html | 功能页 |
| 个人中心 | mine.html | 一级 |
| 个人设置 | settings.html | 功能页 |
| 后台管理 | admin.html | 功能页 |
| 登录 | login.html | 功能页 |

JS 效果（≥6，实际 10+）：
1. 首页 Banner 自动轮播
2. 搜索框聚焦动效 + 搜索历史记录（localStorage）
3. 城市选择弹层
4. 列表筛选 Tab 切换
5. 详情页主图切换 + 收藏/分享
6. 发布表单校验 + 提交成功动效
7. 底部中间"发布"按钮凸起 + 点击波纹
8. 回到顶部按钮
9. 后台管理我的发布增删改查（localStorage 持久化）
10. 消息一键已读

## 四、Mock 数据接口（fetch）

| 接口 | 用途 | 使用页面 |
|---|---|---|
| `data/banners.json` | 首页轮播 | index |
| `data/categories.json` | 金刚区与分类导航 | index, category |
| `data/posts.json` | 首页推荐 / 列表信息 | index, list |
| `data/post-detail.json` | 帖子详情 | detail |
| `data/messages.json` | 消息列表 | message |
| `data/admin.json` | 后台统计与我的发布 | admin |

共 6 处 fetch 数据请求（满足"≥4 处"要求）。

## 五、安装与运行

纯静态页面，无需构建。

```bash
cd wuba-app
python3 -m http.server 8080
# 浏览器访问 http://localhost:8080
```

> 因使用 fetch 加载本地 JSON，推荐本地服务器方式运行；直接双击 index.html 在部分浏览器下会拦截 fetch。

按 F12 切换手机模拟器（375×667）查看最佳效果。

## 六、命名规范

- 所有布局 id / class 均以作者姓名拼音 `xuziran_` 开头，例如：
  `xuziran_nav`、`xuziran_searchbar`、`xuziran_kingkong`、`xuziran_feed`、`xuziran_tabbar`
- JS 变量与函数小驼峰命名，如 `loadBanners()`、`loadPosts()`、`submitPost()`
- 每个页面 `<title>` 及注释中均标注「徐子然 24002120223」
- 图片统一放在 `images/` 目录，文件名全部英文小写，无中文目录与中文文件名

## 七、Git 提交历史

项目已初始化 Git 仓库，按真实开发流程分多次 commit：初始化目录 → 公共样式 → 首页 → 分类/列表 → 详情 → 发布/消息 → 我的/设置 → 后台 → mock 数据 → 图标与动画完善。

# xzr_interface.md · 接口文档 · 徐子然 24002120223

> 路径 B（BAAS）：后端为 Supabase 云端数据库（PostgREST）。前端接口层 `js/xzr_api.js` 统一封装，所有接口返回统一响应格式：
>
> ```json
> { "code": 0, "message": "ok", "data": { } }
> { "code": 401, "message": "未登录", "data": null }
> ```
>
> 请求头携带 `apikey` 与 `Authorization: Bearer <publishable key>`（匿名公开密钥）。
> **后台写接口（新增/修改/删除）另需登录令牌**：自定义头 `x-admin-token: Bearer <登录token>`（base64 JSON），
> 云端 RLS 校验令牌内手机号必须是 xzr_users 已注册用户，未登录/伪造令牌返回 42501 权限拒绝。

## 1. 信息列表

- **路径**：`GET /rest/v1/{xzr_houses|xzr_jobs|xzr_secondhand}?select=...&order=created_at.desc`
- **封装**：`xzrApi.getPostList({ table?, cat?, page, size })`
- **参数**：`cat` 分类（job/rent/second…，映射到对应表）；`page` 页码；`size` 每页条数
- **响应示例**：
```json
{ "code": 0, "message": "ok", "data": {
  "total": 36, "page": 1, "size": 10,
  "list": [ { "uid": "houses-1", "id": 1, "table": "houses", "cat": "rent",
    "catName": "租房", "title": "软件园附近两室一厅", "price": "2800元/月",
    "location": "大连·高新园", "tags": ["2室1厅","89㎡"], "image": "images/post-1.jpg", "time": "..." } ] } }
```

## 2. 信息详情

- **路径**：`GET /rest/v1/{表}?select=...&id=eq.{id}`
- **封装**：`xzrApi.getPostDetail(uid)`，`uid` 形如 `houses-3`（表名-数字id），由列表页 URL 传参 `detail.html?id=houses-3` 提供
- **响应示例**：
```json
{ "code": 0, "message": "ok", "data": { "uid": "houses-3", "table": "houses", "title": "...", "price": "2900元/月", "contact": "张女士 139...", "desc": "...", "tags": ["2室1厅"] } }
```

## 3. 关键词搜索

- **路径**：`GET /rest/v1/{表}?or=(title.ilike.*kw*,district.ilike.*kw*)`
- **封装**：`xzrApi.searchPosts(kw, page, size)`，三表并行搜索后按时间合并排序、分页
- **响应**：同接口1，另含 `kw` 字段

## 4. 登录

- **路径**：`GET /rest/v1/xzr_users?phone=eq.{phone}`（取回后校验密码哈希）
- **封装**：`xzrApi.login(phone, password)` → 密码 SHA-256 比对 → 生成 token 存入 localStorage（登录态保持）
- **请求示例**：`{ "phone": "13800001234", "password": "123456" }`
- **响应示例**：
```json
{ "code": 0, "message": "登录成功", "data": { "token": "eyJ...", "user": { "nickname": "搓汤圆的手艺人", "phone": "13800001234" } } }
```
- 错误码：400 手机号格式错误；404 未注册；402 密码错误

## 5. 注册

- **路径**：`POST /rest/v1/xzr_users`
- **封装**：`xzrApi.register(phone, password, nickname)`；先查手机号唯一性，密码 SHA-256 加密存储（高阶功能）
- **请求示例**：`{ "phone": "13912345678", "password_hash": "8d969eef...", "nickname": "小明" }`
- **响应示例**：`{ "code": 0, "message": "注册成功", "data": { "phone": "13912345678" } }`
- 错误码：409 手机号已注册

## 6. 后台列表（需 token）

- **路径**：`GET /rest/v1/{表}?select=*&title.ilike.*kw*&order=id.asc&limit=size&offset=...`
- **封装**：`xzrApi.adminList(entity, { kw, page, size })`，entity ∈ houses/jobs/secondhand/users
- **鉴权**：无 token 返回 `{ "code": 401, "message": "未登录" }`，前端统一拦截跳转登录页
- **响应示例**：
```json
{ "code": 0, "message": "ok", "data": { "total": 12, "page": 2, "size": 5, "list": [ { "id": 6, "title": "...", "district": "..." } ] } }
```

## 7. 后台新增（需 token）

- **路径**：`POST /rest/v1/{表}`，请求体为该表行数据
- **封装**：`xzrApi.adminAdd(entity, row)`
- **请求示例**（houses）：`{ "title": "新房源", "district": "高新园", "layout": "1室1厅", "area_sqm": 40, "rent_month": 1500, "contact": "王先生 138..." }`
- **响应示例**：`{ "code": 0, "message": "新增成功", "data": null }`

## 8. 后台修改（需 token）

- **路径**：`PATCH /rest/v1/{表}?id=eq.{id}`
- **封装**：`xzrApi.adminUpdate(entity, id, row)`
- **响应示例**：`{ "code": 0, "message": "修改成功", "data": null }`

## 9. 后台删除（需 token）

- **路径**：`DELETE /rest/v1/{表}?id=eq.{id}`
- **封装**：`xzrApi.adminDelete(entity, id)`
- **响应示例**：`{ "code": 0, "message": "删除成功", "data": null }`

## 10. 仪表盘统计（需 token）

- **路径**：三张信息表 + 用户表并行 `GET ...?select=...&limit=1000` 后聚合
- **封装**：`xzrApi.getStats()`
- **响应示例**：
```json
{ "code": 0, "message": "ok", "data": {
  "totalPosts": 36, "houseCount": 12, "jobCount": 12, "secondCount": 12, "userCount": 1,
  "catCounts": [ { "name": "租房", "value": 12 }, { "name": "招聘", "value": 12 }, { "name": "二手", "value": 12 } ],
  "weekDays": ["11-24","11-25","11-26","11-27","11-28","11-29","11-30"],
  "weekCounts": [0,0,0,8,0,0,28],
  "districtData": [ { "name": "甘井子", "value": 4 }, { "name": "沙河口", "value": 4 } ] } }
```
- **用途**：admin.html 仪表盘三个手写 Canvas 图表的数据源（真实数据，不写死）

## 11. AI 客服（LLM 服务端代理）

- **路径**：`POST /functions/v1/ai-proxy`（Supabase Edge Function，密钥不暴露在前端）
- **前端封装**：`js/ai.js callLLM(messages, onDelta)`（ai.html AI 智能客服）
- **请求头**：`apikey: <Supabase publishable key>`、`Content-Type: application/json`
- **请求参数**（JSON）：
```json
{ "messages": [ { "role": "system", "content": "你是58同城的智能客服……" },
                { "role": "user", "content": "我想在大连租个两室的房子" } ],
  "stream": true, "max_tokens": 2048, "temperature": 0.7 }
```
- **实现方式**：Edge Function 校验 apikey 后，在服务端转发硅基流动 `zai-org/GLM-5.3-Flash`（OpenAI 兼容接口），SSE 流式透传；硅基流动密钥仅存于云端函数实例，前端代码零密钥
- **响应示例**（SSE 流，每行一个 data chunk）：
```json
data: {"id":"01a24f…","object":"chat.completion.chunk","model":"zai-org/GLM-5.3-Flash","choices":[{"index":0,"delta":{"role":"assistant","content":""},"finish_reason":null}]}
data: {"choices":[{"delta":{"content":"可以为您推荐以下在租房源…"}}]}
```
- **异常**：缺少/错误 apikey 返回 `401 {"code":401,"message":"未授权：缺少有效 apikey"}`；缺少 messages 返回 `400`
- **用途**：ai.html 智能客服真实问答 + 结合房源数据（xzr_houses 在租房源）推荐

## 接口测试方式

浏览器 F12 Network 面板可见全部请求；管理接口在退出登录（清除 token）后访问 admin.html 会被拦截跳转登录页，验证 401 拦截生效。

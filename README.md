# Chat1999 — 千禧智能在线 (1999.12.31)

> 复刻 1999 年跨世纪之夜的中文互联网在线人工智能问答终端，底层直连知识物理截止于 **1999 年 12 月 31 日** 的预训练模型 `GeneralReasoning/Relic-Y2K-20B-Chat`（非现代大模型角色扮演），基于 **Cloudflare Workers + Static Assets + D1** 无服务器架构构建。

**🌐 在线体验（Live Demo）：[https://chat1999.ravokitor.com](https://chat1999.ravokitor.com)**

⭐ 喜欢这个项目的朋友可以帮忙点个 **Star** 支持一下！本项目完全免费开源，欢迎体验与分享。

## 核心特性

- **真实 1999 物理知识边界 + 九十年代末中文语感**：底层大脑直连 `relic-y2k-20b-chat`（可展开查看原生英文 `思考过程`），配合边缘侧零知识注入的九十年代末中文语感编辑层（`Qwen3.8-27B` 非思考直出模式，带自动无损降级兜底），既严守 1999-12-31 物理知识边界，又呈现清澈、温润、真诚的 1999 年时代文字质感。
- **沉浸式 1999 跨年夜桌面与门户视觉**：
  - `#008080` 经典青绿桌面背景、可开关跨年夜像素飘雪、Win98 立体凹凸边框与单窗口对话终端。
  - 实时跳秒的 **2000 年零点 Y2K 倒计时**、黑底绿字终端跑马灯公告栏。
  - 1999 年中文个人主页特色页脚：**千禧夜访客留言簿 (Guestbook)**、**China Y2K WebRing 个人主页联盟导航条**、**`88×31` 像素认证微章墙**（IE 5.0 / Netscape 4.7 / OICQ 99b / Winamp / Y2K OK / 800×600）、1999 酷站链接、黄黑斜纹施工牌与 6 位液晶拨号访客计数器。
- **现代输入体验与隐私隔离**：
  - 针对 macOS / Safari / Chrome 中文输入法深度修复英文混输按 `Enter` 误发送问题（多重 `composition` 状态 + `keyCode 229` + `120ms` 落词保护）。
  - 多会话管理完全存储在访客本地浏览器 `localStorage`，不同访客之间的聊天记录物理隔离；仅在主动点击「分享对话」时生成 10 位高熵随机短链 `/s/:id`。
- **生产级安全与高并发优化**：
  - 全量 `.textContent` 渲染杜绝 DOM XSS，全部 D1 查询采用参数化预编译绑定杜绝 SQL 注入。
  - `POST /api/*` 强制同源校验（防跨站盗刷 API 额度）与 `64 KB` 请求体上限。
  - 边缘内存级滑动窗口限流（不落盘存储访客真实 IP），留言簿支持表情白名单与网址广告拦截。
  - `GET /api/guestbook` 与 `GET /api/visit` 内置 15 秒 Cloudflare Edge Cache，配合前端 1 小时访客计数去重，大幅节省免费版 D1 读写配额。
  - 全站注入严格 `Content-Security-Policy`、`X-Frame-Options: DENY` 与 `X-Content-Type-Options: nosniff`。

## 目录结构

```text
.
├── web/
│   ├── index.html            # 1999 沉浸式单页终端与复古门户页脚
│   ├── styles/portal1999.css # Win98 / 1999 门户像素级样式表
│   └── js/app.js             # 多会话管理、中文输入法保护、倒计时与留言簿交互
├── worker/
│   ├── index.js              # Cloudflare Worker 网关（限流、缓存、D1 读写、安全响应头）
│   └── prompts.js            # 1999-12-31 系统提示词定义
├── schema/
│   └── 0001_init.sql         # Cloudflare D1 初始化表结构（计数器、分享存档、留言簿）
├── remote/
│   └── vps_deploy.sh         # 可选：远端构建机无污染同步部署脚本
├── .dev.vars.example         # 本地开发密钥变量模板
├── .deploy.env.example       # 远端部署配置模板
└── wrangler.toml             # Cloudflare Workers & D1 部署配置
```

## 快速部署指南（Cloudflare Workers + D1）

### 1. 创建并初始化 D1 数据库

```bash
npx wrangler d1 create chat1999-db
```

将命令输出的 `database_id` 填入 `wrangler.toml` 的 `[[d1_databases]]` 字段后，执行表结构初始化：

```bash
npx wrangler d1 execute chat1999-db --remote --file=./schema/0001_init.sql
```

### 2. 配置 `Relic-Y2K` 模型密钥

线上环境使用 Cloudflare Worker Secrets 加密保存上游接口地址与密钥（切勿写入代码仓库）：

```bash
npx wrangler secret put RELIC_API_BASE
npx wrangler secret put RELIC_API_KEY
```

本地调试可复制 `.dev.vars.example` 为 `.dev.vars` 并填入对应变量，随后运行：

```bash
npx wrangler dev
```

### 3. 一键部署上线

若需要开启 `*.workers.dev` 默认子域名，可将 `wrangler.toml` 中的 `workers_dev` 改为 `true`，或直接在 Cloudflare 控制台绑定自定义域名：

```bash
npx wrangler deploy
```

### 可选：本机零依赖 + 远端构建机部署

如果你希望保持本地工作目录 100% 纯净源码（不在本机安装 `node_modules`），可复制 `.deploy.env.example` 为 `.deploy.env`（已被 `.gitignore` 忽略），填入远端 Linux 构建机与域名信息后执行：

```bash
bash remote/vps_deploy.sh deploy
```

## 开源许可

本项目采用 [MIT License](./LICENSE) 开源。

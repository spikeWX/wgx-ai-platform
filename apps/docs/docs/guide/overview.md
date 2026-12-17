# WGX.AI 文档架构总览

本站点托管于 `docs.wgx-ai.com`，用于集中沉淀 [@spikeWX](https://github.com/spikeWX) 的全栈工程系统、开源练习仓库与基础设施文档。

## 站点矩阵

| 域名 | 用途 | 承载服务 |
| --- | --- | --- |
| `wgx-ai.com` / `www.wgx-ai.com` | 个人主页与技术博客 | Cloudflare Workers Static Assets (Astro) |
| `docs.wgx-ai.com` | 开源项目与技术文档 | Cloudflare Workers Static Assets (VitePress) |
| `research.wgx-ai.com` | 科研成果与论文笔记 | Cloudflare Workers Static Assets (Static) |
| `cv.wgx-ai.com` | 个人工程简历 | Cloudflare Workers Static Assets (Static) |
| `api.wgx-ai.com` | 轻量 REST API 端点 | Cloudflare Workers |
| `lab.wgx-ai.com` | 交互式 Agent 与路由演练台 | Cloudflare Workers |
| `status.wgx-ai.com` | 实时服务健康监控页 | Cloudflare Workers |

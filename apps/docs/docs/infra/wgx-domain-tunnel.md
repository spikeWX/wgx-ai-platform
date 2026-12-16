# WGX.AI 域名、邮件与 Cloudflare Tunnel 接入指南

## 1. 域名与安全底座

- **注册商**：Spaceship（开启防转移锁 `clientTransferProhibited`、免费 WHOIS 隐私保护与硬件/系统 2FA）。
- **DNS 与安全**：Cloudflare Free Plan 托管解析，开启 **DNSSEC**（`signedDelegation`）及全站自动 HTTPS。
- **邮件系统**：
  - 收信：Cloudflare Email Routing 将 `admin@`、`spike@`、`hello@`、`research@`、`contact@`、`dev@wgx-ai.com` 转发至个人 Gmail；Catch-all 默认禁用以规避垃圾邮件与隐私扫描。
  - 防伪：启用 Cloudflare DMARC 管理（`_dmarc.wgx-ai.com`）与 SPF / DKIM 记录。

## 2. 使用 Cloudflare Tunnel 暴露本地 Python / GPU 服务

当需要将本地电脑或内网服务器上运行的 FastAPI / DeepSearch Agents / Ollama 后端临时或长期挂载到 `api.wgx-ai.com` 或 `demo.wgx-ai.com` 时，使用 **Cloudflare Tunnel (`cloudflared`)** 可以**零公网端口暴露**安全穿透：

```bash
# 1. macOS 安装 cloudflared
brew install cloudflared

# 2. 登录 Cloudflare 授权
cloudflared tunnel login

# 3. 创建命名隧道并绑定路由
cloudflared tunnel create wgx-local-backend
cloudflared tunnel route dns wgx-local-backend demo.wgx-ai.com

# 4. 将本地 8000 端口服务映射出去（不暴露真实 IP）
cloudflared tunnel run --url http://localhost:8000 wgx-local-backend
```

## 3. 安全防护要点

- 在 Cloudflare 面板为 `api.wgx-ai.com` / `demo.wgx-ai.com` 配置 **Rate Limiting** 规则防止恶意刷接口。
- 源站防火墙仅允许 Cloudflare 回源或完全仅走 Tunnel，禁止直接暴露数据库与后端端口。
- 敏感 API Key 仅存放在本地 `.env` 或 Cloudflare Worker Secrets，严禁提交至 Git 仓库。

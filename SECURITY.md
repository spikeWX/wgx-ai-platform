# SECURITY.md — WGX.AI Security Architecture & Standards

## 1. Infrastructure & Network Security (Cloudflare Free Plan)
- **DNS & Registrar**: `wgx-ai.com` registered on Spaceship with WHOIS privacy, registrar transfer lock (`clientTransferProhibited`), U2F 2FA; DNS hosted on Cloudflare (`Free`) with TOTP 2FA and DNSSEC enabled (`AD`/`RRSIG` active). Stale parking A records removed; all web hostnames proxied.
- **TLS / Transport**: `Full (strict)` origin encryption, `Always Use HTTPS` ON (`301` redirect), Minimum TLS `1.2`, TLS `1.3` ON, Automatic HTTPS Rewrites ON, Certificate Transparency Monitoring ON.
- **HSTS (Staged)**: Stage 1 active zone-wide (`Strict-Transport-Security: max-age=2592000` + `X-Content-Type-Options: nosniff`; `includeSubDomains` and `preload` intentionally OFF during construction so future subdomains are not impacted; note previously cached HSTS policies expire after their `max-age`).
- **WAF & DDoS**: Automatic L3/L4/L7 Cloudflare DDoS protection + Browser Integrity Check + 3 Custom WAF Rules:
  1. Block common scanner/probe paths (`/.git`, `/.env`, `/.DS_Store`, `/.htaccess`, `/wp-admin`, `/wp-login`, `/xmlrpc.php`, `/phpinfo`, `/../`, `..%2f`).
  2. Enforce `GET/HEAD/POST/OPTIONS` method allowlist on `api.wgx-ai.com`.
  3. Restrict non-API/Lab hosts at WAF (`GET/HEAD`); `wgx-edge` also enforces `GET/HEAD` on `lab.wgx-ai.com`.
- **Rate Limiting**: `api.wgx-ai.com` (excluding `/robots.txt`) limited to `20 requests / 10 seconds` per IP (`Block` for 10s).
- **Bypass Isolation**: `workers_dev = false` and `preview_urls = false` across all 5 Workers; `status.wgx-ai.com` probes root `wgx-ai-main` internally via Worker Service Binding (`env.MAIN_SITE`).

## 2. Web Application Security
- Static apps (`apps/main`, `apps/cv`, `apps/research`, `apps/docs`) deploy `_headers` and `workers/wgx-edge` enforces `securityHeaders()`:
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()`
  - `Cross-Origin-Opener-Policy: same-origin` & `Cross-Origin-Resource-Policy: same-site`
  - `Content-Security-Policy`: `script-src 'self'` on `main`, `cv`, `research`, `lab`, `status`; `default-src 'none'` on `api`; tailored VitePress policy on `docs`.
- Input & Error Hygiene (`wgx-edge`): strict `Content-Type` (`text/plain`, `text/yaml`, `application/x-yaml`), `16KB` max body, `200` line / `512` char / `30` worker bounds, control-character sanitization, no reflected unvalidated paths or stack traces in JSON errors.

## 3. Reserved API, AI Agent, RAG & MCP Security Standard
Before deploying any future backend/Tunnel/AI/MCP endpoints on `api.wgx-ai.com`, `lab.wgx-ai.com`, or `demo.wgx-ai.com`:
- **AuthN / AuthZ**: Gate private/admin/agent endpoints with Cloudflare Zero Trust Access (IdP + MFA) or signed short-lived Bearer tokens; enforce per-identity RBAC/least privilege.
- **Secrets**: Store API keys only in Cloudflare Worker Secrets (`wrangler secret put`) or local `.env` (gitignored); rotate immediately on suspected exposure.
- **SSRF Defense**: Never fetch arbitrary user-supplied URLs; allowlist hostnames/schemes (`https:`), block RFC1918/loopback/link-local/`169.254.169.254`/IPv6 ULA targets, enforce tight fetch timeouts (`<= 5s`).
- **Agent / RAG / MCP Safety**: Separate untrusted retrieved documents/tool outputs from system instructions (prompt-injection defense); restrict tool execution to explicit allowlists without shell/filesystem write access; validate structured tool outputs against strict schemas.
- **Cost & Abuse Quotas**: Enforce per-token/per-IP rate limits, `max_tokens` caps, request concurrency limits, and monthly provider spend alerts/hard caps.

## 4. Email & Supply-Chain Security
- **Email**: Receive-only via Cloudflare Email Routing (6 explicit aliases -> personal Gmail; Catch-all disabled). SPF (`include:_spf.mx.cloudflare.net ~all`), DKIM (`cf2024-1._domainkey`), and DMARC (`p=none` monitoring) verified.
- **CI/CD**: `.github/workflows/ci-security.yml` uses least-privilege `permissions`, SHA-pinned Actions, Gitleaks secret scanning, CodeQL (`javascript-typescript`), `npm audit`, `npm run build:all`, and `npm test`. Dependabot runs weekly.
- **Reporting**: Security issues can be reported to `spike@wgx-ai.com`.

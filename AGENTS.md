# AGENTS.md — WGX.AI Engineering & Security Rules

This repository powers the `wgx-ai.com` web platform, static sites, documentation, and Cloudflare Workers edge services. All human contributors and AI coding agents MUST obey the rules below.

## 1. Repository Map & Commands
- `apps/main`: Astro static homepage & technical blog (`wgx-ai.com`, `www.wgx-ai.com`)
- `apps/cv`: Static CV (`cv.wgx-ai.com`)
- `apps/research`: Static research portal (`research.wgx-ai.com`)
- `apps/docs`: VitePress documentation (`docs.wgx-ai.com`)
- `workers/wgx-edge`: Cloudflare Worker (`api.wgx-ai.com`, `lab.wgx-ai.com`, `status.wgx-ai.com`)
- `tests/`: Automated security and build tests (`node --test tests/*.test.mjs`)

Standard local checks (must pass before deployment or pushing to `main`):
```bash
npm run build:all
npm test
gitleaks git -v
gitleaks dir -v .
npm audit --omit=dev --audit-level=high
```

## 2. Non-Negotiable Security Guardrails
1. **No Secrets or PII in Git / Public Pages**: Never commit API tokens, `.env`, `.dev.vars`, Wrangler OAuth credentials, private keys, phone numbers, QQ numbers, or billing data. Never expose internal error stacks or `.map` sourcemaps in publishable outputs.
2. **No Bypass Endpoints**: Keep `"workers_dev": false` / `workers_dev = false` and `preview_urls = false` across all Wrangler configurations so traffic cannot bypass `wgx-ai.com` WAF, Rate Limiting, and TLS controls.
3. **No Unauthenticated Cost-Bearing AI/API Endpoints**: Never deploy unauthenticated endpoints on `api.wgx-ai.com` or `lab.wgx-ai.com` that invoke LLM APIs, cloud GPUs, or third-party paid quotas. `/v1/ai/*`, `/v1/agent/*`, `/v1/chat/*`, `/v1/llm/*`, `/v1/mcp/*` must remain fail-closed (`403`) until Cloudflare Access / API Gateway authentication and quotas are provisioned.
4. **CORS & Headers**: Keep CORS restricted to the explicit `https://...wgx-ai.com` allowlist (never `*`, never `http://localhost:*` in production). Keep security headers (`_headers` in static apps and `securityHeaders()` in `wgx-edge`) intact; keep JS externalized in `main`, `cv`, `research`, `lab`, and `status` for strict `script-src 'self'`.
5. **Cloudflare & DNS Safety**: Never disable DNSSEC, registrar transfer lock, Cloudflare 2FA, Always Use HTTPS, or TLS 1.2+. Never overwrite root `wgx-ai.com` Email Routing MX (`route1..3.mx.cloudflare.net`), SPF (`_spf.mx.cloudflare.net`), or DKIM (`cf2024-1._domainkey`), and keep Catch-all disabled.
6. **Zero Unapproved Spend**: Never enable paid Cloudflare plans/add-ons, PAYGO compute, or paid external SaaS without explicit owner approval.
7. **Git Hygiene**: Never force-push or rewrite `main` history. CI checks (`ci-security.yml`: Gitleaks, CodeQL, `npm audit`, build + `npm test`) must remain pinned by 40-char commit SHAs with minimal `permissions`.
8. **Role Separation**: Infrastructure/DNS/deploy writes run serially; code changes should be independently tested and audited before production release.

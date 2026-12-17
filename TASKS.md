# TASKS.md — WGX.AI Progress, Open Items & Recovery Runbook

Last updated: 2026-12-17

## 1. Completed Baseline
- [x] **Infrastructure & DNS**: Cleaned stale parking `A` records (`54.149.79.189`, `34.216.117.25`) after adding proxied `@ AAAA 100::`; verified DNSSEC (`AD` / `RRSIG`) and live SSL certs on all 8 domains.
- [x] **Transport & Edge Security**: Enabled Cloudflare `Full (strict)` SSL, `Always Use HTTPS`, Minimum TLS `1.2`, TLS `1.3`, Certificate Transparency Monitoring, Stage 1 HSTS (`max-age=2592000`, `nosniff`, `includeSubDomains` OFF, `preload` OFF).
- [x] **WAF, DDoS & Rate Limiting**: Verified DDoS protection & Browser Integrity Check; deployed 3 Custom WAF Rules + 1 `api.wgx-ai.com` Rate Limiting Rule (`20 req / 10s / IP`); enabled `HTTP DDoS Attack Alert` email notifications.
- [x] **Worker & Static App Hardening**: Disabled `workers_dev` and `preview_urls` across all 5 Wrangler configs (`wgx-ai-main`, `wgx-ai-cv`, `wgx-ai-docs`, `wgx-ai-research`, `wgx-edge`); connected `status` to `wgx-ai-main` via Service Binding; deployed `_headers`, externalized scripts (`/nav.js`, `/cv.js`, `/research.js`, `/assets/*`), enforced exact-host + explicit route allowlist & default-deny (`403`/`404`/`405`) across `api`/`lab`/`status` in `workers/wgx-edge/src/index.js`, strict CORS allowlist, and bounded streaming request checks.
- [x] **DevSecOps & CI/CD Gate Verification**: Added `gitleaks`, CodeQL, `npm audit`, Dependabot, and `tests/repo-security.test.mjs`; upgraded `apps/main` from 12 vulnerabilities to 0 critical/high/low. Verified `Production Deploy Readiness Gate` across all 3 scenarios: `push` skips gate (`49953816236`), failed smoke test on `test/verify-deploy-gate` blocks gate (`49953845013`), and clean `workflow_dispatch` on `main` passes (`49953849435`). Confirmed zero Cloudflare auto-deploy bypass (0 Pages projects, 0 Workers connected to Git, 0 Installed GitHub Apps, 0 Repo Webhooks, 0 GH Secrets).
- [x] **Account 2FA & OAuth Audit**: Verified Google `xwu06425@gmail.com` 2-Step Verification ON (since Dec 11, 2 passkeys + Google prompt + phone) and Cloudflare 2FA ON (`0` custom CF API Tokens; Wrangler OAuth retained). Audited GitHub `spikeWX` (`0` Installed Apps, `0` PATs, only `GitHub CLI` OAuth retained).
- [x] **Email & Monitoring**: Confirmed Catch-all disabled, SPF/DKIM/DMARC active; `status.wgx-ai.com` & `/status.json` monitoring all 7 targets.
- [x] **Phase 03 & Phase 04 Closure**: Security baseline complete and infrastructure frozen pending feature development.

## 2. Open / Skipped Items (Requires Owner Action)
1. **Resend Outbound SMTP (`spike@wgx-ai.com`)**: Skipped during unattended run because Resend (`https://resend.com/login`, kept open in EgoLite TaskSpace 2 `p2`) requires interactive user login. Once logged in, verify a dedicated sending subdomain (e.g., `send.wgx-ai.com`) in Cloudflare DNS without altering root MX/SPF, then bind SMTP in Gmail `Settings -> Accounts -> Send mail as`.
2. **Remaining `astro` Advisories (`GHSA-mh32-jxcr-mh9f` Low `<=7.4.4`, `GHSA-r3h5-4585-7x3w` Moderate `5.14.3–7.4.6`)**: Tested both `astro@7.4.7` and `astro@7.4.14` against `apps/main` on local `Node.js v22.23.2`. Both eliminate all npm audit advisories (`0 vulnerabilities`), but `astro build` hard-exits (`Node.js v22.23.2 is not supported by Astro! Please upgrade Node.js to a supported version: ">=22.23.4"`). Kept `apps/main` frozen at `astro@~7.4.1` so local builds pass without altering host Homebrew packages. **Production impact: None** (100% pre-rendered static HTML, zero SSR). **Remediation**: When ready, run `brew upgrade node@22` (`22.24.0+`) locally and upgrade `astro` to `^7.4.7` / `7.4.14` (or `7.5.x`).
3. **Build-Time `apps/docs` DevDependencies (`vite <=6.4.5`, `esbuild <=0.24.2`, `vitepress <=1.6.4`)**: Flagged by GitHub Dependabot (`fixAvailable: false` on latest stable `vitepress@1.6.4`; `npm --prefix apps/docs audit --omit=dev` has 0 production vulnerabilities). **Production impact: None** (`vitepress` runs only during static build, never exposed at runtime on `docs.wgx-ai.com`). Monitor upstream `vitepress` v2 stable release.
4. **GitHub Account 2FA (`spikeWX`) & `production` Environment Protection Rules**: `https://github.com/settings/security` shows `spikeWX` logs in via Google OAuth (`Password: Not configured`) and **GitHub native 2FA is not enabled yet** (`Two-factor authentication is not enabled yet`). Owner should enable GitHub 2FA (TOTP/Passkey) directly. Also, when later configuring `CLOUDFLARE_API_TOKEN` for CI auto-deploy, add `Required reviewers` and `main`-only branch policy on GitHub's `production` environment (`https://github.com/spikeWX/wgx-ai-platform/settings/environments`).
5. **DMARC Enforcement Progression**: Keep `_dmarc` at `p=none` until Resend/outbound senders are configured and DMARC aggregate reports confirm alignment; then step to `p=quarantine` -> `p=reject`.
6. **Stage 2 HSTS Escalation**: Only after all planned subdomains are live and HTTPS-verified, consider enabling `includeSubDomains`, raising `max-age` to `6-12 months`, and evaluating `preload`. (Note: browsers that cached earlier `includeSubDomains` will expire after the 1-month `max-age` window.)
7. **Cloudflare Zero Trust Access & GitHub Profile Website**: Activate Cloudflare Access when adding any private/admin/Tunnel/AI services; set `https://wgx-ai.com` in GitHub web Profile settings if desired (`gh` CLI token lacks `user` scope).

## 3. Recovery & Rollback Runbook
- **Local Configuration Backups (outside public Git repo)**:
  - Directory (`chmod 700`): `/Users/spike/Desktop/算力/薅羊毛/.local-backups/`
  - Contains `dns-backup-2026-12-17.json` (pre-cleanup 16 DNS rows), `dns-backup-post-cleanup.json`, and `cloudflare-hardening-2026-12-17.json`. Contains zero secrets/tokens.
- **Worker / Static Asset Instant Rollback**:
  ```bash
  npx wrangler versions list -c <path/to/wrangler.jsonc|toml>
  npx wrangler rollback -c <path/to/wrangler.jsonc|toml> <version-id> -y
  ```
- **Git Safe Rollback**:
  ```bash
  git revert <commit-sha>
  git push origin main
  ```

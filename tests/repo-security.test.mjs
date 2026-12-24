import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

function stripJsonComments(raw) {
  return raw
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
}

function findInlineScripts(html) {
  const lower = html.toLowerCase();
  const violations = [];
  let cursor = 0;
  while (cursor < lower.length) {
    const start = lower.indexOf('<script', cursor);
    if (start === -1) break;
    const nextChar = lower[start + 7] || '';
    if (nextChar !== '>' && !/\s/.test(nextChar)) {
      cursor = start + 7;
      continue;
    }
    const openEnd = lower.indexOf('>', start + 7);
    if (openEnd === -1) break;
    const closeStart = lower.indexOf('</script', openEnd + 1);
    const closeEnd = closeStart === -1 ? -1 : lower.indexOf('>', closeStart + 8);
    const attrs = html.slice(start + 7, openEnd);
    const body = (closeStart === -1 ? '' : html.slice(openEnd + 1, closeStart)).trim();
    const hasSrc = /\bsrc\s*=\s*["'][^"']+["']/i.test(attrs);
    if (!hasSrc || body.length > 0) {
      violations.push({ attrs: attrs.trim(), bodyPreview: body.slice(0, 80) });
    }
    cursor = closeEnd === -1 ? openEnd + 1 : closeEnd + 1;
  }
  return violations;
}

test('built robots.txt and sitemap XML files exist and reference wgx-ai.com HTTPS URLs', () => {
  const sites = [
    {
      name: 'main',
      robots: 'apps/main/dist/robots.txt',
      sitemaps: ['apps/main/dist/sitemap-index.xml', 'apps/main/dist/sitemap-0.xml'],
      expectedHost: 'https://wgx-ai.com',
    },
    {
      name: 'docs',
      robots: 'apps/docs/docs/.vitepress/dist/robots.txt',
      sitemaps: ['apps/docs/docs/.vitepress/dist/sitemap.xml'],
      expectedHost: 'https://docs.wgx-ai.com',
    },
    {
      name: 'cv',
      robots: 'apps/cv/robots.txt',
      sitemaps: ['apps/cv/sitemap.xml'],
      expectedHost: 'https://cv.wgx-ai.com',
    },
    {
      name: 'research',
      robots: 'apps/research/robots.txt',
      sitemaps: ['apps/research/sitemap.xml'],
      expectedHost: 'https://research.wgx-ai.com',
    },
  ];

  for (const site of sites) {
    const robotsPath = path.join(ROOT, site.robots);
    assert.ok(fs.existsSync(robotsPath), `Missing robots.txt for ${site.name}: ${site.robots}`);
    const robotsTxt = fs.readFileSync(robotsPath, 'utf8');
    assert.match(robotsTxt, /User-agent:\s*\*/i, `${site.robots} must declare User-agent`);
    assert.ok(
      robotsTxt.includes(`Sitemap: ${site.expectedHost}/sitemap`),
      `${site.robots} must point Sitemap to ${site.expectedHost}`
    );

    for (const smRel of site.sitemaps) {
      const smPath = path.join(ROOT, smRel);
      assert.ok(fs.existsSync(smPath), `Missing sitemap for ${site.name}: ${smRel}`);
      const xml = fs.readFileSync(smPath, 'utf8');
      assert.match(xml, /<(urlset|sitemapindex)\b/, `${smRel} must be valid sitemap XML`);
      const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
      assert.ok(locs.length > 0, `${smRel} must contain <loc> URLs`);
      for (const loc of locs) {
        const parsedLoc = new URL(loc);
        assert.equal(parsedLoc.protocol, 'https:', `${smRel} <loc> must be HTTPS: ${loc}`);
        assert.ok(
          parsedLoc.hostname === 'wgx-ai.com' || parsedLoc.hostname.endsWith('.wgx-ai.com'),
          `${smRel} <loc> must belong to wgx-ai.com: ${loc}`
        );
      }
      assert.doesNotMatch(xml, /workers\.dev/, `${smRel} must not leak workers.dev URLs`);
    }
  }
});

test('publishable directories contain no .env, .dev.vars, or .map files', () => {
  const publishDirs = [
    'apps/main/dist',
    'apps/docs/docs/.vitepress/dist',
    'apps/cv',
    'apps/research',
  ];

  for (const relDir of publishDirs) {
    const absDir = path.join(ROOT, relDir);
    assert.ok(fs.existsSync(absDir), `Publishable directory missing: ${relDir}`);
    const files = walkFiles(absDir);
    for (const file of files) {
      const base = path.basename(file);
      assert.ok(
        !/^\.env(\.|$)/i.test(base) && !/^\.dev\.vars(\.|$)/i.test(base),
        `Sensitive env file found in publishable directory: ${path.relative(ROOT, file)}`
      );
      assert.ok(
        !/\.map$/i.test(base),
        `Sourcemap file found in publishable directory: ${path.relative(ROOT, file)}`
      );
    }
  }
});

test('main, cv, and research HTML pages contain zero inline <script> blocks and reference external scripts', () => {
  const mainDistDir = path.join(ROOT, 'apps/main/dist');
  const mainHtmlFiles = walkFiles(mainDistDir).filter((f) => f.endsWith('.html'));
  assert.ok(mainHtmlFiles.length > 0, 'apps/main/dist must contain built HTML files');

  for (const htmlFile of mainHtmlFiles) {
    const html = fs.readFileSync(htmlFile, 'utf8');
    const violations = findInlineScripts(html);
    assert.deepEqual(
      violations,
      [],
      `Inline <script> found in ${path.relative(ROOT, htmlFile)}: ${JSON.stringify(violations)}`
    );
    assert.match(html, /<script\b[^>]*\bsrc=["']\/nav\.js["']/i, `${path.relative(ROOT, htmlFile)} must load /nav.js`);
  }
  assert.ok(fs.existsSync(path.join(mainDistDir, 'nav.js')), 'apps/main/dist/nav.js must exist');

  const staticPages = [
    { html: 'apps/cv/index.html', script: 'apps/cv/cv.js', src: '/cv.js', ignore: 'apps/cv/.assetsignore' },
    { html: 'apps/research/index.html', script: 'apps/research/research.js', src: '/research.js', ignore: 'apps/research/.assetsignore' },
  ];

  for (const page of staticPages) {
    const htmlContent = fs.readFileSync(path.join(ROOT, page.html), 'utf8');
    const violations = findInlineScripts(htmlContent);
    assert.deepEqual(
      violations,
      [],
      `Inline <script> found in ${page.html}: ${JSON.stringify(violations)}`
    );
    assert.match(
      htmlContent,
      new RegExp(`<script\\b[^>]*\\bsrc=["']${page.src}["']`, 'i'),
      `${page.html} must reference external ${page.src}`
    );
    assert.ok(fs.existsSync(path.join(ROOT, page.script)), `External script missing: ${page.script}`);

    const ignoreLines = fs
      .readFileSync(path.join(ROOT, page.ignore), 'utf8')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    assert.ok(ignoreLines.includes('wrangler.jsonc'), `${page.ignore} must ignore wrangler.jsonc`);
    assert.ok(ignoreLines.includes('.assetsignore'), `${page.ignore} must ignore .assetsignore`);
    assert.ok(
      !ignoreLines.includes(path.basename(page.script)),
      `${page.ignore} must NOT ignore ${path.basename(page.script)}`
    );
  }
});

test('workers/wgx-edge and wrangler configs pass static structural & security checks', async () => {
  const edgeSrcPath = path.join(ROOT, 'workers/wgx-edge/src/index.js');
  assert.ok(fs.existsSync(edgeSrcPath), 'workers/wgx-edge/src/index.js must exist');
  const edgeSrc = fs.readFileSync(edgeSrcPath, 'utf8');

  assert.match(edgeSrc, /export\s+default\s*\{[\s\S]*async\s+fetch\s*\(/, 'wgx-edge must export default { async fetch(...) }');
  assert.doesNotMatch(edgeSrc, /["']Access-Control-Allow-Origin["']\s*:\s*["']\*["']/, 'CORS must not allow wildcard * origin');
  assert.doesNotMatch(edgeSrc, /http:\/\/localhost:/, 'Production CORS must not allow localhost origins');
  assert.match(edgeSrc, /16384/, 'wgx-edge manifest validator must enforce size limit');
  assert.doesNotMatch(edgeSrc, /(ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|sk-[A-Za-z0-9]{20,})/, 'wgx-edge must not contain hardcoded secrets');

  const jsoncConfigs = [
    { cfg: 'apps/main/wrangler.jsonc', headers: 'apps/main/dist/_headers' },
    { cfg: 'apps/docs/wrangler.jsonc', headers: 'apps/docs/docs/.vitepress/dist/_headers' },
    { cfg: 'apps/cv/wrangler.jsonc', headers: 'apps/cv/_headers' },
    { cfg: 'apps/research/wrangler.jsonc', headers: 'apps/research/_headers' },
  ];

  for (const item of jsoncConfigs) {
    const raw = fs.readFileSync(path.join(ROOT, item.cfg), 'utf8');
    const parsed = JSON.parse(stripJsonComments(raw));
    assert.ok(typeof parsed.name === 'string' && parsed.name.length > 0, `${item.cfg} must declare name`);
    assert.ok(typeof parsed.compatibility_date === 'string', `${item.cfg} must declare compatibility_date`);
    assert.equal(parsed.workers_dev, false, `${item.cfg} must disable workers_dev to prevent WAF bypass`);
    assert.equal(parsed.preview_urls, false, `${item.cfg} must disable preview_urls to prevent WAF bypass`);
    assert.ok(parsed.assets && typeof parsed.assets.directory === 'string', `${item.cfg} must declare assets.directory`);
    assert.ok(Array.isArray(parsed.routes) && parsed.routes.length > 0, `${item.cfg} must declare routes`);
    for (const r of parsed.routes) {
      assert.match(r.pattern, /wgx-ai\.com/, `${item.cfg} route must target wgx-ai.com`);
    }
    assert.doesNotMatch(raw, /(CLOUDFLARE_API_TOKEN|ghp_|AKIA[0-9A-Z]{16})/, `${item.cfg} must not contain secrets`);

    const hdrPath = path.join(ROOT, item.headers);
    assert.ok(fs.existsSync(hdrPath), `Missing _headers file: ${item.headers}`);
    const hdrTxt = fs.readFileSync(hdrPath, 'utf8');
    assert.match(hdrTxt, /X-Frame-Options:\s*DENY/i, `${item.headers} must set X-Frame-Options: DENY`);
    assert.match(hdrTxt, /X-Content-Type-Options:\s*nosniff/i, `${item.headers} must set X-Content-Type-Options: nosniff`);
    assert.match(hdrTxt, /Referrer-Policy:/i, `${item.headers} must set Referrer-Policy`);
    assert.match(hdrTxt, /Permissions-Policy:/i, `${item.headers} must set Permissions-Policy`);
    assert.match(hdrTxt, /Content-Security-Policy:/i, `${item.headers} must set Content-Security-Policy`);
  }

  const tomlPath = path.join(ROOT, 'workers/wgx-edge/wrangler.toml');
  const toml = fs.readFileSync(tomlPath, 'utf8');
  assert.match(toml, /^name\s*=\s*"wgx-edge"/m, 'wrangler.toml must declare name = "wgx-edge"');
  assert.match(toml, /^main\s*=\s*"src\/index\.js"/m, 'wrangler.toml must declare main = "src/index.js"');
  assert.match(toml, /^workers_dev\s*=\s*false/m, 'wrangler.toml must disable workers_dev');
  assert.match(toml, /^preview_urls\s*=\s*false/m, 'wrangler.toml must disable preview_urls');
  assert.match(toml, /wgx-ai\.com/, 'wrangler.toml routes must target wgx-ai.com');
  assert.doesNotMatch(toml, /(CLOUDFLARE_API_TOKEN|ghp_|AKIA[0-9A-Z]{16})/, 'wrangler.toml must not contain secrets');
});

test('workers/wgx-edge runtime enforces strict CORS, security headers, size/type limits, and AI fail-closed', async () => {
  const { default: worker } = await import('../workers/wgx-edge/src/index.js');

  const apiHealthRes = await worker.fetch(new Request('https://api.wgx-ai.com/v1/health', {
    headers: { Origin: 'https://lab.wgx-ai.com' },
  }));
  assert.equal(apiHealthRes.status, 200);
  assert.equal(apiHealthRes.headers.get('Access-Control-Allow-Origin'), 'https://lab.wgx-ai.com');
  assert.equal(apiHealthRes.headers.get('X-Frame-Options'), 'DENY');
  assert.equal(apiHealthRes.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.match(apiHealthRes.headers.get('Content-Security-Policy') || '', /default-src 'none'/);

  const badOriginRes = await worker.fetch(new Request('https://api.wgx-ai.com/v1/health', {
    headers: { Origin: 'http://localhost:3000' },
  }));
  assert.equal(badOriginRes.headers.get('Access-Control-Allow-Origin'), null);

  const badCorsPost = await worker.fetch(new Request('https://api.wgx-ai.com/v1/validate-manifest', {
    method: 'POST',
    headers: { Origin: 'https://evil.example', 'Content-Type': 'text/plain' },
    body: '- name: a\n  description: b',
  }));
  assert.equal(badCorsPost.status, 403);

  const badTypeRes = await worker.fetch(new Request('https://api.wgx-ai.com/v1/validate-manifest', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  }));
  assert.equal(badTypeRes.status, 415);

  const oversizeRes = await worker.fetch(new Request('https://api.wgx-ai.com/v1/validate-manifest', {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: 'x'.repeat(16385),
  }));
  assert.equal(oversizeRes.status, 413);

  const validYamlRes = await worker.fetch(new Request('https://api.wgx-ai.com/v1/validate-manifest', {
    method: 'POST',
    headers: { Origin: 'https://lab.wgx-ai.com', 'Content-Type': 'text/plain' },
    body: '- name: researcher\n  description: Search web docs',
  }));
  assert.equal(validYamlRes.status, 200);
  const validBody = await validYamlRes.json();
  assert.equal(validBody.ok, true);
  assert.equal(validBody.workerCount, 1);

  const aiBlockedRes = await worker.fetch(new Request('https://api.wgx-ai.com/v1/ai/chat', {
    method: 'POST',
  }));
  assert.equal(aiBlockedRes.status, 403);

  for (const privPath of ['/v1/mcp/tools', '/v1/rag/query', '/v1/admin/users', '/v1/internal/config', '/v1/private/keys']) {
    const res = await worker.fetch(new Request(`https://api.wgx-ai.com${privPath}`));
    assert.equal(res.status, 403, `Unauthenticated ${privPath} must fail closed with 403`);
  }
  assert.equal(apiHealthRes.headers.get('Strict-Transport-Security'), 'max-age=2592000');

  const labPostBlocked = await worker.fetch(new Request('https://lab.wgx-ai.com/', { method: 'POST' }));
  assert.equal(labPostBlocked.status, 405);

  const labUnknownBlocked = await worker.fetch(new Request('https://lab.wgx-ai.com/unknown-path'));
  assert.equal(labUnknownBlocked.status, 404);

  const statusUnknownBlocked = await worker.fetch(new Request('https://status.wgx-ai.com/unknown-path'));
  assert.equal(statusUnknownBlocked.status, 404);

  const unknownHostBlocked = await worker.fetch(new Request('https://evil.wgx-ai.com/v1/health'));
  assert.equal(unknownHostBlocked.status, 404);

  const unknownApiRouteBlocked = await worker.fetch(new Request('https://api.wgx-ai.com/v1/unknown'));
  assert.equal(unknownApiRouteBlocked.status, 404);

  const wrongMethodHealthBlocked = await worker.fetch(new Request('https://api.wgx-ai.com/v1/health', { method: 'POST' }));
  assert.equal(wrongMethodHealthBlocked.status, 405);

  const labRes = await worker.fetch(new Request('https://lab.wgx-ai.com/'));
  assert.equal(labRes.status, 200);
  const labCsp = labRes.headers.get('Content-Security-Policy') || '';
  assert.doesNotMatch(labCsp, /script-src[^;]*unsafe-inline/);
  assert.match(labCsp, /script-src 'self'/);

  const uiJsRes = await worker.fetch(new Request('https://lab.wgx-ai.com/assets/wgx-ui.js'));
  assert.equal(uiJsRes.status, 200);
  const uiCssRes = await worker.fetch(new Request('https://status.wgx-ai.com/assets/wgx-ui.css'));
  assert.equal(uiCssRes.status, 200);
  const statusJsRes = await worker.fetch(new Request('https://status.wgx-ai.com/assets/status.js'));
  assert.equal(statusJsRes.status, 200);
});

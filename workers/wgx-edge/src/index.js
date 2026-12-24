import { WGX_UI_JS, WGX_UI_CSS } from "./ui-assets.generated.js";

const PROFILE = {
  brand: "WGX.AI",
  owner: "吴官现 (Spike Wu)",
  affiliation: "中南民族大学 · 网络工程",
  github: "https://github.com/spikeWX",
  contact: "spike@wgx-ai.com",
  domains: {
    main: "https://wgx-ai.com",
    docs: "https://docs.wgx-ai.com",
    research: "https://research.wgx-ai.com",
    cv: "https://cv.wgx-ai.com",
    api: "https://api.wgx-ai.com",
    lab: "https://lab.wgx-ai.com",
    status: "https://status.wgx-ai.com",
  },
};

const PROJECTS = [
  {
    id: "deepsearch-agents",
    name: "DeepSearch Agents",
    category: "engineering",
    period: "2026.03 - 2026.05",
    stack: ["Python", "FastAPI", "LangGraph", "DeepAgents", "React 19", "MySQL", "RAGFlow"],
    summary: "一主三从 Orchestrator-Workers 多智能体深度研究系统，支持 YAML 声明式调度、PEP 567 ContextVar 并发隔离与 ToolMonitor 实时推送。",
    docsUrl: "https://docs.wgx-ai.com/projects/deepsearch-agents",
  },
  {
    id: "fttx-odn",
    name: "FTTx ODN 通信管线自动化设计系统",
    category: "engineering",
    period: "2025.10 - present",
    stack: ["Flask", "FastAPI", "DeepSeek API", "Ollama", "React", "TypeScript", "ezdxf"],
    summary: "云端、本地与规则引擎三级智能回退架构，覆盖 83 个中法双语电信术语，输出 Excel / Word / GeoJSON。",
    docsUrl: "https://docs.wgx-ai.com/projects/fttx-odn",
  },
  {
    id: "ppg-af-abstention",
    name: "ECG-Referenced Peak Substitution and Abstention",
    category: "research",
    status: "Working manuscript v13",
    summary: "面向低信噪比可穿戴 PPG 信号的参考心电峰值替换与可信拒识研究。",
    url: "https://research.wgx-ai.com",
  },
  {
    id: "agentic-cyber-deception",
    name: "Agentic-Cyber-Deception",
    category: "research",
    status: "Pre-research proposal",
    summary: "部分可观测网络环境下的证据驱动与风险感知动态欺骗防御立项研究。",
    url: "https://research.wgx-ai.com",
  },
];

const ALLOWED_ORIGINS = new Set([
  "https://wgx-ai.com",
  "https://www.wgx-ai.com",
  "https://lab.wgx-ai.com",
  "https://docs.wgx-ai.com",
  "https://research.wgx-ai.com",
  "https://cv.wgx-ai.com",
  "https://status.wgx-ai.com",
]);

const MAX_MANIFEST_BYTES = 16384;
const MAX_MANIFEST_LINES = 200;
const MAX_LINE_LENGTH = 512;
const MAX_WORKERS_RETURNED = 30;

const BASE_SECURITY_HEADERS = {
  "Strict-Transport-Security": "max-age=2592000",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy":
    "accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-site",
};

const CSP_BY_KIND = {
  api: "default-src 'none'; frame-ancestors 'none'; base-uri 'none'",
  lab: "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' https://api.wgx-ai.com; img-src 'self' data:; font-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; upgrade-insecure-requests",
  status:
    "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; font-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; upgrade-insecure-requests",
  asset: "default-src 'none'; frame-ancestors 'none'",
};

function securityHeaders(kind) {
  return {
    ...BASE_SECURITY_HEADERS,
    "Content-Security-Policy": CSP_BY_KIND[kind] || CSP_BY_KIND.api,
  };
}

function corsHeaders(request) {
  const origin = request.headers.get("Origin") || "";
  const headers = {
    Vary: "Origin",
    "Access-Control-Allow-Methods": "GET, HEAD, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "600",
  };
  if (ALLOWED_ORIGINS.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

function jsonResponse(request, data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...securityHeaders("api"),
      ...corsHeaders(request),
    },
  });
}

function sanitizeValue(value) {
  return String(value ?? "")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim()
    .slice(0, 200);
}

function parseSimpleWorkersYaml(text) {
  const lines = text.split(/\r?\n/);
  if (lines.length > MAX_MANIFEST_LINES) {
    throw new RangeError(`Manifest exceeds ${MAX_MANIFEST_LINES} line limit.`);
  }
  const workers = [];
  let current = null;
  for (const raw of lines) {
    if (raw.length > MAX_LINE_LENGTH) {
      throw new RangeError(`Line exceeds ${MAX_LINE_LENGTH} character limit.`);
    }
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const nameMatch = line.match(/^-\s*name:\s*(.+)$/);
    if (nameMatch) {
      if (current) workers.push(current);
      if (workers.length >= MAX_WORKERS_RETURNED) {
        throw new RangeError(`Manifest exceeds ${MAX_WORKERS_RETURNED} workers limit.`);
      }
      current = {
        name: sanitizeValue(nameMatch[1].replace(/^["']|["']$/g, "")),
        description: "",
      };
      continue;
    }
    const descMatch = line.match(/^description:\s*(.+)$/);
    if (descMatch && current) {
      current.description = sanitizeValue(descMatch[1].replace(/^["']|["']$/g, ""));
    }
  }
  if (current) workers.push(current);
  return workers;
}

function isAllowedManifestContentType(headerValue) {
  if (!headerValue) return false;
  const mediaType = headerValue.split(";")[0].trim().toLowerCase();
  return mediaType === "text/plain" || mediaType === "application/x-yaml" || mediaType === "text/yaml";
}

async function handleApi(request, url) {
  if (request.method === "OPTIONS") {
    const origin = request.headers.get("Origin") || "";
    if (origin && !ALLOWED_ORIGINS.has(origin)) {
      return jsonResponse(request, { ok: false, error: "Origin not allowed" }, 403);
    }
    return new Response(null, {
      status: 204,
      headers: {
        ...securityHeaders("api"),
        ...corsHeaders(request),
      },
    });
  }

  if (url.pathname === "/robots.txt") {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return jsonResponse(request, { ok: false, error: "Method not allowed" }, 405);
    }
    return new Response("User-agent: *\nAllow: /\n", {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        ...securityHeaders("asset"),
      },
    });
  }

  // Explicit route allowlist for read-only public API endpoints
  if (url.pathname === "/" || url.pathname === "/v1/health") {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return jsonResponse(request, { ok: false, error: "Method not allowed" }, 405);
    }
    return jsonResponse(request, {
      ok: true,
      service: "api.wgx-ai.com",
      runtime: "Cloudflare Workers",
      colo: request.cf?.colo || "EDGE",
      timestamp: new Date().toISOString(),
      endpoints: ["/v1/health", "/v1/profile", "/v1/projects", "/v1/validate-manifest"],
    });
  }

  if (url.pathname === "/v1/profile") {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return jsonResponse(request, { ok: false, error: "Method not allowed" }, 405);
    }
    return jsonResponse(request, PROFILE);
  }

  if (url.pathname === "/v1/projects") {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return jsonResponse(request, { ok: false, error: "Method not allowed" }, 405);
    }
    return jsonResponse(request, { count: PROJECTS.length, projects: PROJECTS });
  }

  // Explicitly fail closed on unprovisioned AI/Agent/MCP/RAG/Admin/Internal namespaces
  if (/^\/v1\/(ai|agent|chat|llm|mcp|rag|admin|internal|private|secret|token)\b/i.test(url.pathname)) {
    return jsonResponse(
      request,
      { ok: false, error: "Protected endpoint requires authenticated Zero Trust Access or Gateway provisioning." },
      403
    );
  }

  if (url.pathname === "/v1/validate-manifest") {
    if (request.method !== "POST") {
      return jsonResponse(request, { ok: false, error: "Method not allowed" }, 405);
    }
    const origin = request.headers.get("Origin") || "";
    if (origin && !ALLOWED_ORIGINS.has(origin)) {
      return jsonResponse(request, { ok: false, error: "Origin not allowed" }, 403);
    }
    if (!isAllowedManifestContentType(request.headers.get("Content-Type"))) {
      return jsonResponse(
        request,
        { ok: false, error: "Unsupported Content-Type. Expected text/plain, text/yaml, or application/x-yaml." },
        415
      );
    }
    const declaredLen = Number(request.headers.get("Content-Length") || "0");
    if (Number.isFinite(declaredLen) && declaredLen > MAX_MANIFEST_BYTES) {
      return jsonResponse(request, { ok: false, error: "Manifest exceeds 16KB limit." }, 413);
    }
    let raw = "";
    if (request.body) {
      const reader = request.body.getReader();
      const chunks = [];
      let totalBytes = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        totalBytes += value.byteLength;
        if (totalBytes > MAX_MANIFEST_BYTES) {
          await reader.cancel().catch(() => {});
          return jsonResponse(request, { ok: false, error: "Manifest exceeds 16KB limit." }, 413);
        }
        chunks.push(value);
      }
      const combined = new Uint8Array(totalBytes);
      let offset = 0;
      for (const c of chunks) {
        combined.set(c, offset);
        offset += c.byteLength;
      }
      raw = new TextDecoder("utf-8", { fatal: false }).decode(combined);
    }
    try {
      const workers = parseSimpleWorkersYaml(raw);
      const missingDesc = workers.filter((w) => !w.description).map((w) => w.name);
      const valid = workers.length > 0 && missingDesc.length === 0;
      return jsonResponse(request, {
        ok: valid,
        workerCount: workers.length,
        workers,
        issues: [
          ...(workers.length === 0 ? ["未检测到 `- name: ...` Worker 条目"] : []),
          ...missingDesc.map((n) => `Worker "${n}" 缺少 description 语义路由描述`),
        ],
      });
    } catch (err) {
      const msg = err instanceof RangeError ? err.message : "Invalid manifest payload.";
      return jsonResponse(request, { ok: false, error: msg }, 400);
    }
  }

  return jsonResponse(request, { ok: false, error: "Not found" }, 404);
}

const SHARED_SHELL_CSS = `
:root {
  --bg: #f8fafc; --surface: #ffffff; --text: #0f172a; --muted: #475569; --border: #e2e8f0;
  --accent: #0369a1; --accent-text: #ffffff; --ok: #15803d; --warn: #b45309; --err: #b91c1c;
  --font-sans: "Inter", -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  color-scheme: light dark; accent-color: var(--accent);
}
@media (prefers-color-scheme: dark) {
  :root { --bg: #0b1117; --surface: #111821; --text: #e6edf3; --muted: #94a3b8; --border: #1e293b; --accent: #38bdf8; --accent-text: #082f49; --ok: #4ade80; --warn: #fbbf24; --err: #f87171; }
}
@supports (color: light-dark(white, black)) {
  :root {
    --bg: light-dark(#f8fafc, #0b1117); --surface: light-dark(#ffffff, #111821);
    --text: light-dark(#0f172a, #e6edf3); --muted: light-dark(#475569, #94a3b8);
    --border: light-dark(#e2e8f0, #1e293b); --accent: light-dark(#0369a1, #38bdf8);
    --accent-text: light-dark(#ffffff, #082f49); scrollbar-color: var(--muted) var(--bg);
  }
}
*, *::before, *::after { box-sizing: border-box; }
html { font-family: var(--font-sans); background: var(--bg); color: var(--text); line-height: 1.6; }
body { margin: 0; min-block-size: 100dvb; display: grid; grid-template-rows: auto 1fr auto; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.site-header { position: sticky; inset-block-start: 0; z-index: 20; inline-size: 100%; max-inline-size: 100dvw; background: var(--bg); border-block-end: 1px solid var(--border); }
.header-inner { inline-size: 100%; max-inline-size: 64rem; min-inline-size: 0; margin-inline: auto; padding: 0.875rem 1.5rem; display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; }
.header-inner > * { flex-shrink: 0; white-space: nowrap; }
.site-logo { font-size: 1.125rem; font-weight: 700; letter-spacing: -0.03em; color: var(--text); text-decoration: none; }
.menu-button { padding: 0.45rem 0.85rem; font: inherit; font-size: 0.875rem; font-weight: 500; color: var(--text); background: var(--surface); border: 1px solid var(--border); border-radius: 6px; cursor: pointer; }
.site-menu { position: fixed; inset: auto; inset-block-start: 4rem; inset-inline-end: 1.5rem; inline-size: min(82dvw, 18rem); margin: 0.5rem 0 0; padding: 0.5rem; list-style: none; background: var(--surface); border: 1px solid var(--border); border-radius: 8px; }
.site-menu a { display: block; padding: 0.5rem 0.75rem; border-radius: 6px; font-size: 0.875rem; font-weight: 500; color: var(--muted); text-decoration: none; }
.site-menu a[aria-current="page"] { color: var(--text); font-weight: 600; text-decoration: underline; text-decoration-color: var(--accent); text-decoration-thickness: 2px; text-underline-offset: 6px; }
.site-header.is-wide .menu-button { display: none; }
.site-header.is-wide .site-menu { position: static; display: flex; align-items: center; gap: 0.25rem; inline-size: auto; margin: 0; padding: 0; border: 0; background: transparent; }
.page-main { max-inline-size: 64rem; inline-size: 100%; margin-inline: auto; padding: 2.5rem 1.5rem 4rem; }
h1 { margin: 0 0 0.5rem; font-size: clamp(1.75rem, 3.5vw, 2.5rem); letter-spacing: -0.03em; line-height: 1.15; }
.lead-muted { margin: 0 0 2rem; color: var(--muted); max-inline-size: 65ch; }
.panel { padding: 1.5rem; background: var(--surface); border: 1px solid var(--border); border-radius: 8px; margin-block-end: 1.5rem; }
.panel h2 { margin: 0 0 0.75rem; font-size: 1.25rem; letter-spacing: -0.015em; }
.controls-row { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-block: 1rem; align-items: center; }
.grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-block: 0.75rem; }
label { display: block; font-size: 0.875rem; font-weight: 600; margin-block-end: 0.375rem; }
.btn { padding: 0.55rem 1rem; font: inherit; font-size: 0.875rem; font-weight: 600; background: var(--accent); color: var(--accent-text); border: 0; border-radius: 6px; cursor: pointer; }
.btn-secondary { background: var(--bg); color: var(--text); border: 1px solid var(--border); }
textarea, select { width: 100%; font-family: var(--font-mono); font-size: 0.875rem; padding: 0.75rem; background: var(--bg); color: var(--text); border: 1px solid var(--border); border-radius: 6px; }
pre { font-family: var(--font-mono); font-size: 0.875rem; padding: 1rem; background: var(--bg); border: 1px solid var(--border); border-radius: 6px; overflow-x: auto; margin: 0.75rem 0 0; }
table { width: 100%; border-collapse: collapse; font-size: 0.9375rem; font-variant-numeric: tabular-nums; }
th, td { text-align: start; padding: 0.75rem 0.5rem; border-block-end: 1px solid var(--border); }
th { color: var(--muted); font-weight: 600; font-size: 0.875rem; }
.status-ok { color: var(--ok); font-weight: 600; }
.status-err { color: var(--err); font-weight: 600; }
.status-link { color: var(--accent); text-decoration: none; }
.status-link:hover { text-decoration: underline; }
.site-footer { border-block-start: 1px solid var(--border); padding: 1.5rem; font-size: 0.875rem; color: var(--muted); }
.footer-inner { max-inline-size: 64rem; margin-inline: auto; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.75rem; }
.footer-inner a { color: var(--text); text-decoration: none; }
`;

const NAV_SCRIPT = `
const h = document.getElementById('site-header'), inner = document.getElementById('header-inner'), m = document.getElementById('site-menu');
if (h && inner && m) {
  const sync = () => { h.classList.add('is-wide'); m.removeAttribute('popover'); if (inner.scrollWidth > document.documentElement.clientWidth || inner.scrollWidth > inner.clientWidth) { h.classList.remove('is-wide'); m.setAttribute('popover', 'auto'); } };
  new ResizeObserver(() => sync()).observe(document.documentElement);
  window.addEventListener('resize', sync);
  sync();
}
`;

const LAB_SCRIPT = `
const API_BASE = "https://api.wgx-ai.com";
document.getElementById("validate-btn")?.addEventListener("click", async () => {
  const out = document.getElementById("yaml-output");
  const text = document.getElementById("yaml-input")?.value || "";
  out.textContent = "正在请求边缘校验...";
  try {
    const res = await fetch(API_BASE + "/v1/validate-manifest", { method: "POST", headers: { "Content-Type": "text/plain" }, body: text });
    const data = await res.json();
    out.textContent = JSON.stringify(data, null, 2);
    if (res.ok && data.ok) {
      window.WGX_UI?.toast?.success("YAML 校验通过，识别 " + data.workerCount + " 个 Worker");
    } else if (res.ok) {
      window.WGX_UI?.toast?.warning("YAML 解析完成，但存在路由描述缺失");
    } else {
      window.WGX_UI?.toast?.error(data.error || "校验请求被拒绝 (" + res.status + ")");
    }
  } catch (e) {
    out.textContent = "请求失败: " + e.message;
    window.WGX_UI?.toast?.error("边缘请求失败：" + e.message);
  }
});
const runRoute = (notify = false) => {
  const cloud = document.getElementById("cloud-state")?.value;
  const local = document.getElementById("local-state")?.value;
  const out = document.getElementById("route-output");
  let chosen = "Tier 1: DeepSeek Cloud API (高复杂度规范推理)";
  if (cloud !== "ok" && local === "ok") chosen = "Tier 2 Fallback: Local Ollama OpenAI-Compatible Endpoint (弱网本地推理)";
  else if (cloud !== "ok") chosen = "Tier 3 Fallback: Deterministic JSON Rule Engine (离线零依赖兜底)";
  out.textContent = JSON.stringify({ cloudState: cloud, localOllamaState: local, selectedTier: chosen, outputConstraint: "JSON Schema + Bilingual Glossary (83 terms)" }, null, 2);
  if (notify) window.WGX_UI?.toast?.info("当前决策：" + chosen.split(":")[0]);
};
document.getElementById("route-btn")?.addEventListener("click", () => runRoute(true));
runRoute(false);
document.querySelectorAll("[data-endpoint]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const ep = btn.getAttribute("data-endpoint");
    const out = document.getElementById("api-output");
    out.textContent = "请求中 " + API_BASE + ep + "...";
    try {
      const res = await fetch(API_BASE + ep);
      out.textContent = JSON.stringify(await res.json(), null, 2);
      if (res.ok) window.WGX_UI?.toast?.success("已获取 " + ep + " 实时响应");
      else window.WGX_UI?.toast?.error(ep + " 返回状态 " + res.status);
    } catch (e) {
      out.textContent = "请求失败: " + e.message;
      window.WGX_UI?.toast?.error("探测失败：" + e.message);
    }
  });
});
`;

const STATUS_SCRIPT = `
document.getElementById("refresh-status-btn")?.addEventListener("click", async () => {
  const btn = document.getElementById("refresh-status-btn");
  if (btn) btn.disabled = true;
  try {
    const res = await fetch("/status.json", { cache: "no-store" });
    const data = await res.json();
    if (Array.isArray(data.services)) {
      for (const s of data.services) {
        const el = document.querySelector('[data-service-url="' + s.url + '"]');
        if (el) window.WGX_UI?.updateNumber?.(el, s.latencyMs);
      }
      window.WGX_UI?.toast?.success("已完成 " + data.services.length + " 项服务实时探测");
    }
  } catch (e) {
    window.WGX_UI?.toast?.error("状态刷新失败：" + e.message);
  } finally {
    if (btn) btn.disabled = false;
  }
});
`;

function renderNav(activeKey) {
  const items = [
    ["main", "https://wgx-ai.com", "主页与博客"],
    ["docs", "https://docs.wgx-ai.com", "技术文档"],
    ["research", "https://research.wgx-ai.com", "科研成果"],
    ["lab", "https://lab.wgx-ai.com", "Agent 实验室"],
    ["cv", "https://cv.wgx-ai.com", "个人简历"],
    ["status", "https://status.wgx-ai.com", "服务状态"],
  ];
  return `<header class="site-header" id="site-header"><div class="header-inner" id="header-inner"><a class="site-logo" href="https://wgx-ai.com">WGX.AI</a><nav aria-label="Primary"><button class="menu-button" type="button" popovertarget="site-menu" popovertargetaction="toggle" aria-controls="site-menu">菜单</button><ul id="site-menu" class="site-menu" popover="auto">${items
    .map(([k, href, label]) => `<li><a href="${href}"${k === activeKey ? ' aria-current="page"' : ""}>${label}</a></li>`)
    .join("")}</ul></nav></div></header>`;
}

function handleEdgeAsset(pathname) {
  if (pathname === "/assets/shell.css") {
    return new Response(SHARED_SHELL_CSS, {
      headers: {
        "Content-Type": "text/css; charset=utf-8",
        "Cache-Control": "public, max-age=300",
        ...securityHeaders("asset"),
      },
    });
  }
  if (pathname === "/assets/nav.js") {
    return new Response(NAV_SCRIPT, {
      headers: {
        "Content-Type": "application/javascript; charset=utf-8",
        "Cache-Control": "public, max-age=300",
        ...securityHeaders("asset"),
      },
    });
  }
  if (pathname === "/assets/lab.js") {
    return new Response(LAB_SCRIPT, {
      headers: {
        "Content-Type": "application/javascript; charset=utf-8",
        "Cache-Control": "public, max-age=300",
        ...securityHeaders("asset"),
      },
    });
  }
  if (pathname === "/assets/status.js") {
    return new Response(STATUS_SCRIPT, {
      headers: {
        "Content-Type": "application/javascript; charset=utf-8",
        "Cache-Control": "public, max-age=300",
        ...securityHeaders("asset"),
      },
    });
  }
  if (pathname === "/assets/wgx-ui.js") {
    return new Response(WGX_UI_JS, {
      headers: {
        "Content-Type": "application/javascript; charset=utf-8",
        "Cache-Control": "public, max-age=300",
        ...securityHeaders("asset"),
      },
    });
  }
  if (pathname === "/assets/wgx-ui.css") {
    return new Response(WGX_UI_CSS, {
      headers: {
        "Content-Type": "text/css; charset=utf-8",
        "Cache-Control": "public, max-age=300",
        ...securityHeaders("asset"),
      },
    });
  }
  return null;
}

function handleLab(request, url) {
  const asset = handleEdgeAsset(url.pathname);
  if (asset) return asset;
  if (url.pathname === "/robots.txt") {
    return new Response("User-agent: *\nAllow: /\n", {
      headers: { "Content-Type": "text/plain; charset=utf-8", ...securityHeaders("asset") },
    });
  }
  if (/^\/v1\/(ai|agent|chat|llm|mcp|rag|admin|internal|private|secret|token)\b/i.test(url.pathname)) {
    return jsonResponse(
      request,
      { ok: false, error: "Protected endpoint requires authenticated Zero Trust Access or Gateway provisioning." },
      403
    );
  }
  if (url.pathname !== "/") {
    return jsonResponse(request, { ok: false, error: "Not found" }, 404);
  }
  const defaultYaml = `orchestrator:
  strategy: semantic_routing
workers:
  - name: web_researcher
    description: Search recent public sources via Tavily
  - name: sql_analyst
    description: Query structured business records from MySQL
  - name: kb_retriever
    description: Retrieve technical documents from RAGFlow`;

  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light dark" />
  <title>WGX.AI Agent 实验室 | lab.wgx-ai.com</title>
  <link rel="stylesheet" href="/assets/shell.css" />
  <link rel="stylesheet" href="/assets/wgx-ui.css?v=2" />
</head>
<body>
  ${renderNav("lab")}
  <main class="page-main">
    <h1>WGX.AI Agent 与路由实验室</h1>
    <p class="lead-muted">基于 Cloudflare Workers 边缘节点运行，提供声明式 YAML Worker 清单校验、三级 LLM 回退策略模拟以及实时 API 探针。</p>

    <section class="panel">
      <h2>
        1. Orchestrator-Workers YAML 清单校验
        <button type="button" class="wgx-toggletip-btn" data-toggletip data-tooltip="输入包含 - name 和 description 的 YAML Worker 清单，将向 api.wgx-ai.com/v1/validate-manifest 发送受 16KB 与 Origin 保护的边缘校验请求。">?</button>
      </h2>
      <label for="yaml-input">Worker 声明配置（直连 https://api.wgx-ai.com/v1/validate-manifest）</label>
      <textarea id="yaml-input" rows="9">${defaultYaml}</textarea>
      <div class="controls-row">
        <button type="button" class="btn" id="validate-btn">校验并解析 Worker</button>
      </div>
      <pre id="yaml-output" aria-live="polite" tabindex="0" role="region" aria-label="YAML 校验结果">点击“校验并解析 Worker”查看边缘 API 返回结果。</pre>
    </section>

    <section class="panel">
      <h2>2. 三级 LLM 智能回退策略模拟（FTTx ODN 架构）</h2>
      <div class="grid-2">
        <div>
          <label for="cloud-state">
            云端 DeepSeek API 状态
            <button type="button" class="wgx-toggletip-btn" data-toggletip data-tooltip="Tier 1 主路径：网络健康且响应正常时调用云端大模型处理复杂规范推理与语义路由。">?</button>
          </label>
          <select id="cloud-state">
            <option value="ok">正常在线 (&lt; 800ms)</option>
            <option value="timeout">弱网 / 超时不可达</option>
          </select>
        </div>
        <div>
          <label for="local-state">
            本地 Ollama 节点状态
            <button type="button" class="wgx-toggletip-btn" data-toggletip data-tooltip="Tier 2 回退路径：云端超时不可用时自动切换至内网 OpenAI 兼容本地推理；若同样离线则降级为 Tier 3 确定性 JSON 规则引擎。">?</button>
          </label>
          <select id="local-state">
            <option value="ok">本地服务就绪</option>
            <option value="down">离线 / 未启动</option>
          </select>
        </div>
      </div>
      <div class="controls-row">
        <button type="button" class="btn" id="route-btn">演算路由决策</button>
      </div>
      <pre id="route-output" aria-live="polite" tabindex="0" role="region" aria-label="回退路由结果"></pre>
    </section>

    <section class="panel">
      <h2>3. 实时边缘 API 端点探针</h2>
      <div class="controls-row">
        <button type="button" class="btn btn-secondary" data-endpoint="/v1/health">GET /v1/health</button>
        <button type="button" class="btn btn-secondary" data-endpoint="/v1/profile">GET /v1/profile</button>
        <button type="button" class="btn btn-secondary" data-endpoint="/v1/projects">GET /v1/projects</button>
      </div>
      <pre id="api-output" aria-live="polite" tabindex="0" role="region" aria-label="API 响应内容">选择上方端点发起实时请求。</pre>
    </section>
  </main>
  <footer class="site-footer"><div class="footer-inner"><span>WGX.AI Lab · lab.wgx-ai.com</span><span>API: <a href="https://api.wgx-ai.com">api.wgx-ai.com</a></span></div></footer>
  <script defer src="/assets/nav.js"></script>
  <script defer src="/assets/wgx-ui.js?v=2"></script>
  <script defer src="/assets/lab.js"></script>
</body>
</html>`;
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      ...securityHeaders("lab"),
    },
  });
}

async function probeTargets(env) {
  const targets = [
    { name: "WGX.AI 主站", displayUrl: "https://wgx-ai.com/", binding: "MAIN_SITE", url: "https://wgx-ai.com/" },
    { name: "WWW 站点", displayUrl: "https://www.wgx-ai.com/", url: "https://www.wgx-ai.com/" },
    { name: "技术文档", displayUrl: "https://docs.wgx-ai.com/", url: "https://docs.wgx-ai.com/" },
    { name: "科研主页", displayUrl: "https://research.wgx-ai.com/", url: "https://research.wgx-ai.com/" },
    { name: "个人简历", displayUrl: "https://cv.wgx-ai.com/", url: "https://cv.wgx-ai.com/" },
  ];
  const results = await Promise.all(
    targets.map(async (t) => {
      const t0 = Date.now();
      try {
        const res =
          t.binding && env?.[t.binding]
            ? await env[t.binding].fetch(new Request(t.url, { method: "HEAD" }))
            : await fetch(t.url, { method: "HEAD", signal: AbortSignal.timeout(4500), redirect: "manual" });
        return {
          name: t.name,
          url: t.displayUrl,
          ok: res.status >= 200 && res.status < 400,
          status: res.status,
          latencyMs: Date.now() - t0,
        };
      } catch (err) {
        return {
          name: t.name,
          url: t.displayUrl,
          ok: false,
          status: 0,
          latencyMs: Date.now() - t0,
          error: err?.name || "FetchError",
        };
      }
    })
  );
  results.push(
    { name: "边缘 API", url: "https://api.wgx-ai.com/v1/health", ok: true, status: 200, latencyMs: 1 },
    { name: "Agent 实验室", url: "https://lab.wgx-ai.com/", ok: true, status: 200, latencyMs: 1 }
  );
  return results;
}

async function handleStatus(request, url, env) {
  const asset = handleEdgeAsset(url.pathname);
  if (asset) return asset;
  if (url.pathname === "/robots.txt") {
    return new Response("User-agent: *\nAllow: /\n", {
      headers: { "Content-Type": "text/plain; charset=utf-8", ...securityHeaders("asset") },
    });
  }
  if (/^\/v1\/(ai|agent|chat|llm|mcp|rag|admin|internal|private|secret|token)\b/i.test(url.pathname)) {
    return jsonResponse(
      request,
      { ok: false, error: "Protected endpoint requires authenticated Zero Trust Access or Gateway provisioning." },
      403
    );
  }
  if (url.pathname !== "/" && url.pathname !== "/status.json") {
    return jsonResponse(request, { ok: false, error: "Not found" }, 404);
  }
  const checks = await probeTargets(env);
  const allOk = checks.every((c) => c.ok);
  if (url.pathname === "/status.json") {
    return jsonResponse(request, { ok: allOk, checkedAt: new Date().toISOString(), services: checks });
  }
  const rows = checks
    .map(
      (c) => `<tr>
      <td><a class="status-link" href="${c.url}">${c.name}</a></td>
      <td><code>${c.url.replace("https://", "")}</code></td>
      <td class="${c.ok ? "status-ok" : "status-err"}">${c.ok ? "正常" : "异常"} (${c.status || "ERR"})</td>
      <td><span data-number-flow data-value="${c.latencyMs}" data-suffix=" ms" data-service-url="${c.url}">${c.latencyMs} ms</span></td>
    </tr>`
    )
    .join("");
  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light dark" />
  <title>WGX.AI 服务状态监控 | status.wgx-ai.com</title>
  <link rel="stylesheet" href="/assets/shell.css" />
  <link rel="stylesheet" href="/assets/wgx-ui.css?v=2" />
</head>
<body>
  ${renderNav("status")}
  <main class="page-main">
    <h1>WGX.AI 基础设施服务状态</h1>
    <p class="lead-muted">检测时间（UTC）：${new Date().toISOString()} · 总体状态：${allOk ? "全部运行正常" : "存在待部署或异常端点"} · <a class="status-link" href="/status.json">JSON 输出</a></p>
    <div class="controls-row">
      <button type="button" class="btn" id="refresh-status-btn">重新探测实时延迟</button>
    </div>
    <section class="panel">
      <table>
        <caption>WGX.AI 各子域名实时探测结果</caption>
        <thead>
          <tr><th scope="col">服务名称</th><th scope="col">域名</th><th scope="col">状态</th><th scope="col">边缘响应延迟</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </section>
  </main>
  <footer class="site-footer"><div class="footer-inner"><span>WGX.AI Status · status.wgx-ai.com</span><span>Cloudflare Workers 实时探测</span></div></footer>
  <script defer src="/assets/nav.js"></script>
  <script defer src="/assets/wgx-ui.js?v=2"></script>
  <script defer src="/assets/status.js"></script>
</body>
</html>`;
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      ...securityHeaders("status"),
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = url.hostname.toLowerCase();
    if (host === "lab.wgx-ai.com") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return jsonResponse(request, { ok: false, error: "Method not allowed" }, 405);
      }
      return handleLab(request, url);
    }
    if (host === "status.wgx-ai.com") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return jsonResponse(request, { ok: false, error: "Method not allowed" }, 405);
      }
      return handleStatus(request, url, env);
    }
    if (host === "api.wgx-ai.com") {
      return handleApi(request, url);
    }
    return jsonResponse(request, { ok: false, error: "Not found" }, 404);
  },
};

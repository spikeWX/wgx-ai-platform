import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Command } from 'cmdk';
import { Toaster, toast } from 'sonner';
import NumberFlow, { define as defineNumberFlow } from 'number-flow';
import { computePosition, flip, shift, offset, arrow, autoUpdate } from '@floating-ui/dom';
import 'sonner/dist/styles.css';

if (typeof customElements !== 'undefined' && !customElements.get('number-flow')) {
  defineNumberFlow('number-flow', NumberFlow);
}

const SEARCH_ITEMS = {
  sites: [
    { id: 'site-main', title: '主页与博客 · wgx-ai.com', keywords: 'home blog main 主站 博客', href: 'https://wgx-ai.com/' },
    { id: 'site-docs', title: '技术文档 · docs.wgx-ai.com', keywords: 'docs vitepress 文档 指南', href: 'https://docs.wgx-ai.com/' },
    { id: 'site-research', title: '科研成果 · research.wgx-ai.com', keywords: 'research paper bibtex 科研 论文', href: 'https://research.wgx-ai.com/' },
    { id: 'site-lab', title: 'Agent 实验室 · lab.wgx-ai.com', keywords: 'lab agent yaml llm 实验室', href: 'https://lab.wgx-ai.com/' },
    { id: 'site-cv', title: '个人简历 · cv.wgx-ai.com', keywords: 'cv resume 简历 教育 技能', href: 'https://cv.wgx-ai.com/' },
    { id: 'site-status', title: '服务状态 · status.wgx-ai.com', keywords: 'status health latency 状态 监控', href: 'https://status.wgx-ai.com/' },
    { id: 'site-api', title: '边缘 API · api.wgx-ai.com', keywords: 'api workers json health', href: 'https://api.wgx-ai.com/v1/health' },
  ],
  posts: [
    {
      id: 'post-deepsearch',
      title: 'DeepSearch Agents 中的 YAML 声明式编排与并发会话隔离',
      keywords: 'deepsearch yaml contextvar fastapi langgraph toolmonitor',
      href: 'https://wgx-ai.com/blog/deepsearch-orchestrator-workers',
    },
    {
      id: 'post-fttx',
      title: 'FTTx ODN 自动化设计系统的三级智能回退架构',
      keywords: 'fttx odn deepseek ollama json schema 回退',
      href: 'https://wgx-ai.com/blog/resilient-three-tier-llm-routing',
    },
    {
      id: 'post-ppg',
      title: 'PPG 房颤筛查中的参考峰值替换与可信拒识笔记',
      keywords: 'ppg ecg abstention 房颤 拒识 生物医学',
      href: 'https://wgx-ai.com/blog/ppg-ecg-peak-substitution-abstention',
    },
  ],
  research: [
    {
      id: 'res-ppg',
      title: 'ECG-Referenced Peak Substitution and Abstention (v13)',
      keywords: 'ppg ecg abstention paper manuscript bibtex',
      href: 'https://research.wgx-ai.com/#paper-ppg',
    },
    {
      id: 'res-acd',
      title: 'Agentic-Cyber-Deception: 动态网络安全欺骗防御',
      keywords: 'agentic cyber deception security 欺骗防御',
      href: 'https://research.wgx-ai.com/#paper-acd',
    },
  ],
};

function CommandPalette() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    const onTriggerClick = (e) => {
      const trigger = e.target.closest('[data-cmdk-trigger]');
      if (trigger) {
        e.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('click', onTriggerClick);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('click', onTriggerClick);
    };
  }, []);

  const navigate = (href) => {
    setOpen(false);
    window.location.assign(href);
  };

  const copyEmail = async (email) => {
    setOpen(false);
    try {
      await navigator.clipboard.writeText(email);
      toast.success(`已复制邮箱 ${email}`);
    } catch {
      toast.error('复制失败，请手动复制');
    }
  };

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label="WGX.AI 全站快捷搜索与导航"
      className="wgx-cmdk-dialog"
    >
      <div className="wgx-cmdk-header">
        <Command.Input placeholder="搜索站点、技术文章、科研课题或快捷操作..." className="wgx-cmdk-input" />
        <button type="button" className="wgx-cmdk-esc" onClick={() => setOpen(false)} aria-label="关闭搜索面板">
          Esc
        </button>
      </div>
      <Command.List className="wgx-cmdk-list">
        <Command.Empty className="wgx-cmdk-empty">未找到匹配内容，试试关键词：Agent、PPG、CV、Status</Command.Empty>
        <Command.Group heading="站点导航" className="wgx-cmdk-group">
          {SEARCH_ITEMS.sites.map((item) => (
            <Command.Item
              key={item.id}
              value={`${item.title} ${item.keywords}`}
              onSelect={() => navigate(item.href)}
              className="wgx-cmdk-item"
            >
              <span>{item.title}</span>
              <span className="wgx-cmdk-badge">站点</span>
            </Command.Item>
          ))}
        </Command.Group>
        <Command.Group heading="技术文章" className="wgx-cmdk-group">
          {SEARCH_ITEMS.posts.map((item) => (
            <Command.Item
              key={item.id}
              value={`${item.title} ${item.keywords}`}
              onSelect={() => navigate(item.href)}
              className="wgx-cmdk-item"
            >
              <span>{item.title}</span>
              <span className="wgx-cmdk-badge">博客</span>
            </Command.Item>
          ))}
        </Command.Group>
        <Command.Group heading="科研课题" className="wgx-cmdk-group">
          {SEARCH_ITEMS.research.map((item) => (
            <Command.Item
              key={item.id}
              value={`${item.title} ${item.keywords}`}
              onSelect={() => navigate(item.href)}
              className="wgx-cmdk-item"
            >
              <span>{item.title}</span>
              <span className="wgx-cmdk-badge">科研</span>
            </Command.Item>
          ))}
        </Command.Group>
        <Command.Group heading="快捷操作" className="wgx-cmdk-group">
          <Command.Item
            value="copy email spike@wgx-ai.com 复制联系邮箱"
            onSelect={() => copyEmail('spike@wgx-ai.com')}
            className="wgx-cmdk-item"
          >
            <span>复制个人邮箱：spike@wgx-ai.com</span>
            <span className="wgx-cmdk-badge">动作</span>
          </Command.Item>
          <Command.Item
            value="copy research email research@wgx-ai.com 复制科研邮箱"
            onSelect={() => copyEmail('research@wgx-ai.com')}
            className="wgx-cmdk-item"
          >
            <span>复制科研邮箱：research@wgx-ai.com</span>
            <span className="wgx-cmdk-badge">动作</span>
          </Command.Item>
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}

function initToasts() {
  let rootEl = document.getElementById('wgx-toast-root');
  if (!rootEl) {
    rootEl = document.createElement('div');
    rootEl.id = 'wgx-toast-root';
    document.body.appendChild(rootEl);
  }
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  createRoot(rootEl).render(
    <Toaster position="bottom-right" richColors closeButton theme={prefersDark ? 'dark' : 'light'} />
  );

  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-copy-text]');
    if (!btn) return;
    const text = btn.getAttribute('data-copy-text');
    const label = btn.getAttribute('data-copy-label') || '内容';
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`已复制${label}：${text}`);
    } catch {
      toast.error('复制失败，请手动复制');
    }
  });
}

function initCmdk() {
  if (!document.body.hasAttribute('data-wgx-cmdk') && !document.querySelector('[data-cmdk-trigger]')) {
    return;
  }
  let cmdRoot = document.getElementById('wgx-cmdk-root');
  if (!cmdRoot) {
    cmdRoot = document.createElement('div');
    cmdRoot.id = 'wgx-cmdk-root';
    document.body.appendChild(cmdRoot);
  }
  createRoot(cmdRoot).render(<CommandPalette />);
}

function updateNumberFlowEl(host, nextValue) {
  const num = Number(nextValue);
  if (!Number.isFinite(num)) return;
  let nf = host.querySelector('number-flow');
  if (!nf) {
    nf = document.createElement('number-flow');
    const prefix = host.getAttribute('data-prefix') || '';
    const suffix = host.getAttribute('data-suffix') || '';
    if (prefix) nf.numberPrefix = prefix;
    if (suffix) nf.numberSuffix = suffix;
    nf.respectMotionPreference = true;
    host.textContent = '';
    host.appendChild(nf);
  }
  nf.update(num);
}

function initNumberFlows() {
  const hosts = Array.from(document.querySelectorAll('[data-number-flow]'));
  if (hosts.length === 0) return;

  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const animateHost = (host) => {
    const target = Number(host.getAttribute('data-value'));
    if (!Number.isFinite(target)) return;
    if (reduceMotion) {
      updateNumberFlowEl(host, target);
      return;
    }
    updateNumberFlowEl(host, 0);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => updateNumberFlowEl(host, target));
    });
  };

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            animateHost(entry.target);
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.2 }
    );
    for (const host of hosts) io.observe(host);
  } else {
    for (const host of hosts) animateHost(host);
  }
}

function initFloatingTooltips() {
  const triggers = Array.from(document.querySelectorAll('[data-tooltip]'));
  if (triggers.length === 0) return;

  const tooltip = document.createElement('div');
  tooltip.id = 'wgx-floating-tooltip';
  tooltip.className = 'wgx-tooltip';
  tooltip.setAttribute('role', 'tooltip');
  tooltip.hidden = true;

  const contentEl = document.createElement('div');
  contentEl.className = 'wgx-tooltip-body';
  const arrowEl = document.createElement('div');
  arrowEl.className = 'wgx-tooltip-arrow';
  tooltip.appendChild(contentEl);
  tooltip.appendChild(arrowEl);
  document.body.appendChild(tooltip);

  let activeTrigger = null;
  let cleanupAutoUpdate = null;
  let hideTimer = null;
  let openedViaHover = false;

  const hide = () => {
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
    if (cleanupAutoUpdate) {
      cleanupAutoUpdate();
      cleanupAutoUpdate = null;
    }
    if (activeTrigger) {
      activeTrigger.removeAttribute('aria-describedby');
      if (activeTrigger.hasAttribute('data-toggletip')) {
        activeTrigger.setAttribute('aria-expanded', 'false');
      }
      activeTrigger = null;
    }
    openedViaHover = false;
    tooltip.hidden = true;
  };

  const scheduleHide = () => {
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(hide, 120);
  };

  const show = (trigger, viaHover = false) => {
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
    if (activeTrigger && activeTrigger !== trigger) {
      hide();
    }
    const text = trigger.getAttribute('data-tooltip');
    if (!text) return;
    activeTrigger = trigger;
    openedViaHover = viaHover;
    contentEl.textContent = text;
    tooltip.hidden = false;
    trigger.setAttribute('aria-describedby', tooltip.id);
    if (trigger.hasAttribute('data-toggletip')) {
      trigger.setAttribute('aria-expanded', 'true');
    }

    const updatePos = () => {
      computePosition(trigger, tooltip, {
        placement: trigger.getAttribute('data-tooltip-placement') || 'top',
        middleware: [offset(8), flip(), shift({ padding: 12 }), arrow({ element: arrowEl })],
      }).then(({ x, y, placement, middlewareData }) => {
        Object.assign(tooltip.style, { left: `${x}px`, top: `${y}px` });
        const staticSide = { top: 'bottom', right: 'left', bottom: 'top', left: 'right' }[placement.split('-')[0]];
        if (middlewareData.arrow) {
          const { x: ax, y: ay } = middlewareData.arrow;
          Object.assign(arrowEl.style, {
            left: ax != null ? `${ax}px` : '',
            top: ay != null ? `${ay}px` : '',
            right: '',
            bottom: '',
            [staticSide]: '-5px',
          });
        }
      });
    };

    cleanupAutoUpdate = autoUpdate(trigger, tooltip, updatePos);
  };

  for (const trigger of triggers) {
    if (trigger.hasAttribute('data-toggletip')) {
      trigger.setAttribute('aria-expanded', 'false');
    }
    trigger.addEventListener('mouseenter', () => {
      if (activeTrigger !== trigger || tooltip.hidden) show(trigger, true);
    });
    trigger.addEventListener('mouseleave', scheduleHide);
    trigger.addEventListener('focus', () => {
      if (activeTrigger !== trigger || tooltip.hidden) show(trigger, false);
    });
    trigger.addEventListener('blur', scheduleHide);
    trigger.addEventListener('click', (e) => {
      if (trigger.hasAttribute('data-toggletip') || trigger.classList.contains('wgx-term-chip')) {
        e.preventDefault();
        if (activeTrigger === trigger && !tooltip.hidden) {
          if (openedViaHover) {
            openedViaHover = false;
          } else {
            hide();
          }
        } else {
          show(trigger, false);
        }
      }
    });
  }

  tooltip.addEventListener('mouseenter', () => {
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
  });
  tooltip.addEventListener('mouseleave', scheduleHide);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !tooltip.hidden) hide();
  });
  document.addEventListener('click', (e) => {
    if (activeTrigger && !activeTrigger.contains(e.target) && !tooltip.contains(e.target)) {
      hide();
    }
  });
}

function boot() {
  initToasts();
  initCmdk();
  initNumberFlows();
  initFloatingTooltips();
  window.WGX_UI = {
    toast,
    updateNumber: updateNumberFlowEl,
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}

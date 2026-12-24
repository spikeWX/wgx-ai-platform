document.querySelectorAll('.copy-btn').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const targetId = btn.getAttribute('data-copy-target');
    const pre = targetId ? document.getElementById(targetId) : null;
    const status = targetId ? document.getElementById('status-' + targetId) : null;
    if (!pre) return;
    try {
      await navigator.clipboard.writeText(pre.innerText.trim());
      if (status) status.textContent = '已复制 BibTeX';
      window.WGX_UI?.toast?.success('已复制 BibTeX 引用到剪贴板');
    } catch {
      if (status) status.textContent = '复制失败，请手动选中文本复制';
      window.WGX_UI?.toast?.error('复制失败，请手动选中文本复制');
    }
  });
});

const header = document.getElementById('site-header');
const inner = document.getElementById('header-inner');
const menu = document.getElementById('site-menu');

if (header && inner && menu) {
  const syncNav = () => {
    header.classList.add('is-wide');
    menu.removeAttribute('popover');
    if (inner.scrollWidth > document.documentElement.clientWidth || inner.scrollWidth > inner.clientWidth) {
      header.classList.remove('is-wide');
      menu.setAttribute('popover', 'auto');
    }
  };
  new ResizeObserver(() => syncNav()).observe(document.documentElement);
  window.addEventListener('resize', syncNav);
  syncNav();
}

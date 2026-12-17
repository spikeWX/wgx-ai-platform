const header = document.getElementById('site-header');
const inner = document.getElementById('header-inner');
const menu = document.getElementById('site-menu');

if (header && inner && menu) {
  const syncNav = () => {
    const wasOpen = !header.classList.contains('is-wide') && menu.matches(':popover-open');
    header.classList.add('is-measuring');
    header.classList.add('is-wide');
    menu.removeAttribute('popover');
    const fits = inner.scrollWidth <= document.documentElement.clientWidth && inner.scrollWidth <= inner.clientWidth;
    if (!fits) {
      header.classList.remove('is-wide');
      menu.setAttribute('popover', 'auto');
      if (wasOpen && typeof menu.showPopover === 'function') {
        menu.showPopover();
      }
    }
    requestAnimationFrame(() => header.classList.remove('is-measuring'));
  };
  const ro = new ResizeObserver(() => syncNav());
  ro.observe(document.documentElement);
  window.addEventListener('resize', syncNav);
  syncNav();
}

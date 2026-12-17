document.getElementById('print-cv')?.addEventListener('click', () => window.print());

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

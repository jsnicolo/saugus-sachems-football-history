/* Shared non-football sport navigation. Keep sport links specific to this page. */
(() => {
  const nav = document.querySelector('.sport-archive > .archive-nav');
  if (nav) {
    const update = () => document.documentElement.style.setProperty('--archive-nav-height', `${nav.getBoundingClientRect().height + 12}px`);
    update();
    if ('ResizeObserver' in window) new ResizeObserver(update).observe(nav);
    window.addEventListener('resize', update);
  }
  const buttons = [...document.querySelectorAll('[data-stats-filter]')];
  const rows = [...document.querySelectorAll('[data-stat-scope]')];
  const count = document.getElementById('stats-count');
  buttons.forEach(button => button.addEventListener('click', () => {
    const scope = button.dataset.statsFilter;
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    rows.forEach(row => { row.hidden = scope !== 'all' && row.dataset.statScope !== scope; });
    if (count) count.textContent = `${rows.filter(row => !row.hidden).length} records shown`;
  }));
})();

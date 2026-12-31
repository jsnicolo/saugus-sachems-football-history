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

/* Shared accessible archive dialogs. Native dialogs also close with Escape. */
(() => {
  const seasonDialog = document.getElementById('hockeySeasonDialog');
  const close = dialog => { if (dialog?.open) dialog.close(); };
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-hockey-season]');
    if (trigger && seasonDialog) {
      const year = Number(trigger.dataset.hockeySeason);
      const template = document.getElementById('hockey-season-' + year);
      if (!template) return;
      document.getElementById('hockeySeasonTitle').textContent = (year - 1) + '–' + year + ' Winter';
      const content = document.getElementById('hockeySeasonContent');
      content.replaceChildren(template.content.cloneNode(true));
      const badges = window.SachemsChampionshipBadges?.render('boys-ice-hockey', year);
      if (badges) content.prepend(badges);
      seasonDialog.showModal(); seasonDialog.scrollTop = 0;
      return;
    }
    const closer = event.target.closest('[data-modal-close]');
    if (closer) { close(closer.closest('dialog')); return; }
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    if (link.getAttribute('href').startsWith('#') && seasonDialog?.open) { close(seasonDialog); return; }
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || !/\.(?:jpe?g|png|webp|gif|avif)$/i.test(url.pathname) || link.hasAttribute('download')) return;
    event.preventDefault();
    // Do not open a nested modal above another native dialog.
    if (seasonDialog?.open) close(seasonDialog);
    let dialog = document.getElementById('archiveImageDialog');
    if (!dialog) {
      dialog = document.createElement('dialog'); dialog.id = 'archiveImageDialog'; dialog.className = 'archive-modal'; dialog.setAttribute('aria-labelledby','archiveImageTitle');
      dialog.innerHTML = '<div class="archive-modal-toolbar"><h2 id="archiveImageTitle">Newspaper clipping / archive image</h2><button class="archive-modal-close" type="button" data-modal-close aria-label="Close image" autofocus>Close ×</button></div><div id="archiveImageContent"><p><a id="archiveImageOriginal" target="_blank" rel="noopener">Open original image</a></p><img id="archiveImagePreview" alt="Archive source"></div>';
      document.body.append(dialog);
    }
    const title = link.textContent.trim() || link.querySelector('img')?.alt || 'Archive image';
    document.getElementById('archiveImageTitle').textContent = title;
    document.getElementById('archiveImageOriginal').href = url.href;
    const img = document.getElementById('archiveImagePreview'); img.src = url.href; img.alt = title;
    dialog.showModal(); dialog.scrollTop = 0;
  });
})();

import { gridMetrics, textMetrics } from './type-metrics';

export function initTypography() {
  const byId = (id: string) => document.getElementById(id)!;
  const trigger = byId('show-type');
  const panel = byId('type-tools');
  const grid = byId('type-guides');
  const fold = byId('fold-type');
  const move = byId('move-type');
  const options = panel.querySelectorAll<HTMLButtonElement>('[data-layer]');
  const key = 'elevate:typography';
  let selected: HTMLElement | null = null;

  function inspect(element: HTMLElement) {
    selected?.removeAttribute('data-type-target');
    selected = element;
    selected.setAttribute('data-type-target', '');
    const { family, size, leading, weight, tracking, colour } = textMetrics(selected);
    byId('type-role').textContent = selected.tagName;
    byId('type-font').textContent = family + ' · ' + weight;
    byId('type-spec').textContent = size + ' / ' + leading + ' px';
    byId('type-tracking').textContent = 'Letter spacing ' + tracking + ' px';
    byId('type-ink').textContent = colour;
    byId('type-ink').style.setProperty('--sample', colour);
  }

  function measure() {
    const { columns, gap, step } = gridMetrics(grid.querySelector<HTMLElement>('.layout-grid')!);
    byId('grid-info').textContent = columns + ' columns · ' + gap + ' px gap · ' + step * 2 + ' px baseline';
    inspect(selected ?? document.querySelector<HTMLElement>('main h1')!);
  }

  function point(event: Event) {
    let target = event.target;
    // A card's full-area link covers its date, category and description.
    if (event instanceof PointerEvent && target instanceof Element && target.matches('.link-card h3 a')) {
      const under = document.elementsFromPoint(event.clientX,event.clientY)
        .find(node => node.matches('.link-card :is(time,span,p,strong)') && node.textContent?.trim());
      if (under) target = under;
    }
    if (!(target instanceof Element) || target.closest('.preview-strip,dialog,.sr-only')) return;
    const element = target.closest<HTMLElement>('h1,h2,h3,h4,p,li,blockquote,figcaption,time,small,strong,summary,dt,dd,span,a,button,label');
    if (!element || element === selected || !element.textContent?.trim()) return;
    inspect(element);
  }

  function onCard(event: PointerEvent) {
    if (event.target instanceof Element && event.target.matches('.link-card h3 a')) point(event);
  }

  function remember() {
    try {
      if (panel.hidden) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, grid.className || 'on');
    } catch { /* The inspector also works without browser storage. */ }
  }

  function setOpen(open: boolean) {
    trigger.setAttribute('aria-expanded', String(open));
    trigger.querySelector('span')!.textContent = open ? 'Hide typography overlay' : 'Show typography overlay';
    panel.hidden = grid.hidden = !open;
    if (open) {
      measure();
      document.addEventListener('pointerover', point);
      document.addEventListener('pointermove', onCard);
      document.addEventListener('focusin', point);
      window.addEventListener('resize', measure);
    } else {
      selected?.removeAttribute('data-type-target');
      selected = null;
      document.removeEventListener('pointerover', point);
      document.removeEventListener('pointermove', onCard);
      document.removeEventListener('focusin', point);
      window.removeEventListener('resize', measure);
    }
    remember();
  }

  trigger.addEventListener('click', () => setOpen(!!panel.hidden));
  byId('close-type').addEventListener('click', () => {
    setOpen(false);
    trigger.focus({ preventScroll: true });
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || panel.hidden || document.querySelector('dialog[open],.site-nav.open')) return;
    if (panel.contains(document.activeElement)) trigger.focus({ preventScroll: true });
    setOpen(false);
  });
  move.addEventListener('click', () => {
    const top = panel.classList.toggle('at-top');
    move.title = top ? 'Move inspector to bottom' : 'Move inspector to top';
    move.setAttribute('aria-label', move.title);
  });
  fold.addEventListener('click', () => {
    const content = byId('measurements');
    content.hidden = !content.hidden;
    fold.setAttribute('aria-expanded', String(!content.hidden));
    fold.setAttribute('aria-label', (content.hidden ? 'Expand' : 'Collapse') + ' typography inspector');
  });
  function layer(option: HTMLButtonElement, enabled: boolean) {
    option.setAttribute('aria-pressed', String(enabled));
    grid.classList.toggle('no-' + option.dataset.layer, !enabled);
  }
  for (const option of options) {
    option.addEventListener('click', () => {
      layer(option, option.getAttribute('aria-pressed') !== 'true');
      remember();
    });
  }
  function restore() {
    try {
      const saved = sessionStorage.getItem(key);
      for (const option of options) layer(option, !saved?.includes('no-' + option.dataset.layer));
      setOpen(!!saved);
    } catch { /* Keep the current view if storage is unavailable. */ }
  }
  restore();
  window.addEventListener('pageshow', event => { if (event.persisted) restore(); });
}

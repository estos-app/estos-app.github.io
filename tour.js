const tour = document.querySelector('[data-tour]');
const build = document.getElementById('build');
const run = document.getElementById('run');
const MQ = matchMedia('(min-width: 1024px) and (min-height: 600px)');
const OUT = 'cubic-bezier(.23, 1, .32, 1)';

if (tour && build && run) {
  const html = document.documentElement;
  const main = tour.parentElement;
  const frame = tour.querySelector('.tour__frame');
  const runFrame = run.querySelector('.frame[data-media]');
  const buildDevice = build.querySelector('.device');
  const dev = runFrame.querySelector('.device');
  const first = buildDevice.querySelector('.device__screen');
  const off = document.createElement('div');
  off.className = 'tour__off';
  const tabs = [...run.querySelectorAll('[role="tab"]')];
  const panel = t => document.getElementById(t.getAttribute('aria-controls').split(/\s+/)[0]);
  const screen = t => document.getElementById(t.getAttribute('aria-controls').split(/\s+/)[1]);
  const screens = [first, ...tabs.map(screen)];
  const panels = tabs.map(panel);
  first.dataset.label = buildDevice.getAttribute('aria-label');
  let on = false;
  let cur = -1;
  let raf = 0;
  let step = 1;

  const px = v => parseFloat(getComputedStyle(html).getPropertyValue(v)) || 0;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const sync = () => frame.dispatchEvent(new Event('media:sync'));
  const kids = s => [...s.querySelectorAll('img, video')];
  const stop = () => screens.concat(panels).forEach(el => [el, ...el.querySelectorAll('*')].forEach(n => n.getAnimations().forEach(a => a.cancel())));

  const place = () => {
    const top = build.offsetTop;
    tour.style.top = `${top}px`;
    tour.style.height = `${run.offsetTop + run.offsetHeight - top}px`;
    step = (run.offsetHeight - (innerHeight - px('--nav'))) / 3.5;
  };

  const select = k => tabs.forEach((t, j) => {
    t.setAttribute('aria-selected', String(j === k));
    t.tabIndex = j === k ? 0 : -1;
  });

  const showPanel = (k, dir) => {
    const was = panels.find(p => !p.hidden);
    const next = panels[k];
    if (was === next) return;
    panels.forEach(p => { p.hidden = p !== next; p.style.visibility = ''; });
    next.firstElementChild?.animate([{ opacity: 0, transform: `translateY(${dir * 14}px)`, filter: 'blur(4px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 420, easing: OUT, delay: 60, fill: 'backwards' });
    const q = was?.firstElementChild;
    if (!q) return;
    was.style.visibility = 'visible';
    const done = () => { was.style.visibility = ''; q.getAnimations().forEach(a => a.cancel()); };
    q.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${-dir * 10}px)` }], { duration: 160, easing: OUT, fill: 'forwards' }).finished.then(done, () => { was.style.visibility = ''; });
  };

  const show = (i, animate) => {
    if (i === cur) return;
    const prev = cur;
    cur = i;
    const dir = prev < 0 || i > prev ? 1 : -1;
    stop();
    screens.forEach((s, j) => { s.hidden = j !== i && j !== prev; s.style.zIndex = j === i ? 1 : ''; });
    if (i > 0) { select(i - 1); showPanel(i - 1, dir); }
    const end = () => { screens.forEach((s, j) => { s.hidden = j !== i; s.style.zIndex = ''; }); sync(); };
    if (!animate || prev < 0) return end();
    const inn = screens[i];
    const old = screens[prev];
    const from = dir > 0 ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)';
    inn.animate([{ clipPath: from }, { clipPath: 'inset(0 0 0 0)' }], { duration: 560, easing: OUT });
    kids(inn).forEach(c => c.animate([{ filter: 'brightness(1.3)' }, { filter: 'brightness(1)' }], { duration: 560, easing: OUT }));
    kids(old).forEach(c => c.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(.3)' }], { duration: 420, easing: OUT, fill: 'forwards' }));
    Promise.all(inn.getAnimations({ subtree: true }).map(a => a.finished)).then(() => { if (cur === i) { kids(old).forEach(c => c.getAnimations().forEach(a => a.cancel())); end(); } }, () => {});
  };

  const frameTick = () => {
    raf = 0;
    if (!on) return;
    const vh = innerHeight;
    const nav = px('--nav');
    const bt = build.getBoundingClientRect().top;
    const rt = run.getBoundingClientRect().top;
    const r = clamp((vh - bt) / (vh - nav));
    const t = clamp((r - 0.3) / 0.7);
    const e = t * t * (3 - 2 * t);
    dev.style.transform = `translateY(${((1 - e) * 0.16 * vh).toFixed(1)}px) scale(${(0.68 + 0.32 * e).toFixed(4)})`;
    dev.style.opacity = Math.min(1, e * 3).toFixed(3);
    off.style.opacity = (1 - clamp((r - 0.72) / 0.26)).toFixed(3);
    const y = nav - rt;
    const i = y < -0.15 * step ? 0 : 1 + clamp(Math.floor((y + 0.5 * step) / step), 0, tabs.length - 1);
    show(i, true);
  };
  const tick = () => { if (!raf) raf = requestAnimationFrame(frameTick); };

  const jump = k => {
    const top = run.getBoundingClientRect().top + scrollY - px('--nav') + k * step + 1;
    scrollTo({ top, behavior: 'smooth' });
  };
  const list = tabs[0].parentElement;
  list.addEventListener('click', e => {
    if (!on) return;
    const t = e.target.closest('[role="tab"]');
    if (!t) return;
    e.stopPropagation();
    jump(tabs.indexOf(t));
  }, true);
  list.addEventListener('keydown', e => {
    if (!on) return;
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    e.stopPropagation();
    const k = (tabs.indexOf(document.activeElement) + d + tabs.length) % tabs.length;
    tabs[k].focus();
    jump(k);
  }, true);

  const ro = new ResizeObserver(() => { if (on) { place(); tick(); } });

  const enter = () => {
    on = true;
    html.classList.add('is-tour');
    tour.hidden = false;
    frame.append(dev);
    dev.prepend(first);
    dev.append(off);
    screens.forEach(s => s.querySelectorAll('img').forEach(i => { i.loading = 'eager'; i.decode().catch(() => {}); }));
    place();
    cur = -1;
    frameTick();
    ro.observe(main);
    addEventListener('scroll', tick, { passive: true });
    addEventListener('resize', tick);
  };
  const leave = () => {
    on = false;
    stop();
    ro.disconnect();
    removeEventListener('scroll', tick);
    removeEventListener('resize', tick);
    html.classList.remove('is-tour');
    tour.hidden = true;
    off.remove();
    dev.style.transform = '';
    dev.style.opacity = '';
    buildDevice.prepend(first);
    runFrame.prepend(dev);
    first.hidden = false;
    const k = Math.max(0, tabs.findIndex(t => t.getAttribute('aria-selected') === 'true'));
    tabs.forEach((t, j) => { screen(t).hidden = j !== k; screen(t).style.zIndex = ''; panel(t).hidden = j !== k; });
    cur = -1;
    runFrame.dispatchEvent(new Event('media:sync'));
    buildDevice.closest('[data-media]').dispatchEvent(new Event('media:sync'));
  };
  const apply = () => (MQ.matches ? enter() : on && leave());
  MQ.addEventListener('change', apply);
  apply();
  if (document.fonts) document.fonts.ready.then(() => { if (on) { place(); tick(); } });
}

const R = matchMedia('(prefers-reduced-motion: reduce)');
const P = matchMedia('(max-width: 639px)');
const still = () => R.matches || P.matches;
const PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.25 3.7v8.6c0 .62.68 1 1.2.66l6.5-4.3c.47-.31.47-1 0-1.32l-6.5-4.3c-.52-.34-1.2.04-1.2.66Z"/></svg>';
const PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="4.25" y="3.25" width="2.75" height="9.5" rx=".9"/><rect x="9" y="3.25" width="2.75" height="9.5" rx=".9"/></svg>';

document.querySelectorAll('video').forEach(v => v.addEventListener('playing', () => v.classList.add('is-on')));

document.querySelectorAll('[data-media]').forEach(f => {
  const all = () => [...f.querySelectorAll('video')];
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'media-btn';
  f.append(b);
  let user = null;
  let seen = false;
  const shown = () => all().find(v => !v.closest('[hidden]'));
  const sync = () => {
    const dev = f.querySelector('.device');
    const s = f.querySelector('.device__screen[data-label]:not([hidden])');
    if (dev && s) dev.setAttribute('aria-label', s.dataset.label);
    const v = shown();
    all().forEach(x => { if (x !== v) x.pause(); });
    b.hidden = !v;
    if (!v) return;
    const go = seen && (user === false || (user === null && !still()));
    if (go) v.play().catch(() => {}); else v.pause();
    b.innerHTML = go ? PAUSE : PLAY;
    b.setAttribute('aria-label', (go ? 'Pause' : 'Play') + ' the recording');
  };
  b.addEventListener('click', () => {
    const v = shown();
    if (v) { user = v.paused ? false : true; sync(); }
  });
  new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; sync(); }, { threshold: 0.5 }).observe(f);
  const list = f.closest('section')?.querySelector('[role="tablist"]');
  if (list) ['click', 'keydown'].forEach(t => list.addEventListener(t, () => setTimeout(sync)));
  f.addEventListener('media:sync', sync);
  sync();
});

let stop = null;
document.querySelectorAll('[data-cue]').forEach(b => {
  const a = new Audio();
  a.preload = 'none';
  const fill = b.querySelector('.cue__fill');
  let run = null;
  const end = () => {
    a.pause();
    a.currentTime = 0;
    if (run) run.cancel();
    b.setAttribute('aria-pressed', 'false');
    if (stop === end) stop = null;
  };
  a.addEventListener('ended', end);
  b.addEventListener('click', () => {
    if (stop === end) return end();
    if (stop) stop();
    stop = end;
    if (!a.src) a.src = b.dataset.cue;
    b.setAttribute('aria-pressed', 'true');
    a.play().then(() => {
      if (!R.matches && fill) run = fill.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: (a.duration || 3.6) * 1000, easing: 'linear', fill: 'forwards' });
    }).catch(end);
  });
});

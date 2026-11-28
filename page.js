(() => {
  const root = document.documentElement;
  if (root.classList.contains('js')) {
    window.estosArrive = true;
    const arrive = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        arrive.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -20% 0px' });
    document.querySelectorAll('[data-arrive]').forEach((sec) => arrive.observe(sec));
  }

  document.querySelectorAll('[data-chain]').forEach((group) => {
    const vids = [...group.querySelectorAll('video')];
    let turn = 0;
    let seen = false;
    let held = false;
    vids.forEach((v, i) => {
      v.addEventListener('play', () => {
        turn = i;
        held = false;
        vids.forEach((o) => { if (o !== v) o.pause(); });
      });
      v.addEventListener('pause', () => {
        if (seen && !v.ended && vids.every((o) => o.paused)) held = true;
      });
      v.addEventListener('ended', () => {
        if (!seen || held) return;
        const n = vids[(i + 1) % vids.length];
        if (!n.currentSrc) return;
        n.currentTime = 0;
        n.play().catch(() => {});
      });
    });
    new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      const v = vids[turn];
      if (!seen) v.pause();
      else if (!held && v.currentSrc && v.paused) v.play().catch(() => {});
    }, { threshold: 0.25 }).observe(group);
  });

  document.querySelectorAll('[role="tablist"]').forEach((list) => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const pick = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        t.getAttribute('aria-controls').split(' ').forEach((id) => { document.getElementById(id).hidden = !on; });
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => pick(tab));
      tab.addEventListener('keydown', (e) => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const next = tabs[(i + step + tabs.length) % tabs.length];
        next.focus();
        pick(next);
      });
    });
    if (list.classList.contains('tabs--list')) pick(tabs[0]);
  });
})();

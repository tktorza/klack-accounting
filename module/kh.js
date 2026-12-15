(() => {
  const D0 = [5200, 5400, 6400];
  for (const fig of document.querySelectorAll('[data-kh]')) {
    const D = fig.dataset.d ? JSON.parse(fig.dataset.d) : D0;
    const stage = fig.querySelector('.kh-stage');
    const section = fig.closest('section');
    const guide = section ? [...section.querySelectorAll('.kh-guide [data-s]')] : [];
    let step = 0, timer, visible = false, running = false;

    function show(n) {
      clearTimeout(timer);
      step = n;
      stage.classList.remove('kh-p0', 'kh-p1', 'kh-p2', 'kh-p3');
      void stage.offsetWidth;
      stage.classList.add('kh-p' + n);
      guide.forEach(g => { g.setAttribute('aria-pressed', String(+g.dataset.s === n)); g.classList.toggle('done', +g.dataset.s < n); });
      if (running) timer = setTimeout(() => show((n + 1) % D.length), D[n]);
    }
    function start() { if (running || !visible || document.hidden) return; running = true; show(step); }
    function stop() { running = false; clearTimeout(timer); }

    guide.forEach(g => g.addEventListener('click', () => { running = true; show(+g.dataset.s); }));
    show(0);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }, { threshold: 0.25 }).observe(fig);
    } else { visible = true; start(); }
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  }
})();
(() => {
  for (const el of document.querySelectorAll('.kc')) {
    if (!('IntersectionObserver' in window)) { el.classList.add('kc-in'); continue; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('kc-in'); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(el);
  }
})();

(() => {
  const D = [2600, 4300, 6000, 4300]; // ms per step: Upload, Analyze, Decide, Write
  const money = v => '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  for (const fig of document.querySelectorAll('[data-kx]')) {
    const scenes = [...fig.querySelectorAll('[data-scene]')];
    const pills = [...fig.querySelectorAll('.kx-steps li')];
    const section = fig.closest('section');
    const guide = section ? [...section.querySelectorAll('.kx-guide [data-s]')] : [];
    let step = 0, timers = [], visible = false, running = false;

    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const clear = () => { timers.forEach(clearTimeout); timers = []; };

    function countUp(el) {
      const end = parseFloat(el.dataset.count), isInt = 'int' in el.dataset, t0 = performance.now();
      const tick = now => {
        const p = Math.min(1, (now - t0) / 900), v = end * (1 - Math.pow(1 - p, 3));
        el.textContent = isInt ? Math.round(v) : money(v);
        if (p < 1 && running) requestAnimationFrame(tick); else el.textContent = isInt ? end : money(end);
      };
      requestAnimationFrame(tick);
    }

    function show(n) {
      clear();
      step = n;
      scenes.forEach((s, i) => {
        s.hidden = i !== n;
        s.classList.remove('kx-run', 'kx-landed', 'kx-read', 'kx-second', 'kx-written');
      });
      pills.forEach((p, i) => {
        p.classList.toggle('on', i === n);
        p.classList.toggle('done', i < n);
        p.style.setProperty('--d', D[i] + 'ms');
        const b = p.querySelector('button'); b.classList.remove('r'); void b.offsetWidth;
      });
      guide.forEach(g => g.setAttribute('aria-pressed', String(+g.dataset.s === n)));
      const s = scenes[n];
      void s.offsetWidth;
      s.classList.add('kx-run');
      if (n === 0) later(() => s.classList.add('kx-landed'), 1250);
      if (n === 1) {
        s.querySelectorAll('[data-count]').forEach(el => el.textContent = '0');
        later(() => s.querySelectorAll('[data-count]').forEach(countUp), 1300);
        later(() => s.classList.add('kx-read'), 2200);
      }
      if (n === 2) later(() => s.classList.add('kx-second'), 3000);
      if (n === 3) later(() => s.classList.add('kx-written'), 2300);
      if (running) later(() => show((n + 1) % 4), D[n]);
    }

    function start() {
      if (running || !visible || document.hidden) return;
      running = true;
      show(step);
    }
    function stop() { running = false; clear(); }

    // Clicking a step jumps there and keeps playing
    pills.forEach((p, i) => p.querySelector('button').addEventListener('click', () => { running = true; show(i); }));
    guide.forEach(g => g.addEventListener('click', () => { running = true; show(+g.dataset.s); }));

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }, { threshold: 0.25 }).observe(fig);
    } else { visible = true; start(); }
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
    pills[0].classList.add('on');
  }
})();

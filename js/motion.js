// All movement that is not a direct answer to a click: drifting leaves and light, the filling line,
// photos that open as they arrive, the can that travels along the project stages, and the logo's wheels.
// Visitors can stop it with the button in the header, and it starts stopped for anyone whose
// device asks for reduced motion. Their choice holds on every page. This file loads before the page
// is drawn, so a stopped page never starts moving.
(function (root) {
  const Site = (root.Site = root.Site || {});
  const page = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let on = Site.store.get('motion') ?? !reduced.matches;
  Site.moving = () => on;
  page.classList.toggle('still', !on);

  document.addEventListener('DOMContentLoaded', () => {
    const video = document.getElementById('line-video');
    const button = document.getElementById('motion');
    const scene = document.querySelector('.scene');
    const stages = document.getElementById('stages');
    const logo = document.querySelector('.top .brand');

    function setMotion(next) {
      on = next;
      page.classList.toggle('still', !on);
      button.setAttribute('aria-label', on ? 'Pause motion' : 'Play motion');
      button.title = on ? 'Pause motion' : 'Play motion';
      if (on) video?.play().catch(() => {});
      else video?.pause();
    }
    button.addEventListener('click', () => {
      setMotion(!on);
      Site.store.set('motion', on);
    });
    reduced.addEventListener('change', () => setMotion(!reduced.matches));

    // Specks of golden light in the leaves.
    const motes = document.querySelector('.motes');
    if (motes) motes.innerHTML = Array.from({ length: 22 }, (_, i) => {
      const spread = (n) => ((i * n) % 100);
      return `<i style="left:${spread(37.7)}%;top:${10 + spread(53.3) * 0.8}%;--s:${3 + (i % 5) * 1.6}px;--t:${11 + (i % 7) * 2.4}s;--d:${-(i * 1.7) % 20}s"></i>`;
    }).join('');

    // The leaves shift a little with the pointer and with scrolling.
    let px = 0, py = 0, queued = false;
    const paint = () => {
      queued = false;
      const y = scrollY;
      page.classList.toggle('scrolled', y > 40);
      if (on && scene && y < innerHeight * 1.5) scene.style.transform = `translate3d(${px * -18}px,${py * -12 + y * 0.18}px,0) scale(1.08)`;
      if (on) logo.style.setProperty('--turn', y * 0.2);
      if (!stages) return;
      const box = stages.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (innerHeight * 0.72 - box.top) / (box.height * 0.8)));
      stages.style.setProperty('--p', progress);
      [...stages.children].forEach((li, i, all) => li.classList.toggle('reached', progress >= i / all.length));
    };
    const queue = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(paint);
      }
    };
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      px = e.clientX / innerWidth - 0.5;
      py = e.clientY / innerHeight - 0.5;
      queue();
    }, { passive: true });

    // Photos and headings open as they come into view.
    const arrivals = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        target.classList.add('arrived');
        arrivals.unobserve(target);
      }
    }, { rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('.arrive').forEach((el) => arrivals.observe(el));

    page.classList.add('ready');
    setMotion(on);
    paint();
  });
})(globalThis);

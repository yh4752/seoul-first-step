/* Brand motion: photos pop, collect into a folder, and reveal the real home. */
export function playSplash(app, home) {
  if (document.hidden || typeof app.animate !== 'function'
    || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const replay = new URLSearchParams(location.search).get('splash') === '1';
  try {
    if (!replay && sessionStorage.getItem('sfs-splash-v53') === '1') return;
    sessionStorage.setItem('sfs-splash-v53', '1');
  } catch { /* Private browsing can disable storage. */ }

  const photoSpecs = [
    { id: 'market', angle: -10 },
    { id: 'beads', angle: 8 },
    { id: 'pc', angle: 5 },
    { id: 'pottery', angle: -12 },
    { id: 'meal', angle: 11 },
    { id: 'bakery', angle: -7 },
  ];

  const backdrop = document.createElement('div');
  backdrop.className = 'splash-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');
  home.classList.add('splash-home-layer');
  home.inert = true;
  const stage = document.createElement('div');
  stage.className = 'splash-stage';
  stage.setAttribute('aria-hidden', 'true');
  stage.innerHTML = `
    <div class="splash-folder" aria-hidden="true">
      <svg viewBox="0 0 92 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M7 17C7 13.7 9.7 11 13 11H34L41 17H79C82.3 17 85 19.7 85 23V52C85 55.3 82.3 58 79 58H13C9.7 58 7 55.3 7 52V17Z" fill="white"/>
      </svg>
    </div>`;
  app.append(backdrop, stage);

  const folder = stage.querySelector('.splash-folder');
  const photos = photoSpecs.map(({ id, angle }, i) => {
    const card = document.createElement('div');
    card.className = `splash-photo splash-photo-${i + 1}`;
    card.innerHTML = `<img src="assets/photos/${id}.webp" alt="" decoding="async">`;
    stage.appendChild(card);
    return { card, angle };
  });

  const listeners = new AbortController();
  const animations = [];
  const timers = [];
  const animate = (element, frames, options) => {
    animations.push(element.animate(frames, { fill: 'forwards', ...options }));
  };
  const schedule = (callback, delay) => {
    timers.push(setTimeout(callback, delay));
  };

  const frame = requestAnimationFrame(() => {
    const folderRect = folder.getBoundingClientRect();
    const scale = stage.getBoundingClientRect().width / stage.clientWidth || 1;
    const targetX = folderRect.left + folderRect.width / 2;
    const targetY = folderRect.top + 36 * scale;
    const appRect = app.getBoundingClientRect();

    photos.forEach(({ card, angle }, i) => {
      const rect = card.getBoundingClientRect();
      const dx = (targetX - (rect.left + rect.width / 2)) / scale;
      const dy = (targetY - (rect.top + rect.height / 2)) / scale;
      // A short, continuously accelerating pull: no easing reset near the mouth.
      const suction = Array.from({ length: 17 }, (_, step) => {
        const t = step / 16;
        const travel = t * t;
        const stretch = Math.sin(Math.PI * t);
        const x = dx * (-.035 + 1.035 * travel);
        const y = dy * (-.035 + 1.035 * travel);
        const sx = 1.02 - .84 * travel - .22 * stretch;
        const sy = .98 - .80 * travel + .14 * stretch;
        return {
          transform: `translate(${x}px,${y}px) rotate(${angle * (1 - travel)}deg) scale(${sx},${sy})`,
          opacity: 1,
          offset: .78 + .22 * t,
        };
      });
      animate(card, [
        { transform: `rotate(${angle - 4}deg) scale(0)`, opacity: 0, offset: 0, easing: 'cubic-bezier(.18,.8,.25,1)' },
        { transform: `rotate(${angle + 2}deg) scale(1.14)`, opacity: 1, offset: .26, easing: 'cubic-bezier(.2,.85,.25,1)' },
        { transform: `rotate(${angle}deg) scale(1)`, opacity: 1, offset: .34 },
        { transform: `rotate(${angle}deg) scale(1)`, opacity: 1, offset: .71, easing: 'ease-out' },
        ...suction,
      ], { duration: 1720, delay: i * 80, easing: 'linear' });
      schedule(() => { card.style.visibility = 'hidden'; }, 1720 + i * 80);
    });

    const rise = (appRect.top + appRect.height * .5 - (folderRect.top + folderRect.height / 2)) / scale;
    animate(folder, [
      { transform: 'translateX(-50%) scale(1,.72)', offset: 0 },
      { transform: `translate(-50%,${rise * 1.07}px) scale(.93,1.16)`, offset: .7 },
      { transform: `translate(-50%,${rise}px) scale(1)`, offset: 1 },
    ], { duration: 550, delay: 2160, easing: 'cubic-bezier(.2,.78,.2,1)' });

    animate(folder, [
      { transform: `translate(-50%,${rise}px) scale(1)` },
      { transform: `translate(-50%,${rise}px) scale(1.12,.92)`, offset: .17 },
      { transform: `translate(-50%,${rise}px) scale(22)` },
    ], { duration: 760, delay: 2710, easing: 'cubic-bezier(.24,.72,.18,1)' });

    schedule(() => { home.style.visibility = 'visible'; }, 2730);
    animate(home, [
      { clipPath: 'inset(46% 39% 46% 39% round 12px)', transform: 'translateY(34px)' },
      { clipPath: 'inset(0% 0% 0% 0% round 0px)', transform: 'translateY(0)' },
    ], { duration: 880, delay: 2740, easing: 'cubic-bezier(.18,.7,.22,1)' });

    animate(stage, [
      { opacity: 1 }, { opacity: 1, offset: .36 }, { opacity: 0 },
    ], { duration: 550, delay: 3260, easing: 'ease-out' });
  });

  const finish = () => {
    listeners.abort();
    cancelAnimationFrame(frame);
    timers.forEach(timer => clearTimeout(timer));
    animations.forEach(animation => animation.cancel());
    stage.remove();
    backdrop.remove();
    home.classList.remove('splash-home-layer');
    home.style.removeProperty('visibility');
    home.inert = false;
  };
  const options = { signal: listeners.signal };
  schedule(finish, 3920);
  window.addEventListener('hashchange', finish, options);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) finish();
  }, options);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopImmediatePropagation();
    finish();
  }, { ...options, capture: true });
}

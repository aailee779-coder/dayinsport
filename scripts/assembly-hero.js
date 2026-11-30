/* Scroll and chapter controls share one playhead over the Blender render. */
(() => {
  const hero = document.querySelector('.assembly-hero');
  if (!hero) return;
  const poster = hero.querySelector('.assembly-poster');
  const canvas = hero.querySelector('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;

  const pin = hero.querySelector('.assembly-pin');
  const captions = ['One idea. Every possibility.', 'Design, electronics and tooling. Working together.', 'Your product. Ready for its next chapter.'];
  const caption = hero.querySelector('[data-assembly-caption]');
  const buttons = [...hero.querySelectorAll('[data-assembly-step]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const frameRoot = new URL('.', poster.src);
  const motionOff = () => reduce.matches || document.documentElement.classList.contains('motion-reduced');
  const cache = new Map();
  const sources = new Map();
  const warmed = new Set();
  const frameKey = (frame, width = innerWidth <= 700 ? 'small' : 'large') => width + '-' + String(frame).padStart(2, '0') + '.webp';
  function source(key) {
    if (!sources.has(key)) {
      sources.set(key, fetch(new URL(key, frameRoot), {cache: 'force-cache'})
        .then(response => { if (!response.ok) throw Error('Frame unavailable'); return response.blob(); })
        .catch(error => { sources.delete(key); throw error; }));
    }
    return sources.get(key);
  }
  function warmSequence() {
    const width = innerWidth <= 700 ? 'small' : 'large';
    if (warmed.has(width) || motionOff()) return;
    warmed.add(width);
    // Download the small compressed sequence in advance; decode only needed frames.
    const queue = Array.from({length: 49}, (_, frame) => frame)
      .sort((a, b) => Math.abs(a - target * 48) - Math.abs(b - target * 48));
    async function worker() {
      while (queue.length) {
        const key = frameKey(queue.shift(), width);
        try { await source(key); } catch { /* Requested frames retry on demand. */ }
      }
    }
    for (let i = 0; i < 4; i++) worker();
  }
  let requested, visible, reading = false, inView = true, animation = 0;
  let position = 0, target = 0, step = -1, pinned = false;

  // Only the latest pending frame is needed during a fast swipe. Bound decoded
  // memory as well as concurrent downloads, particularly on smaller phones.
  async function draw() {
    if (reading || requested === visible || document.hidden || !inView) return;
    const key = requested;
    reading = true;
    try {
      let image = cache.get(key);
      if (!image) {
        image = await createImageBitmap(await source(key));
        cache.set(key, image);
        if (cache.size > 12) {
          const oldest = cache.keys().next().value;
          cache.get(oldest).close();
          cache.delete(oldest);
        }
      }
      if (!document.hidden && inView && key === requested) {
        if (canvas.width !== image.width || canvas.height !== image.height) {
          canvas.width = image.width;
          canvas.height = image.height;
        }
        context.drawImage(image, 0, 0);
        canvas.hidden = false;
        visible = key;
        const frame = Number(key.slice(-7, -5));
        hero.dataset.frame = String(frame);
        syncTimeline(frame / 48);
      }
    } catch {
      // Retain the poster or last decoded frame if the network is interrupted.
    } finally {
      reading = false;
      if (key !== requested) draw();
    }
  }

  function paint(value) {
    position = value;
    const frame = Math.round(position * 48);
    requested = frameKey(frame);
    hero.dataset.scrollProgress = position.toFixed(3);
    if (frame === 0 && !visible) {
      hero.dataset.frame = '0';
      syncTimeline(0);
    } else draw();
  }

  function syncTimeline(value) {
    hero.style.setProperty('--assembly-progress', value);
    hero.dataset.progress = value.toFixed(3);
    const next = value < .25 ? 0 : value < .75 ? 1 : 2;
    if (next !== step) {
      step = next;
      buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === step)));
      caption.textContent = captions[step];
    }
  }

  function tick() {
    animation = 0;
    paint(target);
  }

  function aim(value) {
    target = Math.max(0, Math.min(1, value));
    if (motionOff()) paint(target);
    else if (position !== target && !animation && inView && !document.hidden) animation = requestAnimationFrame(tick);
  }

  function topInset() {
    return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 80;
  }

  function scrollUpdate() {
    if (!pinned || document.hidden || !inView) return;
    const travel = hero.offsetHeight - pin.offsetHeight;
    if (travel > 0) aim((topInset() - hero.getBoundingClientRect().top) / travel);
  }

  function setup() {
    pinned = !motionOff() && innerHeight >= (innerWidth <= 700 ? 760 : 600);
    hero.classList.toggle('is-animated', pinned);
    if (pinned) scrollUpdate();
    else aim(step < 0 ? 0 : step / 2);
    paint(position);
    warmSequence();
  }

  buttons.forEach((button, index) => button.addEventListener('click', () => {
    const value = index / 2;
    if (pinned) {
      const start = window.scrollY + hero.getBoundingClientRect().top - topInset();
      window.scrollTo({top: start + (hero.offsetHeight - pin.offsetHeight) * value, behavior: 'instant'});
    }
    aim(value);
  }));
  new IntersectionObserver(entries => {
    inView = entries[0].isIntersecting;
    if (inView) setup();
    else {
      cancelAnimationFrame(animation);
      animation = 0;
    }
  }).observe(hero);
  addEventListener('scroll', scrollUpdate, {passive: true});
  addEventListener('resize', setup, {passive: true});
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(animation);
      animation = 0;
    } else setup();
  });
  reduce.addEventListener('change', setup);
  addEventListener('dayin-motion-change', setup);
  hero.classList.add('interactive');
  setup();
})();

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
        image = new Image();
        image.src = new URL(key, frameRoot).href;
        await image.decode();
        cache.set(key, image);
        if (cache.size > 8) cache.delete(cache.keys().next().value);
      }
      if (!document.hidden && inView && (!motionOff() || key === requested)) {
        if (canvas.width !== image.naturalWidth || canvas.height !== image.naturalHeight) {
          canvas.width = image.naturalWidth;
          canvas.height = image.naturalHeight;
        }
        context.drawImage(image, 0, 0);
        canvas.hidden = false;
        visible = key;
        hero.dataset.frame = String(Number(key.slice(-7, -5)));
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
    const width = innerWidth <= 700 ? 'small' : 'large';
    const frame = Math.round(position * 48);
    requested = width + '-' + String(frame).padStart(2, '0') + '.webp';
    if (frame === 0 && !visible) hero.dataset.frame = '0';
    else draw();
    hero.style.setProperty('--assembly-progress', position);
    hero.dataset.progress = position.toFixed(3);
    const next = position < .25 ? 0 : position < .75 ? 1 : 2;
    if (next !== step) {
      step = next;
      buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === step)));
      caption.textContent = captions[step];
    }
  }

  function tick() {
    animation = 0;
    const gap = target - position;
    paint(Math.abs(gap) < .002 || motionOff() ? target : position + gap * .2);
    if (position !== target && inView && !document.hidden) animation = requestAnimationFrame(tick);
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

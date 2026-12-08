// Five campaign photographs; start a transition every two seconds while visible.
const gallery = document.querySelector('[data-team-slides]');
if (gallery) {
  const slides = [...gallery.querySelectorAll('img')];
  const controls = document.querySelector('[data-team-controls]');
  const toggle = controls.querySelector('[data-team-toggle]');
  const dots = [...controls.querySelectorAll('[data-team-index]')];
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, paused = false, visible = true, timer;
  const reduced = () => media.matches || document.documentElement.classList.contains('motion-reduced');
  function show(next) {
    if (!slides[next].complete || !slides[next].naturalWidth) return;
    index = next;
    slides.forEach((slide, i) => { slide.classList.toggle('is-active', i === index); slide.setAttribute('aria-hidden', String(i !== index)); });
    dots.forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === index)));
    gallery.dataset.index = String(index);
  }
  function sync() {
    clearInterval(timer);
    gallery.classList.toggle('is-still', reduced());
    toggle.hidden = reduced();
    toggle.textContent = paused ? 'Play slideshow' : 'Pause slideshow';
    const running = !paused && !reduced() && visible && !document.hidden;
    gallery.dataset.running = String(running);
    if (running) timer = setInterval(() => show((index + 1) % slides.length), 2000);
  }
  toggle.addEventListener('click', () => { paused = !paused; sync(); });
  dots.forEach((dot, i) => dot.addEventListener('click', () => { paused = true; show(i); sync(); }));
  // Keyboard focus stops automatic changes until the user explicitly presses Play.
  gallery.closest('section').addEventListener('focusin', (event) => {
    if (event.target !== toggle) { paused = true; sync(); }
  });
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, {threshold: .05}).observe(gallery);
  media.addEventListener('change', sync);
  window.addEventListener('dayin-motion-change', sync);
  document.addEventListener('visibilitychange', sync);
  controls.hidden = false;
  gallery.dataset.index = '0';
  sync();
}

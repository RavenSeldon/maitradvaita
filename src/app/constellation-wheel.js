// User-controlled mobile wheel. No autoplay, network work or animation timer.
export function mountConstellationWheel(root) {
  if (!root) return { destroy() {} };
  const lifetime = new AbortController();
  const options = { signal: lifetime.signal };
  const mobile = matchMedia('(max-width: 700px)');
  const track = root.querySelector('.author-constellation-cast');
  const all = [...track.querySelectorAll('.author-star')];
  const author = all.find(figure => figure.classList.contains('author-star-central'));
  const slides = [author, ...all.filter(figure => figure !== author)];
  const names = slides.map(slide => slide === author ? 'Itachi · Author' : slide.querySelector('figcaption strong').textContent.trim());
  const status = root.querySelector('.author-wheel-status');
  const dots = slides.map(() => document.createElement('i'));
  root.querySelector('.author-wheel-dots').replaceChildren(...dots);
  let index = 0, rotation = -25, gesture = null;
  function paint() {
    root.classList.toggle('wheel-ready', mobile.matches);
    if (mobile.matches) root.setAttribute('aria-roledescription', 'carousel');
    else root.removeAttribute('aria-roledescription');
    slides.forEach((slide, i) => {
      let offset = (i - index + slides.length) % slides.length;
      if (offset > slides.length / 2) offset -= slides.length;
      slide.style.setProperty('--wheel-offset', offset);
      slide.dataset.wheelPosition = offset === 0 ? 'active' : Math.abs(offset) === 1 ? 'near' : 'far';
      if (mobile.matches) {
        slide.setAttribute('aria-hidden', String(i !== index));
        slide.setAttribute('role', 'group');
        slide.setAttribute('aria-roledescription', 'slide');
        slide.setAttribute('aria-label', `${i + 1} of ${slides.length}: ${names[i]}`);
      } else {
        ['aria-hidden','role','aria-roledescription','aria-label'].forEach(attr => slide.removeAttribute(attr));
      }
      dots[i].classList.toggle('active', i === index);
    });
    status.textContent = `${index + 1} / ${slides.length} · ${names[index]}`;
    root.dataset.wheelIndex = index;
    root.style.setProperty('--wheel-angle', `${rotation}deg`);
  }
  function turn(next) {
    if (!mobile.matches) return;
    rotation += (next - index) * 360 / slides.length;
    index = (next + slides.length) % slides.length;
    paint();
  }
  root.addEventListener('click', event => {
    const button = event.target.closest('[data-wheel-step]');
    if (button) turn(index + Number(button.dataset.wheelStep));
  }, options);
  root.addEventListener('keydown', event => {
    if (!mobile.matches || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    turn(event.key === 'Home' ? 0 : event.key === 'End' ? slides.length - 1 : index + (event.key === 'ArrowRight' ? 1 : -1));
  }, options);
  track.addEventListener('pointerdown', event => {
    if (!mobile.matches || !event.isPrimary || event.button !== 0 || event.target.closest('a, button, input, select, textarea')) return;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
    track.setPointerCapture(event.pointerId);
  }, options);
  track.addEventListener('pointerup', event => {
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
    gesture = null;
    if (Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(dy) * 1.3) turn(index + (dx < 0 ? 1 : -1));
  }, options);
  for (const type of ['pointercancel','lostpointercapture']) track.addEventListener(type, () => { gesture = null; }, options);
  mobile.addEventListener('change', () => { gesture = null; paint(); }, options);
  paint();
  return { destroy() { lifetime.abort(); gesture = null; } };
}

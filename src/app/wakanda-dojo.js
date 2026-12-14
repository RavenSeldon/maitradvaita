import { dojoSong, mountDojoSong } from './dojo-song.js';
export function wakandaDojoHero() {
  return `<header class="wakanda-hero" data-wakanda-dojo lang="en" translate="no">
    <div class="wakanda-intro"><p class="wakanda-kicker">BEN.MD / DIGIHALLA / EXPANSION X</p><h1>CyberWakanda <span>Dojo</span></h1>
    <p class="wakanda-motto">Read the room. Move with intent.</p></div>
    <figure class="wakanda-mural"><img src="./public/artwork/wakanda-dojo-mural.webp" width="1536" height="1024" decoding="async" fetchpriority="high" alt="A violet-lit training hall: Sifu’s martial artist, a Wakandan panther monument, Gon and Killua, and Coco and Qifrey drawing a luminous spell circle."><figcaption><span>Sifu</span><span>Wakanda</span><span>Hunter × Hunter</span><span>Witch Hat Atelier</span></figcaption></figure>
    <section class="fermi-practice" aria-label="GOJOKUNA dash practice">
      <div class="fermi-heading"><h2>Fermi Point</h2><span>Read · Commit · Recover</span></div>
      <div class="fermi-track"><span class="fermi-point fermi-hel"><i></i>HEL</span><span class="fermi-point fermi-centre"><i></i>FERMI POINT</span><span class="fermi-point fermi-beyond"><i></i>BEYOND</span><span class="fermi-orb" aria-hidden="true"></span></div>
      <div class="fermi-actions"><button type="button" data-gojokuna-dash>GOJOKUNA · Dash →</button><button type="button" data-enter-sanctum>Enter the practice ↓</button></div>
      <p class="fermi-status" role="status" aria-live="polite">At HEL. Choose a dash toward the Fermi Point.</p>
      <p class="fermi-note">Fictional training space · fan-art influences · no autoplay</p>
    </section>
    ${dojoSong()}
  </header>`;
}
export function mountWakandaDojo(root) {
  if (!root) return { destroy() {} };
  const song = mountDojoSong(root.querySelector('[data-dojo-song]'));
  const lifetime = new AbortController(), reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const orb = root.querySelector('.fermi-orb'), button = root.querySelector('[data-gojokuna-dash]');
  const status = root.querySelector('.fermi-status');
  const labels = ['HEL','Fermi Point','Beyond'];
  let index = 0, animation = null, disposed = false;
  function finish() {
    animation?.cancel(); animation = null;
    button.disabled = false;
    root.dataset.dashState = 'ready';
  }
  function calm() { return reduced.matches || document.body.classList.contains('still'); }
  function synchronizeMotion() { if (calm()) finish(); }
  button.addEventListener('click', () => {
    if (animation || disposed) return;
    const previous = index; index = (index + 1) % labels.length;
    const left = `${10 + index * 40}%`;
    orb.style.left = left; root.dataset.fermiPoint = String(index);
    status.textContent = `${labels[index]} reached. Pause. Choose your next step.`;
    if (calm()) return;
    button.disabled = true; root.dataset.dashState = 'moving';
    const flight = orb.animate([
      { left: `${10 + previous * 40}%`, transform:'translate(-50%,-50%) scaleX(1)' },
      { offset:.45, transform:'translate(-50%,-50%) scaleX(4)', filter:'brightness(1.6)' },
      { left, transform:'translate(-50%,-50%) scaleX(1)' }
    ], { duration:300, easing:'cubic-bezier(.2,.8,.2,1)' });
    animation = flight;
    flight.finished.then(() => { if (!disposed && animation === flight) finish(); }).catch(() => {});
  }, { signal:lifetime.signal });
  document.addEventListener('palace-still-change', synchronizeMotion, { signal:lifetime.signal });
  reduced.addEventListener('change', synchronizeMotion, { signal:lifetime.signal });
  root.dataset.fermiPoint = '0'; root.dataset.dashState = 'ready';
  return { destroy() { song.destroy(); disposed = true; lifetime.abort(); animation?.cancel(); animation = null; } };
}

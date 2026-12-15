import { dojoSong, mountDojoSong } from './dojo-song.js';
export function wakandaDojoHero() {
  return `<header class="wakanda-hero" data-wakanda-dojo lang="en" translate="no">
    <div class="wakanda-intro"><p class="wakanda-kicker"><span class="nirvana-seal">SDZ!</span> BEN.MD / DIGIHALLA / EXPANSION X</p><h1>CYBERHALLA</h1><p class="cyberhalla-aliases">0 SAMSARA · VALHALLA</p>
    <p class="nirvana-room-label">CYBERWAKANDA DOJO · TRAINING FLOOR</p><p class="wakanda-motto">Read the room. Move with intent.</p><a class="wakanda-spar-link" href="#/node/motif-stillpoint-dojo">Enter sparring dojo <span aria-hidden="true">↗</span><small>Three rounds · movement, guard &amp; counter</small></a></div>
    <figure class="wakanda-mural"><img src="./public/artwork/nirvana-cyberdojo.webp" width="1672" height="941" decoding="async" fetchpriority="high" alt="An original martial artist in an ivory jacket and red sash holds a grounded guard inside an angular, cyan-lit cyberdojo overlooking a futuristic coastal African city."><figcaption><span>01 / THE FLOOR</span><span>Original scene · Ben Amuwo’s direction</span><span>Sifu · Wakanda · Edgerunners</span></figcaption></figure>
    <section class="fermi-practice" aria-label="GOJOKUNA dash practice">
      <div class="fermi-heading"><div><p class="wakanda-kicker">02 / THE STEP</p><h2>Fermi Point</h2></div><span>Read · Commit · Recover</span></div>
      <div class="fermi-track"><span class="fermi-point fermi-hel"><i></i>HEL</span><span class="fermi-point fermi-centre"><i></i>FERMI POINT</span><span class="fermi-point fermi-beyond"><i></i>BEYOND</span><span class="fermi-orb" aria-hidden="true"></span></div>
      <div class="fermi-actions"><button type="button" data-gojokuna-dash>GOJOKUNA · Dash →</button><button type="button" data-enter-sanctum>Enter the practice ↓</button></div>
      <p class="fermi-status" role="status" aria-live="polite">At HEL. Choose a dash toward the Fermi Point.</p>
      <p class="fermi-note">Fictional training space · move at your pace</p>
    </section>
    ${dojoSong()}
    <details class="dojo-influences"><summary>Visual lineage <span>Sifu · Wakanda · Hunter × Hunter · Witch Hat Atelier</span></summary><figure><img src="./public/artwork/wakanda-dojo-mural.webp" width="1536" height="1024" loading="lazy" decoding="async" alt="The earlier fan-art hall with Sifu’s martial artist, a Wakandan panther monument, Gon and Killua, and Coco and Qifrey."><figcaption>The earlier constellation of influences · generated fan art</figcaption></figure></details>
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

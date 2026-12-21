// A reading-room plate, separate from the archive and its records.
export function fourthSight() {
  return `<figure class="fourth-sight" id="fourth-sight" tabindex="-1" lang="en" translate="no">
    <figcaption>
      <span class="fourth-edition">SDZ! <i></i> STUDY IV</span>
      <strong>Fourth <em>Sight</em></strong>
      <span class="fourth-verse">The thread moves first. <br>The hand follows.</span>
      <span class="fourth-dedication">Silver thread &nbsp; / &nbsp; for FKA twigs</span>
    </figcaption>
    <div class="fourth-portraits">
      <svg viewBox="0 0 520 240" fill="none" aria-hidden="true">
        <defs>
          <g id="fourth-wing">
            <path d="M12 49H55L106 17H178L201 40 M9 53H56L107 21H158 M36 86l80-49 78 46" stroke="#bd965b"/>
            <path d="M6 98H40M6 105H32M6 112H24" stroke="#fff5da" stroke-width="2"/>
            <path d="M8 188C54 243 203 -14 260 140 M0 162C63 280 165 1 260 158 M0 130C38 299 212 -7 260 122" stroke="#dbc6ef"/>
            <path d="M74 26v20m-8-11h16m-8 8-3-4 3-4 3 4z" stroke="#ffdfab"/>
            <circle cx="10" cy="188" r="2" fill="#ffd9ce"/>
          </g>
        </defs>
        <use href="#fourth-wing"/><use href="#fourth-wing" transform="translate(520 0) scale(-1 1)"/>
        <g stroke="#efc47b" transform="translate(260 117)">
          <circle r="107"/><circle r="101" stroke-dasharray="1 5.346" stroke-width="5"/>
          <circle r="92"/><path d="M-118 0Q0-142 118 0Q0 142-118 0Z"/>
          <path d="M0-116l6 10-6 10-6-10z" fill="#ca385c"/>
        </g>
      </svg>
      <img loading="lazy" decoding="async" src="./public/artwork/death-kidd-constellation.webp" width="769" height="960" alt="Death D. Kidd">
      <img loading="lazy" decoding="async" src="./public/artwork/tserri-constellation-clean-v2.webp" width="1122" height="1402" alt="Tserri">
      <img loading="lazy" decoding="async" src="./public/artwork/chrollo-constellation.webp" width="1254" height="1254" alt="Chrollo Lucifer">
      <span class="fourth-reading">LOCAL +10s &nbsp; <b data-ahead aria-live="off">—:—:—</b></span>
    </div>
  </figure>`;
}

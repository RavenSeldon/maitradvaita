// The palace's view glyphs, drawn like its constellations. index.html carries the
// same drawings statically for the dock, so the frame stands before scripts run.
const draw = body => `<svg class="nav-glyph" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
export const NAV_GLYPHS = Object.freeze({
  cosmos: draw('<circle cx="12" cy="12" r="2.2"/><ellipse cx="12" cy="12" rx="9.5" ry="4.2" transform="rotate(-22 12 12)"/><circle class="nav-spark" cx="19.6" cy="8.3" r="1.1"/>'),
  systems: draw('<path d="M12 20.5V13M12 13 6.2 7.4M12 13l5.8-5.6M12 13V5.6M9 20.5h6"/><circle class="nav-spark" cx="5.6" cy="6.8" r="1.3"/><circle class="nav-spark" cx="18.4" cy="6.8" r="1.3"/><circle class="nav-spark" cx="12" cy="4.4" r="1.3"/>'),
  planes: draw('<ellipse cx="12" cy="6.5" rx="8.5" ry="2.4"/><ellipse cx="12" cy="12" rx="8.5" ry="2.4"/><ellipse cx="12" cy="17.5" rx="8.5" ry="2.4"/><circle class="nav-spark" cx="15.5" cy="6.4" r="1.1"/><path d="M15.5 7.6v9.8" stroke-dasharray="1 2.2"/>'),
  reading: draw('<path d="M4 7h10M4 11.5h16M4 16h13M4 20.5h8"/><circle class="nav-spark" cx="18.6" cy="6.6" r="1.3"/>'),
});

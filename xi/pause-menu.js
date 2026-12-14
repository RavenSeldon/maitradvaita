// The game owns its simulation; this helper owns only the pause menu's input/focus.
export function mountPauseMenu({ panel, trigger, onToggle, clearInput }) {
  let open = false, previous = null;
  const inertBefore = new Map();
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.tabIndex = -1;
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-controls', panel.id);
  trigger.setAttribute('aria-expanded', 'false');
  const controls = () => [...panel.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')]
    .filter(el => el.getClientRects().length && !el.closest('[hidden], [inert]'));
  trigger.addEventListener('click', onToggle);
  for (const type of ['keydown', 'keyup']) trigger.addEventListener(type, event => {
    // Preserve native Enter/Space activation without also jumping or interacting.
    if (event.key === 'Enter' || event.key === ' ') event.stopPropagation();
  });
  panel.addEventListener('keydown', event => {
    if (!open) return;
    event.stopPropagation();
    if (event.key === 'Escape' || event.key.toLowerCase() === 'p') {
      event.preventDefault(); if (!event.repeat) onToggle(); return;
    }
    if (event.key !== 'Tab') return;
    event.preventDefault();
    const list = controls(), index = list.indexOf(document.activeElement);
    // Explicit cycling also works when Safari's keyboard preference skips buttons.
    if (!list.length) panel.focus();
    else list[index < 0 ? (event.shiftKey ? list.length - 1 : 0)
      : (index + (event.shiftKey ? -1 : 1) + list.length) % list.length].focus();
  }, { capture: true });
  panel.addEventListener('keyup', event => { if (open) event.stopPropagation(); });
  return {
    setOpen(next) {
      if (next === open) return;
      open = next; clearInput(); trigger.setAttribute('aria-expanded', String(open));
      if (open) {
        previous = document.activeElement;
        for (const sibling of panel.parentElement.children) if (sibling !== panel) {
          inertBefore.set(sibling, sibling.inert); sibling.inert = true;
        }
        (panel.querySelector('#resume') || controls()[0] || panel).focus();
      } else {
        for (const [sibling, value] of inertBefore) sibling.inert = value;
        inertBefore.clear();
        const target = previous?.isConnected && previous !== document.body && previous.getClientRects().length && !previous.closest('[hidden], [inert]') ? previous : trigger;
        target.focus({ preventScroll: true }); previous = null;
      }
    },
  };
}

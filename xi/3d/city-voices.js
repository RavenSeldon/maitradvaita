// Session-only dialogue history. The city still owns pause, movement and authored lines.
export function mountCityVoices({ toast, history, onRead }) {
  const status = document.createElement('div');
  status.className = 'city-caption';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  status.setAttribute('aria-atomic', 'true');
  const read = document.createElement('button');
  read.type = 'button';
  read.className = 'city-caption-read';
  read.textContent = 'Read full · pause';
  read.setAttribute('aria-label', 'Read full message and pause');
  read.setAttribute('aria-controls', history.id);
  read.hidden = true;
  toast.replaceChildren(status, read);
  const summary = history.querySelector('summary');
  const list = history.querySelector('ol');
  const empty = history.querySelector('.city-voices-empty');
  let timer;
  function hide() {
    clearTimeout(timer);
    toast.classList.remove('on');
    read.hidden = true;
  }
  read.addEventListener('click', () => {
    onRead(); // Make the background inert and stop the simulation before moving focus.
    hide();
    history.open = true;
    summary.focus({ preventScroll: true });
    summary.scrollIntoView({ block: 'nearest' });
  });
  for (const type of ['keydown', 'keyup', 'pointerdown', 'pointerup']) {
    toast.addEventListener(type, event => event.stopPropagation());
  }
  return function say(name, color, text, ms = 4200) {
    const speaker = document.createElement('b');
    speaker.textContent = name;
    speaker.style.color = color;
    const line = document.createElement('span');
    // These are existing, internally authored lines, including inline emphasis.
    line.innerHTML = text;
    status.replaceChildren(...(name ? [speaker, line] : [line]));
    const item = document.createElement('li');
    if (name) {
      const label = document.createElement('strong');
      label.textContent = name;
      item.append(label);
    }
    const full = document.createElement('p');
    const plain = line.cloneNode(true);
    for (const emphasis of plain.querySelectorAll('b')) {
      if (emphasis.nextSibling) emphasis.insertAdjacentText('afterend', ' ');
    }
    for (const br of plain.querySelectorAll('br')) br.replaceWith(' ');
    full.textContent = plain.textContent;
    item.append(full);
    list.prepend(item);
    while (list.children.length > 20) list.lastElementChild.remove();
    empty.hidden = true;
    read.hidden = false;
    toast.classList.add('on');
    clearTimeout(timer);
    timer = setTimeout(hide, ms);
  };
}

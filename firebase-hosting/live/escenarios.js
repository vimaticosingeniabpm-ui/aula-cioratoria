(() => {
  const section = document.querySelector('#escenarios');
  const choices = [...section.querySelectorAll('.retos-selector button')];
  const prompts = section.querySelectorAll('[data-reto]');
  const poster = section.querySelector('.reto-cartel');
  const image = poster.querySelector('img');
  const dialog = section.querySelector('dialog');
  const large = dialog.querySelector('img');
  let active = 0;

  function show(index) {
    active = (index + choices.length) % choices.length;
    choices.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === active));
      prompts[i].hidden = i !== active;
    });
    image.src = choices[active].querySelector('img').src;
    image.alt = prompts[active].dataset.reto;
    poster.setAttribute('aria-label', 'Ampliar imagen. ' + image.alt);
  }

  choices.forEach((button, i) => {
    button.addEventListener('click', () => show(i));
    button.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      show(i + (event.key === 'ArrowRight' ? 1 : -1));
      choices[active].focus({preventScroll: true});
    });
  });
  let startX = null;
  let swiped = false;
  poster.addEventListener('pointerdown', event => {
    swiped = false;
    startX = event.isPrimary ? event.clientX : null;
  });
  poster.addEventListener('pointercancel', () => { startX = null; });
  poster.addEventListener('pointerup', event => {
    if (startX === null) return;
    const delta = event.clientX - startX;
    startX = null;
    swiped = Math.abs(delta) > 40;
    if (swiped) show(active + (delta < 0 ? 1 : -1));
  });
  poster.addEventListener('click', event => {
    if (swiped && event.detail) return;
    large.src = image.src;
    large.alt = image.alt;
    dialog.showModal();
  });
  dialog.addEventListener('click', event => {
    if (event.target !== large) dialog.close();
  });
  show(0);
})();

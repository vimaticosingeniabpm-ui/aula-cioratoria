const parameters = new URLSearchParams(window.location.search);
const whatsappByCountry = { co: '573132197682', bo: '59174283079' };

if (document.querySelector("#ruta-formacion")) {
const dialog = document.querySelector('#programa-detalle');
const detailTitle = document.querySelector('#detalle-titulo');
const detailCategory = document.querySelector('#detalle-categoria');
const detailIntroduction = document.querySelector('#detalle-introduccion');
const detailItems = document.querySelector('#detalle-puntos');
const detailContact = document.querySelector('#detalle-contacto');

const route = document.querySelector('#ruta-formacion');
const country = document.querySelector('#pais-formacion');
const routeContact = route.querySelector('[data-route-contact]');
const routeDetails = route.querySelector('[data-program]');
const programsByGoal = {
  curso: 'Empieza con los fundamentos de la voz, el lenguaje corporal y la estructura de un discurso.',
  mentoria: 'Trabaja sobre la presentación que tienes por delante y recibe orientación según tus retos.',
  certificacion: 'Desarrolla tus competencias como orador con formación, práctica y evaluación.',
};
function assignProgramContact(link, title) {
  const message = 'Hola, CIORATORIA. Me gustaría recibir información sobre ' + title + '.';
  const phone = whatsappByCountry[country.value];
  link.href = phone
    ? 'https://wa.me/' + phone + '?text=' + encodeURIComponent(message)
    : 'mailto:cursos@cioratoria.com?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(message);
  link.textContent = phone ? 'Consultar por WhatsApp' : 'Consultar por correo';
}

function updateRecommendation() {
  const goal = route.querySelector('input[name="objetivo"]:checked').value;
  const program = document.getElementById(goal).content;
  const title = program.querySelector('[data-title]').textContent;

  route.querySelector('[data-route-title]').textContent = title;
  route.querySelector('[data-route-reason]').textContent = programsByGoal[goal];
  routeDetails.dataset.program = goal;
  assignProgramContact(routeContact, title);
}

const initialGoal = [...route.querySelectorAll('input[name="objetivo"]')]
  .find((input) => input.value === parameters.get('objetivo'));
if (initialGoal) initialGoal.checked = true;
route.addEventListener('change', updateRecommendation);
updateRecommendation();
route.hidden = false;

for (const button of document.querySelectorAll('[data-program]')) {
  button.addEventListener('click', () => {
    const content = document.getElementById(button.dataset.program).content;
    detailTitle.textContent = content.querySelector('[data-title]').textContent;
    detailCategory.textContent = content.querySelector('[data-category]').textContent;
    detailIntroduction.textContent = content.querySelector('p').textContent;
    detailItems.replaceChildren(...content.querySelector('ul').cloneNode(true).children);
    assignProgramContact(detailContact, detailTitle.textContent);
    dialog.showModal();
  });
}

}

const eventFilters = document.querySelector('.event-filters');

if (eventFilters && !eventFilters.id) {
  const eventCards = [...document.querySelectorAll('[data-event-kind]')];
  const eventCount = document.querySelector('[data-event-count]');
  const filterButtons = [...eventFilters.querySelectorAll('[data-event-filter]')];

  function showEvents(filter) {
    for (const control of filterButtons) {
      control.setAttribute('aria-pressed', String(control.dataset.eventFilter === filter));
    }
    for (const card of eventCards) {
      card.hidden = filter !== 'todos' && card.dataset.eventKind !== filter;
    }
    const count = eventCards.filter((card) => !card.hidden).length;
    eventCount.textContent = count === 1 ? '1 encuentro' : count + ' encuentros';
  }

  for (const button of filterButtons) {
    button.addEventListener('click', () => showEvents(button.dataset.eventFilter));
  }

  const initialFilter = filterButtons.find((button) => button.dataset.eventFilter === parameters.get('tipo'));
  showEvents(initialFilter?.dataset.eventFilter ?? 'todos');
  eventFilters.hidden = false;
}

const inquiry = document.querySelector('.contact-compose');

if (inquiry) {
  const reasons = [...inquiry.querySelectorAll('input[name="contacto-tema"]')];
  const team = inquiry.querySelector('[data-inquiry-team]');
  const organization = inquiry.querySelector('[data-inquiry-type]');
  const detail = inquiry.querySelector('[data-inquiry-detail]');
  const guide = inquiry.querySelector('[data-inquiry-guide]');
  const whatsappLinks = inquiry.querySelectorAll('[data-inquiry-whatsapp]');
  const email = inquiry.querySelector('[data-inquiry-email]');
  const preview = inquiry.querySelector('[data-inquiry-preview]');
  const copy = inquiry.querySelector('[data-inquiry-copy]');
  const copyStatus = inquiry.querySelector('[data-inquiry-copy-status]');
  const topics = {
    formacion: {
      subject: 'Formación en oratoria',
      opening: 'Me gustaría conocer las opciones de formación en oratoria.',
      guide: 'Cuéntanos qué habilidad quieres mejorar o qué programa te interesa.',
    },
    equipo: {
      subject: 'Talleres y alianzas',
      opening: 'Quisiera consultar por un taller o una alianza para mi equipo.',
      guide: 'Indica cuántas personas participarían y qué necesitan practicar.',
    },
    eventos: {
      subject: 'Fechas de eventos',
      opening: 'Quisiera conocer las próximas fechas de eventos.',
      guide: 'Si tienes un evento o una ciudad en mente, puedes mencionarlo.',
    },
    otra: {
      subject: 'Otra consulta',
      opening: 'Quisiera hacer una consulta.',
      guide: 'Describe brevemente cómo podemos ayudarte.',
    },
  };

  function prepareInquiry() {
    const reason = reasons.find((choice) => choice.checked).value;
    const topic = topics[reason];
    const message = ['Hola, CIORATORIA. ' + topic.opening];
    team.hidden = reason !== 'equipo';
    guide.textContent = topic.guide;
    if (!team.hidden && organization.value) message.push('Tipo de organización: ' + organization.value);
    if (detail.value.trim()) message.push(detail.value.trim());

    const draft = message.join('\n\n');
    const body = encodeURIComponent(draft);
    preview.textContent = draft;
    copyStatus.textContent = '';
    for (const link of whatsappLinks) {
      link.href = 'https://wa.me/' + whatsappByCountry[link.dataset.inquiryWhatsapp] + '?text=' + body;
    }
    email.href = 'mailto:cursos@cioratoria.com?subject=' + encodeURIComponent(topic.subject) + '&body=' + body;
  }

  copy.addEventListener('click', async () => {
    const draft = preview.textContent;
    try {
      await navigator.clipboard.writeText(draft);
      if (preview.textContent === draft) copyStatus.textContent = 'Mensaje copiado.';
    } catch {
      if (preview.textContent === draft) {
        preview.focus();
        window.getSelection().selectAllChildren(preview);
        copyStatus.textContent = 'Mensaje seleccionado. Usa la opción Copiar de tu dispositivo.';
      }
    }
  });

  const requestedTopic = reasons.find((choice) => choice.value === parameters.get('motivo'));
  if (requestedTopic) requestedTopic.checked = true;
  inquiry.addEventListener('input', prepareInquiry);
  prepareInquiry();
  inquiry.hidden = false;
  document.querySelector('[data-inquiry-jump]').hidden = false;
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      entry.target.classList.add('has-entered');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12 });

  for (const section of document.querySelectorAll('[data-reveal]')) {
    revealObserver.observe(section);
  }
}

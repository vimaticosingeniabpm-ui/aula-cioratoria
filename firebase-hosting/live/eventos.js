(() => {
  const dialog = document.querySelector('#event-detail');
  if (!dialog) return;

  const title = dialog.querySelector('[data-memory-title]');
  const venue = dialog.querySelector('[data-memory-venue]');
  const detailFlag = dialog.querySelector('[data-memory-flag]');
  const detailCountry = dialog.querySelector('[data-memory-country]');
  const date = dialog.querySelector('[data-memory-date]');
  const mode = dialog.querySelector('[data-memory-mode]');
  const year = dialog.querySelector('[data-memory-year]');
  const summary = dialog.querySelector('[data-memory-summary]');
  const attendees = dialog.querySelector('[data-memory-attendees]');
  const speakers = dialog.querySelector('[data-memory-speakers]');
  const attendeeStatLabel = dialog.querySelector('[data-memory-attendees-label]');
  const speakerStatLabel = dialog.querySelector('[data-memory-speakers-label]');
  const speakerList = dialog.querySelector('[data-memory-speaker-list]');
  const speakerItems = dialog.querySelector('[data-memory-speaker-items]');
  const speakerHeading = dialog.querySelector('[data-memory-speaker-heading]');
  const featuredSpeakerList = dialog.querySelector('[data-memory-featured-speaker-list]');
  const featuredSpeakerItems = dialog.querySelector('[data-memory-featured-speaker-items]');
  const jurorList = dialog.querySelector('[data-memory-juror-list]');
  const jurorItems = dialog.querySelector('[data-memory-juror-items]');
  const gallery = dialog.querySelector('[data-memory-gallery]');
  const mainImage = dialog.querySelector('[data-memory-main]');
  const previousPhoto = dialog.querySelector('[data-memory-prev]');
  const nextPhoto = dialog.querySelector('[data-memory-next]');
  const caption = dialog.querySelector('[data-memory-caption]');
  const thumbs = dialog.querySelector('[data-memory-thumbs]');
  const empty = dialog.querySelector('[data-memory-empty]');
  const close = dialog.querySelector('.event-detail-close');
  let lastTrigger = null;
  let currentPhotos = [];
  let currentPhotoIndex = 0;

  // Add each event's photos and editorial summary here as its materials arrive.
  const memories={},eventModes={};
const flags = {
    CO: { name: 'Colombia', svg: '<svg viewBox="0 0 30 20" aria-hidden="true"><path fill="#FCD116" d="M0 0h30v10H0z"/><path fill="#003893" d="M0 10h30v5H0z"/><path fill="#CE1126" d="M0 15h30v5H0z"/></svg>' },
    BO: { name: 'Bolivia', svg: '<svg viewBox="0 0 30 20" aria-hidden="true"><path fill="#D52B1E" d="M0 0h30v6.67H0z"/><path fill="#F9E300" d="M0 6.67h30v6.66H0z"/><path fill="#007934" d="M0 13.33h30V20H0z"/></svg>' },
    MX: { name: 'México', svg: '<svg viewBox="0 0 30 20" aria-hidden="true"><path fill="#006847" d="M0 0h10v20H0z"/><path fill="#fff" d="M10 0h10v20H10z"/><path fill="#CE1126" d="M20 0h10v20H20z"/><circle cx="15" cy="10" r="1.8" fill="#9B6A36"/><path d="M13.5 11.2c.9-1.8 2.1-1.8 3 0" fill="none" stroke="#16804A" stroke-width=".7"/></svg>' },
    DO: { name: 'República Dominicana', svg: '<svg viewBox="0 0 30 20" aria-hidden="true"><path fill="#002D62" d="M0 0h13v8H0zM17 12h13v8H17z"/><path fill="#CE1126" d="M17 0h13v8H17zM0 12h13v8H0z"/><path fill="#fff" d="M13 0h4v20h-4zM0 8h30v4H0z"/><rect x="13" y="8" width="4" height="4" fill="#fff"/></svg>' },
    CL: { name: 'Chile', svg: '<svg viewBox="0 0 30 20" aria-hidden="true"><path fill="#fff" d="M0 0h30v10H0z"/><path fill="#D52B1E" d="M0 10h30v10H0z"/><path fill="#0039A6" d="M0 0h11v10H0z"/><path fill="#fff" d="m5.5 1.7.9 2.4H9l-2.1 1.5.8 2.5-2.2-1.5-2.2 1.5.8-2.5L2 4.1h2.6z"/></svg>' },
    EC: { name: 'Ecuador', svg: '<svg viewBox="0 0 30 20" aria-hidden="true"><path fill="#FFD100" d="M0 0h30v10H0z"/><path fill="#034EA2" d="M0 10h30v5H0z"/><path fill="#ED1C24" d="M0 15h30v5H0z"/><circle cx="15" cy="10" r="1.4" fill="#9A6B35"/></svg>' },
    VE: { name: 'Venezuela', svg: '<svg viewBox="0 0 30 20" aria-hidden="true"><path fill="#FCD116" d="M0 0h30v6.67H0z"/><path fill="#003893" d="M0 6.67h30v6.66H0z"/><path fill="#CE1126" d="M0 13.33h30V20H0z"/><circle cx="15" cy="10" r="2.3" fill="none" stroke="#fff" stroke-width=".75"/></svg>' },
    PE: { name: 'Perú', svg: '<svg viewBox="0 0 30 20" aria-hidden="true"><path fill="#D91023" d="M0 0h10v20H0z"/><path fill="#fff" d="M10 0h10v20H10z"/><path fill="#D91023" d="M20 0h10v20H20z"/></svg>' },
    CR: { name: 'Costa Rica', svg: '<svg viewBox="0 0 30 20" aria-hidden="true"><path fill="#fff" d="M0 0h30v20H0z"/><path fill="#003893" d="M0 0h30v3H0zM0 17h30v3H0z"/><path fill="#CE1126" d="M0 6h30v8H0z"/></svg>' },
    SV: { name: 'El Salvador', svg: '<svg viewBox="0 0 30 20" aria-hidden="true"><path fill="#0F47AF" d="M0 0h30v6.67H0zM0 13.33h30V20H0z"/><path fill="#fff" d="M0 6.67h30v6.66H0z"/><circle cx="15" cy="10" r="1.3" fill="#4B7B49"/></svg>' },
    LATAM: { name: 'Latinoamérica', svg: '<svg viewBox="0 0 30 20" aria-hidden="true"><circle cx="15" cy="10" r="8" fill="none" stroke="#F2C55E" stroke-width="1.6"/><path d="M7.4 10h15.2M15 2c2.1 2.2 3.1 4.8 3.1 8s-1 5.8-3.1 8c-2.1-2.2-3.1-4.8-3.1-8s1-5.8 3.1-8Z" fill="none" stroke="#F2C55E" stroke-width="1.25"/></svg>' },
  };

  const speakerCountryCodes = {
    Bolivia: 'BO', Venezuela: 'VE', Colombia: 'CO', Perú: 'PE',
    'Costa Rica': 'CR', Chile: 'CL', 'El Salvador': 'SV',
    'República Dominicana': 'DO', México: 'MX', Ecuador: 'EC',
  };

  function createFlag(code) {
    const flag = flags[code] || flags.LATAM;
    const icon = document.createElement('span');
    icon.className = 'country-flag';
    icon.setAttribute('role', 'img');
    icon.setAttribute('aria-label', flag.name === 'Latinoamérica' ? 'Símbolo regional de Latinoamérica' : `Bandera de ${flag.name}`);
    icon.innerHTML = flag.svg;
    return icon;
  }

  document.querySelectorAll('[data-country-flag]').forEach((slot) => {
    slot.replaceChildren(createFlag(slot.dataset.countryFlag));
  });

function decorate(){
  document.querySelectorAll('.timeline-open').forEach((button) => {
    const cover = button.querySelector('.timeline-cover');
    const country = button.querySelector('.timeline-place')?.dataset.country || 'LATAM';
    if (!cover) return;

    const memory = memories[button.dataset.eventId];
    const speakerCount = memory?.speakers && memory.speakers !== 'Por confirmar'
      ? (String(memory.speakers).match(/^\d+$/) ? `${memory.speakers} conferencistas` : memory.speakers)
      : 'Conferencistas por confirmar';
    const attendeeCount = memory?.attendees && memory.attendees !== 'Por confirmar'
      ? (/\s*personas?$/i.test(memory.attendees) ? `${memory.attendees.replace(/\s*personas?$/i, '')} asistentes` : memory.attendees)
      : 'Asistentes por confirmar';
    const countBadge = cover.querySelector('.timeline-cover-tag') || document.createElement('span');
    countBadge.className = 'timeline-cover-tag';
    countBadge.textContent = `${speakerCount} · ${attendeeCount}`;
    if (!countBadge.parentElement) cover.append(countBadge);

    const year = button.querySelector('.timeline-copy small')?.textContent.match(/\b20\d{2}\b/)?.[0];
    if (year) {
      // Use the same compact year badge on photographic and placeholder covers.
      if (cover.classList.contains('timeline-cover-placeholder')) cover.querySelector(':scope > strong')?.remove();
      const yearLabel = document.createElement('span');
      yearLabel.className = 'timeline-cover-year';
      yearLabel.textContent = year;
      cover.append(yearLabel);
    }

    // Keep the country marker in the same circular focal point on photo and graphic covers.
    cover.querySelector('.cover-orbit')?.remove();
    const badge = document.createElement('span');
    badge.className = 'cover-country-badge';
    badge.setAttribute('aria-hidden', 'true');
    const orbit = document.createElement('span');
    orbit.className = 'cover-orbit cover-country-orbit';
    const flag = createFlag(country);
    flag.classList.add('cover-country-flag');
    orbit.append(flag);
    const countryName = document.createElement('span');
    countryName.className = 'cover-country-name';
    countryName.textContent = (flags[country] || flags.LATAM).name;
    badge.append(orbit, countryName);
    cover.append(badge);

    const modality = document.createElement('span');
    modality.className = 'timeline-mode-badge';
    modality.textContent = eventModes[button.dataset.eventId] || 'Presencial';
    modality.setAttribute('aria-label', `Modalidad: ${modality.textContent}`);
    cover.append(modality);
  });

  }
function showPhoto(photo, index, photos) {
    currentPhotos = photos;
    currentPhotoIndex = index;
    CIPhotos.show(mainImage,photo.src,false,url=>gallery.style.setProperty("--memory-backdrop","url("+JSON.stringify(url)+")"));
    gallery.style.removeProperty('--memory-backdrop');
    mainImage.alt = photo.alt;
    caption.textContent = photo.caption;
    [...thumbs.children].forEach((button, buttonIndex) => {
      button.setAttribute('aria-pressed', String(buttonIndex === index));
    });
  }

  function openMemory(button) {
    lastTrigger = button;
    const heading = button.querySelector('.timeline-copy strong').textContent.trim();
    const eventPlace = button.querySelector('.timeline-place-text').textContent.trim();
    const eventCountry = button.querySelector('.timeline-place')?.dataset.country || 'LATAM';
    const eventDate = button.querySelector('.timeline-copy small').textContent.trim();
    const key = button.dataset.eventId;
    gallery.dataset.eventId = key;
    const memory = memories[key];
    const eventLabel = document.createElement('span');
    eventLabel.className = 'event-detail-label';
    eventLabel.textContent = 'Evento:';
    title.replaceChildren(eventLabel, document.createTextNode(` ${heading}`));
    const placeLabel = document.createElement('span');
    placeLabel.className = 'event-detail-label';
    placeLabel.textContent = 'Lugar:';
    venue.replaceChildren(placeLabel, document.createTextNode(` ${memory?.venue || eventPlace}`));
    detailFlag.replaceChildren(createFlag(eventCountry));
    detailCountry.textContent = (flags[eventCountry] || flags.LATAM).name;
    date.textContent = eventDate;
    mode.textContent = eventModes[key] || 'Presencial';
    year.textContent = eventDate.match(/20\d{2}/)?.[0] || '';
    summary.textContent = memory?.summary || 'La reseña de este encuentro está pendiente de completar. Aquí se incluirán su propósito, las actividades realizadas y los principales resultados.';
    attendees.textContent = memory?.attendees || 'Por confirmar';
    speakers.textContent = memory?.speakers || 'Por confirmar';
    if (attendeeStatLabel) attendeeStatLabel.textContent = memory?.attendeeStatLabel || 'Asistentes';
    if (speakerStatLabel) speakerStatLabel.textContent = memory?.speakerStatLabel || 'Conferencistas';
    speakerItems.replaceChildren();
    speakerList.hidden = false;
    if (speakerHeading) speakerHeading.textContent = memory?.speakerLabel || 'Conferencistas';
    if (memory?.speakerNames?.length) memory.speakerNames.forEach(({ name, country }) => {
      const item = document.createElement('li');
      const speakerName = document.createElement('strong');
      speakerName.textContent = name;
      const origin = document.createElement('span');
      origin.className = 'speaker-origin';
      origin.append(createFlag(speakerCountryCodes[country]));
      const countryName = document.createElement('span');
      countryName.textContent = country;
      origin.append(countryName);
      item.append(speakerName, origin);
      speakerItems.append(item);
    });
    else {
      const item = document.createElement('li');
      item.className = 'event-memory-pending';
      const pendingTitle = document.createElement('strong');
      pendingTitle.textContent = `${memory?.speakerLabel || 'Conferencistas'} por completar`;
      const pendingDetail = document.createElement('span');
      pendingDetail.textContent = 'Nombres y países de procedencia';
      item.append(pendingTitle, pendingDetail);
      speakerItems.append(item);
    }
    if (featuredSpeakerList && featuredSpeakerItems) {
      featuredSpeakerItems.replaceChildren();
      featuredSpeakerList.hidden = !memory?.featuredSpeakers?.length;
      memory?.featuredSpeakers?.forEach(({ name, country }) => {
        const item = document.createElement('li');
        const featuredName = document.createElement('strong');
        featuredName.textContent = name;
        const origin = document.createElement('span');
        origin.className = 'speaker-origin';
        origin.append(createFlag(speakerCountryCodes[country]));
        const countryName = document.createElement('span');
        countryName.textContent = country;
        origin.append(countryName);
        item.append(featuredName, origin);
        featuredSpeakerItems.append(item);
      });
    }
    if (jurorList && jurorItems) {
      jurorItems.replaceChildren();
      jurorList.hidden = !memory?.jurors?.length;
      memory?.jurors?.forEach(({ name, country }) => {
        const item = document.createElement('li');
        const jurorName = document.createElement('strong');
        jurorName.textContent = name;
        const origin = document.createElement('span');
        origin.className = 'speaker-origin';
        origin.append(createFlag(speakerCountryCodes[country]));
        const countryName = document.createElement('span');
        countryName.textContent = country;
        origin.append(countryName);
        item.append(jurorName, origin);
        jurorItems.append(item);
      });
    }
    thumbs.replaceChildren();

    if (memory?.photos?.length) {
      gallery.hidden = false;
      empty.hidden = true;
      thumbs.hidden = memory.photos.length < 2;
      previousPhoto.hidden = memory.photos.length < 2;
      nextPhoto.hidden = memory.photos.length < 2;
      currentPhotos = memory.photos;
      currentPhotoIndex = 0;
      memory.photos.forEach((photo, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'event-memory-thumb';
        button.setAttribute('aria-label', `Ver foto ${index + 1}: ${photo.caption}`);
        button.setAttribute('aria-pressed', String(index === 0));
        const image = document.createElement('img');
        CIPhotos.show(image,photo.src);
        image.alt = '';
        image.loading = 'lazy';
        button.append(image);
        button.addEventListener('click', () => showPhoto(photo, index, memory.photos));
        thumbs.append(button);
      });
      showPhoto(memory.photos[0], 0, memory.photos);
    } else {
      gallery.hidden = true;
      empty.hidden = false;
      thumbs.hidden = true;
      previousPhoto.hidden = true;
      nextPhoto.hidden = true;
      currentPhotos = [];
      currentPhotoIndex = 0;
    }
    dialog.showModal();
  }

let activeKind=new URLSearchParams(location.search).get('tipo')||'todos'
const panel=document.getElementById('historial15'),archive=document.querySelector('#eventos .event-grid')
const filters=document.querySelector('.event-filters')
const el=(tag,cls,text)=>{const node=document.createElement(tag);node.className=cls;if(text!=null)node.textContent=text;return node}
function applyKind(){
 let count=0
 for(const card of archive.children){card.hidden=activeKind!=='todos'&&card.dataset.eventKind!==activeKind;if(!card.hidden)count++}
 for(const button of filters.children)button.setAttribute('aria-pressed',button.dataset.eventFilter===activeKind?'true':'false')
 document.querySelector('[data-event-count]').textContent=count+(count===1?' encuentro':' encuentros')
}
filters.onclick=e=>{const btn=e.target.closest('[data-event-filter]');if(btn){activeKind=btn.dataset.eventFilter;applyKind()}}
function paintHistory(rows){
 if(dialog.open&&lastTrigger&&!rows.some(x=>x.id===lastTrigger.dataset.eventId))dialog.close()
 panel.replaceChildren();archive.replaceChildren()
 const timeline=rows.filter(x=>!x.onlyArchive).sort((a,b)=>b.year-a.year||a.order-b.order)
 const years=[...new Set(timeline.map(e=>e.year))]
 const countries=[...new Set(timeline.map(x=>x.country).filter(x=>x!=='LATAM'))]
 const stats=document.querySelectorAll('.event-journey-stats dd')
 stats[0].textContent=timeline.length;stats[1].textContent=countries.length
 stats[0].nextElementSibling.textContent=years.length?'registrados desde '+years.at(-1):'registrados'
 const places=document.querySelector('.event-journey-countries ul')
 places.replaceChildren()
 for(const k of countries){const li=el('li',''),flag=el('span','event-country-flag');flag.append(createFlag(k));li.append(flag,el('span','',flags[k]?.name||k));places.append(li)}
 const nav=document.querySelector('.event-flight-years');nav.replaceChildren()
 for(const y of years){
 const li=el('li',''),a=el('a','');a.href='#timeline-'+y;a.append(el('strong','',y));li.append(a);nav.prepend(li)
 const group=timeline.filter(e=>e.year===y),sec=el('section','timeline-year'),heading=el('h3','',y),ol=el('ol','')
 heading.id='timeline-'+y;heading.append(el('span','',group.length+(group.length===1?' encuentro':' encuentros')));sec.setAttribute('aria-labelledby',heading.id);sec.append(heading,ol);panel.append(sec)
 for(const e of group){
 memories[e.id]=e;eventModes[e.id]=e.mode
 const row=el('li','timeline-entry'),btn=el('button','timeline-open')
 btn.type='button';btn.dataset.eventId=e.id;btn.setAttribute('aria-haspopup','dialog')
 const cover=el('span','timeline-cover'+(e.cover?'':' timeline-cover-placeholder'))
 cover.setAttribute('aria-hidden','true')
 if(e.cover){const image=el('img','');CIPhotos.show(image,e.cover);image.alt='';image.loading='lazy';cover.append(image)}
 else cover.append(el('span','cover-label','CIORATORIA · MEMORIA'))
 const when=el('span','timeline-date'),copy=el('span','timeline-copy'),place=el('span','timeline-place');place.dataset.country=e.country;place.append(el('span','timeline-place-text',e.place))
 when.append(el('time','',e.short))
 copy.append(el('strong','',e.title),place,el('small','',e.date),el('span','timeline-action',e.photos?.length?'Ver resumen y fotos':'Ver encuentro'))
 btn.append(cover,when,copy);row.append(btn);ol.append(row);btn.onclick=()=>openMemory(btn)
 }
 }
 if(!timeline.length)panel.textContent='No hay encuentros publicados en la trayectoria.'
 decorate()
 for(const e of rows.filter(x=>x.archive).sort((a,b)=>a.archive.order-b.archive.order)){
 const r=e.archive,card=el('article','event-card'),media=el('a','event-media poster'),body=el('div','event-copy'),link=el('a','inline-link',r.cta||'Ver publicación')
 card.dataset.eventKind=r.kind;media.href=link.href=r.url
 const image=el('img','');CIPhotos.show(image,r.image||e.cover);image.alt=e.title;image.loading='lazy';media.append(image)
 body.append(el('p','event-type',({congreso:'Congreso',curso:'Curso',taller:'Taller'})[r.kind]),el('p','category',r.label),el('h3','',e.title),el('p','',r.description),link)
 card.append(media,body);archive.append(card)
 }
 filters.hidden=false
 for(const btn of filters.children)btn.hidden=btn.dataset.eventFilter!=='todos'&&![...archive.children].some(c=>c.dataset.eventKind===btn.dataset.eventFilter)
 if(![...filters.children].some(b=>!b.hidden&&b.dataset.eventFilter===activeKind))activeKind='todos'
 applyKind()
 document.querySelector('#eventos').hidden=!archive.children.length
}
window.ciPaintHistory=paintHistory
if(window.ciHistory)paintHistory(window.ciHistory)
  close.addEventListener('click', () => dialog.close());
  function changePhoto(direction) {
    if (currentPhotos.length < 2) return;
    const nextIndex = (currentPhotoIndex + direction + currentPhotos.length) % currentPhotos.length;
    showPhoto(currentPhotos[nextIndex], nextIndex, currentPhotos);
  }
  previousPhoto.addEventListener('click', () => changePhoto(-1));
  nextPhoto.addEventListener('click', () => changePhoto(1));
  dialog.addEventListener('keydown', event => {
    if (!dialog.open || currentPhotos.length < 2) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    changePhoto(event.key === 'ArrowRight' ? 1 : -1);
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => lastTrigger?.focus());
})();

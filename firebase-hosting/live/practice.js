const lab = document.querySelector('#laboratorio');
const topic = lab.querySelector('#tema-practica');
const clock = lab.querySelector('#reloj-practica');
const time = lab.querySelector('[data-time]');
const status = lab.querySelector('[data-lab-status]');
const stageTitle = lab.querySelector('[data-lab-stage]');
const instruction = lab.querySelector('[data-lab-instruction]');
const example = lab.querySelector('[data-lab-example]');
const startButton = lab.querySelector('[data-lab-start]');
const resetButton = lab.querySelector('[data-lab-reset]');
const result = lab.querySelector('[data-lab-result]');
const markers = [...lab.querySelectorAll('.lab-stages li')];
const previewButtons = [...lab.querySelectorAll('[data-preview-stage]')];
const notes = [...lab.querySelectorAll('[data-note]')];
const copyStatus = lab.querySelector('[data-copy-status]');
const copyFallback = lab.querySelector('.copy-fallback');
const durationOptions = lab.querySelector('.practice-duration');
let totalSeconds = 60;
const stages = [
  { name: 'Despegue', end: 15, instruction: 'Enuncia tu idea de una manera que invite a escuchar.' },
  { name: 'Ascenso', end: 45, instruction: 'Explica por qué importa y apóyate en un ejemplo concreto.' },
  { name: 'Órbita', end: 60, instruction: 'Recupera tu idea central y deja una frase o una acción.' },
];
const examples = {
  teatro: [
    '¿Recuerdan la última vez que tenían algo que decir y se quedaron callados?',
    'En mi primera reunión guardé una idea en mi cuaderno. Una semana después, alguien propuso lo mismo y el equipo lo puso en marcha.',
    'Hoy quiero compartir cómo aprendí a levantar la mano, incluso con nervios.',
  ],
  debate: [
    'Propongo que las clases empiecen media hora más tarde.',
    'Quienes viven lejos podrían desayunar con más calma. Sé que algunas familias necesitan llegar temprano, así que mantendría abierta la biblioteca desde la hora habitual.',
    'Probemos el horario un mes y escuchemos a las familias antes de decidir.',
  ],
  reunion: [
    'La última reunión duró una hora y dejamos la decisión para el final.',
    'Propongo enviar los avances por escrito y reservar veinte minutos para resolver una sola pregunta entre todos.',
    '¿Probamos este formato el lunes y revisamos juntos cómo nos fue?',
  ],
  clase: [
    '¿Alguna vez han seguido una receta para preparar el desayuno?',
    'Un algoritmo se parece a una receta. Es una serie de pasos ordenados para conseguir un resultado, como preparar una arepa.',
    '¿Cómo le explicarían a un robot, paso a paso, cómo preparar su desayuno favorito?',
  ],
  brindis: [
    'Quiero levantar mi copa por Ana, que siempre sabe hacerte sentir en casa.',
    'El día que llegué a esta ciudad, apenas nos conocíamos. Ana apareció en mi puerta con dos platos de sopa y se quedó a cenar conmigo.',
    'Ana, que siempre encuentres una mesa tan generosa como la tuya. ¡Por ti!',
  ],
  idea: [
    '¿Qué cambiaría si pudiéramos resolver este problema en la mitad del tiempo?',
    'Mi propuesta es empezar con un piloto. Por ejemplo, podemos probarla con un equipo durante una semana.',
    'Esta semana, probemos una versión pequeña y decidamos con lo que aprendamos.',
  ],
  experiencia: [
    'La primera vez que expliqué mi proyecto, todos me preguntaron lo mismo.',
    'Entendí que necesitaba un ejemplo. Cambié la definición por una historia y pude explicar mi idea con claridad.',
    'La próxima vez que expliques algo difícil, empieza con una situación que tu audiencia reconozca.',
  ],
  accion: [
    '¿Qué harías si tuvieras solo diez minutos para ayudar a alguien hoy?',
    'Una acción pequeña puede cambiar el día de alguien. Por ejemplo, puedes compartir un recurso con quien empieza un proyecto.',
    'Hoy, dedícale diez minutos a una acción que puedas empezar de inmediato.',
  ],
};

let elapsed = 0;
let startedAt = 0;
let interval = null;
let activeStage = -1;
let preparedOutlines = {};

const recordButton = lab.querySelector('[data-record]');
const stopRecordingButton = lab.querySelector('[data-stop-record]');
const recordingStatus = lab.querySelector('[data-record-status]');
const review = lab.querySelector('.voice-review');
const introFilm = document.querySelector('.practice-film');
const videoButton = lab.querySelector('[data-video]');
const camera = lab.querySelector('[data-camera]');
let player = review.querySelector('audio');
const download = review.querySelector('[data-save-audio]');
const canRecord = Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
let recording = null;
let pendingRequest = null;
let mediaUrl = null;

function syncIntroFilm() {
  const practicing = interval !== null || (elapsed > 0 && elapsed < totalSeconds);
  const busy = Boolean(practicing || pendingRequest || recording || !player.paused);
  introFilm?.dispatchEvent(new CustomEvent('practicebusy', { detail: busy }));
}

for (const event of ['play', 'pause', 'ended']) {
  review.addEventListener(event, syncIntroFilm, true);
}

function updateMediaControls() {
  syncIntroFilm();
  const busy = Boolean(recording || pendingRequest);
  recordButton.hidden = !canRecord || busy || interval !== null || (elapsed > 0 && elapsed < totalSeconds);
  videoButton.hidden = recordButton.hidden;
  stopRecordingButton.hidden = !busy;
  stopRecordingButton.textContent = pendingRequest ? 'Cancelar' : 'Terminar y revisar';
  startButton.disabled = Boolean(pendingRequest || recording?.state === 'inactive');
  if (busy) resetButton.hidden = true;
  review.hidden = !mediaUrl || busy || interval !== null;
  recordingStatus.classList.toggle('is-recording', recording?.state === 'recording');
}

function clearMedia() {
  player.pause();
  player.removeAttribute('src');
  player.load();
  download.removeAttribute('href');
  if (mediaUrl) URL.revokeObjectURL(mediaUrl);
  mediaUrl = null;
  review.hidden = true;
}

function stopRecording() {
  if (!recording || recording.state === 'inactive') return;
  recording.stop();
  recording.stream.getTracks().forEach(track => track.stop());
  recordingStatus.textContent = 'Preparando la grabación…';
  updateMediaControls();
}

function beginRecording(stream) {
  const video = stream.getVideoTracks().length > 0;
  const recorder = new MediaRecorder(stream);
  const chunks = [];
  let interrupted = false;
  recorder.ondataavailable = event => {
    if (event.data.size) chunks.push(event.data);
  };
  recorder.onerror = () => {
    interrupted = true;
    stopRecording();
  };
  recorder.onstop = () => {
    stream.getTracks().forEach(track => track.stop());
    if (recording !== recorder) return;
    camera.srcObject = null;
    camera.hidden = true;
    recording = null;
    if (elapsed !== totalSeconds) resetPractice();
    if (chunks.length) {
      const type = chunks[0].type || recorder.mimeType;
      const extension = type.includes('mp4') ? (video ? 'mp4' : 'm4a') : type.includes('ogg') ? 'ogg' : 'webm';
      clearMedia();
      mediaUrl = URL.createObjectURL(new Blob(chunks, { type }));
      player.hidden = true;
      player = review.querySelector(video ? 'video' : 'audio');
      player.hidden = false;
      player.src = mediaUrl;
 result.hidden=false;feedback25();requestAnimationFrame(()=>review.scrollIntoView({block:'center'}));
      review.querySelector('h3').textContent = video ? 'Mira tu ensayo' : 'Escucha tu ensayo';
      download.textContent = video ? 'Descargar video' : 'Descargar audio';
      download.href = mediaUrl;
      download.download = 'mi-ensayo-cioratoria.' + extension;
      recordingStatus.textContent = (interrupted ? 'Grabación interrumpida. ' : '') +
        'Descarga tu grabación antes de grabar de nuevo o salir.';
    } else {
      recordingStatus.textContent = 'No se pudo grabar. Revisa los permisos e inténtalo otra vez.';
    }
    updateMediaControls();
  };
  for (const track of stream.getTracks()) track.onended = () => {
    if (recording === recorder) {
      interrupted = true;
      stopRecording();
    }
  };
  recorder.start();
  recording = recorder;
  if (video) {
    camera.srcObject = stream;
    camera.hidden = false;
  }
  recordingStatus.textContent = video ? 'Grabando video y audio' : 'Grabando audio';
  runClock();
}

recordButton.addEventListener('click', () => requestRecording(false));
videoButton.addEventListener('click', () => requestRecording(true));

async function requestRecording(video) {
  if (recording || pendingRequest || interval !== null) return;
  resetPractice();
  player.pause();
  const request = {};
  pendingRequest = request;
  allowPreparation(false);
  updateMediaControls();
  const devices = video ? 'la cámara y el micrófono' : 'el micrófono';
  recordingStatus.textContent = 'Autoriza ' + devices + ' para comenzar.';
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: video ? { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } : false });
    if (pendingRequest !== request) {
      stream.getTracks().forEach(track => track.stop());
      return;
    }
    beginRecording(stream);
    pendingRequest = null;
    updateMediaControls();
  } catch (error) {
    stream?.getTracks().forEach(track => track.stop());
    if (pendingRequest !== request) return;
    pendingRequest = null;
    resetPractice();
    recordingStatus.textContent = error.name === 'NotAllowedError'
      ? 'Permite usar ' + devices + ' en tu navegador o practica sin grabar.'
      : 'No se pudo usar ' + devices + '. Revisa tu dispositivo o practica sin grabar.';
  }
}

stopRecordingButton.addEventListener('click', () => {
  if (pendingRequest) {
    pendingRequest = null;
    resetPractice();
  } else {
    finishPractice();
  }
});

review.querySelector('[data-delete-audio]').addEventListener('click', () => {
  clearMedia();result.hidden=true;
  recordingStatus.textContent = 'Grabación borrada.';
  startButton.focus();
});

window.addEventListener('pagehide', () => {
  pendingRequest = null;
  camera.srcObject = null;
  camera.hidden = true;
  stopRecording();
  recording = null;
  clearMedia();
  resetPractice();
});

function announce(message) {
  if (status.textContent !== message) status.textContent = message;
}

function renderStage(index) {
  const stage = stages[index];
  activeStage = index;
  stageTitle.textContent = stage.name;
  instruction.textContent = stage.instruction;
  renderCue(index);
  for (const [markerIndex, marker] of markers.entries()) {
    marker.classList.toggle('is-complete', interval !== null && markerIndex < index);
    previewButtons[markerIndex].setAttribute('aria-pressed', String(markerIndex === index));
    if (markerIndex === index) marker.setAttribute('aria-current', 'step');
    else marker.removeAttribute('aria-current');
  }
}

function renderCue(index) {
  const note = notes[index].value.trim();
  example.textContent = note || '«' + examples[topic.value][index] + '»';
  example.classList.toggle('personal-cue', Boolean(note));
}

function setDuration() {
  totalSeconds = Number(durationOptions.querySelector(':checked').value);
  const quarter = totalSeconds / 4;
  const lengths = [quarter, quarter * 2, quarter];
  let end = 0;
  lengths.forEach((seconds, index) => {
    end += seconds;
    stages[index].end = end;
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;
    previewButtons[index].querySelector('span').textContent = minutes
      ? minutes + ' min' + (remainder ? ' ' + remainder + ' s' : '')
      : seconds + ' s';
  });
  resetPractice();
}

durationOptions.addEventListener('change', setDuration);

function renderTime(secondsElapsed) {
  const remaining = Math.ceil(totalSeconds - secondsElapsed);
  const formatted = Math.floor(remaining / 60) + ':' + String(remaining % 60).padStart(2, '0');
  if (time.textContent !== formatted) time.textContent = formatted;
  clock.style.setProperty('--remaining', (100 - secondsElapsed / totalSeconds * 100) + '%');
}

function stopClock() {
  window.clearInterval(interval);
  interval = null;
}

function allowPreparation(enabled) {
  durationOptions.disabled = !enabled;
  topic.disabled = !enabled;
  for (const button of previewButtons) button.disabled = !enabled;
}

function finishPractice() {
  stopClock();
  stopRecording();
  elapsed = totalSeconds;
  topic.disabled = durationOptions.disabled = false;
  for (const marker of markers) {
    marker.removeAttribute('aria-current');
    marker.classList.add('is-complete');
    marker.querySelector('button').setAttribute('aria-pressed', 'false');
  }
  announce('Práctica completada');
  stageTitle.textContent = 'Ensayo completado';
  instruction.textContent = 'Revisa tu discurso y elige qué quieres mejorar en el próximo intento.';
  example.hidden = true;
  startButton.textContent = 'Practicar otra vez';
  result.hidden = false;feedback25();
  updateMediaControls();
}

function renderClock() {
  const secondsElapsed = Math.min(totalSeconds, elapsed + (performance.now() - startedAt) / 1000);
  renderTime(secondsElapsed);
  if (secondsElapsed === totalSeconds) {
    finishPractice();
    return;
  }

  const stageIndex = stages.findIndex((stage) => secondsElapsed < stage.end);
  if (stageIndex !== activeStage) renderStage(stageIndex);
  announce('En práctica · ' + stages[stageIndex].name);
}

function resetPractice() {
  stopClock();
  elapsed = 0;
  allowPreparation(true);
  result.hidden = true;
  resetButton.hidden = true;
  startButton.textContent = 'Iniciar ensayo';
  example.hidden = false;
  for (const checkbox of result.querySelectorAll('input')) checkbox.checked = false;
  renderTime(0);
  renderStage(0);
  announce('Preparación');
  recordingStatus.textContent = canRecord
    ? 'Iniciar ensayo usa solo el reloj. Las grabaciones se quedan en tu dispositivo hasta que salgas o las reemplaces.'
    : 'Este navegador no permite grabar aquí. Puedes practicar con el temporizador.';
  updateMediaControls();
}

startButton.addEventListener('click', () => {
  if (interval !== null) {
    renderClock();
    if (interval === null) return;

    elapsed = Math.min(totalSeconds, elapsed + (performance.now() - startedAt) / 1000);
    stopClock();
    if (recording?.state === 'recording') {
      recording.pause();
      for (const track of recording.stream.getTracks()) track.enabled = false;
      recordingStatus.textContent = 'Grabación en pausa.';
    }
    updateMediaControls();
    renderTime(elapsed);
    announce('En pausa · ' + stages[activeStage].name);
    startButton.textContent = 'Continuar ensayo';
    return;
  }

  if (elapsed === totalSeconds) resetPractice();
  if (recording?.state === 'paused') {
    for (const track of recording.stream.getTracks()) track.enabled = true;
    recording.resume();
    recordingStatus.textContent = camera.hidden ? 'Grabando audio' : 'Grabando video y audio';
  }
  runClock();
});

function runClock() {
  player.pause();
  if (!recording) recordingStatus.textContent = 'Ensayo sin grabación.';
  startedAt = performance.now();
  interval = window.setInterval(renderClock, 100);
  allowPreparation(false);
  startButton.textContent = 'Pausar ensayo';
  resetButton.hidden = false;
  updateMediaControls();
  renderClock();
}

resetButton.addEventListener('click', () => {
  resetPractice();
  startButton.focus();
});

for (const [index, button] of previewButtons.entries()) {
  button.addEventListener('click', () => {
    renderStage(index);
    announce('Vista previa · ' + stages[index].name);
  });
}

const outlineKey = 'cioratoria-outline-v1';

function loadOutline() {
  const saved = preparedOutlines[topic.value];
  for (const [index, field] of notes.entries()) {
    field.value = typeof saved?.[index] === 'string' ? saved[index].slice(0, 500) : '';
  }
  copyStatus.hidden = true;
  copyFallback.hidden = true;
}

try {
  const stored = JSON.parse(sessionStorage.getItem(outlineKey));
  if (stored && typeof stored === 'object') preparedOutlines = stored;
} catch {
  // The outline remains available in memory if browser storage is unavailable.
}

for (const field of notes) {
  field.addEventListener('input', () => {
    if (field === notes[activeStage]) renderCue(activeStage);
    preparedOutlines[topic.value] = notes.map((note) => note.value);
    try {
      sessionStorage.setItem(outlineKey, JSON.stringify(preparedOutlines));
    } catch {
      // Keep the editable outline in memory.
    }
    copyStatus.hidden = true;
    copyFallback.hidden = true;
  });
}

topic.addEventListener('change', () => {
  loadOutline();
  resetPractice();
});

function getOutline() {
  const theme = topic.selectedOptions[0].textContent;
  const sections = stages.map((stage, index) => stage.name + ': ' + (notes[index].value.trim() || stage.instruction));
  return [theme, ...sections].join('\n\n');
}

lab.querySelector('[data-download-outline]').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([getOutline()], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'mi-ensayo-cioratoria.txt';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
});

lab.querySelector('[data-copy-outline]').addEventListener('click', async () => {
  const outline = getOutline();
  copyStatus.hidden = false;

  try {
    await navigator.clipboard.writeText(outline);
    copyFallback.hidden = true;
    copyStatus.textContent = 'Esquema copiado.';
  } catch {
    copyFallback.hidden = false;
    const field = copyFallback.querySelector('textarea');
    field.value = outline;
    field.focus();
    field.select();
    copyStatus.textContent = 'Seleccionamos tu esquema para que puedas copiarlo.';
  }
});

const requestedTopic = new URLSearchParams(location.search).get('tema');
if ([...topic.options].some(option => option.value === requestedTopic)) {
  topic.value = requestedTopic;
}
loadOutline();
setDuration();
lab.hidden = false;

function feedback25(){
 const checks=Array.from(result.querySelectorAll('input'))
 const i=checks.findIndex(x=>!x.checked),count=checks.filter(x=>x.checked).length
 const tips=['Abre con una pregunta que tu público pueda responder.','Añade un ejemplo breve después de tu idea principal.','Respira y haz una pausa al terminar cada idea.','Cierra con una acción que tu público pueda realizar.']
 result.querySelector('#feedback25').textContent=count+' de 4 objetivos logrados. '+(i<0?'Ahora prueba el mismo mensaje para otro público.':tips[i])
 result.querySelector('#ask25').href='https://wa.me/573132197682?text='+encodeURIComponent('Hola, Cioratoria. Probé el laboratorio de práctica y me interesa una mentoría para '+(['mejorar el inicio de mi discurso','explicar mis ideas con claridad','trabajar el ritmo y las pausas','reforzar el cierre de mi discurso'][i]||'adaptar mi discurso a distintos públicos')+'. ¿Me pueden orientar?')
}
result.addEventListener('change',feedback25);feedback25()

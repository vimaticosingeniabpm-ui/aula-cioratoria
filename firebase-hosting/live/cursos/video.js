(() => {
  const film = document.querySelector('.formation-film');
  const video = film.querySelector('video');
  const action = film.querySelector('button');
  const label = action.querySelector('span');
  let visible = false;
  let userMuted = false;
  let blocked = false;
  let suspended = false;
  let interrupted = false;
  let attempt = 0;

  function updateAction() {
    const replay = video.ended || blocked || interrupted;
    const text = replay ? (video.ended ? 'Repetir' : 'Ver video')
      : video.muted ? 'Activar sonido' : 'Silenciar';
    action.dataset.state = replay ? 'replay' : video.muted ? 'muted' : 'audible';
    action.title = text;
    action.setAttribute('aria-label', text);
    label.textContent = text;
    action.hidden = suspended;
  }

  async function play() {
    if (suspended) return;
    const id = ++attempt;
    blocked = false;
    video.muted = userMuted;
    try {
      await video.play();
    } catch (error) {
      if (id !== attempt || error.name === 'AbortError') return;
      video.muted = true;
      try {
        await video.play();
      } catch {
        if (id !== attempt) return;
        blocked = true;
      }
    }
    if (id === attempt) updateAction();
  }

  function syncVisibility() {
    if (!visible || document.hidden || suspended || interrupted) {
      ++attempt;
      video.pause();
    } else if (video.paused && !video.ended) {
      play();
    }
  }

  film.addEventListener('practicebusy', ({ detail: busy }) => {
    if (suspended === busy) return;
    suspended = busy;
    if (busy) {
      interrupted = !video.ended;
      syncVisibility();
    }
    updateAction();
  });

  action.addEventListener('click', () => {
    if (video.ended || blocked || interrupted) {
      interrupted = false;
      video.currentTime = 0;
      play();
    } else {
      userMuted = !video.muted;
      video.muted = userMuted;
      if (!userMuted) play();
    }
  });
  video.addEventListener('volumechange', updateAction);
  video.addEventListener('ended', updateAction);
  video.addEventListener('playing', updateAction);
  video.controls = false;

  // A tap on the scene can enable sound if autoplay started muted.
  video.addEventListener('click', () => {
    if (!interrupted && !video.ended && video.muted && !userMuted) play();
  });
  document.addEventListener('visibilitychange', syncVisibility);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.3;
      syncVisibility();
    }, { threshold: 0.3 });
    observer.observe(video);
  } else {
    visible = true;
    syncVisibility();
  }
})();

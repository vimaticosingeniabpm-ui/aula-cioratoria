(() => {
  const hero = document.querySelector('.home-hero');
  const heroVideo = hero?.querySelector('.home-hero-video');
  const soundButton = hero?.querySelector('.home-hero-sound');
  const methodFilm = document.querySelector('.home-method-film');
  const methodVideo = methodFilm?.querySelector('.home-method-film-video');
  const repeatButton = methodFilm?.querySelector('.home-method-film-repeat');

  let heroVisible = false;
  let heroFinished = false;
  let heroUserMuted = true;
  let methodVisible = false;
  let methodStarted = false, missionMuted = true;

  function updateHeroSoundButton() {
    if (!soundButton || !heroVideo) return;
    const playingWithSound = !heroVideo.paused && !heroVideo.muted && !heroVideo.ended;
    soundButton.title=playingWithSound?'Silenciar sonido':'Activar sonido';soundButton.setAttribute('aria-label',soundButton.title);
    soundButton.setAttribute('aria-pressed', String(playingWithSound));
  }

  async function playHero() {
    if (!heroVideo || document.hidden) return;
    if (heroVideo.ended || heroFinished) {
      heroVideo.currentTime = 0;
      heroFinished = false;
    }
    heroVideo.muted = heroUserMuted;
    try {
      await heroVideo.play();
    } catch {
      if (!heroUserMuted) {
        heroVideo.muted = true;
        try { await heroVideo.play(); } catch { heroVideo.pause(); }
      } else {
        heroVideo.pause();
      }
    }
    updateHeroSoundButton();
  }

  if (heroVideo) {
    heroVideo.addEventListener('play', updateHeroSoundButton);
    heroVideo.addEventListener('pause', updateHeroSoundButton);
    heroVideo.addEventListener('volumechange', updateHeroSoundButton);
    heroVideo.addEventListener('ended', () => {
      heroVideo.pause();
      heroFinished = true;
      updateHeroSoundButton();
    });
    soundButton?.addEventListener('click', async () => {
      if (heroVideo.paused || heroVideo.ended || heroVideo.muted) {
        heroUserMuted = false;
        if (heroVideo.ended || heroFinished) {
          heroVideo.currentTime = 0;
          heroFinished = false;
        }
        heroVideo.muted = false;
        try { await heroVideo.play(); } catch { heroVideo.pause(); }
      } else {
        heroUserMuted = true;
        heroVideo.muted = true;
      }
      updateHeroSoundButton();
    });

    if ('IntersectionObserver' in window) {
      const heroObserver = new IntersectionObserver(([entry]) => {
        heroVisible = entry.isIntersecting;
        if (heroVisible && heroVideo.paused) playHero();
      }, { threshold: 0.28 });
      heroObserver.observe(hero);
    } else {
      heroVisible = true;
      playHero();
    }
  }

  async function playMethodFilm() {
    if (!methodVideo || document.hidden || methodVideo.ended) return false;
    methodVideo.muted = missionMuted;
    try {
      await methodVideo.play();
      return true;
    } catch {
      methodVideo.muted = true;
      try {
        await methodVideo.play();
        return true;
      } catch {
        methodVideo.pause();
        methodStarted = false;
        return false;
      }
    }
  }

  if (methodVideo) {
    const sound = document.getElementById('mission-sound')
    function syncSound(){
      sound.setAttribute('aria-label', methodVideo.muted?'Activar sonido':'Silenciar video')
      sound.setAttribute('aria-pressed', String(!methodVideo.muted))
      sound.querySelector('path:last-child').setAttribute('d',methodVideo.muted?'M16 9l6 6m0-6-6 6':'M15 8q4 4 0 8M18 5q7 7 0 14')
    }
    methodVideo.muted=true
    methodVideo.onvolumechange=syncSound
    sound.onclick=()=>{missionMuted=!methodVideo.muted;methodVideo.muted=missionMuted;syncSound()}
    syncSound()
    methodVideo.addEventListener('click', () => {
      if (methodVideo.paused && !methodVideo.ended) playMethodFilm();
    });
    methodVideo.addEventListener('keydown', (event) => {
      if ((event.key === 'Enter' || event.key === ' ') && methodVideo.paused && !methodVideo.ended) {
        event.preventDefault();
        playMethodFilm();
      }
    });
    methodVideo.addEventListener('ended', () => {
      methodVideo.pause();
      repeatButton.hidden = false;
    });
    repeatButton?.addEventListener('click', async () => {
      methodVideo.currentTime = 0;
      repeatButton.hidden = true;
      if (!(await playMethodFilm())) repeatButton.hidden = false;
    });

    if ('IntersectionObserver' in window) {
      const methodObserver = new IntersectionObserver(([entry]) => {
        methodVisible = entry.isIntersecting && entry.intersectionRatio >= .3; if(!methodVisible){methodVideo.pause();methodStarted=false}else if(heroVideo){heroVideo.pause()}
        if (methodVisible && !methodStarted) {
          methodStarted = true;
          playMethodFilm();
        }
      }, { threshold: 0.3 });
      methodObserver.observe(methodVideo);
    }
  }

  function enableVisibleAudioFromGesture(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest('a, button, input, select, textarea')) return;

    if (heroVisible && heroVideo && !heroUserMuted && heroVideo.muted) {
      heroVideo.muted = false;
      heroVideo.play().then(updateHeroSoundButton).catch(() => {
        heroVideo.muted = true;
        updateHeroSoundButton();
      });
    }

  }

  document.addEventListener('pointerdown', enableVisibleAudioFromGesture, { capture: true, passive: true });
  document.addEventListener('keydown', enableVisibleAudioFromGesture, { capture: true });
  document.addEventListener('wheel', enableVisibleAudioFromGesture, { capture: true, passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      heroVideo?.pause();
      methodVideo?.pause();
      return;
    }
    if (heroVisible) playHero();
    if (methodVisible && methodStarted && !methodVideo?.ended) playMethodFilm();
  });
})();

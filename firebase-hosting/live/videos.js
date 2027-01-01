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
  let methodStarted = false, missionMuted = false;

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

  async function playMethodFilm(restart = false) {
    if (!methodVideo || document.hidden || (!restart && methodVideo.ended)) return false;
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
    methodVideo.muted=false
    function toggleAudio(){
      if(methodVideo.ended){repeatButton.click();return}
      missionMuted=!methodVideo.muted
      methodVideo.muted=missionMuted
      if(methodVideo.paused)playMethodFilm()
    }
    methodVideo.addEventListener('click',toggleAudio)
    methodVideo.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();toggleAudio()}})
    methodVideo.addEventListener('ended', () => {
      methodVideo.pause();
      repeatButton.hidden = false;
    });
    methodVideo.addEventListener('playing',()=>{repeatButton.hidden=true;methodStarted=true})
    let manual=false
    repeatButton.addEventListener('click',async event=>{
      event.stopPropagation()
      manual=true
      heroVideo?.pause()
      missionMuted=false
      methodStarted=true
      // Native play rewinds ended media. Avoid testing ended again during the seek.
      if(methodVideo.error)methodVideo.load()
      else if(!methodVideo.ended && methodVideo.readyState)methodVideo.currentTime=0
      if(!await playMethodFilm(true) && !document.hidden && manual){
        methodVideo.load()
        if(!await playMethodFilm(true))repeatButton.hidden=false
      }
    })
    if ('IntersectionObserver' in window) {
      const methodObserver = new IntersectionObserver(entries=>{
        const entry=entries[entries.length-1]
        if(!entry.isIntersecting||entry.intersectionRatio===0)manual=false
        methodVisible=manual||entry.intersectionRatio>=.3
        if(!methodVisible){
          methodVideo.pause()
          methodStarted=false
        }else if(!methodStarted&&!methodVideo.ended){
          heroVideo?.pause()
          methodStarted=true
          playMethodFilm().then(ok=>{if(!ok&&methodVisible&&!document.hidden)repeatButton.hidden=false})
        }
      },{threshold:[0,.01,.3]})
      methodObserver.observe(methodVideo)
    }else playMethodFilm()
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

    function shell(content) {
      if(state.authenticated){
        const admin=state.role==="admin";
        return `<div class="app-shell private-area">
          <header class="account-bar"><div>
            <button class="account-home" ${admin?'data-view="admin"':'data-learn="overview"'}><img src="cioratoria-logo-mejorado.png" alt="Cioratoria"><span>${admin?"Panel administrativo":"Mi aula"}</span></button>
<button id="ci-bell" title="Notificaciones" aria-label="Notificaciones"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 9a6 6 0 0 0-12 0c0 5-2.5 6-2.5 8h17C20.5 15 18 14 18 9ZM10 20a2.4 2.4 0 0 0 4 0M12 2v1"/></svg><b hidden></b></button>
            <button class="account-trigger" data-view="profile" aria-label="Abrir perfil" title="Mi perfil">${avatarMarkup()}<span>Mi perfil</span></button>
            <button class="account-out" data-action="logout" aria-label="Cerrar sesión" title="Cerrar sesión">${acIcon("exit",18)}<span>Cerrar sesión</span></button>
          </div></header>
          <main class="main"><div class="content">${content}</div></main></div>`;
      }
      return `<div class="app-shell">
        <aside class="sidebar">
          <div class="brand" aria-label="Cioratoria"><img class="brand-logo" src="cioratoria-logo-mejorado.png" alt="Cioratoria · Círculo Internacional"></div>
          <nav id="ci-nav" aria-label="Navegación principal"><div class="nav-list">
            <span class="nav-item nav-disabled" aria-disabled="true">Inicio</span>
            ${navItem("catalog", "▤", "Cursos")}
            <span class="nav-item nav-disabled" aria-disabled="true">Eventos</span>
            ${navItem("accreditation", "✦", "Acreditación")}
            <span class="nav-item nav-disabled" aria-disabled="true">Nosotros</span>
            <span class="nav-item nav-disabled" aria-disabled="true">Contacto</span>
            
          </div></nav>
          <div class="sidebar-bottom">${navItem("auth","↗","Ingresar")}<button type="button" class="ci-menu" aria-label="Abrir menú" aria-expanded="false" aria-controls="ci-nav"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button></div>
        </aside>
        <main class="main">
          <div class="content">${content}</div>
          <footer class="site-footer" id="site-footer"><div class="footer-main">
            <section class="footer-brand-column"><div class="footer-logo-box" aria-label="Cioratoria"><img src="cioratoria-logo-mejorado.png" alt="Cioratoria · Círculo Internacional"></div><p class="footer-brand-copy">Formación, talleres y mentorías para comunicar con claridad, seguridad e impacto.</p><h2 class="footer-heading">Síguenos</h2><div class="footer-socials"><a class="footer-social" href="https://instagram.com/cioratoria/" target="_blank" rel="noopener"><img src="https://cioratoria.ingenia-bpm-9224.chatgpt.site/assets/social/instagram.svg" alt=""><span>Instagram</span></a><a class="footer-social" href="https://facebook.com/cioratoria.oficial/" target="_blank" rel="noopener"><img src="https://cioratoria.ingenia-bpm-9224.chatgpt.site/assets/social/facebook.png" alt=""><span>Facebook</span></a><a class="footer-social" href="https://youtube.com/channel/UCfWJZKeAY_NNoMv3jsrFb1g" target="_blank" rel="noopener"><img src="https://cioratoria.ingenia-bpm-9224.chatgpt.site/assets/social/youtube.png" alt=""><span>YouTube</span></a></div></section>
            <section class="footer-explore-column"><h2 class="footer-heading">Explora CIORATORIA</h2><div class="footer-explore-grid"><span class="footer-link footer-disabled" aria-disabled="true">Inicio</span><button class="footer-link" data-view="catalog">Cursos</button><span class="footer-link footer-disabled" aria-disabled="true">Eventos</span><button class="footer-link" data-view="accreditation">Acreditación</button><span class="footer-link footer-disabled" aria-disabled="true">Nosotros</span><span class="footer-link footer-disabled" aria-disabled="true">Contacto</span></div></section>
            <section class="footer-contact-column"><h2 class="footer-heading">Contacto directo</h2><div class="footer-contact-list"><a class="footer-contact" href="mailto:cursos@cioratoria.com"><span class="footer-contact-icon" aria-hidden="true">✉</span><span class="footer-contact-copy">Correo<strong>cursos@cioratoria.com</strong></span><span class="footer-contact-arrow" aria-hidden="true">›</span></a><a class="footer-contact" href="https://wa.me/573132197682" target="_blank" rel="noopener"><span class="footer-contact-icon" aria-hidden="true"><img src="https://cioratoria.ingenia-bpm-9224.chatgpt.site/assets/social/whatsapp.svg" alt=""></span><span class="footer-contact-copy">WhatsApp · Colombia<strong>+57 313 219 7682</strong></span><span class="footer-contact-arrow" aria-hidden="true">›</span></a><a class="footer-contact" href="https://wa.me/59174283079" target="_blank" rel="noopener"><span class="footer-contact-icon" aria-hidden="true"><img src="https://cioratoria.ingenia-bpm-9224.chatgpt.site/assets/social/whatsapp.svg" alt=""></span><span class="footer-contact-copy">WhatsApp · Bolivia<strong>+591 742 83079</strong></span><span class="footer-contact-arrow" aria-hidden="true">›</span></a></div></section>
          </div><div class="footer-bottom"><span>© 2026 CIORATORIA · Círculo Internacional de Oratoria</span><div class="footer-bottom-links"><a href="https://www.cioratoria.com/" target="_blank" rel="noopener">www.cioratoria.com ↗</a><a class="footer-top-link" href="#app">Volver arriba ↑</a></div></div></footer>
        </main>
      </div>`;
    }
    function viewLabel() {
      if (state.role === "admin" && state.activeView === "admin") return "ADMINISTRACIÓN";
      return ({ home: "INICIO", catalog: "CURSOS", courseDetail: "CURSO", profile: "MI PERFIL", accreditation: "ACREDITACIÓN", admin: "ADMINISTRACIÓN", auth: "ACCESO" })[state.activeView] || "AULA";
    }
    function render() {
      prepareChecks();
      if(state.authenticated){
        const admin=state.role==="admin";
        if(!admin&&state.activeView==="catalog"){learnerTab="explore";state.activeView="home"}
        if(!admin&&state.activeView==="accreditation"){learnerTab="accreditation";state.activeView="home"}
        if(!["profile","courseDetail",admin?"admin":"home"].includes(state.activeView))state.activeView=admin?"admin":"home";
        if(location.hash)history.replaceState(null,"",location.pathname+location.search);
      }
      if (!state.authenticated && ["home", "admin", "profile"].includes(state.activeView)) state.activeView = "auth";
      if (state.activeView === "admin" && (!state.authenticated || state.role !== "admin")) state.activeView = "auth";
      if (state.activeView === "home" && state.role === "admin" && state.authenticated) state.activeView = "admin";
      let page;
      if (state.activeView === "catalog") page = renderCatalog();
      else if (state.activeView === "courseDetail") page = renderCourseDetail();
      else if (state.activeView === "profile") page = renderProfile();
      else if (state.activeView === "accreditation") page = renderAccreditation();
      else if (state.activeView === "admin") page = renderAdmin();
      else if (state.activeView === "auth") {
        const reminder = pendingAcRequest ? `<div class="ac-return">${acIcon("award",21)}
          <span>Ingresa o crea tu cuenta para continuar con la solicitud de acreditación.</span>
          <button data-view="accreditation">Volver al directorio</button></div>` : "";
        page = reminder + renderAuth();
      }
      else page = renderHome();
      document.getElementById("app").innerHTML = '<a class="skip-ci" href="#ci-main">Ir al contenido</a>'+shell(page);
      const main=document.querySelector("#app main");main.id="ci-main";main.tabIndex=-1;
      const menu=document.querySelector(".ci-menu");
      if(menu)menu.onclick=()=>setPublicMenu(menu.getAttribute("aria-expanded")!=="true");
      document.querySelector(".sidebar .nav-item.active")?.setAttribute("aria-current","page");
      if(state.activeView!=="courseDetail"||!state.authenticated)roomSection="board";
      bindEvents();rememberTab();
    }

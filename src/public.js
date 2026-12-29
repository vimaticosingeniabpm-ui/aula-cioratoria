    function renderHome(){
      if(!Object.hasOwn(learnerSections,learnerTab))learnerTab="overview";
      const list=myCourses(),work=assignedWork(list);
      const pages={overview:()=>studentOverview(list,work),courses:()=>studentCourses(list),explore:()=>renderCatalog(),work:()=>studentWork(work),certs:()=>studentCertificates(list),accreditation:personalAccreditation,events:studentAgenda};
      const heading=learnerTab==="overview"?"Hola, "+(state.profile.name.trim().split(/\s+/)[0]||"estudiante"):learnerSections[learnerTab==="work"?"courses":learnerTab][0];
      const link=["courses","work"].includes(learnerTab)?schoolButton("Explorar cursos",'data-view="catalog"',"book"):learnerTab==="accreditation"?schoolButton("Mi perfil",'data-view="profile"',"people"):learnerTab==="events"?visitSchool("overview","Volver al resumen","home"):visitSchool("courses","Ver mis cursos","book");
      return `<div class="desk ops school ${learnerTab==="overview"?"my-summary":["courses","work"].includes(learnerTab)?"class-shelf":""}">${schoolMenu(list,work)}<div class="desk-main">
        ${learnerTab==="overview"?`<header class="welcome-row"><div><span>${acIcon("calendar",16)} ${new Intl.DateTimeFormat("es-CO",{weekday:"long",day:"numeric",month:"long"}).format(new Date())}</span><h1>${escapeHtml(heading)}</h1></div></header>`:`
        <header class="desk-banner">${acWaves()}<div><span>Cioratoria · Mi aula</span><h1>${escapeHtml(heading)}</h1></div>${link}</header>`}
        ${["courses","work"].includes(learnerTab)?courseTabs(work):""}${pages[learnerTab]()}<p class="desk-foot">Los datos se guardan en este navegador.</p></div></div>`;
    }


    function bindLearner(){
      document.querySelectorAll("[data-learn]").forEach(b=>b.onclick=()=>{
        if(!student()||!Object.hasOwn(learnerSections,b.dataset.learn))return;
        schoolSearch="";schoolFilter=b.dataset.scope||"";
        learnerTab=b.dataset.learn;state.activeView="home";returnToSchool="";render();window.scrollTo(0,0);
      });
      document.querySelectorAll("[data-document]").forEach(b=>b.onclick=()=>viewCertificate(state.certificates.find(x=>x.id===b.dataset.document)));
      document.querySelectorAll("[data-access]").forEach(b=>b.onclick=()=>courseAccess(state.courses.find(c=>c.id===b.dataset.access)));
      document.querySelectorAll("#app [data-reference]").forEach(b=>b.onclick=()=>sendReference(b.dataset.reference));
      const menu=document.querySelector(".school .ops-toggle");
      if(menu)menu.onclick=()=>menu.setAttribute("aria-expanded",String(menu.getAttribute("aria-expanded")!=="true"));
      const panel=document.querySelector(".school .ops-tools");
      if(!panel)return;
      const input=panel.querySelector("input"),select=panel.querySelector("select");
      const fold=value=>value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim();
      const items=[...document.querySelectorAll(".school [data-study]")];
      function filter(){
        schoolSearch=input.value;schoolFilter=select.value;
        const terms=fold(schoolSearch).split(/\s+/);
        let count=0;
        for(const item of items){
          item.hidden=!!schoolFilter&&(learnerTab==="events"&&schoolFilter==="Mis inscripciones"?item.dataset.signed!=="true":item.dataset.study!==schoolFilter)||!terms.every(t=>fold(item.textContent).includes(t));
          if(!item.hidden)count++;
        }
        panel.querySelector(".result-count").textContent=count+" de "+items.length;
        document.querySelector("[data-school-empty]").hidden=count>0;
      }
      input.oninput=select.onchange=filter;filter();
    }


    function renderAuth() {
      const login = authMode === "login";
      const markup = `
        <section class="auth-experience" aria-label="Acceso al aula Cioratoria">
          <aside class="auth-visual">
            <div class="auth-visual-top">
              <span class="auth-brand-lockup"><img src="cioratoria-logo-mejorado.png" alt="Cioratoria · Círculo Internacional"></span>
              
            </div>
            <div class="auth-visual-copy">
              <span class="auth-visual-eyebrow">Formación para tu voz</span>
              <h1>Haz que tu voz <span>llegue más lejos.</span></h1>
              <p>Aprende, practica y construye un perfil que refleje quién eres como orador.</p>
              <div class="auth-benefits">
                <span><b>01</b> Cursos prácticos</span>
                <span><b>02</b> Perfil de orador</span>
                <span><b>03</b> Acreditación Cioratoria</span>
              </div>
            </div>
            ${acWaves()}
          </aside>
          <section class="auth-panel">
            <div class="auth-mobile-kicker">AULA CIORATORIA</div>
            <div class="auth-mode-switch" role="tablist" aria-label="Tipo de acceso">
              <button class="auth-mode-tab @LOGIN_CLASS@" type="button" role="tab" aria-selected="@LOGIN_SELECTED@" data-auth-mode="login">Ingresar</button>
              <button class="auth-mode-tab @REGISTER_CLASS@" type="button" role="tab" aria-selected="@REGISTER_SELECTED@" data-auth-mode="register">Crear cuenta</button>
            </div>
            <div class="auth-panel-heading">
              <div class="eyebrow">Tu espacio en Cioratoria</div>
              <h2 id="auth-heading">@AUTH_HEADING@</h2>
              <p class="small-text" id="auth-copy">@AUTH_COPY@</p>
            </div>
            <button class="google-login-btn" type="button" data-action="google-auth">
              <img src="google-signin-g.png" alt="" aria-hidden="true">
              <span>Continuar con Google</span>
            </button>
            <p class="google-button-caption">Elige una cuenta de prueba de estudiante o administrador.</p>
            <div class="auth-divider"><span></span><b>O CONTINÚA CON TU CORREO</b><span></span></div>
            <form id="auth-form" class="auth-form">
              <div class="auth-field" id="auth-name-field" style="display:@NAME_DISPLAY@">
                <label for="auth-name">Nombre completo</label>
                <div class="auth-input-wrap">
                  <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z"/></svg>
                  <input id="auth-name" maxlength="100" pattern=".*\\S.*" name="name" autocomplete="name" placeholder="Ej. María Fernanda Ríos">
                </div>
                ${registrationDetails()}
              </div>
              <div class="auth-field">
                <label for="auth-email">Correo electrónico</label>
                <div class="auth-input-wrap">
                  <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>
                  <input id="auth-email" name="email" type="email" autocomplete="email" required placeholder="nombre@correo.com">
                </div>
              </div>
              <div class="auth-field">
                <div class="auth-label-row"><label for="auth-password">Contraseña</label><button type="button" class="auth-forgot" data-action="forgot-password">¿Olvidaste tu contraseña?</button></div>
                <div class="auth-input-wrap">
                  <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/></svg>
                  <input id="auth-password" name="password" type="password" autocomplete="@PASSWORD_AUTOCOMPLETE@" minlength="8" required placeholder="Escribe tu contraseña">
                  <button type="button" class="auth-password-toggle" data-toggle-password aria-label="Mostrar contraseña">Mostrar</button>
                </div>
              </div>
              <small class="local-notice">${firebaseWebKey?"Las cuentas de prueba anteriores requieren un nuevo registro.":"Acceso local de prueba. Usa un correo y una contraseña ficticios."}</small><div class="login-warning" role="alert"></div>
              <button class="auth-submit" id="auth-submit" type="submit">@AUTH_SUBMIT@ <span aria-hidden="true">→</span></button>
            </form>
            
            <p class="auth-help">¿Necesitas ayuda? <a href="mailto:cursos@cioratoria.com">Escríbenos</a></p>
          </section>
        </section>`;
      return markup
        .replace("@LOGIN_CLASS@", login ? "active" : "")
        .replace("@REGISTER_CLASS@", login ? "" : "active")
        .replace("@LOGIN_SELECTED@", String(login))
        .replace("@REGISTER_SELECTED@", String(!login))
        .replace("@AUTH_HEADING@", login ? "Bienvenido de nuevo" : "Crea tu cuenta")
        .replace("@AUTH_COPY@", login ? "Ingresa con tu correo o continúa con Google." : "Regístrate para empezar a construir tu recorrido como orador.")
        .replace("@NAME_DISPLAY@", login ? "none" : "grid")
        .replace("@PASSWORD_AUTOCOMPLETE@", login ? "current-password" : "new-password")
        .replace("@AUTH_SUBMIT@", login ? "Ingresar a Cioratoria" : "Crear mi cuenta");
    }

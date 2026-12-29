    function bindEvents() {
bindCommunity();

document.querySelectorAll("[data-slot]").forEach(btn=>btn.onclick=()=>respondSlot(btn.dataset.slot==="change"));
      document.querySelector("[data-complete-profile]")?.addEventListener("click",()=>{
        if(!state.authenticated)return;
        state.activeView="profile";render();window.scrollTo(0,0);
        const first=document.querySelector("#meter-links [data-missing]");
        if(!first)return;
        if(first.dataset.missing!=="photo")return first.click();
        const pick=document.getElementById("pick-photo");
        pick.focus({preventScroll:true});pick.scrollIntoView({block:"center"});
        pick.classList.add("photo-prompt");
      });
      document.querySelectorAll("[data-answers]").forEach(b=>b.onclick=()=>reviewAnswers(state.courses.find(c=>c.id===b.dataset.answers)));
      document.querySelectorAll(".lab-answer").forEach(f=>f.onsubmit=e=>{
        e.preventDefault();
        const c=state.courses.find(c=>c.id===activeCourseId),input=f.querySelector("textarea");
        if(!input.value.trim())return input.focus();
if(!f.isConnected||!insideCourse(c))return;
const i=Number(f.dataset.lesson),record=submissions(c).find(a=>a.own&&a.lesson===i);
if(record?.result==="revise"){
 const snapshot=structuredClone(record);
 const {attempts=[],...version}=snapshot;
 const next={author:state.profile.name,own:true,lesson:i,date:new Date().toLocaleString("es-CO"),body:input.value.trim(),attempts:[...attempts,version]};
 const pos=c.entries.indexOf(record);c.entries[pos]=next;
news("admin","Entregas","Corrección recibida",state.profile.name+" · "+c.title,c.id);
 try{saveState()}catch{c.entries[pos]=record;return toast("No se pudo enviar la corrección.")}
 render();document.querySelector('[data-section="work"]')?.click();toast("Corrección enviada para revisión.");
}else if(!record&&progressCount(c)===i)finishUnit(c,input.value.trim());
if(!f.isConnected)storagePort.session.removeItem(answerKey(c,i));
      });
document.querySelectorAll(".lab-answer").forEach(f=>{
 const field=f.querySelector("textarea"),key=answerKey({id:activeCourseId},f.dataset.lesson);
 field.oninput=()=>{try{storagePort.session.setItem(key,field.value);f.querySelector("small").textContent="Borrador guardado en esta pestaña."}catch{f.querySelector("small").textContent="No se pudo guardar el borrador."}}
});
document.querySelectorAll("[data-video-code]").forEach(b=>b.onclick=()=>{
 const frame=document.createElement("iframe");frame.src="https://www.youtube-nocookie.com/embed/"+b.dataset.videoCode;frame.title="Video de la lección";frame.allowFullscreen=true;frame.className="lesson-player";b.replaceWith(frame)
});
document.querySelectorAll("[data-unit-go]").forEach(btn=>btn.onclick=()=>{
const row=document.querySelector(".unit-list").children[Number(btn.dataset.unitGo)];
if(!row?.matches("details"))return;
btn.closest("details").open=false;row.open=true;row.querySelector("summary").focus({preventScroll:true});row.scrollIntoView({block:"start"});
});
      bindLearner();
      bindDesk();

      disposeTips?.();bindTips();
      bindStudio();
      document.querySelectorAll("[data-moderate]").forEach(b=>b.onclick=()=>moderateForum(b.dataset.moderate));

      bindAccreditation();
      bindCourseCatalog();
      bindForum();
      bindAcRadar(document.getElementById('app'));
      document.querySelectorAll("[data-view]").forEach(button => button.addEventListener("click", event => {
        event.preventDefault();
        const next = button.dataset.view;
        if(next==="catalog"&&student()){currentFilter="Todos";courseQuery=""}
        if (next !== "auth") pendingAcRequest = false;
        if (next === "auth") authMode = "login";
        if (next === "admin" && (!state.authenticated || state.role !== "admin")) return;
        state.activeView = button.classList.contains("brand") && state.role === "admin" ? "admin" : next;
        render();
        window.scrollTo(0,0);
      }));
      document.querySelectorAll("[data-course]:not([data-action])").forEach(button => button.addEventListener("click", () => {
        returnToSchool=student()&&state.activeView==="home"?learnerTab:"";
        jumpLesson=button.dataset.unit!==undefined?Number(button.dataset.unit):null;
        if (state.activeView === "admin" && button.dataset.course) {
          activeCourseId = button.dataset.course;
          state.activeView = "courseDetail";
        } else {
          activeCourseId = button.dataset.course;
          const course = state.courses.find(item => item.id === activeCourseId);
          if (course && state.authenticated && state.role === "learner" && !course.approved && course.approval) {
            if(course.requested)return toast("Tu solicitud sigue en revisión.");
            delete course.rejection;course.requested=true; saveState();render();toast("Solicitud enviada al administrador de Cioratoria.");
            return;
          }
          state.activeView = "courseDetail";
        }
        if(student()&&enabledCourse(state.courses.find(c=>c.id===activeCourseId)))state.lastCourseId=activeCourseId;
        render();
        const dest=button.dataset.room||(jumpLesson!==null?"lessons":"board");document.querySelector('[data-section="'+dest+'"]')?.click();
        if(jumpLesson!==null){
          if(returnToSchool==="work")document.querySelector(".unit-box[open]")?.scrollIntoView({block:"center"});else window.scrollTo(0,0);jumpLesson=null;
        }else window.scrollTo(0,0);
      }));
      document.querySelectorAll("[data-filter]").forEach(button => button.addEventListener("click", () => { currentFilter = button.dataset.filter; render(); }));
      document.querySelectorAll("[data-admin-tab]").forEach(button=>button.onclick=()=>goDesk(button.dataset.adminTab));
      document.querySelectorAll("[data-auth-mode]").forEach(button => button.addEventListener("click", () => {
        const login = button.dataset.authMode === "login";
        authMode = login ? "login" : "register";
        document.querySelectorAll("[data-auth-mode]").forEach(tab => {
          const selected = tab === button;
          tab.classList.toggle("active", selected);
          tab.setAttribute("aria-selected", String(selected));
        });
        document.getElementById("auth-heading").textContent = login ? "Bienvenido de nuevo" : "Crea tu cuenta";
        document.getElementById("auth-copy").textContent = login ? "Ingresa con tu correo o continúa con Google." : "Regístrate para empezar a construir tu recorrido como orador.";
        toggleRegistration(login);document.getElementById("auth-name-field").style.display = login ? "none" : "grid";
        document.getElementById("auth-password").autocomplete = login ? "current-password" : "new-password";
        document.getElementById("auth-submit").innerHTML = login ? "Ingresar a Cioratoria <span aria-hidden=\"true\">→</span>" : "Crear mi cuenta <span aria-hidden=\"true\">→</span>";
      }));
      document.querySelectorAll("[data-toggle-password]").forEach(button => button.addEventListener("click", () => {
        const input = document.getElementById("auth-password");
        if (!input) return;
        const showing = input.type === "password";
        input.type = showing ? "text" : "password";
        button.textContent = showing ? "Ocultar" : "Mostrar";
        button.setAttribute("aria-label", showing ? "Ocultar contraseña" : "Mostrar contraseña");
      }));
      document.querySelectorAll("[data-demo-speaker]").forEach(button => button.addEventListener("click", () => showDemoAccreditedProfile(button.dataset.demoSpeaker)));
      document.querySelectorAll("[data-action]").forEach(button => button.addEventListener("click", () => handleAction(button.dataset.action, button.dataset.course)));

      bindProfile();
      const authForm = document.getElementById("auth-form");
      if(authForm)toggleRegistration(authMode==="login");
      if (authForm) authForm.addEventListener("submit", async event => {
        event.preventDefault();
        const button=authForm.querySelector("#auth-submit"),warning=authForm.querySelector(".login-warning");
        if(button.disabled)return;
        const email=authForm.elements.email.value.trim().toLowerCase(),password=authForm.elements.password.value;
        const registering=authMode==="register",name=authForm.elements.namedItem("name").value.trim();
        const role=!authLab&&localLogin("admin")?.email===email?"admin":"learner",record=localLogin(role);
        warning.textContent="";button.disabled=true;
        try{
          if(authLab){
            if(registering){
              const uid=await authLab.register(email,password,name);
              storagePort.session.setItem("lab-cell-"+uid,authForm.elements.cell.value.trim());
              authMode="login";render();document.querySelector("#auth-email").value=email;
              document.querySelector(".login-warning").textContent="Verifica tu correo antes de ingresar. El enlace está en el emulador local.";
            }else enterLab(await authLab.login(email,password));
            return;
          }else if(registering){
            if(record){warning.textContent="Este perfil ya tiene una clave local. Selecciona Ingresar.";return}
            if(!name||!password.trim()||password.length>128){warning.textContent="Revisa tu nombre y usa una clave de 8 a 128 caracteres.";return}
            const next=await makeLogin(email,password);
            if(!authForm.isConnected||authMode!=="register")return;
            if(localLogin("learner")||localLogin("admin")?.email===email){warning.textContent="Ya existe un acceso local. Vuelve a ingresar.";return}
            storagePort.data.setItem(localKey("learner"),JSON.stringify(next));
            state.profile.name=name;state.profile.cell=authForm.elements.cell.value.trim();
          }else{
            if(!record){warning.textContent="Primero crea una cuenta de prueba en este navegador o entra con el selector de Google.";return}
            if(record.email!==email||!await matchesLogin(record,password)||record.proof!==localLogin(role)?.proof){warning.textContent="El correo o la contraseña no coinciden.";return}
            if(!authForm.isConnected||authMode!=="login")return;
          }
        }catch(error){if(error.message==="VERIFY_EMAIL"){warning.textContent="Verifica tu correo antes de ingresar.";return}warning.textContent=authLab?(registering?"No se pudo crear la cuenta. Si ya te registraste, intenta recuperar tu contraseña.":"No se pudo iniciar sesión. Revisa el correo y la contraseña."):"No se pudo comprobar el acceso local.";return}
        finally{button.disabled=false}
        state.role=role;
        loginMethod="email";state.authenticated=true;
        if(role==="admin")state.adminTab=state.firstScreen||"overview";
        saveState();
        if (pendingAcRequest) {
          returnToAcRequest();
          return;
        }
        learnerTab="overview";schoolFilter=schoolSearch=returnToSchool="";state.activeView = "home";
        render();
        toast(registering?"Cuenta creada.":"Sesión iniciada.");
      });
    }
    function handleAction(action, courseId) {
      if (action === "logout") {
        if(authLab){authLab.logout().then(()=>location.replace(location.pathname)).catch(()=>toast("No se pudo cerrar la sesión. Inténtalo de nuevo."));return}
        if(account){account=null;schoolKey=demoKey;storagePort.session.removeItem(tabKey);state=loadState();photoPreview=""}
        loginMethod="";state.authenticated=false;state.role="learner";state.activeView="catalog";authMode="login";
        selectedRecord="";learnerTab="overview";state.adminTab="overview";pendingAcRequest=false;returnToSchool=courseQuery=schoolSearch=schoolFilter=deskQuery=deskStatus=activeFile="";
        currentFilter="Todos";activeCourseId=null;jumpLesson=null;photoPreview=null;
        closeModal();render();window.scrollTo(0,0);return;
      }
      if (action === "google-auth") { if(authLab){
          authLab.google().then(enterLab).catch(()=>toast("No se pudo completar el acceso con Google."));
          return;
        }
        showGoogleRolePicker(); return; }
      if (action === "forgot-password") { forgotPassword(); return; }
      if (action === "complete-lesson") {
        const course = state.courses.find(item => item.id === courseId);
        if (!insideCourse(course)) return;
        return finishUnit(course);
      }
      if (action === "issue-certificate") {
        const course = state.courses.find(item => item.id === courseId);
        if (!enabledCourse(course) || !isCertificateEligible(course)) return;
        if(certificateFor(course))return viewCertificate(certificateFor(course));
        const certificate = { courseId:course.id, id: `CIOR-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`, name: state.profile.name, course: course.title, issued: new Date().toLocaleDateString("es-CO") };
        state.certificates.push(certificate);try{saveState()}catch{state.certificates.pop();return toast("No se pudo guardar el certificado.")}
        render();viewCertificate(certificate);
        return;
      }
      if (action === "show-accreditation-form") { openAcRequest(); return; }
      if (action === "new-course") return buildCourse();
    }
    function showGoogleRolePicker() {
      showModal(`
        <div class="modal-head google-picker-head">
          <div class="google-picker-brand"><img src="google-signin-g.png" alt=""><span>Ingreso con Google</span><span class="google-demo-tag">DEMO</span></div>
          <button class="close-btn" data-close-modal aria-label="Cerrar">×</button>
        </div>
        <div class="google-picker-intro"><h2>Elige un perfil</h2><p>Selecciona una cuenta de demostración para conocer la experiencia de cada rol en el aula.</p></div>
        <div class="google-account-list">
          <button class="google-account-option" data-google-role="learner">
            <span class="google-account-avatar">MF</span>
            <span class="google-account-details"><strong>María Fernanda Ríos</strong><small>maria.rios@gmail.com</small><em>Usuario · cursos y perfil de orador</em></span>
            <span class="google-account-arrow" aria-hidden="true">›</span>
          </button>
          <button class="google-account-option" data-google-role="admin">
            <span class="google-account-avatar admin">CI</span>
            <span class="google-account-details"><strong>Equipo Cioratoria</strong><small>administracion@cioratoria.com</small><em>Administrador · cursos y validaciones</em></span>
            <span class="google-account-arrow" aria-hidden="true">›</span>
          </button>
        </div>
        <div class="google-picker-notice"><span aria-hidden="true">i</span><div>Simulación local: no se consulta ni se conecta con una cuenta real de Google.</div></div>
      `);
      document.querySelectorAll("[data-google-role]").forEach(button => button.addEventListener("click", () => selectDemoRole(button.dataset.googleRole)));
    }
    function returnToAcRequest() {
      pendingAcRequest = false;
      state.activeView = state.role === "admin" ? "admin" : "accreditation";
      if (state.role === "admin") state.adminTab = "reviews";
      saveState();
      render();
      window.scrollTo(0,0);
      if (state.role === "learner") openAcRequest();
    }
    function selectDemoRole(role) {
      if(authLab)return;
      loginMethod="google";
      learnerTab="overview";schoolFilter=schoolSearch=returnToSchool="";
      deskQuery=deskStatus="";activeFile="";if(role==="admin")state.adminTab=state.firstScreen||"overview";
      state.role = role === "admin" ? "admin" : "learner";
      state.authenticated = true;
      state.activeView = state.role === "admin" ? "admin" : "home";
      authMode = "login";
      saveState();
      closeModal();
      if (pendingAcRequest) return returnToAcRequest();
      render();
      toast(state.role === "admin" ? "Ingresaste como administrador de demostración." : "Ingresaste como usuario de demostración.");
    }

    function showModal(html) {
      const root = document.createElement("div");
      root.id = "modal-root";
      root.innerHTML = `<div class="modal-backdrop"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
      document.body.appendChild(root);
      root.querySelectorAll("[data-close-modal]").forEach(button => button.addEventListener("click", closeModal));
      root.querySelector(".modal-backdrop").addEventListener("click", event => { if (event.target.classList.contains("modal-backdrop")) closeModal(); });
    }
    function closeModal() { document.getElementById("modal-root")?.remove(); }
    let toastTimer;
    function toast(message) {
      document.querySelector(".toast")?.remove();
      const item = document.createElement("div");
      item.className = "toast";
      item.textContent = message;
      document.body.appendChild(item);
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => item.remove(), 2800);
    }
    if(authLab)startLab();else render();

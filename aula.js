const storagePort = Object.freeze({
  data: Object.freeze({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)}),
  session: Object.freeze({getItem:k=>sessionStorage.getItem(k),setItem:(k,v)=>sessionStorage.setItem(k,v),removeItem:k=>sessionStorage.removeItem(k)}),
  documents: Object.freeze({open:(...args)=>indexedDB.open(...args)})
});
function disabledPort(label,...operations){
  const methods=operations.map(name=>[name,async()=>{throw Error("INTEGRATION_DISABLED: "+label+"."+name)}]);
  return Object.freeze({label,enabled:false,...Object.fromEntries(methods)});
}
const connections=Object.freeze({
  database:disabledPort("Base de datos","query","save"),
  identity:disabledPort("Acceso externo","signIn","resetPassword","changePassword"),
  mail:disabledPort("Correo","sendResetLink","sendCertificate"),
  payments:disabledPort("Pagos en línea","createOrder","getStatus"),
  files:disabledPort("Archivos en la nube","upload","getSignedUrl"),
  alerts:disabledPort("Notificaciones externas","subscribe","notify")
});
function connectionSummary(){
  const services=[
    ['Cloud Firestore','Cursos, perfiles, foros y solicitudes'],
    ['Authentication','Correo, Google y permisos de acceso'],
    ['Cloud Storage','Fotos, entregas y documentos privados'],
    ['Cloud Functions','Aprobaciones y emisión de certificados'],
    ['Cloud Messaging','Avisos en dispositivos'],
    ['Firebase Hosting','Publicación futura del aula']
  ];
  return `<section class="ci-infra" aria-label="Estado de Firebase">
    <header><h2>Datos y conexiones</h2><strong>Modo local</strong></header>
    <p>Los datos se guardan en este navegador. Firebase está sin conectar y no se han transferido datos.</p>
    <details><summary>Acceso y permisos · Firebase Authentication</summary>
      <div class="ci-services"><div><b>Correo y contraseña</b><span>Registro, verificación de correo y recuperación mediante enlace.</span></div>
      <div><b>Cuenta de Google</b><span>En el aula pública se conserva el selector de perfiles de prueba.</span></div>
      <div><b>Roles</b><span>En Firebase, cada cuenta comienza como estudiante. Solo el servidor podrá otorgar permisos de administración.</span></div></div>
      <p>Pruebas locales. No se crean cuentas en la nube ni se envían correos.</p></details>
    <details><summary>Ver arquitectura de Firebase</summary>
    <div class="ci-services">${services.map(([name,info])=>`<div><b>${name}</b><span>${info}</span></div>`).join('')}</div>
    <p>Servicios previstos para próximas fases. No se envían correos ni se realizan cobros.</p></details>
  </section>`;
}

const phoneHelp="Escribe + y el indicativo de tu país antes del número. Ejemplo para Colombia: +57 300 123 4567.";
function registrationDetails(p={},profile=false){
return `<div class="signup-extra"><label>Celular con indicativo internacional<input type="tel" autocomplete="tel" name="cell" maxlength="25" pattern="[+][1-9](?:[ ]*[0-9]){7,14}" aria-describedby="${profile?'hint-cell':'signup-phone-help'}" value="${escapeHtml(p.cell||'')}"></label>${profile?'':`<small id="signup-phone-help">${phoneHelp}</small>`}
</div>`;
}
function toggleRegistration(login){
document.querySelectorAll('#auth-name-field input,#auth-name-field select').forEach(el=>{el.disabled=login;el.required=!login});
document.querySelector('.auth-forgot').hidden=!login;
}

    const sessions = [
      ["Identidad y manejo de nervios","Luz Mabel y José Luis","Reconoce tu estilo, define una meta y explora cómo manejar el miedo a hablar en público.","Elige un tema y graba tu diagnóstico inicial en un video de uno a dos minutos."],
      ["Preparación y apertura","Luz Mabel","Prepara el mensaje con C.E.N.T.R.O. y practica cómo captar la atención con C.H.I.S.P.A.","Diseña tres aperturas y graba la que mejor conecte con tu audiencia."],
      ["Estructura y recuperación del hilo","Luz Mabel","Organiza tus ideas con O.R.B.I.T.A. y aprende a retomar el discurso con G.P.S.","Dibuja el mapa de tu discurso, crea tu tarjeta G.P.S. y ensaya cómo recuperar el hilo."],
      ["Voz y presencia corporal","José Luis","Trabaja la pronunciación, las pausas, la mirada y la postura con S.O.N.A.R.","Graba dos versiones del mismo fragmento y compara tu voz y tu expresión corporal."],
      ["Experiencias que conectan","José Luis","Explora VAKOG y diseña una experiencia que facilite la comprensión de tu mensaje.","Prepara un recurso sensorial o una actividad y registra tu ensayo."],
      ["Cierre e integración","José Luis y Luz Mabel","Construye un cierre con H.U.E.L.L.A. e integra la presentación con D.N.A.","Completa el guion, graba el ensayo final y evalúa tu desempeño."],
      ["Misión final","Participación propuesta de ambos autores","Presenta tu intervención en cinco minutos, responde una pregunta durante un minuto y recibe dos minutos de retroalimentación. Compara tu intervención con el video inicial y define tu plan de mejora."]
    ];
    const mission = {id:"mision",title:"Misión Oratoria",category:"Viaje a otro mundo",description:"Prepara y presenta tu propia conferencia con el acompañamiento de Luz Mabel Escalera y José Luis Serrato.",access:"En preparación",lessons:sessions.map(s=>s[0]),progress:0};
    const memberDemoRatings = {voice:95,presence:95,structure:95,connection:95,improv:95};
    const members = [
      {id:"jose",years:"12 años",events:"86",people:"3.200",ratings:memberDemoRatings,name:"José Luis Serrato",full:"José Luis Serrato Patiño",city:"Colombia",photo:"jose-luis-ci001.png",tone:"azure",accreditationId:"CI 001",role:"Autor y facilitador",specialties:["Manejo de nervios","Voz y presencia corporal","Recursos sensoriales","Cierre del discurso"]},
      {id:"luz",years:"14 años",events:"98",people:"4.500",ratings:memberDemoRatings,name:"Luz Mabel Escalera",full:"Luz Mabel Escalera Delgado",city:"Bolivia",photo:"luz-mabel-ci002.png",tone:"cyan",accreditationId:"CI 002",role:"Autora y facilitadora",specialties:["Estilo personal","Preparación y apertura","Estructura del discurso","Integración del mensaje"]}
    ];
    function flag(p) {
      if(!/(Colombia|Bolivia)$/.test(p.city))return "";
      return '<i aria-hidden="true" class="national '+(p.city.endsWith("Bolivia")?"bo":"co")+'"></i>';
    }
    function facilitators(){
      return `<div class="facilitators">${[members[1],members[0]].map(p=>`<button data-demo-speaker="${p.id}">${acPortrait(p,false)}<span>${p.name}<small>${flag(p)} ${p.city}</small></span></button>`).join("")}</div>`;
    }
    function missionFeature(){
      return `<article class="cu-card mission" data-course-search="Misión Oratoria Viaje a otro mundo José Luis Serrato Patiño Luz Mabel Escalera Delgado virtual presencial en preparación">
        <div class="space">${acWaves()}<div class="orbit-mic">${acIcon("mic",64)}</div><b>DESPEGA · NAVEGA · ATERRIZA</b></div>
        <div class="mission-copy"><span class="cu-section-kicker">Curso destacado · En preparación</span><h3>Misión Oratoria <span>Viaje a otro mundo</span></h3>
        <p>Convierte una idea en una conferencia de cinco minutos. Ensaya con los autores del libro y recibe comentarios sobre tu presentación.</p>
        <div class="facts"><span>20 horas</span><span>7 sesiones</span><span>Virtual o presencial</span></div>
        <button class="cu-main-button" data-course="mision">Ver programa ${acIcon("right",18)}</button></div></article>`;
    }
    function missionDetail(){
      return `<div class="cu-detail mission-detail"><button class="cu-back" data-view="${state.role==="admin"?"admin":"catalog"}">${acIcon("back",18)} Volver a cursos</button>
        <header class="cu-detail-banner"><div class="cu-detail-copy"><span class="cu-kicker">Curso en preparación</span><h1>Misión Oratoria <span>Viaje a otro mundo</span></h1>
        <p>Trabaja sobre una misma presentación desde el primer ensayo hasta el cierre. Aprende a controlar los nervios, ordenar tus ideas y conectar con tu audiencia.</p>
        <div class="cu-detail-facts"><span>20 horas</span><span>Virtual o presencial</span><span>7 encuentros de 2 horas</span></div></div>
        <div class="space">${acWaves()}<div class="orbit-mic">${acIcon("mic",64)}</div><b>DESPEGA · NAVEGA · ATERRIZA</b></div></header>
        <div class="cu-detail-grid"><section class="cu-lessons"><span class="cu-section-kicker">14 horas directas y 6 de práctica individual</span><h2>Las siete sesiones</h2>
        <p>Abre cada sesión para conocer el tema y la actividad que prepararás por tu cuenta.</p>
        ${sessions.map(([title,who,body,task],i)=>`<details ${i===0?"open":""}><summary><b>0${i+1}</b><span>${title}<small>${who} · 2 h</small></span></summary><p>${body}</p>${task?`<p class="task"><strong>Misión individual · 1 h</strong>${task}</p>`:""}</details>`).join("")}</section>
        <aside class="cu-certificate"><span class="cu-section-kicker">Equipo facilitador</span><h2>Conoce a los autores</h2>${facilitators()}
        <h3>Tu presentación final</h3><p>Te llevarás una intervención preparada y un plan de mejora. La devolución 3-2-1 identifica tres fortalezas, dos ajustes y una idea que quedó en la audiencia.</p>
        <a class="cu-main-button" href="mision-oratoria.pdf" target="_blank" rel="noopener">${acIcon("file",18)} Abrir propuesta en PDF</a></aside></div></div>`;
    }

    const defaultState = {
      role: "learner",
      authenticated: false,
      activeView: "auth",
      adminTab: "overview",
      ratingDimensions: [{ id: "voice", label: "Voz" }, { id: "presence", label: "Presencia escénica" }, { id: "structure", label: "Estructura del mensaje" }, { id: "connection", label: "Conexión con la audiencia" }, { id: "improv", label: "Improvisación" }],
      profile: {
        name: "María Fernanda Ríos",
        bio: "Me interesa ayudar a las personas a comunicar sus ideas con claridad y seguridad. Actualmente estoy fortaleciendo mi práctica en presentaciones y liderazgo.",
        topics: "Comunicación, liderazgo, presentaciones",
        events: "Encuentro de Jóvenes Comunicadores · 2025",
        visible: { bio: true, topics: true, events: false, accreditation: true },
        photo: "",
        ratings: { voice: 82, presence: 78, structure: 86, connection: 84, improv: 74 }
      },
      identityValidated: false,
      courses: [
        { id: "intro", title: "El arte de hablar en público", category: "Curso introductorio", description: "Entrena la voz, el lenguaje corporal y la estructura de un discurso con una ruta práctica a tu ritmo.", access: "Pago requerido", paid: true, approval: false, paymentValidated: false, progress: 60, lessons: ["La idea central", "Voz y respiración", "Lenguaje corporal", "Estructura del discurso", "Ensayo final"], youtube: "https://www.youtube.com/", tone: "mint" },
        { id: "mentoria", title: "Mentoría en oratoria", category: "Acompañamiento individual", description: "Prepara una presentación real con orientación personalizada y un plan de práctica.", access: "Requiere aprobación", paid: false, approval: true, paymentValidated: false, progress: 0, lessons: ["Definir el objetivo", "Diseñar el mensaje", "Practicar la presentación", "Ensayo acompañado"], youtube: "https://www.youtube.com/", tone: "peach" },
        { id: "certificacion", title: "Certificación de orador internacional", category: "Formación avanzada", description: "Una ruta de formación, práctica y evaluación para desarrollar tu experiencia como conferencista.", access: "Aprobación y pago", paid: true, approval: true, paymentValidated: false, progress: 0, lessons: ["Voz y presencia", "Diseño de discursos", "Conexión con la audiencia", "Práctica guiada", "Presentación final"], youtube: "https://www.youtube.com/", tone: "lilac" }
      ],
      accreditationRequest: "Sin iniciar",
      applications: [
        { id: "acc-1", name: "Santiago Mejía", mode:"call",summary:"En esta solicitud de prueba, Santiago solicita una entrevista para presentar su trayectoria.", type: "Acreditación", detail: "Hoja de vida adjunta", status: "En revisión" },
        { id: "acc-2", name: "Lucía Fernanda Paz",mode:"video",type: "Acreditación", detail: "Video de experiencia recibido", status: "Requiere entrevista" }
      ],
      validations: [
        { id: "val-maria", name: "María Fernanda Ríos", type: "Identidad", detail: "Perfil de orador", status: "Pendiente" },
        { id: "val-1", name: "Andrés Salcedo", type: "Identidad", detail: "Registro de usuario", status: "Pendiente" },
        { id: "val-2", name: "Camila Torres", type: "Pago", detail: "El arte de hablar en público", status: "Pendiente" }
      ],
      certificates: []
    };


    // Account and navigation belong to the current demo tab. Content is shared.

// El paquete público nunca carga el SDK. La compilación de laboratorio inyecta el adaptador.
const authLab=location.hostname==="127.0.0.1" && typeof createAuthLab==="function"?createAuthLab():null;
const requestReset=email=>authLab.requestReset(email);
function enterLab(user){
  account=user;schoolKey=demoKey+"-lab-"+user.uid;
  const courses=state.courses;
  state=loadState();
  if(!state.courses.some(c=>c.id==="practica"))state.courses.unshift(structuredClone(courses.find(c=>c.id==="practica")));
  if(!state.courses.some(c=>c.id===mission.id))state.courses.unshift(mission);
  if(!lastShared){
    state.profile.name=user.name||user.email.split("@")[0];
    state.profile.cell=storagePort.session.getItem("lab-cell-"+user.uid)||"";
    state.profile.bio=state.profile.topics=state.profile.events=state.profile.photo="";
  }
  loginMethod=user.method;state.authenticated=true;state.role=user.role;
  learnerTab="overview";state.adminTab="overview";
  state.activeView=user.role==="admin"?"admin":"home";
  saveState();
  if(pendingAcRequest&&user.role==="learner")return returnToAcRequest();
  render();
}
async function startLab(){
  try{
    const q=new URLSearchParams(location.search),code=q.get("oobCode"),mode=q.get("mode");
    if(code){
      history.replaceState(null,"",location.pathname);
      await authLab.logout();
      state.activeView="auth";render();
      if(mode==="verifyEmail"){await authLab.verifyEmail(code);toast("Correo verificado. Ya puedes ingresar.");return}
      if(mode==="resetPassword"){
        const d=acDialog("Restablecer contraseña","ac-form-dialog login-dialog",`<form><div class="ac-fields"><h2>Elige una nueva contraseña</h2><label>Nueva contraseña<input name="clave" type="password" autocomplete="new-password" required minlength="8" maxlength="128"></label><label>Confirma la contraseña<input name="repite" type="password" autocomplete="new-password" required minlength="8" maxlength="128"></label><p role="alert"></p><button class="ac-btn">Guardar contraseña</button></div></form>`);
        d.querySelector("form").onsubmit=async e=>{
          e.preventDefault();const form=e.target,msg=form.querySelector("[role=alert]"),btn=form.querySelector("button");
          if(form.clave.value!==form.repite.value){msg.textContent="Las contraseñas no coinciden.";return}
          btn.disabled=true;
          try{await authLab.reset(code,form.clave.value);d.close();toast("Contraseña actualizada. Vuelve a ingresar.")}
          catch{msg.textContent="El enlace no es válido o caducó. Solicita otro.";btn.disabled=false}
        };return;
      }
      throw Error("INVALID_ACTION");
    }
    const user=await authLab.restore();if(user)return enterLab(user);
  }catch{state.activeView="auth";render();toast("Vuelve a ingresar o solicita otro enlace.");return}
  render();
}
function forgotPassword(){
  const start=document.getElementById("auth-email")?.value.trim()||"";
  const dialog=acDialog("Recuperar contraseña","ac-form-dialog login-dialog",`<form><div class="ac-fields">
  <h2>Recupera tu contraseña</h2>
  <p>Escribe el correo con el que te registraste en Cioratoria. Abre el enlace que recibirás para elegir una nueva contraseña.</p>
  <label>Correo electrónico<input name="email" type="email" autocomplete="email" required maxlength="254" placeholder="nombre@ejemplo.com" value="${escapeHtml(start)}"></label>
  ${authLab?"":"<p role='status'>El envío de correos aún no está habilitado. Las cuentas locales de prueba no pueden recibir enlaces.</p>"}
  <div role="alert"></div><small>Si ingresas con Google, recupera el acceso desde tu cuenta de Google.</small></div>
  <div class="ac-form-actions"><button type="button" class="ac-btn ac-secondary" data-ac-close>Volver</button><button class="ac-btn" type="submit" ${authLab?"":"disabled"}>Enviar enlace</button></div></form>`);
  const form=dialog.querySelector("form"),btn=form.querySelector("[type=submit]"),err=form.querySelector("[role=alert]");
  form.onsubmit=async e=>{
    e.preventDefault();if(btn.disabled||!authLab)return;
    const email=form.elements.email.value.trim().toLowerCase();
    btn.disabled=true;btn.textContent="Enviando…";err.textContent="";
    try{
      await requestReset(email);if(!dialog.open)return;
      form.innerHTML=`<div class="ac-fields"><h2>Revisa tu correo</h2><p>Si existe una cuenta con ese correo, recibirás un enlace para restablecer la contraseña.</p><p>Busca también en correo no deseado. Si el enlace caducó, solicita uno nuevo.</p><button type="button" class="ac-btn">Volver a ingresar</button></div>`;
      form.querySelector("button").onclick=()=>{dialog.close();document.getElementById("auth-email").value=email;document.getElementById("auth-password").value=""};
    }catch{err.textContent="No se pudo solicitar el enlace. Inténtalo de nuevo en unos minutos.";btn.disabled=false;btn.textContent="Reintentar"}
  };
}

const demoKey="cioratoria-aula-demo-v1",tabKey=authLab?"ci-auth-lab-v1":"cioratoria-session-v2";
    let account=null,schoolKey=authLab?"ci-lab-guest":demoKey;
    function tabSession(){
      if(authLab)return {};
      try{return JSON.parse(storagePort.session.getItem(tabKey)||"{}")||{}}catch{return {}}
    }
    function rememberTab(){
      if(authLab)return;
      try{
        const {authenticated,role,activeView,adminTab}=state;
        storagePort.session.setItem(tabKey,JSON.stringify({authenticated,role,activeView,adminTab,learnerTab,activeCourseId,returnToSchool,roomSection,loginMethod,account}));
      }catch{}
    }
    let lastShared="",roomSection=tabSession()?.roomSection||"board";
    function loadState(){
      const base=structuredClone(defaultState);
      try{
        lastShared=storagePort.data.getItem(schoolKey)||"";
        const stored=JSON.parse(lastShared||"{}");
        const session=tabSession();
        for(const key of ["authenticated","role","activeView","adminTab","learnerTab","activeCourseId","returnToSchool","loginMethod","account","roomSection"])delete stored[key];
        return {...base,...stored,...session,profile:{...base.profile,...stored.profile,visible:{...base.profile.visible,...stored.profile?.visible},ratings:{...base.profile.ratings,...stored.profile?.ratings}},ratingDimensions:stored.ratingDimensions||base.ratingDimensions};
      }catch{return base}
    }
    function saveState(){
      const {authenticated,role,activeView,adminTab,learnerTab:tab,activeCourseId:course,returnToSchool:origin,loginMethod:method,account:user,roomSection:section,...data}=state;
      const next=JSON.stringify(data);
      if(next!==lastShared){
        storagePort.data.setItem(schoolKey,next);
        lastShared=next;
      }
    }
    function syncAula(){
      const raw=storagePort.data.getItem(schoolKey);
      if(!raw||raw===lastShared)return;
      const pending=document.querySelector("dialog[open] form");
      if(pending){
        const d=pending.closest("dialog");
        if(!d.querySelector(".school-sync")){
          const warning=document.createElement("p");
          warning.className="school-sync";warning.role="alert";
          warning.textContent="Se actualizó el aula en otra pestaña. Cierra esta ventana y vuelve a abrirla para trabajar con la última versión.";
          (d.querySelector(".ac-scroll")||d).prepend(warning);
          d.addEventListener("submit",e=>{e.preventDefault();e.stopImmediatePropagation()},true);
          d.addEventListener("click",e=>{
            if(e.target.closest("button:not([data-ac-close]):not(.ac-dismiss)")){e.preventDefault();e.stopImmediatePropagation();warning.scrollIntoView({block:"nearest"})}
          },true);
          d.addEventListener("close",()=>syncAula(),{once:true});
        }
        return;
      }
      const roomTab=document.querySelector(".room-tabs [aria-pressed=true]")?.dataset.section;
      const formPhoto=document.querySelector("#person-photo img:not(.custom-mark)")?.getAttribute("src");
      const drafts=[];
      for(const field of document.querySelectorAll(".lab-answer textarea,#talk form :is(input,textarea),#profile-form :is(input:not([type=file]),textarea),#auth-form input")){
        const lesson=field.closest("[data-lesson]")?.dataset.lesson;
        const message=field.closest("[data-post]");
        const thread=message?.closest("[data-forum-topic]")?.dataset.thread;
        if(message&&!field.value)continue;
        drafts.push({name:field.name,lesson,thread,forum:!!message,value:field.value,checked:field.checked,focused:document.activeElement===field});
      }
      const old={authenticated:state.authenticated,role:state.role,activeView:state.activeView,adminTab:state.adminTab};
      const openMenu=document.querySelector(".ops-toggle[aria-expanded=true]");
      const y=scrollY;
      const priorName=state.profile.name;
      const received=loadState();
      state={...received,...old};
      photoPreview=state.profile.photo;
      for(const p of demoAccreditedProfiles)if(state.speakerScores?.[p.id])p.ratings={...state.speakerScores[p.id]};
      if(document.querySelector("dialog[open]")){
        for(const d of document.querySelectorAll("dialog[open]"))d.close();
      }
      render();
      if(formPhoto&&formPhoto!==state.profile.photo&&document.querySelector("#profile-form"))document.querySelector("#profile-form").dispatchEvent(new CustomEvent("restore-photo",{detail:formPhoto}));
      if(openMenu)document.querySelector(".ops-toggle")?.click();
      if(roomTab)document.querySelector('[data-section="'+roomTab+'"]')?.click();
      for(const draft of drafts){
        const {name,lesson,thread,forum:post,value,checked,focused}=draft;
        let root=lesson!==undefined?document.querySelector(`.lab-answer[data-lesson="${Number(lesson)}"]`):post?(thread?[...document.querySelectorAll("[data-forum-topic]")].find(t=>t.dataset.thread===thread):document.querySelector("#composer")):document.querySelector("#profile-form,#auth-form");
        if(!root)continue;
        const field=[...root.querySelectorAll("input,textarea")].find(f=>f.name===name);
        if(!field)continue;
        if(post&&!thread&&root.hidden)document.querySelector("[data-new-topic]")?.click();
        const details=field.closest("details");if(details)details.open=true;
        if(!post&&lesson===undefined&&priorName!==state.profile.name&&name==="name")continue;
        if(field.type==="checkbox")field.checked=checked;else field.value=value;
        if(name==="name"&&root.id==="profile-form"&&value!==state.profile.name)field.dispatchEvent(new Event("input",{bubbles:true}));
        if(focused)field.focus({preventScroll:true});
      }
      window.scrollTo({top:y,behavior:"instant"});
      if(student()||isStaff())toast("Aula actualizada.");
    }
    window.addEventListener("storage",e=>{if(e.key===schoolKey)syncAula()});


    let state = loadState();
    let loginMethod=tabSession().loginMethod||(state.authenticated&&localLogin(state.role)?"email":"");
    if(!state.courses.some(c=>c.id==="practica"))state.courses.unshift({id:"practica",title:"Tu primera charla",category:"Taller de prueba",description:"Prepara una apertura de 30 segundos y practica con tu grupo.",lessons:["Elige una idea que quieras compartir","Escribe una primera frase que despierte curiosidad","Ensaya y comparte tu apertura"],progress:0,access:"Acceso abierto",paid:false,approval:false});
    state.courses = [mission,...state.courses.filter(c=>c.id!==mission.id)];
    if (!state.authenticated && location.hash === "#acreditacion") state.activeView = "accreditation";
    if(!state.authenticated&&location.hash==="#cursos") state.activeView="catalog";
    if(!state.authenticated&&location.hash==="#mision") state.activeView="courseDetail";
    let activeCourseId = !state.authenticated && location.hash==="#mision" ? "mision" : state.activeCourseId || state.lastCourseId || null;
    let currentFilter = "Todos";
    let courseQuery = "";
    let pendingAcRequest = false;
    let authMode = "login";
    let photoPreview = "";


    function escapeHtml(value) {
      return String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
    }
    function initials(name) {
      return String(name || "Usuario").split(/\s+/).slice(0, 2).map(part => part[0] || "").join("").toUpperCase();
    }
    function courseProgress(course) { return Math.min(100, Math.max(0, Number(course.progress) || 0)); }
    function progressCount(course) { return course.completedUnits ?? Math.round(courseProgress(course) / 100 * course.lessons.length); }
    function isCertificateEligible(course) {
      return evaluationReady(course)&&courseProgress(course) === 100 && state.identityValidated && (!course.paid || course.paymentValidated);
    }
    const demoAccreditedProfiles = [...members,
      { id: "demo-ana", initials: "AM", tone: "azure", photo: "accredited-ana-ai.jpg", ratings: { voice: 91, presence: 88, structure: 92, connection: 94, improv: 85 }, name: "Ana Lucía Méndez", role: "Conferencista y facilitadora", city: "Medellín, Colombia", accreditationId: "CI-DEMO-001", accreditedAt: "Junio de 2025", years: "8 años", events: "42", people: "620", bio: "Acompaña a líderes y equipos educativos a comunicar sus ideas con claridad, presencia y propósito. Su recorrido combina formación, conferencias y facilitación de talleres.", specialties: ["Liderazgo", "Comunicación educativa", "Voz y presencia"], highlights: ["Encuentro de Liderazgo Latinoamericano · 2025", "Foro de Innovación Educativa · 2024"], validations: ["Identidad validada", "Trayectoria revisada", "Entrevista virtual realizada"] },
      { id: "demo-mateo", initials: "MH", tone: "cyan", photo: "accredited-mateo-ai.jpg", ratings: { voice: 87, presence: 84, structure: 91, connection: 86, improv: 89 }, name: "Mateo Herrera", role: "Orador y consultor en comunicación", city: "La Paz, Bolivia", accreditationId: "CI-DEMO-002", accreditedAt: "Noviembre de 2025", years: "6 años", events: "31", people: "480", bio: "Trabaja con emprendimientos y organizaciones en presentaciones estratégicas. Le interesa convertir ideas complejas en mensajes cercanos y fáciles de recordar.", specialties: ["Comunicación estratégica", "Presentaciones profesionales", "Debate"], highlights: ["Cumbre de Emprendimiento Andino · 2025", "Jornadas de Comunicación Aplicada · 2024"], validations: ["Identidad validada", "Experiencia documentada", "Video de presentación revisado"] },
      { id: "demo-valeria", initials: "VP", tone: "violet", photo: "accredited-valeria-ai.jpg", ratings: { voice: 93, presence: 94, structure: 91, connection: 92, improv: 88 }, name: "Valeria Pardo", role: "Formadora de voceros", city: "Bogotá, Colombia", accreditationId: "CI-DEMO-003", accreditedAt: "Marzo de 2026", years: "11 años", events: "58", people: "1.200", bio: "Forma voceros y profesionales que necesitan representar proyectos e instituciones. Su práctica se centra en la narrativa, la escucha y la relación con la audiencia.", specialties: ["Vocería institucional", "Narrativa", "Comunicación pública"], highlights: ["Congreso de Comunicación Pública · 2025", "Laboratorio de Vocería · 2024"], validations: ["Identidad validada", "Hoja de vida revisada", "Reunión de acreditación realizada"] }
    ];
    state.speakerScores ??= {};
    for(const a of state.applications)if(a.id==="acc-2"&&!a.mode)a.mode="video";
    state.approvedSpeakers ??= [];
    if (!state.reviewSamplesAdded) {
      const samples = [
        ["Daniela Rojas","Talleres de comunicación para docentes y directivos.","Martes por la tarde, Colombia"],
        ["Martín Quiroga","Presentaciones de proyectos sociales y formación de jóvenes.","Viernes por la mañana, Bolivia"],
        ["Isabel Torres","Conferencias de liderazgo para emprendedoras.","Lunes de 9 a 11, Colombia"],
        ["Diego Vargas","Moderación de debates y encuentros universitarios.","Jueves después de las 16 h, Bolivia"],
        ["Paula Medina","Talleres de narración oral y lectura en familia.","Miércoles por la tarde, Colombia"],
        ["Gabriel Cruz","Vocería institucional y comunicación de ciencia.","Sábado de 10 a 12, Bolivia"]
      ];
      samples.forEach(([name,summary,availability],i)=>state.applications.push({
        id:"sample-"+i, name, summary, availability, mode:"call", type:"Acreditación",
        date:new Date().toLocaleDateString("es-CO"), cv:"CV-"+name.replaceAll(" ","-")+".pdf",
        detail:"Entrevista virtual · "+summary, status:i%3===1?"Requiere entrevista":"En revisión"
      }));
      state.reviewSamplesAdded=true;
    }
    if(state.acApproved && !state.approvedSpeakers.some(p=>p.own)){
      const id=state.acApproved.id || "own-approved";
      state.approvedSpeakers.push({id,name:state.profile.name,own:true});
      state.speakerScores[id]={...state.profile.ratings};
    }
    for(const p of demoAccreditedProfiles) p.ratings={...p.ratings,...state.speakerScores[p.id]};
    function allRatedSpeakers(){
      return [...demoAccreditedProfiles,...state.approvedSpeakers.map(p=>({...p,photo:p.own?state.profile.photo:"",ratings:state.speakerScores[p.id]}))];
    }

    function editScores(id){
      if(!state.authenticated || state.role!=="admin") return;
      const person=allRatedSpeakers().find(p=>p.id===id);
      if(!person) return;
      const dialog=acDialog("Calificaciones de "+person.name,"score-dialog",`
        ${acRequestHeader("Calificaciones · Demostración",person.name,"Asigna a cada habilidad un valor entero de 0 a 100.")}
        <form><div class="score-inputs">${state.ratingDimensions.map(d=>`<label>${escapeHtml(d.label)}<input class="ac-input" type="number" min="0" max="100" step="1" required name="${escapeHtml(d.id)}" value="${person.ratings?ratingValue(person.ratings,d.id):""}"></label>`).join("")}</div>
        <div class="score-view"></div>
        <div class="ac-form-actions"><button type="button" class="ac-btn ac-secondary" data-ac-close>Cancelar</button><button type="submit" class="ac-btn">Guardar calificaciones</button></div></form>`);
      const form=dialog.querySelector("form"), preview=dialog.querySelector(".score-view");
      const values=()=>Object.fromEntries(state.ratingDimensions.map(d=>[d.id,form.elements.namedItem(d.id).valueAsNumber]));
      function refresh(){
        const valid=[...form.querySelectorAll("input")].every(input=>input.validity.valid);
        preview.innerHTML=valid?renderRatingPanel(values(),true):"Completa las cinco calificaciones para ver el gráfico.";
        if(valid) bindAcRadar(preview);
      }
      refresh();
      form.addEventListener("input",refresh);
      form.addEventListener("submit",event=>{
        event.preventDefault();
        if(!state.authenticated || state.role!=="admin")return;
        const oldRatings=person.ratings;
        commitAdmin(()=>{
        person.ratings=state.speakerScores[id]=values();
        if(person.own) state.profile.ratings={...person.ratings};
        },"Calificaciones guardadas para "+person.name,dialog)|| (person.ratings=oldRatings);
      });
    }

    function avatarMarkup(sizeClass = "avatar") {
      const name = state.role === "admin" ? teamProfile().name : state.profile.name;
      const src = state.role === "admin" ? teamProfile().photo : photoPreview || state.profile.photo;
      return `<span class="${sizeClass}">${src ? `<img src="${escapeHtml(src)}" alt="Foto de ${escapeHtml(name)}">` : escapeHtml(initials(name))}</span>`;
    }

    function navItem(view, icon, title) {
      return `<button class="nav-item ${state.activeView === view || (view === "catalog" && state.activeView === "courseDetail") ? "active" : ""}" data-view="${view}"><span class="nav-icon">${icon}</span><span>${title}</span></button>`;
    }
    function setPublicMenu(open){
      const btn=document.querySelector(".ci-menu"),nav=document.getElementById("ci-nav");
      if(!btn||!nav)return;
      nav.classList.toggle("open",open);
      btn.setAttribute("aria-expanded",String(open));
      btn.setAttribute("aria-label",open?"Cerrar menú":"Abrir menú");
      btn.querySelector("path").setAttribute("d",open?"M6 6l12 12M6 18L18 6":"M4 6h16M4 12h16M4 18h16");
      if(open)nav.querySelector("button")?.focus({preventScroll:true});
    }
    document.addEventListener("keydown",e=>{
      const btn=document.querySelector(".ci-menu[aria-expanded=true]");
      if(btn&&e.key==="Escape"){setPublicMenu(false);btn.focus()}
    });
    document.addEventListener("click",e=>{
      if(!e.target.closest(".sidebar")&&document.querySelector(".ci-menu[aria-expanded=true]"))setPublicMenu(false);
    });
    matchMedia("(max-width:1000px)").addEventListener("change",()=>setPublicMenu(false));
    function news(role,kind,title,body,id,thread=""){
      state.inbox??=[];
      state.inbox.unshift({key:crypto.randomUUID(),role,kind,title,body,id,thread,at:Date.now()});
      state.inbox=state.inbox.slice(0,160);
    }
    function alertsForRole(){
      const staff=isStaff(),items=(state.inbox||[]).filter(n=>n.role===state.role);
      const shown=items.filter(n=>{
        if(n.kind==="Eventos")return (state.adminEvents||[]).some(e=>e.id===n.id&&(staff||e.forStudents));
        if(n.kind==="Foro"||n.kind==="Entregas"){
          const c=state.courses.find(x=>x.id===n.id);
          return c&&(staff||enabledCourse(c))&&(!n.thread||state.discussions?.[n.id]?.some(t=>t.uid===n.thread));
        }
        return true;
      });
      for(const e of sortedEvents()){
        if(e.cancelled||!e.forStudents||!e.registered)continue;
        const diff=eventInstant(e)-Date.now();
        if(diff>0&&diff<=86400000)shown.unshift({key:"soon-"+e.id+e.date+e.time,kind:"Eventos",title:"En las próximas 24 horas",body:e.title+" · "+displayDate(e),id:e.id});
      }
      return shown;
    }
    function readSet(){
      try{return new Set(JSON.parse(storagePort.data.getItem(schoolKey+"-read-"+state.role)||"[]"))}catch{return new Set()}
    }
    function updateBell(){
      const btn=document.querySelector("#ci-bell");if(!btn)return;
      const read=readSet(),n=alertsForRole().filter(x=>!read.has(x.key)).length;
      btn.setAttribute("aria-label","Notificaciones · "+n+" sin leer");
      btn.querySelector("b").hidden=!n;btn.querySelector("b").textContent=n>99?"99+":n;
    }
    function inboxPanel(){
      if(!state.authenticated)return;
      const d=acDialog("Notificaciones","inbox-panel",`<div class="inbox-head"><h2>Notificaciones</h2><p></p><div><button class="ops-btn" data-read-all>Marcar todas como leídas</button></div></div>
        <div class="inbox-tools"><select aria-label="Tipo de notificación"><option value="">Todas las categorías</option><option>Foro</option><option>Eventos</option><option>Entregas</option><option>Acreditación</option></select><label><input type="checkbox"> Solo sin leer</label></div><div class="inbox-list"></div>`);
      const select=d.querySelector("select"),check=d.querySelector("input"),list=d.querySelector(".inbox-list"),all=d.querySelector("[data-read-all]"),read=readSet(),items=alertsForRole();
      function paint(){
        const n=items.filter(x=>!read.has(x.key)).length;
        d.querySelector(".inbox-head p").textContent=n?n+" sin leer":"Estás al día";
        all.disabled=!n;
        list.innerHTML=items.map((x,i)=>(check.checked&&read.has(x.key)||select.value&&x.kind!==select.value)?"":`<button data-news="${i}" class="${read.has(x.key)?"":"fresh"}"><span class="ops-icon">${acIcon(({Foro:"chat",Eventos:"calendar",Entregas:"file"})[x.kind]||"award",20)}</span><span><small>${x.kind} · ${x.at?new Date(x.at).toLocaleString("es-CO",{dateStyle:"short",timeStyle:"short"}):"Recordatorio"}</small><strong>${escapeHtml(x.title)}</strong>${escapeHtml(x.body)}</span>${acIcon("right",16)}</button>`).join("")||'<p class="ops-empty">No hay avisos en esta selección.</p>';
      }
      function persist(){
        storagePort.data.setItem(schoolKey+"-read-"+state.role,JSON.stringify([...read].slice(-300)));updateBell();
      }
      all.onclick=()=>{items.forEach(x=>read.add(x.key));persist();paint()};
      select.onchange=check.onchange=paint;
      list.onclick=ev=>{
        const btn=ev.target.closest("[data-news]");if(!btn)return;
        const x=items[btn.dataset.news];read.add(x.key);persist();d.close();openNews(x)
      };
      paint();
    }
    function openNews(x){
      const staff=isStaff();
      if(x.kind==="Acreditación"){
        if(staff)return goDesk("reviews",{file:x.id});
        learnerTab="accreditation";
      }else if(x.kind==="Eventos"){
        if(staff)goDesk("agenda");else learnerTab="events";
      }else{
        const c=state.courses.find(c=>c.id===x.id),forum=x.kind==="Foro";
        if(!c||(!staff&&!enabledCourse(c)))return toast("Este curso no está disponible.");
        const idx=forum?courseTopics(c).findIndex(t=>t.uid===x.thread):-1;
        if(staff){
          goDesk(forum?"forums":"grading");
          if(!forum)return reviewAnswers(c);
          moderateForum(c.id);
          document.querySelector('dialog[open] [data-pin="'+idx+'"]')?.closest("article")?.scrollIntoView({block:"start"});return;
        }
        activeCourseId=c.id;state.activeView="courseDetail";returnToSchool="courses";jumpLesson=null;render();
        const tab=document.querySelector(forum?'[data-section="forum"]':'[data-section="work"]');tab?.click();
        const row=document.querySelector('#talk [data-index="'+idx+'"]');
        if(row)row.querySelector("details").open=true;
        (row||tab)?.scrollIntoView({block:"start"});return;
      }
      if(!staff){schoolSearch=schoolFilter="";state.activeView="home";render();window.scrollTo(0,0)}
      if(x.kind==="Eventos"){
        const el=[...document.querySelectorAll("[data-event-card]")].find(b=>b.dataset.eventCard===x.id);
        if(el){el.scrollIntoView({block:"center"});el.focus({preventScroll:true})}
      }
    }
    function seedAgenda(){
      if(state.agendaReady)return;
      state.agendaReady=true;
      if(state.adminEvents?.length)return;
      state.adminEvents=[];
      for(const [days,title,place,host,about] of [[3,"Domina los primeros 30 segundos","Virtual","Equipo Cioratoria","Ensaya dos formas de abrir una charla y recibe comentarios del grupo."],[10,"Laboratorio de debate","Bogotá · Aula de práctica","Equipo Cioratoria","Practica cómo responder una objeción sin perder el hilo de tu argumento."],[-5,"Voz, ritmo y pausas","Virtual","Equipo Cioratoria","Ejercicios para mejorar la claridad al hablar."]]){
        const date=new Date(Date.now()+days*86400000).toISOString().slice(0,10);
        const e={id:"sample-event-"+days,title,date,time:"18:00",zone:"-05:00",place,host,about,capacity:24,forStudents:true,sample:true};
        state.adminEvents.push(e);
        if(days>0)news("learner","Eventos","Nueva actividad de práctica",title,e.id);
      }
      news("admin","Eventos","Revisa la agenda de práctica","Dos próximos encuentros disponibles.","sample-event-3");try{saveState()}catch{toast("No se pudo conservar la agenda de ejemplo.")}
    }
    function eventInstant(e){return new Date(e.date+"T"+(e.time||"23:59")+(e.zone||"")).getTime()}
    function attendeeCount(e){return (e.guests?.length||0)+Number(!!e.registered)}
    function eventCard(e,staff){
      const stage=eventStage(e),past=stage==="Pasados",live=stage==="Próximos",n=attendeeCount(e),full=e.capacity&&n>=e.capacity;
      const date=new Date(e.date+"T12:00:00"),esc=escapeHtml;
      const status=e.cancelled?"Cancelado":past?"Finalizado":!e.forStudents?"Solo equipo":staff?"Publicado":e.registered?"Inscrito":full?"Sin cupos":"Inscripción abierta";
      return `<article class="meeting-card" tabindex="-1" data-event-card="${esc(e.id)}" ${staff?'data-row="'+stage+(e.registered?'|Con inscritos':'')+'"':'data-study="'+stage+'" data-signed="'+!!e.registered+'"'}>
        <div class="meeting-date"><span>${date.toLocaleDateString("es",{month:"short"})}</span><strong>${date.getDate()}</strong></div>
        <div class="meeting-copy"><div class="meeting-meta">${pill(status,e.cancelled?"red":live?"green":"blue")}${e.sample?'<small>Ejemplo</small>':""}<small>${esc(displayDate(e))}</small></div><h2>${esc(e.title)}</h2>
        <p>${esc([e.place,e.host].filter(Boolean).join(" · "))}</p>${e.about?`<p>${esc(e.about)}</p>`:""}
        <div class="meeting-meta"><small>${n} ${n===1?"inscripción":"inscripciones"}${e.capacity?" · "+Math.max(0,e.capacity-n)+" cupos libres":""}</small>${e.attended&&!e.cancelled?pill("Asistencia confirmada","green"):""}</div>
        <div class="ops-actions">${staff?toolButton("Gestionar","event",e.id,"edit")+`<button class="ops-btn" data-roster>Participantes (${n})</button>`:
        live?e.registered?`${safeMaterial(e.link)?`<a href="${esc(safeMaterial(e.link))}" class="ops-btn primary" target="_blank" rel="noopener noreferrer">Entrar a la sala ↗</a>`:""}<button class="ops-btn" data-join>Cancelar inscripción</button>`:`<button class="ops-btn primary" data-join ${full?"disabled":""}>Reservar cupo</button>`:""}</div></div></article>`;
    }
    function bindCalendar(){
      const host=document.querySelector("[data-calendar]");if(!host)return;
      const items=isStaff()?sortedEvents():learnerEvents();
      const visible=()=>items.filter(e=>!e.cancelled);
      const first=visible().find(e=>eventStage(e)==="Próximos")||visible().at(-1);
      let month=first?new Date(first.date+"T12:00:00"):new Date();
      month.setDate(1);
      function paint(){
        const y=month.getFullYear(),m=month.getMonth(),n=new Date(y,m+1,0).getDate(),pad=(month.getDay()+6)%7;
        const name=month.toLocaleDateString("es",{month:"long",year:"numeric"});
        const days=Array.from({length:n},(_,i)=>{
          const date=y+"-"+String(m+1).padStart(2,"0")+"-"+String(i+1).padStart(2,"0"),events=visible().filter(e=>e.date===date);
          return events.length?`<button type="button" data-day="${date}" aria-label="${i+1} de ${name}, ${events.length} eventos">${i+1}</button>`:`<span>${i+1}</span>`
        });
        host.innerHTML=`<div class="month-head"><button data-shift="-1" aria-label="Mes anterior">‹</button><strong aria-live="polite">${name}</strong><button data-shift="1" aria-label="Mes siguiente">›</button></div>
        <div class="month-days">${["L","M","X","J","V","S","D"].map(x=>`<b>${x}</b>`).join("")}${"<span></span>".repeat(pad)}${days.join("")}</div><div class="day-list">Selecciona una fecha resaltada para ver los eventos.</div>`;
      }
      host.onclick=e=>{
        const b=e.target.closest("button");if(!b)return;
        if(b.dataset.shift){month.setMonth(month.getMonth()+Number(b.dataset.shift));paint();return}
        if(b.dataset.day){
          host.querySelectorAll("[data-day]").forEach(day=>day.setAttribute("aria-pressed",String(day===b)));
          host.querySelector(".day-list").innerHTML=visible().filter(x=>x.date===b.dataset.day).map(x=>`<button data-go-event="${escapeHtml(x.id)}">${escapeHtml(x.time)} · ${escapeHtml(x.title)} →</button>`).join("");return;
        }
        const bar=host.closest(".desk-box").querySelector(".ops-tools");
        if(bar){bar.querySelector("input").value="";bar.querySelector("select").value="";bar.querySelector("input").dispatchEvent(new Event("input"))}
        const el=[...document.querySelectorAll("[data-event-card]")].find(x=>x.dataset.eventCard===b.dataset.goEvent);
        if(el){el.focus({preventScroll:true});el.scrollIntoView({block:"center"})}
      };paint();
    }
    function bindCommunity(){
      bindCalendar();const bell=document.getElementById("ci-bell");
      if(bell){updateBell();bell.onclick=inboxPanel}
      document.querySelectorAll("[data-event-card]").forEach(card=>{
        const event=state.adminEvents?.find(e=>e.id===card.dataset.eventCard);if(!event)return;
        card.querySelector("[data-join]")?.addEventListener("click",()=>{
          if(!student()||!event.forStudents||eventStage(event)!=="Próximos")return;
          if(!event.registered&&event.capacity&&attendeeCount(event)>=event.capacity)return toast("No quedan cupos.");
          if(event.registered&&!confirm("¿Cancelar tu inscripción en "+event.title+"?"))return;
          const old=structuredClone(state);
          event.registered=!event.registered;event.attended=false;
          const action=event.registered?"Inscripción confirmada":"Inscripción cancelada";
          news("admin","Eventos",action,state.profile.name+" · "+event.title,event.id);
          news("learner","Eventos",action,event.title,event.id);
          try{saveState()}catch{state=old;return toast("No se pudo guardar la inscripción.")}
          render();toast(action);
        });
        card.querySelector("[data-roster]")?.addEventListener("click",()=>{
          if(!isStaff())return;
          const canMark=!event.cancelled&&eventInstant(event)<=Date.now();
          const d=acDialog("Participantes","ac-form-dialog ops-dialog",`${acRequestHeader("Inscripciones",event.title,displayDate(event))}<div class="ac-fields">${event.registered?`${textCell(state.profile.name,event.attended?"Asistió":"Inscripción confirmada")}<button class="ops-btn primary" data-attend ${canMark?"":"disabled"}>${event.attended?"Retirar asistencia":"Confirmar asistencia"}</button>${canMark?"":"<small>La asistencia se habilita al iniciar el evento, salvo cancelación.</small>"}`:"<p>Aún no hay personas inscritas.</p>"}</div>`);
          d.querySelector("[data-attend]")?.addEventListener("click",()=>{if(canMark)commitAdmin(()=>{event.attended=!event.attended;news("learner","Eventos",event.attended?"Asistencia confirmada":"Asistencia actualizada",event.title,event.id)},"Asistencia actualizada.",d)});
        });
      });
    }
    function forumAlert(c,t,title){
      t.uid??=crypto.randomUUID();
      news(isStaff()?"learner":"admin","Foro",title,c.title+" · "+t.title,c.id,t.uid);
    }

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

    let learnerTab=state.learnerTab||"overview";

    const learnerSections={
      overview:["Resumen","home"],courses:["Mis cursos","book"],explore:["Explorar cursos","search"],work:["Mis entregas","file"],certs:["Certificados","medal"],
      accreditation:["Mi acreditación","award"],events:["Agenda de eventos","calendar"]
    };
    const studentGroups={courses:"Formación",accreditation:"Perfil de orador",events:"Comunidad"};
    let schoolSearch="",schoolFilter="",returnToSchool=state.returnToSchool||"",jumpLesson=null;
    function certificateFor(c){
      return state.certificates.find(x=>x.courseId===c.id||(!x.courseId&&x.course===c.title));
    }
    function student(){
      return state.authenticated&&state.role==="learner";
    }
    function schoolButton(label,attrs,icon="",style=""){
      return `<button type="button" class="ops-btn ${style}" ${attrs}>${icon?acIcon(icon,17):""}${escapeHtml(label)}</button>`;
    }
    function visitSchool(tab,label,icon="",style="",filter=""){
      return schoolButton(label,`data-learn="${tab}" data-scope="${escapeHtml(filter)}"`,icon,style);
    }
    function courseLink(c,text,primary=false,unit=null){
      return schoolButton(text,`data-course="${escapeHtml(c.id)}" ${unit!==null?`data-unit="${unit}"`:""}`,"",primary?"primary":"");
    }
    function myIdentity(){return state.validations.find(v=>v.type==="Identidad"&&v.userId===learnerKey)}
    function isIssue(v){return v&&[needsInfo,notApproved].includes(v.status)}
    function correction(v){return isIssue(v)?v.history?.at(-1)?.note||"Revisa la información con Cioratoria.":""}
    function courseState(c){
      if(c.approval&&!c.approved){
        if(c.rejection)return ["No aprobada","red","Volver a solicitar",c.rejection];
        if(c.requested)return ["En revisión","amber","","El equipo está revisando tu inscripción."];
        return ["Con aprobación","blue","Solicitar acceso","Solicita la aprobación del equipo para comenzar."];
      }
      if(c.paid&&!c.paymentValidated){
        const pay=coursePayment(c);
        return [isIssue(pay)?"Revisar pago":pay?.studentReply?"Pago en revisión":"Pago pendiente",isIssue(pay)?"red":"amber","",pay?.studentReply?"El equipo recibió tu referencia. Espera la validación para entrar al curso.":"Falta la confirmación del pago para entrar al curso."];
      }
      const n=courseProgress(c);
      if(n===100)return ["Completado","green","Repasar","Has terminado todas las lecciones."];
      return [n?"En curso":"Disponible",n?"blue":"green",n?"Continuar":"Empezar",""];
    }
    function myCourses(){
      return state.courses.filter(c=>c.id!=="mision"&&(enabledCourse(c)||c.requested||c.rejection||c.approved||c.paymentValidated||courseProgress(c)>0||!c.approval));
    }
    function assignedWork(list){
      const items=[];
      for(const c of list){
        const next=progressCount(c);
        for(const [i,title] of c.lessons.entries()){
          const answer=submissions(c).find(a=>a.own&&a.lesson===i);
          if(!answer&&(!enabledCourse(c)||i!==next||!lessonQuestion(c,i)))continue;
const label=answer?gradeLabel(answer):"Por entregar";
          items.push({c,i,title,answer,label});
        }
      }
      return items;
    }
    function schoolStats(list,work){return [["courses",list.length,"Mis cursos","book"],["work",work.filter(w=>!w.answer||w.answer.result==="revise").length,"Por entregar","file","Por entregar"],["certs",state.certificates.length,"Certificados","medal"],["events",learnerEvents().filter(e=>eventStage(e)==="Próximos").length,"Próximos eventos","calendar","Próximos"]]}
    function courseTabs(work){
      const due=work.filter(w=>!w.answer||w.answer.result==="revise").length;
      return `<nav class="course-switch" aria-label="Mis cursos">
        <button data-learn="courses" aria-current="${learnerTab==="courses"?"page":"false"}">${acIcon("book",17)} Cursos</button>
        <button data-learn="work" aria-current="${learnerTab==="work"?"page":"false"}">${acIcon("file",17)} Mis entregas ${due?`<b aria-label="${due} por entregar">${due}</b>`:""}</button>
      </nav>`;
    }
    function schoolMenu(list,work){
      const current=learnerTab==="work"?"courses":learnerTab;
      const counts=Object.fromEntries(schoolStats(list,work).map(([tab,n,label])=>[tab,n?`<b title="${label}" aria-label="${label}: ${n}">${n}</b>`:""]));
      return `<nav class="desk-menu team-nav" aria-label="Mi aula">
        <button class="school-account" data-view="profile" aria-label="Editar mi perfil">${userIdentity()}</button>
        ${profileShortcut()}
        <button class="ops-toggle" aria-expanded="false" aria-controls="school-links">${acIcon("home",18)} Mi aula · ${learnerSections[current][0]}${acIcon("down",18)}</button>
        <div id="school-links">${Object.entries(learnerSections).filter(([k])=>k!=="work").map(([k,[title,icon]])=>`
          ${studentGroups[k]?`<small class="nav-group nav-${({courses:"enroll",accreditation:"reviews",events:"agenda"})[k]}">${acIcon(({courses:"book",accreditation:"award",events:"calendar"})[k],17)}${studentGroups[k]}</small>`:""}<button data-learn="${k}" aria-current="${k===current?"page":"false"}">${acIcon(icon,19)}<span>${title}</span>${counts[k]||""}</button>`).join("")}
          <small class="nav-group nav-dimensions">${acIcon("settings",17)}Configuración</small>
          <button data-view="profile">${acIcon("people",19)}<span>Ajustes</span></button></div></nav>`;
    }
    function studentHeading(title,accessory=""){
      return `<div class="desk-head"><h2>${escapeHtml(title)}</h2>${accessory}</div>`;
    }
    function studentFilters(placeholder,filters){
      return `<div class="ops-tools"><label>${acIcon("search",19)}<input type="search" aria-label="${placeholder}" placeholder="${placeholder}" value="${escapeHtml(schoolSearch)}"></label>
        <select aria-label="Filtrar por estado"><option value="">Todos</option>${filters.map(x=>`<option ${schoolFilter===x?"selected":""}>${x}</option>`).join("")}</select><span class="result-count" aria-live="polite"></span></div>
        <div class="ops-empty" data-school-empty hidden><p>No encontramos coincidencias.</p>${visitSchool(learnerTab,"Limpiar filtros")}</div>`;
    }
    function studentEmpty(title,msg,icon,cta){
      return `<section class="desk-box school-empty">${emptyPanel(title,msg,icon)}${cta||""}</section>`;
    }
    function learningProgress(c){
      const progress=courseProgress(c);
      return `<div class="school-progress"><div><span>${progressCount(c)} de ${c.lessons.length} ${c.lessons.length===1?"lección":"lecciones"}</span><strong>${progress}%</strong></div>
        <div class="ops-track" role="progressbar" aria-label="Progreso del curso" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="100"><i style="width:${progress}%"></i></div></div>`;
    }
    function supportButton(v){
      if(!v||v.status===confirmed)return "";
      if(acOwnRequest()&&accreditationChecks(acOwnRequest()).includes(v)&&isIssue(v))return visitSchool("accreditation","Corregir solicitud");
      return schoolButton(isIssue(v)?"Responder":v.studentReply?"Ver respuesta":"Enviar referencia",`data-reference="${escapeHtml(v.id)}"`,"file");
    }
    function studentLine(icon,title,detail,action,kind=""){
      return `<article class="school-line ${kind}"><span class="ops-icon">${acIcon(icon,20)}</span>${textCell(title,detail)}${action}</article>`;
    }
    function updates(list,work){
      const alerts=[];
      const due=work.filter(w=>!w.answer||w.answer.result==="revise").length;
      if(due)alerts.push(studentLine("file",due===1?"Una actividad por entregar":due+" actividades por entregar","Consulta las instrucciones y envía tu respuesta.",visitSchool("work","Ver entregas","","",""),"due"));
      const identity=myIdentity();
      const application=acOwnRequest();
      if(application&&[needsInfo,notApproved].includes(application.status))alerts.push(studentLine("award","Revisa tu solicitud de acreditación","Cioratoria dejó observaciones en tu expediente.",visitSchool("accreditation","Ver solicitud"),"urgent"));
if(application?.meeting&&!application.meeting.change&&requirements(application)[3].status!==confirmed)alerts.unshift(studentLine("calendar",application.meeting.confirmed?"Entrevista confirmada":"Confirma tu entrevista",application.meeting.slot,visitSchool("accreditation","Ver horario"),"due"));
 if(application&&requirements(application).every(r=>r.status===confirmed))alerts.unshift(studentLine("award","Requisitos validados","Solo falta la decisión de Cioratoria.",visitSchool("accreditation","Ver seguimiento"))); 
      for(const c of list){
        const locked=c.approval&&!c.approved;
        const pay=c.paid&&coursePayment(c);
        if(c.rejection)alerts.push(studentLine("file","Inscripción no aprobada",c.title+" · "+c.rejection,visitSchool("courses","Ver solicitud"),"urgent"));
        else if(locked&&c.requested)alerts.push(studentLine("clock","Inscripción en revisión",c.title,visitSchool("courses","Ver estado")));
        else if(!locked&&pay?.status&&pay.status!==confirmed)alerts.push(studentLine("card",isIssue(pay)?"Revisa el pago":pay.studentReply?"Pago en revisión":"Pago pendiente",c.title+(isIssue(pay)?" · "+correction(pay):""),supportButton(pay),isIssue(pay)?"urgent":""));
        else if(enabledCourse(c)&&isCertificateEligible(c)&&!certificateFor(c))alerts.push(studentLine("medal","Certificado disponible",c.title,visitSchool("certs","Emitir certificado"),"success"));
        else if(c.approval&&c.approved&&enabledCourse(c)&&!courseProgress(c))alerts.push(studentLine("check","Inscripción aprobada",c.title,courseLink(c,"Entrar"),"success"));
      }
      const feedback=work.filter(w=>w.answer?.feedback);
      if(feedback.length)alerts.unshift(studentLine("chat","Comentarios del equipo",feedback.length===1?feedback[0].title:feedback.length+" entregas con comentarios",visitSchool("work","Ver comentarios","","",""),"success"));
      if(!state.identityValidated&&!(application&&isIssue(identity)))alerts.push(studentLine("people",isIssue(identity)?"Revisa tu identidad":identity.studentReply?"Identidad en revisión":"Identidad pendiente",correction(identity)||(identity.studentReply?"Cioratoria recibió tu referencia.":"Necesitas esta validación para emitir certificados."),supportButton(identity),isIssue(identity)?"urgent":""));
      const upcoming=learnerEvents().find(e=>eventStage(e)==="Próximos");
      if(upcoming)alerts.push(studentLine("calendar",upcoming.title,displayDate(upcoming)+" · "+upcoming.place,visitSchool("events","Ver agenda")));
      return `<section class="desk-box school-updates">${studentHeading(alerts.length?"Pendientes y novedades":"Mi actividad")}${alerts.length>2?alerts[0]+`<details class="more-updates"><summary>Ver ${alerts.length-1} avisos más</summary>${alerts.slice(1).join("")}</details>`:alerts.join("")||studentLine("check","Estás al día","Aquí verás las novedades de tus cursos y solicitudes.",visitSchool("courses","Ver mis cursos"),"success")}</section>`;
    }
    function shortAccreditation(){
      const a=acOwnRequest(),p=state.approvedSpeakers.find(p=>p.own);
      const status=state.accreditationRequest;
      const checked=a?requirements(a).filter(r=>r.status===confirmed).length:0;
      const details=p?"Consulta tus calificaciones y distinciones.":!a?"Prepara tu hoja de vida y un video de tu participación como orador. También puedes solicitar una entrevista.":a.status===needsInfo||a.status===notApproved?"El equipo dejó observaciones para ti.":checked===4?"Los requisitos están validados. Falta la decisión final.":`${checked} de 4 requisitos validados.`;
      return `<section class="desk-box school-status"><div class="school-status-head"><span class="ops-icon">${acIcon("award",23)}</span><h2>Mi acreditación</h2></div>
        ${pill(status,p?"green":a&&[needsInfo,notApproved].includes(status)?"red":a?"amber":"blue")}<p>${details}</p>
        ${a&&!p?`<div class="review-steps">${requirements(a).map(r=>`<span class="${r.status===confirmed?"done":""}">${acIcon(r.status===confirmed?"check":"clock",15)}${escapeHtml(r.title)}</span>`).join("")}</div>`:""}
        ${visitSchool("accreditation",p?"Ver acreditación":a?"Consultar solicitud":"Ver requisitos")}</section>`;
    }
    function studentOverview(list,work){
      const available=list.filter(c=>enabledCourse(c)&&courseProgress(c)<100);
      const resume=available.find(c=>c.id===state.lastCourseId)||available.find(c=>courseProgress(c)>0)||available[0];
      
      const done=resume?progressCount(resume):0;
      const lead=resume?`<section class="desk-box lesson-spot">
        ${acWaves(true)}
        <div class="spot-top"><div><span class="spot-caption">${acIcon("book",17)} ${done?"Continúa aprendiendo":"Tu próxima lección"}</span><h2>${escapeHtml(resume.title)}</h2></div>
        <div class="spot-ring" style="--percent:${courseProgress(resume)}%" role="progressbar" aria-label="Progreso del curso" aria-valuenow="${courseProgress(resume)}" aria-valuemin="0" aria-valuemax="100"><strong>${courseProgress(resume)}%</strong></div></div>
        <div class="spot-lesson"><span>Lección ${done+1} de ${resume.lessons.length}</span><h3>${escapeHtml(resume.lessons[done])}</h3></div>
        <div class="spot-actions">${schoolButton(done?"Continuar lección":"Empezar curso",`data-course="${escapeHtml(resume.id)}" data-unit="${done}"`,"play")}${visitSchool("courses","Mis cursos","right","link")}</div></section>`:
        studentEmpty("Sigue aprendiendo","Explora los programas disponibles para elegir tu siguiente curso.","book",schoolButton("Explorar cursos",'data-view="catalog"'));
      return `${lead}${updates(list,work)}`;
    }
    function studentCourses(list){
      if(!list.length)return studentEmpty("Elige tu primer curso","Explora las opciones de formación de Cioratoria.","book",schoolButton("Ir al catálogo",'data-view="catalog"'));
      return `<section class="class-board">${studentFilters("Buscar por curso o programa",["Para empezar","En curso","Por resolver","Completados"])}
        <div class="class-grid">${list.map((c,index)=>{
          const [label,color,cta,note]=courseState(c);
          const accessible=enabledCourse(c);
          const requested=c.approval&&!c.approved;
          const pay=!requested&&c.paid&&!c.paymentValidated&&coursePayment(c);
          const group=!accessible?"Por resolver":courseProgress(c)===100?"Completados":courseProgress(c)?"En curso":"Para empezar";
          const unit=c.lessons[progressCount(c)];
          const id=escapeHtml(c.id),title=escapeHtml(c.title),next=accessible&&unit;
          const open=accessible?`data-course="${id}"`:`data-access="${id}"`;
          const badge=["mic","book","chat","award"][index%4];
          const shortcut=(key,icon,text)=>`<button data-course="${id}" data-room="${key}" aria-label="${text} · ${title}">${acIcon(icon,17)}${text}</button>`;
          return `<article class="class-tile theme-${index%4}" data-study="${group}">
            <button class="class-cover" ${open} aria-label="${accessible?"Abrir curso":"Ver requisitos"} · ${title}">
              ${acWaves(true)}<span>${escapeHtml(c.category||"Cioratoria")}</span><strong>${title}</strong>
              <i aria-hidden="true">${acIcon(badge,29)}</i>
            </button>
            <div class="class-body">${pill(label,color)}
              ${next?`<small>Lección ${progressCount(c)+1} de ${c.lessons.length}</small><p>${escapeHtml(unit)}</p>`:`<p>${escapeHtml(pay?(correction(pay)||note):note)}</p>`}
              ${accessible?`<div class="class-meter" role="progressbar" aria-label="Progreso del curso" aria-valuenow="${courseProgress(c)}"><span><i style="width:${courseProgress(c)}%"></i></span>${courseProgress(c)}%</div>`:""}
            </div>
            <div class="class-links">${accessible?`${shortcut("lessons","book",courseProgress(c)===100?"Repasar":courseProgress(c)?"Continuar":"Empezar")}${shortcut("work","file","Entregas")}${shortcut("forum","chat","Foro")}`:`${cta?courseLink(c,cta,true):""}${pay?supportButton(pay):""}${schoolButton("Ver requisitos",open)}`}</div>
            </article>`;
        }).join("")}</div></section>`;
    }
    function studentWork(work){
      if(!work.length)return studentEmpty("Aún no hay entregas","Cuando llegues a una lección con una actividad escrita, aparecerá aquí.","file",visitSchool("courses","Ver mis cursos"));
const groups=["Por corregir","Por entregar","En revisión","Aprobada","Con comentarios"];
      return `<section class="desk-box">${studentFilters("Buscar actividad o curso",groups)}
        <div class="school-stack">${groups.map(g=>work.filter(w=>w.label===g).map(({c,i,title,answer,label})=>`<article class="school-work" data-study="${label}">
          <div class="ops-next"><span class="school-context">${escapeHtml(c.title)} · Lección ${i+1}</span>${pill(label,answer?.result==="revise"?"amber":answer?.feedback?"green":answer?"amber":"blue")}</div>
          <h3>${escapeHtml(title)}</h3><p>${escapeHtml(lessonQuestion(c,i))}</p>
          ${answer?`<details><summary>Mi respuesta · ${escapeHtml(answer.date)}</summary><p>${escapeHtml(answer.body)}</p></details>`:""}
          ${answer?.feedback?`<div class="school-feedback">${acIcon("chat",19)}${textCell("Evaluación del equipo",gradeText(answer))}</div>`:""}
          ${enabledCourse(c)?courseLink(c,answer?.result==="revise"?"Corregir entrega":answer?"Ver lección":"Resolver actividad",!answer,i):visitSchool("courses","Ver acceso")}</article>`).join("")).join("")}</div>
        </section>`;
    }


    function validationLabel(v){
      if(!v)return pill("Pendiente","amber");
      if(v.status===confirmed)return pill("Validado","green");
      if(isIssue(v))return pill(v.status===needsInfo?"Por corregir":"No aprobado","red");
      return v.studentReply?pill("En revisión"):pill("Pendiente","amber");
    }
    function validationPanelForUser(v,title){
      const pay=v.type==="Pago";
      const help=correction(v)||(v.status===confirmed?"Validación registrada por Cioratoria.":v.studentReply?"Tu referencia está en revisión.":pay?"Envía la referencia para que el equipo confirme tu pago.":"El equipo debe comprobar tu identidad para emitir tus certificados.");
      return `<div class="school-verify"><div class="ops-next"><div class="school-icon-title">${acIcon(pay?"card":"people",20)}<h3>${escapeHtml(title)}</h3></div>${validationLabel(v)}</div><p>${escapeHtml(help)}</p>${supportButton(v)}</div>`;
    }
    function courseAccess(c){
      if(!student()||!c)return;
      const [status,,,note]=courseState(c);
      const waiting=c.approval&&!c.approved;
      const d=acDialog("Requisitos de acceso","ac-form-dialog ops-dialog student-access",`
        ${acRequestHeader("Mis cursos · "+status,c.title,note||c.access)}
        <div class="ac-fields">${c.approval?textCell("Inscripción",waiting?status:"Aprobada"):""}
          ${c.paid?(waiting?textCell("Pago","Se revisará al aprobar la inscripción."):validationPanelForUser(coursePayment(c),"Pago del curso")):""}
          ${textCell("Certificado","Para emitirlo debes completar el curso y tener la identidad validada.")}</div>
        <div class="ac-form-actions"><button class="ac-btn ac-secondary" data-ac-close>Cerrar</button></div>`);
      d.querySelector("[data-reference]")?.addEventListener("click",()=>{d.close();sendReference(coursePayment(c).id)});
    }
    function sendReference(id){
      const v=state.validations.find(x=>x.id===id&&x.userId===learnerKey);
      if(!student()||!v||v.status===confirmed||(v.applicationId&&v.applicationId!==acOwnRequest()?.id))return;
      if(isIssue(v)&&acOwnRequest()&&accreditationChecks(acOwnRequest()).includes(v))return openAcRequest();
      const pay=v.type==="Pago";
      const d=acDialog("Referencia de verificación","ac-form-dialog ops-dialog",`
        ${acRequestHeader(pay?(v.applicationId?"Pago de acreditación":"Pago del curso"):"Verificación de identidad",pay?v.detail:state.profile.name,"El equipo de Cioratoria revisa el soporte por separado. Usa solo datos de prueba en esta simulación.")}
        <form><div class="ac-fields">${correction(v)?textCell("Mensaje de Cioratoria",correction(v)):""}
         ${v.studentReply?textCell("Tu última respuesta",v.studentReply.message):""}
         <label>${pay?"Referencia del comprobante":"Referencia o respuesta para el equipo"}<textarea class="ac-input" rows="3" maxlength="400" required name="note" placeholder="${pay?"Ej. Comprobante de prueba REF-152":"Ej. Presenté el documento de prueba en la reunión"}"></textarea></label>
         <small>No incluyas números de identificación ni datos bancarios reales.</small></div>
         <div class="ac-form-actions"><button class="ac-btn ac-secondary" type="button" data-ac-close>Cancelar</button><button class="ac-btn">Enviar a revisión</button></div></form>`);
      const form=d.querySelector("form"),field=form.elements.note;
      field.oninput=()=>field.setCustomValidity("");
      form.onsubmit=e=>{
        e.preventDefault();const message=field.value.trim();
        if(!message){field.setCustomValidity("Escribe una referencia.");field.reportValidity();return}
        if(!student()||v.status===confirmed||!state.validations.includes(v))return;
        const old=structuredClone(state);
        v.studentReply={message,date:new Date().toLocaleString("es-CO")};
        v.status="Pendiente";
const req=acOwnRequest();if(req&&accreditationChecks(req).includes(v)){trackCase(req,"Referencia recibida · "+v.type);updateApplicant(req)}
        try{saveState()}catch{state=old;alert("No se pudo guardar tu respuesta. Inténtalo de nuevo.");return}
        d.close();render();toast("Referencia enviada a Cioratoria.");
      };
    }
    function studentCertificates(list){
      const saved=state.certificates.slice().reverse();
      const pending=list.filter(c=>!certificateFor(c));
      const identity=myIdentity();
      return `<section class="desk-box school-proof">${validationPanelForUser(identity,"Verificación de identidad")}</section>
       <section class="desk-box">${studentHeading("Mis certificados",pill(saved.length===1?"1 emitido":saved.length+" emitidos"))}
        ${!saved.length&&!pending.length?emptyPanel("Sin cursos todavía","Al comenzar un curso podrás consultar aquí sus requisitos.","medal"):""}
        <div class="school-stack">
        ${saved.map(x=>`<article class="school-issued"><span class="ops-icon">${acIcon("medal",26)}</span>${textCell(x.course,x.issued+" · "+x.id)}${schoolButton("Ver certificado",`data-document="${escapeHtml(x.id)}"`,"eye")}</article>`).join("")}
        ${pending.sort((a,b)=>Number(isCertificateEligible(b))-Number(isCertificateEligible(a))).map(c=>{
          const paid=!c.paid||c.paymentValidated,access=!c.approval||c.approved,ready=enabledCourse(c)&&isCertificateEligible(c);
          const req=[...(c.graded?[["Actividades aprobadas",evaluationReady(c)]]:[]),["Identidad",state.identityValidated],...(c.approval?[["Inscripción",access]]:[]),...(c.paid?[["Pago",paid]]:[]),["Avance "+courseProgress(c)+"%",courseProgress(c)===100]];
          return `<article class="school-work"><div class="ops-next"><h3>${escapeHtml(c.title)}</h3>${pill(ready?"Listo para emitir":"En proceso",ready?"green":"blue")}</div>
            <div class="school-checks">${req.map(([title,done])=>`<span class="${done?"done":""}">${acIcon(done?"check":"clock",16)}${title}<span class="school-a11y">${done?" cumplido":" pendiente"}</span></span>`).join("")}</div>
            ${ready?schoolButton("Emitir certificado",`data-action="issue-certificate" data-course="${escapeHtml(c.id)}"`,"medal","primary"):!access?visitSchool("courses","Ver inscripción"):!paid?validationPanelForUser(coursePayment(c),"Pago de curso"):courseProgress(c)<100?courseLink(c,courseProgress(c)?"Continuar curso":"Ver curso"):!evaluationReady(c)?courseLink(c,"Consultar evaluaciones"):"<p>Falta la validación de tu identidad.</p>"}
          </article>`;
        }).join("")}</div></section>`;
    }
    function viewCertificate(x){
      if(!x||!student())return;
      const d=acDialog("Certificado de finalización","cert-dialog",`<div class="paper"><img src="cioratoria-logo-mejorado.png" alt="Cioratoria"><div>${acIcon("award",45)}</div><h2>Certificado de finalización</h2><p>Cioratoria certifica que</p><h3>${escapeHtml(x.name)}</h3><p>completó el 100 % del curso</p><h3>${escapeHtml(x.course)}</h3><p>${escapeHtml(x.issued)} · ${escapeHtml(x.id)}</p><small>Documento de demostración</small></div>
        <div class="ac-form-actions"><button class="ac-btn ac-secondary" data-ac-close>Cerrar</button><button class="ac-btn" data-print>Imprimir o guardar PDF</button></div>`);
      d.querySelector("[data-print]").onclick=()=>window.print();
    }

    function accreditationGuide(compact=false){
      const guide=`<div class="guide-intro">
        <div><h2>¿Qué es la acreditación de orador?</h2>
        <p>Es el reconocimiento que otorga Cioratoria tras revisar tu trayectoria y evaluar cómo te comunicas ante un público. Puedes solicitarlo si ya has impartido charlas, talleres o conferencias.</p></div>
        <figure>${mark()}</figure>
      </div>
      <h3>¿Para qué te sirve?</h3>
      <div class="guide-benefits">
        <div>${acIcon("award",20)}<strong>Respaldar tu experiencia</strong><p>Recibes un sello y un código de acreditación que identifican tu perfil de orador.</p></div>
        <div>${acIcon("chart",20)}<strong>Mostrar tus fortalezas</strong><p>Tu perfil reúne las calificaciones, habilidades y logros que el equipo te asigna.</p></div>
        <div>${acIcon("mic",20)}<strong>Recibir solicitudes</strong><p>Si tu ficha aparece en el directorio, los organizadores pueden solicitar una conferencia por WhatsApp.</p></div>
      </div>
      <details><summary>¿Cómo se evalúa mi solicitud?</summary><ol>
        <li>Envía tu hoja de vida, describe tus participaciones y comparte un video o solicita una entrevista virtual.</li>
        <li>El equipo verifica manualmente tu identidad y el pago. Después revisa tu trayectoria y evalúa tu video o entrevista.</li>
        <li>Consulta aquí la decisión o las correcciones que te pidan. Completar los cuatro requisitos permite pasar a la decisión final.</li>
      </ol></details>
      <details><summary>¿Es lo mismo que un certificado de curso?</summary><p>Un certificado acredita que completaste un curso. La acreditación de orador respalda tu experiencia ante el público y requiere una solicitud independiente.</p></details>
      <details><summary>¿Mi perfil se publica automáticamente?</summary><p>No. El equipo debe completar tu evaluación y habilitar tu ficha. En «Mi perfil», activa «Acreditación y habilidades» para permitir que aparezca en el directorio. Allí también decides si compartes tu semblanza, temas y eventos.</p></details>`;
      return compact?`<details class="desk-box ac-guide"><summary>Acerca de la acreditación y el directorio</summary>${guide}</details>`:`<section class="desk-box ac-guide">${guide}</section>`;
    }
    function trackCase(a,title,detail=""){
      if(!a)return;
      a.trail??=[{title:"Solicitud recibida",date:a.date||"",detail:""}];
      a.trail.push({title,detail,date:new Date().toLocaleString("es-CO",{dateStyle:"medium",timeStyle:"short"})});
if(state.authenticated)news(isStaff()?"learner":"admin","Acreditación",title,isStaff()?"Consulta el estado de tu solicitud.":a.name,applicantKey(a));
    }
    function caseTrail(a){
      const events=a?.trail||[{title:"Solicitud recibida",date:a?.date}];
      return `<details class="case-trail"><summary>Historial de la solicitud · ${events.length}</summary><ol>${events.slice().reverse().map(e=>`<li><small>${escapeHtml(e.date)}</small><strong>${escapeHtml(e.title)}</strong>${e.detail?`<p>${escapeHtml(e.detail)}</p>`:""}</li>`).join("")}</ol></details>`;
    }
    function processLine(a){
      const checks=requirements(a),stage=!prerequisitesConfirmed(a)?1:checks.every(r=>r.status===confirmed)?3:2;
      return `<div class="case-path" aria-label="Etapas de la solicitud">${["Solicitud enviada","Identidad y pago","Trayectoria y experiencia","Decisión final"].map((x,i)=>`<div class="${i<stage?"past":i===stage?"present":""}" ${i===stage?'aria-current="step"':""}><b>${i<stage?"✓":i+1}</b><span>${x}</span></div>`).join("")}</div>`;
    }
    function interviewBox(a,staff=false){
      if(a.mode!=="call"||a.video||requirements(a)[3].status===confirmed)return "";
      const meeting=a.meeting;
      if(!meeting&&!staff)return "";
      return `<section class="meeting-box"><div><strong>${meeting?(meeting.confirmed?"Entrevista confirmada":meeting.change?"Cambio de horario solicitado":"Propuesta de entrevista"):"Entrevista virtual"}</strong>
      <p>${escapeHtml(meeting?.slot||a.availability||"Disponibilidad por confirmar")}</p>
      ${meeting?.change?`<p>${escapeHtml(meeting.change)}</p>`:""}
      ${meeting?.url&&safeMaterial(meeting.url)?`<a target="_blank" rel="noopener noreferrer" href="${escapeHtml(safeMaterial(meeting.url))}">Abrir sala virtual ↗</a>`:""}</div>
      <div class="ops-actions">${staff?toolButton(meeting?"Reprogramar":"Proponer horario","schedule",a.id,"calendar"):meeting.change?"":`${meeting.confirmed?"":'<button class="ops-btn primary" data-slot="accept">Confirmar asistencia</button>'}<button class="ops-btn" data-slot="change">Pedir otro horario</button>`}</div></section>`;
    }
    function scheduleInterview(a){
      if(!isStaff()||!a||a.mode!=="call")return;
      const d=acDialog("Programar entrevista","ops-dialog ac-form-dialog",`${acRequestHeader("Entrevista virtual",a.name,a.meeting?.change||a.availability||"Horario por coordinar")}
        <form><div class="ac-fields"><label>Fecha y hora del encuentro<input name="time" type="datetime-local" class="ac-input" required></label>
        <label>Zona horaria<select class="ac-input" name="zone"><option value="-05:00">Bogotá · UTC−5</option><option value="-04:00">La Paz · UTC−4</option><option value="+00:00">UTC</option></select></label>
        <label>Enlace de la sala (opcional)<input class="ac-input" type="url" name="url" value="${escapeHtml(a.meeting?.url||"")}" placeholder="https://…"></label>
        <small>La propuesta aparecerá en Mi acreditación. No se enviarán correos.</small></div>
        <div class="ac-form-actions"><button type="button" class="ac-btn ac-secondary" data-ac-close>Cancelar</button><button class="ac-btn">Guardar propuesta</button></div></form>`);
      const f=d.querySelector("form");
      f.oninput=e=>e.target.setCustomValidity("");
      f.onsubmit=e=>{
        e.preventDefault();if(!isStaff()||!state.applications.includes(a))return;
        const {time,zone,url}=f.elements;
        const when=new Date(time.value+zone.value);
        if(!(when.getTime()>Date.now())){time.setCustomValidity("Elige una fecha y hora futuras.");return time.reportValidity()}
        if(url.value&&!safeMaterial(url.value)){url.setCustomValidity("Usa un enlace HTTPS.");return url.reportValidity()}
        const slot=time.value.split("T")[0].split("-").reverse().join("/")+" · "+time.value.split("T")[1]+" · "+zone.selectedOptions[0].textContent;
        activeFile=applicantKey(a);
        commitAdmin(()=>{a.meeting={slot,url:url.value.trim()};trackCase(a,"Horario propuesto",slot)},"Horario guardado.",d);
      }
    }
    function respondSlot(change){
      const a=acOwnRequest();if(!student()||!a?.meeting)return;
      const m=a.meeting;
      function confirmSlot(note,d){
        if(!student()||a!==acOwnRequest()||a.meeting!==m)return;
        const old=structuredClone(state);
        m.change=note;m.confirmed=!note;
        trackCase(a,note?"Cambio de horario solicitado":"Asistencia confirmada",note||m.slot);
        try{saveState()}catch{state=old;return toast("No se pudo guardar tu respuesta.")}
        d?.close();render();toast("Respuesta guardada.");
      }
      if(!change)return confirmSlot("");
      const d=acDialog("Cambio de horario","ac-form-dialog",`<form><div class="ac-fields"><h2>Propón otro horario</h2><label>Disponibilidad y zona horaria<textarea class="ac-input" required maxlength="180"></textarea></label></div><div class="ac-form-actions"><button class="ac-btn">Solicitar cambio</button></div></form>`);
      d.querySelector("form").onsubmit=e=>{e.preventDefault();const note=d.querySelector("textarea").value.trim();if(note)confirmSlot(note,d)};
    }
    function caseQueue(){
      const apps=state.applications;
      return `<div class="desk-stats case-queue">${[["Solicitud","Abiertas","file",apps.filter(a=>a.status!==notApproved)],["Por corregir","Por corregir","edit",apps.filter(a=>requirements(a).some(r=>r.status===needsInfo))],["Entrevistas","Entrevistas","calendar",apps.filter(a=>a.mode==="call"&&!a.video&&requirements(a)[3].status!==confirmed)],["Listos para acreditar","Decisión final","award",apps.filter(a=>requirements(a).every(r=>r.status===confirmed))]].map(([key,title,icon,list])=>`<button data-slice="${key}" aria-pressed="${deskStatus===key}"><span>${acIcon(icon,20)}<strong>${list.length}</strong></span>${title}</button>`).join("")}</div>`;
    }
    function profileTools(form,admin){
      if(admin)return;
      const tags=form.querySelector(".topic-list"),topics=form.elements.topics,events=form.elements.events;
      const paint=()=>{
        const values=[...new Set(topics.value.split(",").map(t=>t.trim()).filter(Boolean))];
        tags.innerHTML=values.map((t,i)=>`<button type="button" data-chip="${i}" aria-label="Quitar ${escapeHtml(t)}">${escapeHtml(t)} ×</button>`).join("");
        tags.onclick=e=>{const b=e.target.closest("[data-chip]");if(!b)return;values.splice(Number(b.dataset.chip),1);topics.value=values.join(", ");topics.dispatchEvent(new Event("input",{bubbles:true}))};
        const n=events.value.split("\n").filter(x=>x.trim()).length;
        form.querySelector(".career-count").textContent=n===1?"1 evento registrado":n+" eventos registrados";
      };
      form.addEventListener("input",paint);paint();
      form.querySelector("[data-new-event]").onclick=()=>{
        const d=acDialog("Añadir evento","ac-form-dialog",`<form><div class="ac-fields"><h2>Añadir evento</h2>
        <label>Nombre del evento<input required class="ac-input" maxlength="110" name="title"></label>
        <label>Participación<input required class="ac-input" name="role" maxlength="80" placeholder="Ponente, moderación, taller…"></label>
        <label>Ciudad, país o modalidad<input class="ac-input" name="place" maxlength="65"></label>
        <label>Año<input type="number" class="ac-input" name="year" min="1900" max="${new Date().getFullYear()}" required></label></div>
        <div class="ac-form-actions"><button class="ac-btn ac-secondary" type="button" data-ac-close>Cancelar</button><button class="ac-btn">Añadir al perfil</button></div></form>`);
        d.querySelector("form").onsubmit=e=>{
          e.preventDefault();const data=new FormData(e.target);
          if(!data.get("title").trim()||!data.get("role").trim())return toast("Indica el evento y tu participación.");
          const line=["title","role","place","year"].map(k=>data.get(k).trim()).filter(Boolean).join(" · ");
          events.value=[events.value.trim(),line].filter(Boolean).join("\n");
          d.close();events.dispatchEvent(new Event("input",{bubbles:true}));events.focus()
        };
      };
    }
    function personalAccreditation(){
      const a=acOwnRequest(),own=state.approvedSpeakers.find(p=>p.own);
      if(own&&state.accreditationRequest==="Acreditada"){
        const listed=listedSpeakers().find(p=>p.id===own.id);
        const card=own.publicCard;
        const visibility=listed?"Visible en el directorio":!state.profile.visible.accreditation?"Oculto por tu configuración":"Pendiente de publicación";
        return `<section class="desk-box school-credential">
          <div class="ac-person ac-${tone(own)}"><div class="ac-cover">${cover(own)}${acWaves(true)}${acPortrait({...own,photo:state.profile.photo})}</div></div>
          <div class="school-credential-body">${pill("Acreditación otorgada","green")}<h2>${escapeHtml(state.profile.name)}</h2>
            <p>${escapeHtml([own.accreditationId||"CI-DEMO-004",own.decision?.date||state.acApproved?.approvedAt].filter(Boolean).join(" · "))}</p>
            ${card?`<p>${escapeHtml([card.role,card.city].filter(Boolean).join(" · "))}</p>`:""}
            <p>${escapeHtml(visibility)}</p><button class="ops-btn" data-view="profile">Editar mi perfil</button><div class="ops-actions">${listed?schoolButton("Ver ficha pública",`data-demo-speaker="${escapeHtml(own.id)}"`,"eye","primary"):""}${schoolButton("Ver acreditación",'data-action="show-accreditation-form"',"award")}</div></div></section>
${state.acApproved?caseTrail(state.acApproved):""}          <section class="desk-box school-chart">${renderRatingPanel(state.speakerScores[own.id]||state.profile.ratings,true)}</section>${design().assigned[own.id]?.length?`<section class="desk-box school-badges">${badgeShelf(own.id)}</section>`:""}${accreditationGuide(true)}`;
      }
      const identity=myIdentity();
      const checks=a?requirements(a):[
        {title:"Identidad",icon:"people",status:identity.status,record:identity,detail:"Cioratoria contrasta tu documento con los datos del perfil."},
        {title:"Pago de acreditación",icon:"card",detail:"El equipo comprueba el pago de la acreditación por separado."},
        {title:"Hoja de vida",icon:"file",detail:"Prepara un PDF, DOC o DOCX con tu formación y trayectoria."},
        {title:"Video o entrevista",icon:"video",detail:"Comparte un enlace a tu video o indica tu disponibilidad para una reunión."}
      ];
      const count=checks.filter(r=>r.status===confirmed).length;
      const needs=a&&[needsInfo,notApproved].includes(a.status);
      const headline=!a?"Prepara tu solicitud":needs?"Revisa las observaciones":count===4?"En espera de la decisión final":"Seguimiento de tu solicitud";
      const caption=!a?"Empieza con tu hoja de vida y elige entre video o entrevista. Aquí podrás seguir la revisión de los cuatro requisitos.":needs?"Actualiza la información señalada y vuelve a enviar tu solicitud.":count===4?"El equipo ya verificó los cuatro requisitos. Aquí aparecerá su decisión.":"El equipo comprueba tu identidad y el pago antes de evaluar tu trayectoria y experiencia.";
      return `${a?"":`<section class="ac-launch"><div><strong>Convierte tu experiencia en un perfil acreditado</strong><p>Prepara tu hoja de vida y un video o elige una entrevista. El equipo revisará tu solicitud personalmente.</p></div>${schoolButton("Empezar solicitud",'data-action="show-accreditation-form"',"right","primary")}</section>${accreditationGuide()}`}<section class="desk-box school-case"><div class="ops-next">${pill(a?.status||"Sin iniciar",needs?"red":"blue")}<span class="school-context">${a?.date?"Solicitud del "+escapeHtml(a.date):"Para oradores"}</span></div>
        <h2>${headline}</h2><p>${caption}</p>
${a?processLine(a)+interviewBox(a):""}
        <div class="school-progress"><div><strong>${count} de 4 requisitos validados</strong><span>${count*25}%</span></div><div class="ops-track"><i style="width:${count*25}%"></i></div></div>
        ${checks.map((r,index)=>{
          const issue=isIssue(r.record),done=r.status===confirmed;
          const label=done?"Validado":issue?r.status===needsInfo?"Por corregir":"No aprobado":!a?"Por presentar":index>=2&&!prerequisitesConfirmed(a)?"En espera":"En revisión";
          const detail=issue?correction(r.record):done?"Verificado por Cioratoria":r.detail;
          if(a&&!needs&&index===0&&!done&&!r.record.studentReply)return studentLine("people",r.title,"Si ya presentaste tu identificación al equipo, registra la referencia de la revisión.",schoolButton("Enviar referencia",`data-reference="${escapeHtml(r.record.id)}"`,"file"));if(a&&!needs&&r.record?.applicationId&&r.record.type==="Pago"&&!done&&!r.record.studentReply)return studentLine("card",r.title,"Falta la referencia del comprobante.",schoolButton("Añadir referencia",`data-reference="${escapeHtml(r.record.id)}"`,"file"));return studentLine(done?"check":r.icon,r.title,detail,pill(label,done?"green":issue?"red":!a?"blue":"amber"),issue?"urgent":done?"success":"");
        }).join("")}
        ${needs&&a.feedback&&!checks.some(r=>isIssue(r.record))?textCell("Comentario del equipo",a.feedback):""}
        <div class="ops-final">${schoolButton(!a?"Solicitar acreditación":needs?"Corregir y reenviar":"Ver solicitud enviada",'data-action="show-accreditation-form"',"file","primary")}</div>${a?caseTrail(a):""}</section>${a?accreditationGuide(true):""}`;
    }
    function learnerEvents(){return sortedEvents().filter(e=>e.forStudents===true)}
    function studentAgenda(){
      const events=learnerEvents();
      if(!events.length)return studentEmpty("No hay eventos publicados","Aquí aparecerán los encuentros que Cioratoria comparta con el aula.","calendar",visitSchool("overview","Volver al resumen"));
      const stages=["Próximos","Pasados","Cancelados"];
      return `<section class="desk-box"><details class="month-box"><summary>Calendario mensual</summary><div data-calendar></div></details>${studentFilters("Buscar por evento o lugar",["Mis inscripciones",...stages])}
      ${stages.map(stage=>{
        const items=events.filter(e=>eventStage(e)===stage);
        if(stage==="Pasados")items.reverse();
        return items.map(e=>{
          const date=new Date(e.date+"T12:00:00");
return eventCard(e,false);


        }).join("");
      }).join("")}</section>`;
    }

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
                  <input id="auth-password" name="password" type="password" autocomplete="@PASSWORD_AUTOCOMPLETE@" minlength="8" maxlength="128" required placeholder="Escribe tu contraseña">
                  <button type="button" class="auth-password-toggle" data-toggle-password aria-label="Mostrar contraseña">Mostrar</button>
                </div>
              </div>
              <small class="local-notice">${authLab?"Emulador de Firebase · Usa datos ficticios.":"Acceso local de prueba. Usa un correo y una contraseña ficticios."}</small><div class="login-warning" role="alert"></div>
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

    function courseImage(course) {
      const images = {
        intro: "practica-ensayo-640.webp",
        mentoria: "oratoria-taller.webp",
        certificacion: "formacion-taller-640.webp"
      };
      return "https://cioratoria.ingenia-bpm-9224.chatgpt.site/assets/" + (images[course.id] || "formacion-taller-640.webp");
    }
    function courseProgressForView(course) {
      return state.authenticated && state.role === "learner" ? courseProgress(course) : 0;
    }
    function courseCard(course) {
      if(course.id==="mision") return missionFeature();
      const progress = courseProgressForView(course);
      const studentState=student()?courseState(course):null;
      const status = studentState?studentState[0]:progress === 100 ? "Completado" : progress > 0 ? "En curso" : course.approval&&!course.approved ? (course.requested?"En revisión":"Con aprobación") : "Disponible";
      const accessIcon = course.approval ? "file" : course.paid ? "award" : "check";
      const buttonText = !studentState?"Ver programa":studentState[2]||"Ver requisitos";
      const search = [course.title,course.category,course.description,course.access].join(" ");
      return `<article class="cu-card" data-course-search="${escapeHtml(search)}">
        <div class="cu-card-image"><img src="${courseImage(course)}" alt="" loading="lazy">
          <span class="cu-card-status ${progress > 0 ? "started" : ""}">${status}</span>
          <span class="cu-card-mark">CIORATORIA · AULA</span>
        </div>
        <div class="cu-card-body">
          <div class="cu-card-meta"><span>${escapeHtml(course.category)}</span><span>${course.lessons.length} lecciones</span></div>
          <h3>${escapeHtml(course.title)}</h3><p>${escapeHtml(course.description)}</p>
          <div class="cu-access">${acIcon(accessIcon,18)}<span>${escapeHtml(course.access)}</span></div>
          ${progress ? `<div class="cu-progress-label"><span>Tu avance</span><strong>${progress}%</strong></div><div class="cu-track"><span style="width:${progress}%"></span></div>` : ""}
          <button class="cu-card-button" ${studentState&&!studentState[2]?"data-access":"data-course"}="${escapeHtml(course.id)}">${buttonText} ${acIcon("right",18)}</button>
        </div>
      </article>`;
    }
    function renderCatalog() {
      const personal = state.authenticated && state.role === "learner";
      const inProgress = personal ? state.courses.find(course => enabledCourse(course)&&courseProgress(course) > 0 && courseProgress(course) < 100) : null;
      const completed = personal ? state.courses.filter(course => courseProgress(course) === 100).length : 0;
      const totalLessons = state.courses.reduce((sum, course) => sum + course.lessons.length, 0);
      const visibleCourses = state.courses.filter(course => !personal || currentFilter === "Todos" || (currentFilter === "En curso" ? courseProgressForView(course) > 0 && courseProgressForView(course) < 100 : currentFilter === "Completados" ? courseProgressForView(course) === 100 : courseProgressForView(course) === 0));
      return `<div class="cu-page">${personal?"":`<header class="cu-banner">
          ${acWaves()}
          <div class="cu-banner-copy"><span class="cu-kicker">Formación Cioratoria</span><h1>Aprende a hablar <span>en público</span></h1>
            <p>Encuentra cursos, mentorías y talleres para preparar tu próxima presentación.</p>
            <button class="cu-main-button" data-scroll-courses>Explorar cursos ${acIcon("down",19)}</button>
          </div>
          <div class="cu-banner-art" aria-hidden="true"><div class="cu-orbit"><span>${acIcon("mic",66)}</span></div><p></p></div>
        </header>
        <div class="cu-stats"><div>${acIcon("file",24)}<span><strong>${state.courses.length.toString().padStart(2,"0")}</strong>Programas</span></div>
          <div>${acIcon("play",25)}<span><strong>${totalLessons}</strong>Sesiones y lecciones</span></div>
          <div>${acIcon("award",26)}<span><strong>${personal ? completed : "20 h"}</strong>${personal ? "Completados" : "Misión Oratoria"}</span></div></div>
        `}${inProgress ? `<section class="cu-resume">
          <img src="${courseImage(inProgress)}" alt="" loading="lazy">
          <div><span>Continúa donde quedaste</span><h2>${escapeHtml(inProgress.title)}</h2>
            <div class="cu-progress-label"><span>${progressCount(inProgress)} de ${inProgress.lessons.length} lecciones</span><strong>${courseProgress(inProgress)}%</strong></div>
            <div class="cu-track"><span style="width:${courseProgress(inProgress)}%"></span></div>
          </div><button class="cu-main-button cu-outline" data-course="${escapeHtml(inProgress.id)}">Retomar curso ${acIcon("right",17)}</button></section>` : ""}
        <section id="cu-courses" class="cu-catalog" aria-labelledby="cu-catalog-title">
          <div class="cu-catalog-head"><div><span class="cu-section-kicker">Explora el aula</span><h2 id="cu-catalog-title">Elige tu próximo curso</h2>
            <p>Encuentra una ruta de aprendizaje para tu etapa como orador.</p></div><div class="cu-count" id="cu-count" aria-live="polite"></div></div>
          <div class="cu-toolbar"><div class="cu-filters" role="group" aria-label="Filtrar cursos por avance">
            ${(personal?["Todos","En curso","Por comenzar","Completados"]:["Todos"]).map(filter => `<button class="cu-filter ${currentFilter === filter ? "selected" : ""}" data-filter="${filter}" aria-pressed="${currentFilter === filter}">${filter}</button>`).join("")}
            </div><label class="cu-search">${acIcon("search",19)}<input id="cu-search" type="search" value="${escapeHtml(courseQuery)}" placeholder="Buscar cursos" aria-label="Buscar cursos"></label>
          </div>
          <div class="cu-grid">${visibleCourses.map(courseCard).join("")}</div>
          <div class="cu-empty" hidden>${acIcon("search",28)}<h3>No hay cursos en esta búsqueda</h3><p>Prueba con otro nombre o cambia el filtro.</p>
            <button class="cu-main-button cu-outline" data-clear-course-search>Limpiar búsqueda</button></div>
        </section>
      </div>`;
    }
    function updateCourseCatalog() {
      const catalog = document.getElementById("cu-courses");
      if (!catalog) return;
      const fold = value => value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
      const terms = fold(courseQuery).split(/\s+/);
      let count = 0;
      catalog.querySelectorAll(".cu-card").forEach(card => {
        const searchable = fold(card.dataset.courseSearch || "");
        card.hidden = !terms.every(term => searchable.includes(term));
        if (!card.hidden) count++;
      });
      catalog.querySelector("#cu-count").textContent = count === 1 ? "1 curso" : count + " cursos";
      catalog.querySelector(".cu-empty").hidden = count > 0;
    }
    function bindCourseCatalog() {
      const search = document.getElementById("cu-search");
      if (!search) return;
      search.addEventListener("input", () => { courseQuery = search.value; updateCourseCatalog(); });
      document.querySelector("[data-scroll-courses]")?.addEventListener("click", () => {
        document.getElementById("cu-courses")?.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
      });
      document.querySelector("[data-clear-course-search]")?.addEventListener("click", () => {
        search.value = "";
        courseQuery = "";
        currentFilter = "Todos";
        render();
        document.getElementById("cu-search")?.focus();
      });
      updateCourseCatalog();
    }



    function buildCourse(course,asTemplate=false){
      if(!isStaff()||course?.id==="mision"&&!asTemplate)return;
      const draft=course?.draft===true;
      const editing=!!course&&!draft&&!asTemplate;
      const title=editing?"Editar curso":draft?"Continuar borrador":asTemplate?"Crear a partir de otro curso":"Crear curso";
      const locked=editing&&(courseProgress(course)>0||submissions(course).length>0||!!certificateFor(course));
      const accessTypes=["Acceso abierto","Requiere aprobación","Pago requerido","Aprobación y pago"];
      const categories=["Curso introductorio","Acompañamiento individual","Formación avanzada","Taller de prueba"];
      const options=(list,current)=>[...new Set([...list,current].filter(Boolean))].map(value=>`<option ${value===current?"selected":""}>${escapeHtml(value)}</option>`).join("");
      const dialog=acDialog(title,"lab ops-dialog course-editor",`
        ${acRequestHeader("Diseño del curso",title,editing?course.title:"Prepara el contenido y revisa la experiencia del estudiante antes de publicar.")}
<ol class="ops-steps"><li>Información</li><li>Lecciones</li><li>Actividades</li><li>Acceso</li><li>Vista previa</li></ol>
        <form class="lab-form" novalidate>
          <section data-stage="0">
            <label>Nombre del curso<input name="title" required maxlength="100" value="${escapeHtml(asTemplate&&course.id!=="mision"?("Copia de "+course.title).slice(0,100):course?.title)}" placeholder="Ej. Hablar con confianza"></label>
            <label>¿Qué aprenderá el grupo?<textarea name="description" rows="3" maxlength="650" required>${escapeHtml(course?.description)}</textarea></label>
            <div class="lab-pair"><label>Categoría<select name="category">${options(categories,course?.category)}</select></label>
<label>Docente o equipo<input name="teacher" maxlength="90" value="${escapeHtml(course?.teacher||teamProfile().name)}"></label></div>

          </section>
          <section data-stage="1" hidden><h3>Temario y recursos</h3>
<p>Organiza el temario por módulos. Añade una explicación, un video o un recurso para cada lección.</p>
            ${locked?"<p>Las lecciones tienen actividad registrada. Su orden y cantidad se conservan para respetar los avances.</p>":""}
            <div data-units></div>
            ${locked?"":'<button class="lab-link" type="button" data-add>＋ Añadir lección</button>'}
</section><section data-stage="2" hidden><h3>Actividades y criterios de evaluación</h3>
<p>Escribe una consigna para pedir una entrega individual. Déjala vacía si la lección es solo de estudio.</p><div data-activities></div></section>
<section data-stage="3" hidden><h3>Inscripción y certificado</h3>
<label>Acceso al curso<select name="access">${options(accessTypes,asTemplate?"Requiere aprobación":course?.access)}</select></label>
<p data-access-info></p>
<label>Evaluación para el certificado<select name="assessment" ${editing&&certificateFor(course)?"disabled":""}><option value="optional">Solo retroalimentación</option><option value="required" ${(course?.graded??!editing)?"selected":""}>Exigir actividades aprobadas</option></select></label>
<p>Siempre se exige completar el curso, verificar la identidad y validar el pago cuando corresponda.</p>
            <label>${editing?"Nuevo anuncio fijado en el foro (opcional)":"Pregunta inicial del foro (opcional)"}<textarea name="opening" rows="2" maxlength="400" placeholder="¿Qué te gustaría practicar en este curso?">${escapeHtml(course?.opening)}</textarea></label>
          </section>
          <section data-stage="4" hidden></section>
          <div class="ops-final"><button type="button" class="ops-btn" data-prev>Cancelar</button>${editing?"":'<button class="ops-btn" type="button" data-draft>Guardar borrador</button>'}<button class="ops-btn primary">Continuar</button></div>
        </form>`);
      const form=dialog.querySelector("form"),fields=form.elements;
      const units=form.querySelector("[data-units]"),back=form.querySelector("[data-prev]");
      const stages=[...form.querySelectorAll("[data-stage]")];
      let step=0;
      function updateNumbers(){
        [...units.children].forEach((el,i)=>{
          el.querySelector("strong").textContent="Lección "+(i+1);
          if(!locked){
            el.querySelector("[data-up]").disabled=i===0;
            el.querySelector("[data-delete]").disabled=units.children.length===1;
          }
        });
      }
function addUnit(name="",url="",q="",pos=-1){
        const row=document.createElement("div");
        row.className="lab-unit";
        row.innerHTML=`<div class="lab-row"><strong></strong>${locked?"":'<div><button type="button" class="ops-btn" data-up>Subir</button> <button type="button" class="ops-btn" data-delete>Quitar</button></div>'}</div>
          <label>Título<input required maxlength="140" value="${escapeHtml(name)}"></label>
          <label>Video de YouTube (opcional)<input type="url" maxlength="500" placeholder="https://youtu.be/…" value="${escapeHtml(url)}"></label>
<label>Módulo<input maxlength="90" placeholder="Ej. Fundamentos de la voz" value="${escapeHtml(course?.modules?.[pos])}"></label>
<label>Contenido de la lección<textarea rows="4" maxlength="6000" placeholder="Explica la idea principal, incluye un ejemplo y propone una práctica.">${escapeHtml(course?.notes?.[pos])}</textarea></label>
<label>Material de apoyo · enlace HTTPS (opcional)<input type="url" maxlength="600" placeholder="https://…" value="${escapeHtml(course?.resources?.[pos])}"></label>`;
row.task=document.createElement("div");row.task.className="lab-unit";
row.task.innerHTML=`<strong></strong><label>Consigna<textarea maxlength="900" rows="3" placeholder="¿Qué debe entregar el estudiante?">${escapeHtml(q)}</textarea></label><label>Criterios de evaluación<textarea rows="2" maxlength="800" placeholder="Ej. Claridad, estructura y conexión con el público">${escapeHtml(course?.criteria?.[pos])}</textarea></label>`;
        if(locked&&(units.children.length<progressCount(course)||submissions(course).some(s=>s.lesson===units.children.length))){
row.task.querySelectorAll("textarea").forEach(t=>t.readOnly=true);
row.task.insertAdjacentHTML("beforeend","<small>Actividad protegida porque ya tiene avances o entregas.</small>");
        }
        if(!locked){
          row.querySelector("[data-up]").onclick=()=>{if(row.previousElementSibling)units.insertBefore(row,row.previousElementSibling);updateNumbers()};
          row.querySelector("[data-delete]").onclick=()=>{if(units.children.length>1)row.remove();updateNumbers()};
        }
        units.append(row);updateNumbers();
      }
      if(course)course.lessons.forEach((name,i)=>addUnit(name,course.videos?.[i]||(!i&&course.youtube&&!/youtube\.com\/?$/.test(course.youtube)?course.youtube:""),lessonQuestion(course,i),i));
      else addUnit();
      form.querySelector("[data-add]")?.addEventListener("click",()=>{addUnit();units.lastElementChild.querySelector("input").focus()});
      fields.access.onchange=()=>{
        const value=fields.access.value;
        const conditions=[/aprobación/i.test(value)&&"aprobar la inscripción",/pago/i.test(value)&&"validar el pago"].filter(Boolean);
        form.querySelector("[data-access-info]").textContent=conditions.length?"Para dar acceso, el equipo deberá "+conditions.join(" y ")+".":"Los estudiantes podrán empezar al ingresar.";
      };
      fields.access.onchange();
      function read(){
const rows=[...units.children].map(row=>[...row.querySelectorAll("input,textarea"),...row.task.querySelectorAll("textarea")].map(input=>input.value.trim()));
        const access=fields.access.value;
        return {title:fields.namedItem("title").value.trim(),description:fields.description.value.trim(),category:fields.category.value,access,paid:/pago/i.test(access),approval:/aprobación/i.test(access),youtube:"",
teacher:fields.teacher.value.trim(),graded:fields.assessment.value==="required"&&rows.some(r=>r[5]),lessons:rows.map(r=>r[0]),videos:rows.map(r=>r[1]),modules:rows.map(r=>r[2]),notes:rows.map(r=>r[3]),resources:rows.map(r=>r[4]),questions:rows.map(r=>r[5]),criteria:rows.map(r=>r[5]?r[6]:"")};
      }
      function show(index){
        step=index;
        stages.forEach((stage,i)=>stage.hidden=i!==index);
        dialog.querySelectorAll(".ops-steps li").forEach((el,i)=>el.setAttribute("data-index",i+1)||el.setAttribute("aria-current",i===step?"step":"false"));
        back.textContent=index?"Atrás":"Cancelar";
form.querySelector(".primary").textContent=["Continuar","Definir actividades","Configurar acceso","Vista previa",editing?"Guardar cambios":"Publicar curso"][step];
if(index===2)form.querySelector("[data-activities]").replaceChildren(...[...units.children].map((row,i)=>{row.task.querySelector("strong").textContent=(i+1)+". "+row.querySelector("input").value;return row.task}));
if(index===3){const has=read().questions.some(Boolean);fields.assessment.parentElement.hidden=!has;}
dialog.querySelector(".ops-steps").setAttribute("aria-label","Paso "+(step+1)+" de 5");
if(index===4){
          const c=read();
          stages[4].innerHTML=`<span class="cu-section-kicker">${escapeHtml(c.category)}</span><h2>${escapeHtml(c.title)}</h2>
          <p>${escapeHtml(c.description)}</p>${pill(c.access)}
<p>${escapeHtml(c.teacher)} · ${c.lessons.length} lecciones · ${c.questions.filter(Boolean).length} actividades</p><p>${c.graded?"Se exige aprobar las entregas.":"Las notas son informativas."}</p>
          ${c.lessons.map((name,i)=>`<div class="lab-unit"><span class="module-label">${escapeHtml(c.modules[i])}</span><strong>${i+1}. ${escapeHtml(name)}</strong>
${lessonMaterial(c,i)}
            <p>${escapeHtml(c.questions[i]||"Sin entrega escrita")}</p><small>${escapeHtml(c.criteria[i])}</small></div>`).join("")}
          <h3>Foro del curso</h3><p>${escapeHtml(fields.opening.value.trim()||(editing?"Se conservarán las conversaciones del grupo.":"El grupo podrá iniciar conversaciones."))}</p>`;
        }
        dialog.querySelector(".ac-scroll").scrollTop=0;
      }
      show(0);
      form.querySelector("[data-draft]")?.addEventListener("click",()=>{
        const values=read();
        if(!values.title){show(0);fields.namedItem("title").focus();return}
        const id=draft?course.id:crypto.randomUUID();
        const entry={...values,id,draft:true,opening:fields.opening.value.trim()};
        commitAdmin(()=>{
          state.courseDrafts=[entry,...(state.courseDrafts||[]).filter(x=>x.id!==id)];
          state.adminTab="courses";deskQuery="";deskStatus="Borradores";
        },"Borrador guardado. Solo lo ve el equipo.",dialog);
      });
      back.onclick=()=>step?show(step-1):dialog.close();
      form.oninput=e=>e.target.setCustomValidity("");
      form.onsubmit=e=>{
        e.preventDefault();
        if(!dialog.open||!isStaff())return;
        for(const input of stages[step].querySelectorAll("input,textarea")){
          if(input.required&&!input.value.trim())input.setCustomValidity("Completa este campo.");
if(input.type==="url"&&input.value.trim()){
 const isVideo=input===input.closest(".lab-unit").querySelector("input[type=url]");
 if(isVideo?!videoCode(input.value):!safeMaterial(input.value))input.setCustomValidity(isVideo?"Usa el enlace a un video de YouTube.":"Usa un enlace HTTPS válido.");
}
          if(!input.reportValidity())return;
        }
if(step<4)return show(step+1);
        const next=read(),opening=fields.opening.value.trim();
        const id=editing?course.id:"course-"+Date.now();
        commitAdmin(()=>{
          state.discussions??={};
          if(editing){
            if(!next.approval){course.requested=false;course.approved=false;delete course.rejection}
            Object.assign(course,next);
            const payment=coursePayment(course);
            if(payment)payment.detail=course.title;
          }else{
            if(draft)state.courseDrafts=state.courseDrafts.filter(x=>x.id!==course.id);
            state.courses.unshift({...next,id,tone:"mint",progress:0,paymentValidated:false});
            state.discussions[id]=[];
          }
          if(opening)(state.discussions[id]??=[]).unshift({...teamMessage(opening),title:editing?"Anuncio del equipo":"Pregunta de apertura",pinned:true,replies:[]});
          state.adminTab="courses";state.activeView="admin";deskQuery=deskStatus="";currentFilter="Todos";courseQuery="";
        },editing?"Curso actualizado.":"Curso publicado en el catálogo.",dialog);
      };
    }



    function teamMessage(body){
      return {body,author:"Equipo Cioratoria",date:new Date().toLocaleString("es-CO",{dateStyle:"short",timeStyle:"short"})};
    }
    function lessonQuestion(c,i){
      return c.questions?.[i]??(c.id==="practica"?["¿Qué idea quieres que recuerde tu público y por qué?","Escribe una frase de apertura que despierte curiosidad.","Después de ensayar, ¿qué cambiarías de tu apertura?"][i]:"");
    }
    function submissions(c){
      return c.entries??=c.id==="practica"?[
        {lesson:0,author:"Camila Torres",date:"Ejemplo",body:"Quiero que el público recuerde que una pausa puede ayudar a ordenar las ideas antes de hablar.",feedback:"Prueba abrir tu charla con tres segundos de silencio y observa la reacción del público."},
        {lesson:1,author:"Daniel Mora",date:"Ejemplo",body:"¿Cuándo fue la última vez que el miedo decidió por ti?"}
      ]:[];
    }
    function videoCode(link){
      try{
        const url=new URL(link),host=url.hostname.replace(/^(www\.|m\.)/,""),parts=url.pathname.split("/");
        if(url.protocol!=="https:")return "";
        const id=host==="youtu.be"?parts[1]:host==="youtube.com"?(parts[1]==="watch"?url.searchParams.get("v"):["shorts","live","embed"].includes(parts[1])?parts[2]:""):"";
        return /^[\w-]{11}$/.test(id||"")?id:"";
      }catch{return ""}
    }
    function safeMaterial(link){try{const u=new URL(link);return u.protocol==="https:"&&!u.username&&!u.password?u.href:""}catch{return ""}}
    function lessonMaterial(c,i){
      const esc=escapeHtml,id=videoCode(c.videos?.[i]),link=safeMaterial(c.resources?.[i]);
      return `${c.notes?.[i]?`<div class="lesson-copy">${esc(c.notes[i])}</div>`:""}
      ${id?`<div class="media-unit">${insideCourse(c)?`<button type="button" data-video-code="${id}">${acIcon("play",24)} Cargar video de la lección</button>`:""}<a href="https://www.youtube.com/watch?v=${id}" rel="noopener noreferrer" target="_blank">Abrir en YouTube ↗</a></div>`:""}
      ${link?`<a class="resource-unit" href="${esc(link)}" rel="noopener noreferrer" target="_blank">${acIcon("file",18)} Material de apoyo · ${esc(new URL(link).hostname)} ↗</a>`:""}`;
    }
    function evaluationReady(c){
      return !c.graded||c.lessons.every((_,i)=>!lessonQuestion(c,i)||submissions(c).some(a=>a.own&&a.lesson===i&&a.result==="approved"));
    }
    function gradeLabel(a){return a.result==="revise"?"Por corregir":a.result==="approved"?"Aprobada":a.feedback?"Con comentarios":"En revisión"}
    function gradeText(a){return (Number.isFinite(a.score)?a.score+"/100 · ":"")+(a.feedback||"")}
    function attemptsPanel(a){
      return a.attempts?.length?`<details class="versions"><summary>Versiones anteriores (${a.attempts.length})</summary>${a.attempts.map((x,i)=>`<p><b>Versión ${i+1} · ${escapeHtml(x.date)}</b></p><p>${escapeHtml(x.body)}</p><p>${escapeHtml(gradeText(x))}</p>`).join("")}</details>`:"";
    }
    function submissionCard(a){
      return `<div class="grading-note ${a.result==="revise"?"fix":""}"><div class="lab-row"><b>Tu respuesta · Versión ${(a.attempts?.length||0)+1}</b><small>${escapeHtml(a.date)}</small></div>
      <p>${escapeHtml(a.body)}</p>${a.feedback?`<div class="grade-result"><strong>${gradeLabel(a)} ${Number.isFinite(a.score)?` · ${a.score}/100`:""}</strong><p>${escapeHtml(a.feedback)}</p><small>${escapeHtml(a.gradedBy||"Equipo Cioratoria")} ${escapeHtml(a.gradedAt)}</small></div>`:"<small>En revisión por el equipo docente</small>"}${attemptsPanel(a)}</div>`;
    }
    function answerKey(c,i){return JSON.stringify(["ci-writing",schoolKey,c.id,i,state.profile.name])}
    function answerForm(c,i,a){
      return `<form class="lab-answer" data-lesson="${i}"><label>${a?"Actualiza tu respuesta":"Tu respuesta"}<textarea rows="5" required maxlength="2400" placeholder="Escribe tu respuesta…">${escapeHtml(storagePort.session.getItem(answerKey(c,i))??a?.body??"")}</textarea></label><small>Entrega individual. El borrador se guarda en esta pestaña.</small><button class="cu-main-button">${a?"Enviar corrección":"Entregar y continuar"} ${acIcon("right",16)}</button></form>`;
    }
    function gradeForm(a,j,c){
      return `<form class="lab-unit grade-unit" data-entry="${j}"><div class="lab-row"><strong>${escapeHtml(a.author)}</strong>${pill(gradeLabel(a),a.result==="approved"?"green":a.result==="revise"?"amber":"blue")}</div>
      <small>Versión ${(a.attempts?.length||0)+1} · ${escapeHtml(a.date)}</small><p class="lab-note">${escapeHtml(a.body)}</p>${attemptsPanel(a)}
      <div class="lab-pair"><label>Nota sobre 100<input type="number" name="score" min="0" max="100" step="1" required value="${a.score??""}"></label>
      <label>Decisión<select required name="decision"><option value="">Seleccionar</option><option value="approved" ${a.result==="approved"?"selected":""}>Aprobar entrega</option>${a.own&&certificateFor(c)?"":`<option value="revise" ${a.result==="revise"?"selected":""}>Solicitar corrección</option>`}</select></label></div>
      <label>Retroalimentación<textarea name="note" rows="3" required maxlength="1200" placeholder="Explica qué hizo bien y qué puede mejorar.">${escapeHtml(a.feedback||"")}</textarea></label>
      <button class="ops-btn primary">${a.feedback?"Actualizar evaluación":"Guardar evaluación"}</button></form>`;
    }
    function lessonWork(c,i,done){
      if(!insideCourse(c)&&state.role!=="admin")return "";
      const q=lessonQuestion(c,i),url=c.videos?.[i];
      const a=insideCourse(c)&&submissions(c).find(r=>r.own&&r.lesson===i);

      if(i>done&&state.role!=="admin")return "";
return `<div class="lab-work">${lessonMaterial(c,i)}
        ${q?`<span class="cu-section-kicker">Actividad individual</span><strong>${escapeHtml(q)}</strong>${c.criteria?.[i]?`<p class="criteria"><b>Criterios de evaluación</b><br>${escapeHtml(c.criteria[i])}</p>`:""}`:""}
${a?submissionCard(a):""}
${q&&insideCourse(c)&&((!a&&i===done)||a?.result==="revise")?answerForm(c,i,a):""}</div>`;
    }
    function finishUnit(c,body){
      if(!insideCourse(c))return;
      const i=progressCount(c),previous=c.progress;
      if(i>=c.lessons.length||!!lessonQuestion(c,i)!==!!body)return;
      if(body)submissions(c).unshift({...teamMessage(body),author:state.profile.name,lesson:i,own:true});
      c.completedUnits=i+1;c.progress=Math.min(i+1===c.lessons.length?100:99,Math.round(100*(i+1)/c.lessons.length));
if(body)news("admin","Entregas","Nueva entrega",state.profile.name+" · "+c.title,c.id);
      try{saveState()}catch{if(body)c.entries.shift();c.completedUnits=i;c.progress=previous;return toast("No se pudo guardar el avance.")}
      render();document.querySelector("[data-section=lessons]")?.click();document.querySelector(".unit-box.current,.cu-lesson.current,.cu-lesson-action")?.scrollIntoView({block:"center"});
      toast(c.progress===100?evaluationReady(c)?"Curso completado. Revisa los requisitos de tu certificado.":"Lecciones completadas. Revisa tus evaluaciones en Entregas.":body?"Respuesta entregada. Continúa con la siguiente lección.":"Lección completada.");
    }
    function reviewAnswers(c,owner=""){
      if(!canModerate()||!c)return;
      const items=submissions(c).filter(e=>!owner||entryUser(e)===owner);
      const d=acDialog("Entregas","lab moderate gradebook",`${acRequestHeader("Evaluación individual",c.title,"Califica sobre 100, indica qué mejorar y decide si la entrega necesita otra versión.")}
        <div class="lab-form"><div class="grade-counts"></div><div class="lab-pair"><label>Buscar estudiante<input type="search" placeholder="Nombre del estudiante"></label><label>Mostrar<select><option>Todas las entregas (${items.length})</option><option>Pendientes de revisión</option><option>Evaluadas</option><option>Por corregir</option></select></label></div><p role="status" class="grade-empty" hidden>Sin resultados para estos filtros.</p><div class="lab-results"></div></div>`);
      const filter=d.querySelector("select"),list=d.querySelector(".lab-results");
      function paint(){
        list.innerHTML=c.lessons.map((title,i)=>{
const rows=items.map((a,j)=>a.lesson===i?gradeForm(a,j,c):"").join("");

          return rows?`<section><span class="cu-section-kicker">Lección ${i+1}</span><h3>${escapeHtml(title)}</h3><p>${escapeHtml(lessonQuestion(c,i))}</p>${c.criteria?.[i]?`<p class="criteria">${escapeHtml(c.criteria[i])}</p>`:""}${rows}</section>`:"";
        }).join("")||"<p>No hay entregas para esta selección.</p>";
      }
const finder=d.querySelector("input[type=search]");
function narrowGrades(){
 const clean=v=>v.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
 let count=0;
 list.querySelectorAll("[data-entry]").forEach(form=>{
  const a=items[form.dataset.entry],kind=a.result==="revise"?3:a.feedback?2:1;
  form.hidden=!!filter.selectedIndex&&filter.selectedIndex!==kind||!clean(a.author).includes(clean(finder.value));
  if(!form.hidden)count++;
 });
 list.querySelectorAll("section").forEach(section=>section.hidden=!section.querySelector("form:not([hidden])"));
 d.querySelector(".grade-empty").hidden=!!count||!items.length;
 d.querySelector(".grade-counts").textContent=items.filter(x=>!x.feedback).length+" por revisar · "+items.filter(x=>x.result==="revise").length+" por corregir · "+items.filter(x=>x.feedback&&x.result!=="revise").length+" evaluadas";
}
finder.oninput=narrowGrades;filter.onchange=narrowGrades;paint();narrowGrades();
      list.onsubmit=e=>{
        e.preventDefault();if(!canModerate())return;
const f=e.target,a=items[f.dataset.entry],prev=structuredClone(a),note=f.elements.note.value.trim();
if(!note)return f.elements.note.focus();
if(!submissions(c).includes(a)||!d.open)return;
a.result=f.elements.decision.value;a.score=Number(f.elements.score.value);a.feedback=note;a.gradedBy=teamProfile().name;a.gradedAt=new Date().toLocaleString("es-CO");
if(a.own)news("learner","Entregas",a.result==="revise"?"Revisa tu entrega":"Entrega aprobada",c.title+" · "+c.lessons[a.lesson],c.id);


try{saveState()}catch{for(const key of Object.keys(a))delete a[key];Object.assign(a,prev);return alert("No se pudo guardar.")}
f.outerHTML=gradeForm(a,Number(f.dataset.entry),c);narrowGrades();toast(a.result==="revise"?"Corrección solicitada.":"Evaluación guardada.");
      };
      d.addEventListener("close",()=>render(),{once:true});
    }



    function forumStats(c){
      const topics=courseTopics(c),n=topics.reduce((sum,t)=>sum+t.replies.length,0);
      return '<div class="lab-summary"><span>'+topics.length+' tema'+(topics.length===1?'':'s')+'</span><span>'+n+' respuesta'+(n===1?'':'s')+' en el foro</span></div>';
    }
    function staffForm(i){
      return `<form class="staff-post" data-target="${i}">${i==="new"?'<p>El tema también aparecerá en el tablón del curso.</p><label>Título del tema<input name="title" maxlength="100" required></label>':""}<label>${i==="new"?"Mensaje al grupo":"Responder como Equipo Cioratoria"}<textarea name="body" rows="2" required maxlength="1600"></textarea></label><button>${i==="new"?"Publicar tema":"Enviar respuesta"}</button></form>`;
    }
    function enabledCourse(c){
      return c && c.id!=="mision" && state.authenticated && state.role==="learner" &&
        (!c.approval || c.approved===true) && (!c.paid || c.paymentValidated===true);
    }
    function insideCourse(c){
      return enabledCourse(c) && state.activeView==="courseDetail" && activeCourseId===c.id;
    }
    function roomBoard(c,done,work){
      const topics=orderedTopics(courseTopics(c));
      const notices=topics.filter(({t})=>t.pinned||(!t.own&&t.author==="Equipo Cioratoria"));
      const recent=topics.find(({t})=>!t.pinned&&(t.own||t.author!=="Equipo Cioratoria"));
      const posts=notices.slice(0,3);
      if(recent)posts.push(recent);
      const next=c.lessons[done],due=work.filter(w=>!w.answer||w.answer.result==="revise").length,feedback=work.filter(w=>w.answer?.feedback).length;
      const go=(key,label)=>`<button data-room-go="${key}">${label} ${acIcon("right",16)}</button>`;
      return `<section class="room-board">
        <aside class="board-next"><div class="board-card"><span class="board-tag">${acIcon("book",17)} ${next?"Próxima lección":"Progreso"}</span>
          <h2>${next?escapeHtml(next):evaluationReady(c)?"Curso completado":"Lecciones completadas"}</h2>
          ${go("lessons",next?(done?"Continuar":"Comenzar"):"Repasar lecciones")}</div>
          <div class="board-card"><span class="board-tag">${acIcon("file",17)} Tus entregas</span>
          <p>${due?(due===1?"1 actividad pendiente":due+" actividades pendientes"):"Sin actividades pendientes"}</p>
          ${feedback?`<p>${feedback===1?"1 entrega con comentarios":feedback+" entregas con comentarios"}</p>`:""}
          ${go("work","Ver entregas")}</div></aside>
        <div class="board-feed"><h2>Novedades del curso</h2>
        ${posts.length?posts.map(({t,i})=>`<article class="board-card">
          <div class="board-by"><b>${escapeHtml(initials(t.author))}</b><div><strong>${escapeHtml(t.author)}</strong><small>${escapeHtml(t.date)}</small></div>${t.pinned?'<span class="pin-label">Fijado</span>':""}</div>
          <h3>${escapeHtml(t.title)}</h3><p>${escapeHtml(t.body)}</p>
          <button data-room-go="forum" data-topic-index="${i}">${acIcon("chat",17)} ${t.replies.length?t.replies.length+(t.replies.length===1?" respuesta":" respuestas"):"Responder en el foro"}</button></article>`).join(""):'<div class="board-card">Todavía no hay publicaciones.</div>'}
        ${go("forum","Ver todo el foro")}</div></section>`;
    }
    function courseRoom(c){
      const done=progressCount(c),id=escapeHtml(c.id),work=assignedWork([c]);
      const open=jumpLesson!==null&&jumpLesson<=done?jumpLesson:Math.min(done,c.lessons.length-1);
      const lessons=c.lessons.map((title,i)=>{
        const locked=i>done,complete=i<done;
        const label=complete?"Completada":locked?"Por desbloquear":"Actual";
        const head=`<span class="unit-num">${complete?acIcon("check",18):i+1}</span><span class="unit-name">${c.modules?.[i]?`<span class="module-label">${escapeHtml(c.modules[i])}</span>`:""}${escapeHtml(title)}</span><small>${label}</small>`;
        if(locked)return `<div class="unit-row locked">${head}</div>`;
        const url=!c.videos?.[i]&&c.youtube&&/^https?:/.test(c.youtube)&&!/^https?:\/\/(www\.)?youtube\.com\/?$/.test(c.youtube)?c.youtube:"";
        return `<details class="unit-box ${complete?"finished":"current"}" ${i===open?"open":""}>
          <summary class="unit-row">${head}${acIcon("down",17)}</summary>
          <div class="unit-body">${url?`<a class="lab-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">Ver video en YouTube ↗</a>`:""}
          ${lessonWork(c,i,done)}
          ${!lessonQuestion(c,i)?complete?'<p>Lección completada.</p>':`<button class="cu-main-button" data-action="complete-lesson" data-course="${id}">Completar lección ${acIcon("check",16)}</button>`:""}<div class="lesson-nav">${i>0?'<button type="button" data-unit-go="'+(i-1)+'">← Anterior</button>':""}${complete&&i+1<c.lessons.length?'<button type="button" data-unit-go="'+(i+1)+'">Siguiente →</button>':""}</div></div></details>`;
      }).join("");
      const deliveries=work.slice().reverse().map(({i,title,answer,label})=>`<article class="unit-hand">
        <div class="ops-next"><strong>Lección ${i+1} · ${escapeHtml(title)}</strong>${pill(label,answer?.result==="revise"?"amber":answer?.feedback?"green":answer?"blue":"amber")}</div>
        <p>${escapeHtml(lessonQuestion(c,i))}</p>
${answer?submissionCard(answer):""}${!answer||answer.result==="revise"?`<button class="cu-main-button" data-resolve="${i}">${answer?"Corregir entrega":"Resolver actividad"} ${acIcon("right",16)}</button>`:""}</article>`).join("");
      return `<div class="cu-detail study-room"><button class="cu-back" data-learn="courses">${acIcon("back",17)} Mis cursos</button>
        <header class="room-title">${acWaves(true)}<div><span>${escapeHtml(c.category||"Mi aula")}</span><h1>${escapeHtml(c.title)}</h1>${c.teacher?`<p>${escapeHtml(c.teacher)}</p>`:""}</div>${learningProgress(c)}</header>
        <nav class="room-tabs" aria-label="Contenido del curso">${[["board","Tablón","home"],["lessons","Lecciones","book"],["work","Entregas","file"],["forum","Foro","chat"]].map(([key,title,icon])=>`<button data-section="${key}" aria-pressed="${key==="board"}">${acIcon(icon,18)}${title}</button>`).join("")}</nav>
        ${roomBoard(c,done,work)}<section class="unit-list" hidden>${lessons}
        ${done===c.lessons.length?`<div class="ops-next cu-lesson-action"><strong>${evaluationReady(c)?"Curso completado":"Lecciones completadas · Revisa las entregas"}</strong>${isCertificateEligible(c)?`<button class="cu-main-button" data-action="issue-certificate" data-course="${id}">${certificateFor(c)?"Ver":"Emitir"} certificado</button>`:visitSchool("certs","Ver requisitos del certificado")}</div>`:""}</section>
        <section class="unit-deliveries" hidden>${deliveries||`<div class="unit-hand"><strong>Sin entregas disponibles</strong><p>${c.lessons.some((_,i)=>lessonQuestion(c,i))?"Las actividades se habilitan al avanzar en las lecciones.":"Este curso no requiere entregas escritas."}</p></div>`}</section>
        <section id="talk" hidden></section></div>`;
    }
    function canModerate(){
      return state.authenticated && state.role==="admin" && state.activeView==="admin" && ["courses","forums","grading","users"].includes(state.adminTab);
    }
    function orderedTopics(topics){
      return topics.map((t,i)=>({t,i})).sort((a,b)=>Number(!!b.t.pinned)-Number(!!a.t.pinned));
    }
    function moderateForum(id){
      const c=state.courses.find(course=>course.id===id);
      if(!canModerate()||!c)return;
      const topics=courseTopics(c);
      const dialog=acDialog("Moderar foro","moderate",`
        ${acRequestHeader("Moderación del foro",c.title,"Fija avisos importantes y marca como resueltas las consultas atendidas.")}
        <div class="ops-tools mod-tools"><label>${acIcon("search",18)}<input type="search" placeholder="Buscar tema, autor o comentario" aria-label="Buscar en el foro"></label><select aria-label="Filtrar temas"><option>Todos los temas</option><option>Fijados</option><option>Sin respuesta</option><option>Resueltos</option><option>Reportados</option><option>Cerrados</option></select></div>
        <div class="moderate-list"></div><p class="ops-empty" hidden data-no-topic>Sin coincidencias para esta búsqueda.</p>`);
      const list=dialog.querySelector(".moderate-list"),search=dialog.querySelector(".mod-tools input"),filter=dialog.querySelector(".mod-tools select");
      function narrow(){
        let shown=0;
        list.querySelectorAll("article").forEach(row=>{
          row.hidden=!row.textContent.toLowerCase().includes(search.value.trim().toLowerCase())||(filter.selectedIndex===1&&!row.classList.contains("highlight"))||(filter.selectedIndex===2&&!!row.querySelector("[data-reply],.solved")||filter.selectedIndex===3&&!row.querySelector(".solved"))||(filter.selectedIndex===4&&!row.querySelector("[data-clear-report]"))||(filter.selectedIndex===5&&!row.querySelector(".closed-thread"));
          if(!row.hidden)shown++;
        });
        dialog.querySelector("[data-no-topic]").hidden=!!shown||!topics.length;
      }
      search.oninput=filter.onchange=narrow;
      function paint(){
        list.innerHTML=forumStats(c)+'<details><summary class="lab-link">＋ Nuevo tema del equipo</summary>'+staffForm("new")+'</details>'+(orderedTopics(topics).map(({t,i})=>`<article class="${t.pinned?"highlight":""}">
          ${t.pinned?'<span class="pin-label">Publicación fijada</span>':""}
          <h3>${escapeHtml(t.title)}</h3>${forumBy(t)}
          <p>${escapeHtml(t.body)}</p>
${t.closed?'<span class="closed-thread">Conversación cerrada</span>':""}
${t.reported?`<div class="f-report">Se solicitó revisar este hilo. <button data-clear-report="${i}">Marcar como revisado</button></div>`:""}
<button class="ops-btn" data-close-topic="${i}">${t.closed?"Permitir respuestas":"Cerrar conversación"}</button>
          ${t.resolved?'<span class="solved">✓ Resuelto</span>':""}<div class="mod-actions"><button data-resolve-thread="${i}">${t.resolved?"Reabrir tema":"Marcar como resuelto"}</button><button data-pin="${i}">${t.pinned?"Dejar de fijar":"Fijar publicación"}</button><button class="remove" data-remove="${i}">Eliminar publicación</button></div>
          <h4>Comentarios (${t.replies.length})</h4>
          ${t.replies.map((r,j)=>`<section class="f-comment ${forumTeam(r)?"by-staff":""}">${forumBy(r)}<p>${escapeHtml(r.body)}</p><button data-helpful="${i}" data-index="${j}">${r.pick?"Quitar destacada":"Destacar respuesta"}</button> ${r.useful?"Marcada como útil":""}<button class="remove" data-remove="${i}" data-reply="${j}">Eliminar comentario</button></section>`).join("")||"<p>Aún no hay comentarios.</p>"}
        ${t.closed?"":`<details><summary class="lab-link">Responder como equipo</summary>${staffForm(i)}</details>`}</article>`).join("")||'<p>Este foro aún no tiene publicaciones.</p>');narrow();
      }
      function commit(change){
        const previous=structuredClone(topics);
        change();
        try{saveState()}catch{topics.splice(0,topics.length,...previous);toast("No se pudo guardar el cambio.");return}
        paint();
      }
      dialog.addEventListener("close",()=>render(),{once:true});
      list.onsubmit=e=>{
        e.preventDefault();if(!canModerate())return;
        const form=e.target,key=form.dataset.target,data=new FormData(form),title=data.get("title")?.trim(),body=data.get("body").trim();
        if(!body||key==="new"&&!title)return alert("Completa los campos con texto.");
if(key!=="new"&&topics[key].closed)return;
search.value="";filter.selectedIndex=0;commit(()=>{if(key==="new")topics.unshift({...teamMessage(body),title,replies:[]});else topics[key].replies.push(teamMessage(body));forumAlert(c,topics[key==="new"?0:key],key==="new"?"Nuevo tema del equipo":"El equipo respondió")});
        list.querySelector('[data-target="'+(key==="new"?0:key)+'"]')?.closest("article")?.scrollIntoView({block:"nearest"});
      };
      list.onclick=event=>{
const action=event.target.closest("[data-close-topic],[data-clear-report],[data-helpful]");
if(action&&canModerate()){
 const {closeTopic,clearReport,helpful,index}=action.dataset;
 const i=closeTopic??clearReport??helpful,t=topics[i];
 commit(()=>{
 if(closeTopic!==undefined){t.closed=!t.closed;forumAlert(c,t,t.closed?"Conversación cerrada":"Conversación reabierta")}
 if(clearReport!==undefined){t.reported=false;forumAlert(c,t,"Reporte revisado")}
 if(helpful!==undefined){const active=!t.replies[index].pick;t.replies.forEach((r,j)=>r.pick=active&&j===Number(index));if(active)forumAlert(c,t,"Respuesta destacada por el equipo")}
 });
 return;
}
        const resolveButton=event.target.closest("[data-resolve-thread]");if(resolveButton&&canModerate()){const topic=topics[resolveButton.dataset.resolveThread];return commit(()=>{topic.resolved=!topic.resolved;forumAlert(c,topic,topic.resolved?"Consulta resuelta":"Consulta reabierta")})}
        const b=event.target.closest("[data-pin],[data-remove]");
        if(!b||!canModerate())return;
        if(b.hasAttribute("data-pin")){
          const topic=topics[Number(b.dataset.pin)];
          commit(()=>topic.pinned=!topic.pinned);
          list.querySelector('[data-pin="'+b.dataset.pin+'"]')?.focus();
          return;
        }
        const i=Number(b.dataset.remove),topic=topics[i],reply=b.hasAttribute("data-reply"),j=Number(b.dataset.reply);
        const target=reply?topic.replies[j]:topic;
        const question=acDialog("Confirmar eliminación","ac-form-dialog moderate",`
          ${acRequestHeader(escapeHtml(c.title),reply?"¿Eliminar este comentario?":"¿Eliminar esta publicación?",reply?"Se conservarán los demás comentarios.":"También se eliminarán sus comentarios ("+topic.replies.length+").")}
          <div class="ac-fields"><strong>${escapeHtml(target.author)}</strong><p>${escapeHtml(target.body)}</p></div>
          <div class="ac-form-actions"><button data-ac-close class="ac-btn ac-secondary">Cancelar</button><button class="ac-btn" data-confirm-delete>Confirmar eliminación</button></div>`);
        question.querySelector("[data-confirm-delete]").onclick=()=>{
          if(!canModerate()||!dialog.open||topics[i]!==topic||(reply&&topic.replies[j]!==target))return;
          question.close();
          commit(()=>reply?topic.replies.splice(j,1):topics.splice(i,1));
        };
      };
      paint();
    }

    function courseTopics(c){
      state.discussions??={};
      const first=!state.discussions[c.id];
      const topics=state.discussions[c.id]??=[{title:c.id==="practica"?"¿Cómo abrirías una charla en 30 segundos?":"¿Qué te gustaría practicar en este curso?",body:c.id==="practica"?"Elige un tema y comparte tu primera frase. Al responder a un compañero, cuéntale qué despertó tu curiosidad.":"Comparte una situación concreta en la que quieras aplicar lo aprendido.",author:"Equipo Cioratoria",date:"Ejercicio de muestra",replies:[]}];
      if(c.id==="practica"&&!c.forumExamples){
        c.forumExamples=true;
        const t=topics.find(v=>v.date==="Ejercicio de muestra");
        if(t&&!t.replies.length){
          if(first)t.pinned=true;
          t.replies.push({author:"Camila Torres",date:"Ejemplo",body:"¿Y si la parte más importante de tu discurso fuera el silencio?"},{author:"Equipo Cioratoria",date:"Ejemplo",body:"Camila, tu pregunta invita a escuchar. Deja una pausa antes de explicar cómo la usas."});
        }
      }
      if(!c.sampleThreadsV2&&["practica","mision","intro","mentoria","certificacion"].includes(c.id)){
        c.sampleThreadsV2=true;
        const team="Equipo Cioratoria",cam="Camila Torres",leo="Leonardo Díaz",val="Valentina Cruz",and="Andrés Rojas";
        function sample(author,date,body){return {author,date:"Ejemplo · "+date,body,sample:true}}
        function topic(title,author,date,body,replies,flags={}){
          topics.push({...sample(author,date,body),title,replies:replies.map(row=>sample(...row)),...flags});
        }
        if(c.id==="mision"){
          topic("Misión de la semana · Del relato al escenario",team,"Lun 08:00","Comparte el momento de tu historia en que algo cambió. ¿Qué vio o escuchó tu público en esa escena?",[
            [and,"Lun 08:22","La primera vez que hablé en público olvidé mi discurso. Pensaba empezar contando cuánto había ensayado."],
            [val,"Lun 08:35","Yo empezaría justo cuando te quedaste en blanco. ¿Qué hiciste con las manos?"],
            [and,"Lun 08:46","¡Me acordé de que doblé mi hoja cuatro veces! Podría llevarla al escenario."],
            [team,"Lun 09:05","Hazlo, Andrés. Dobla la hoja en silencio y luego di tu primera frase. Cuéntanos qué pasa cuando lo ensayes."]],{pinned:true});
        }else if(c.id!=="practica"){
          const challenge={
            intro:["¿Cómo te presentarías sin decir tu profesión?","Presenta tu trabajo con una escena cotidiana.","Cada mañana ayudo a diez niños a perder el miedo a los números.","Ya me imagino el salón. ¿Con qué juego comienzas?","Camila, cuenta cómo reaccionó un niño al resolver su primer problema."],
            mentoria:["Clínica de ensayo · ¿Qué quieres mejorar?","Elige una parte de tu charla y pide un comentario específico.","Cuando cuento una anécdota me pierdo en detalles. ¿Dónde harían el primer corte?","Yo probaría quitar las fechas y empezar con el diálogo.","Ensaya dos versiones, Camila. Pide a alguien que te cuente qué recuerda de cada una."],
            certificacion:["Ensayo final · Preguntas del público","Comparte una pregunta difícil que te podrían hacer y ensaya tu respuesta.","¿Qué pasa si alguien cuestiona una cifra que no recuerdo con exactitud?","Yo le ofrecería enviarle la fuente después de la charla.","Exacto. Distingue lo que sí puedes confirmar de lo que necesitas consultar y acuerda cómo compartirás la fuente."]
          }[c.id];
          topic(challenge[0],team,"Lun 08:00",challenge[1],[[cam,"Lun 08:15",challenge[2]],[leo,"Lun 08:29",challenge[3]],[team,"Lun 08:42",challenge[4]]],{pinned:true});
        }else topic("Reto de la semana · Una idea en una frase",team,"Lun 08:00","Imagina que alguien sale de tu charla y le cuenta a un amigo lo que aprendió. ¿Qué frase te gustaría que repitiera?",[
          [val,"Lun 08:14","«Hablar bien es saber escuchar». Siento que le falta algo más concreto."],
          [leo,"Lun 08:27","Valentina, ¿qué tal si lo conviertes en una acción? A mí me sirvió empezar con un verbo."],
          [team,"Lun 08:45","Prueba con una escena, Valentina. Piensa en la última vez que alguien te interrumpió. ¿Qué le habrías pedido?"],
          [val,"Lun 09:02","¡Ya lo tengo! «Antes de responder, deja que la otra persona termine su idea». Voy a abrir con esa escena."]],{pinned:true});
        topic("¿Cómo evito correr cuando me pongo nervioso?",and,"Mar 10:12","Mi ensayo dura tres minutos, pero frente al grupo termino en dos. ¿Cómo mantienen el ritmo sin estar mirando el reloj?",[
          [cam,"Mar 10:31","Marco una barra en mi guion cada vez que quiero respirar. Las primeras veces la pausa se me hacía eterna."],
          [team,"Mar 11:05","Andrés, graba solo el primer minuto. Haz una pausa después de cada idea y escucha la grabación sin mirar el video. ¿Dónde te cuesta seguir el hilo?"],
          [and,"Mar 16:20","Era justo antes del ejemplo. Hice la pausa que sugirió Camila y ahora se entiende el cambio. ¡Gracias!"]],{resolved:true});
        topic("Dos cierres para mi charla, ¿cuál recuerdan más?",cam,"Mié 14:10","A. «Todos podemos mejorar nuestra comunicación».\nB. «En tu próxima reunión, haz una pregunta antes de dar tu opinión».",[
          [leo,"Mié 14:22","El B. Mientras lo leía ya estaba pensando en la reunión del viernes."],
          [val,"Mié 14:50","También el B. ¿Y si haces esa pregunta al principio y vuelves a ella al final?"],
          [team,"Mié 15:06","Camila, ensaya la segunda opción mirando al público. Deja dos segundos de silencio antes de agradecer."]]);
        topic("¿Intercambiamos comentarios sobre nuestros ensayos?",leo,"Jue 09:20","Propongo que cada uno comparta su apertura y reciba dos comentarios del grupo. ¿Qué frase recuerdas y qué te gustaría saber después?",[]);
      }
      return topics;
    }
    function forumTeam(m){return !m.own&&m.author==="Equipo Cioratoria"}
    function forumFace(m){
      const tone=forumTeam(m)?"staff":["blue","mint","iris","amber"][Array.from(m.author).reduce((n,ch)=>n+ch.charCodeAt(0),0)%4];
      return `<b aria-hidden="true" class="f-face f-${tone}">${escapeHtml(initials(m.author))}</b>`;
    }
    function forumBy(m){
      return `<div class="f-by">${forumFace(m)}<strong>${escapeHtml(m.author)}</strong>${forumTeam(m)?'<span class="f-role">Administración</span>':""}<small>${escapeHtml(m.date)}</small></div>`;
    }
    function forumPeople(t){
      const people=[...new Map(t.replies.map(r=>[r.author,r])).values()];
      return people.length?`<span class="f-stack">${people.slice(0,3).map(forumFace).join("")}</span>`:"";
    }
    function bindForum(){
      const box=document.getElementById("talk"),c=state.courses.find(v=>v.id===activeCourseId);
      if(!box||!insideCourse(c))return;
      const grid=box.parentElement.querySelector(".unit-list"),deliveries=box.parentElement.querySelector(".unit-deliveries");
      const topics=courseTopics(c);
      const tabs=box.parentElement.querySelectorAll("[data-section]");
      const board=box.parentElement.querySelector(".room-board");
      const select=key=>Array.from(tabs).find(b=>b.dataset.section===key)?.click();
      board.onclick=e=>{const btn=e.target.closest("[data-room-go]");if(!btn)return;
        select(btn.dataset.roomGo);
        const post=btn.dataset.topicIndex;
        if(post!==undefined){
          const search=box.querySelector("[data-forum-search]");
          search.value="";box.querySelector("[data-scope]").click();search.dispatchEvent(new Event("input"));
          const row=box.querySelector('[data-index="'+post+'"]')?.closest("article");
          if(row){row.querySelector("details").open=true;row.scrollIntoView({block:"start"});return}
        }
        tabs[0].parentElement.scrollIntoView({block:"start"});
      };
      tabs.forEach(b=>b.onclick=()=>{
        if(!insideCourse(c))return;
        tabs.forEach(t=>t.setAttribute("aria-pressed",String(t===b)));
        box.hidden=b.dataset.section!=="forum";
        grid.hidden=b.dataset.section!=="lessons";board.hidden=b.dataset.section!=="board";
        deliveries.hidden=b.dataset.section!=="work";
        roomSection=b.dataset.section;
        rememberTab();
      });
      if(roomSection!=="board")select(roomSection);
      deliveries.querySelectorAll("[data-resolve]").forEach(btn=>btn.onclick=()=>{
        select("lessons");
        const unit=grid.children[Number(btn.dataset.resolve)];
        unit.open=true;unit.querySelector("textarea")?.focus({preventScroll:true});
        unit.scrollIntoView({block:"center"});
      });
      function message(m,heading){
        return `${forumBy(m)}${heading?`<div class="class-topic-title"><h3>${escapeHtml(heading)}</h3></div>`:""}<p class="talk-text">${escapeHtml(m.body)}</p>`;
      }
      function composer(i){
        const fresh=i===undefined;
        return `<form data-post="${fresh?"new":i}">${fresh?'<label>Título del tema<input name="subject" maxlength="100" required></label>':""}<label>${fresh?"Mensaje":"Tu respuesta"}<textarea rows="3" name="body" maxlength="1600" required placeholder="Comparte una pregunta o experiencia"></textarea></label><button class="cu-main-button">${fresh?"Publicar tema":"Responder"}</button></form>`;
      }
      function draw(active){
        const counts=[topics.length,topics.filter(t=>t.pinned).length,topics.filter(t=>!t.resolved&&!t.replies.length).length,topics.filter(t=>t.resolved).length,topics.filter(t=>t.saved).length];
        box.innerHTML=`<header class="discussion-top"><div><h2>Foro del curso</h2><p>${counts[0]} ${counts[0]===1?"tema":"temas"} · ${topics.reduce((sum,t)=>sum+t.replies.length,0)} respuestas</p></div><button class="cu-main-button" data-new-topic aria-expanded="false">＋ Nuevo tema</button></header>
        <div hidden id="composer">${composer()}</div>
        <div class="discussion-tools">${["Todos","Fijados","Sin respuesta","Resueltos","Guardados"].map((label,k)=>`<button type="button" data-scope="${k}" aria-pressed="${k===0}">${label} <span>${counts[k]}</span></button>`).join("")}<label>${acIcon("search",18)}<input type="search" data-forum-search aria-label="Buscar en el foro" placeholder="Buscar en el foro"></label></div>
        <div class="forum-count" role="status"></div>
        ${orderedTopics(topics).map(({t,i})=>`<article class="class-forum-topic" data-index="${i}" data-forum-topic data-thread="${escapeHtml(JSON.stringify([t.title,t.date,t.author]))}">
        <details ${active===i?"open":""}><summary>
        ${forumFace(t)}
        <span class="f-main"><span class="f-sub">${t.saved?'<span class="f-pin" data-saved>Guardado</span>':""}${t.closed?'<span class="closed-thread">Cerrado</span>':""}${t.pinned?'<span class="f-pin"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 3l7 7-4 1-4 5-5-5 5-4zM10 14l-7 7"/></svg> Fijado</span>':""}${t.resolved?'<span class="f-done">✓ Resuelto</span>':!t.replies.length?'<span class="f-pending">Sin respuesta</span>':""}${escapeHtml(t.author)} · ${escapeHtml(t.date)}</span>
        <strong>${escapeHtml(t.title)}</strong><span class="f-teaser">${escapeHtml(t.body)}</span></span>
        <span class="f-activity">${forumPeople(t)}<span>${acIcon("chat",15)} ${t.replies.length||"Responder"}<span class="f-to"> respuestas</span></span></span>
        </summary><div class="f-body"><p class="talk-text">${escapeHtml(t.body)}</p>
<div class="social-tools"><button data-social="saved" aria-pressed="${!!t.saved}">${t.saved?"Quitar de guardados":"Guardar tema"}</button><button data-social="reported" ${t.reported?"disabled":""}>${t.reported?"Reporte enviado":"Reportar al equipo"}</button></div>
        <div class="f-divider">${t.replies.length?t.replies.length+(t.replies.length===1?" respuesta":" respuestas"):"Inicia la conversación"}${t.replies.some(forumTeam)?'<span class="f-answered">Respondió el equipo</span>':""}</div>
        ${t.replies.map((r,j)=>`<div class="reply ${forumTeam(r)?"by-staff":""}">${r.pick?'<strong class="f-answered">Destacada por el equipo</strong>':""}${message(r)}<button data-social="useful" data-comment="${j}" aria-pressed="${!!r.useful}">${r.useful?"✓ Me resultó útil":"Me resultó útil"}</button>${t.closed?"":`<button type="button" class="quote-btn" data-mention="${j}">${acIcon("chat",14)} Responder<span class="f-to"> a ${escapeHtml(r.author)}</span></button>`}</div>`).join("")}${t.closed?"<p>El equipo cerró esta conversación. Puedes consultar todas las respuestas.</p>":composer(i)}</div></details></article>`).join("")}`;
        const search=box.querySelector("[data-forum-search]"),scopes=box.querySelectorAll("[data-scope]");
        let scope=0;
        const clean=x=>String(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
        function filterForum(){
          const q=clean(search.value.trim());let n=0;
          scopes.forEach((btn,k)=>btn.setAttribute("aria-pressed",String(scope===k)));
          box.querySelectorAll("[data-forum-topic]").forEach(row=>{
            const t=topics[row.dataset.index],matches=m=>clean([m.author,m.body].join(" ")).includes(q);
            const replyMatch=q&&t.replies.some(matches);
            row.hidden=!([true,t.pinned,!t.replies.length&&!t.resolved,t.resolved,t.saved][scope]&&(clean(t.title).includes(q)||matches(t)||replyMatch));
            if(!row.hidden){n++;if(replyMatch||q&&matches(t))row.querySelector("details").open=true}
          });
          box.querySelector(".forum-count").textContent=n?q?n+(n===1?" resultado":" resultados"):"":topics.length?"Sin coincidencias. Prueba con otro término o elige Todos.":"Abre el primer tema del curso.";
        }
        scopes.forEach((btn,k)=>btn.onclick=()=>{scope=k;filterForum()});
        search.oninput=filterForum;filterForum();
box.querySelectorAll("[data-social]").forEach(b=>b.onclick=()=>{
 if(!insideCourse(c))return;
 const row=b.closest("article"),t=topics[row.dataset.index],key=b.dataset.social;
 if(key==="reported"&&!confirm("¿Enviar este tema y sus respuestas al equipo para revisión?"))return;
 const target=key==="useful"?t.replies[b.dataset.comment]:t;target[key]=!target[key];
 if(key==="reported")forumAlert(c,t,"Tema reportado");
 try{saveState()}catch{target[key]=!target[key];return toast("No se pudo guardar.")}
 if(key==="reported"){b.disabled=true;b.textContent="Reporte enviado";return}
 b.setAttribute("aria-pressed",String(target[key]));
 if(key==="useful"){b.textContent=target[key]?"✓ Me resultó útil":"Me resultó útil";return}
 b.textContent=t.saved?"Quitar de guardados":"Guardar tema";
 const tag=row.querySelector(".f-sub");tag.querySelector("[data-saved]")?.remove();
 if(t.saved)tag.insertAdjacentHTML("afterbegin",'<span class="f-pin" data-saved>Guardado</span>');
 scopes[4].querySelector("span").textContent=topics.filter(t=>t.saved).length;filterForum();
});
        box.querySelectorAll("[data-mention]").forEach(btn=>btn.onclick=()=>{
          const row=btn.closest("article"),field=row.querySelector("textarea"),r=topics[row.dataset.index].replies[btn.dataset.mention];
          field.setRangeText("@"+r.author+" ",field.selectionStart,field.selectionEnd,"end");field.focus();field.dispatchEvent(new Event("input",{bubbles:true}));
        });
        const editor=box.querySelector("#composer"),toggle=box.querySelector("[data-new-topic]");
        toggle.onclick=()=>{editor.hidden=!editor.hidden;toggle.textContent=editor.hidden?"＋ Nuevo tema":"Cancelar";toggle.setAttribute("aria-expanded",String(!editor.hidden));if(!editor.hidden)editor.querySelector("input").focus()};
        box.querySelectorAll("form").forEach(form=>form.onsubmit=e=>{
          e.preventDefault();
          if(!insideCourse(c)||box.hidden||!box.isConnected)return;
          const data=new FormData(form),body=data.get("body").trim(),title=data.get("subject")?.trim(),fresh=form.dataset.post==="new";
          if(!body||(fresh&&!title))return toast("Completa los campos con texto.");
          const msg={body,own:true,author:state.profile.name,date:new Date().toLocaleString("es-CO",{dateStyle:"short",timeStyle:"short"})};
          const drafts=new Map();
          box.querySelectorAll("form").forEach(other=>{
            if(other===form)return;
            const key=other.dataset.post;
            drafts.set(key==="new"?null:topics[key],new FormData(other));
          });
          const i=Number(form.dataset.post);
if(!fresh&&topics[i].closed)return;
          if(fresh)topics.unshift({...msg,title,replies:[]});else topics[i].replies.push(msg);
forumAlert(c,topics[fresh?0:i],fresh?"Nuevo tema de "+state.profile.name:"Respuesta de "+state.profile.name);
          try{saveState()}catch{if(fresh)topics.shift();else topics[i].replies.pop();return toast("No hay espacio para guardar el mensaje.")}
          draw(fresh?0:i);
          box.querySelectorAll("form").forEach(other=>{
            const key=other.dataset.post,draft=drafts.get(key==="new"?null:topics[key]);
            if(draft)for(const [name,value] of draft)other.elements.namedItem(name).value=value;
          });
          const freshBoard=document.createElement("div");freshBoard.innerHTML=roomBoard(c,progressCount(c),assignedWork([c]));board.replaceChildren(...freshBoard.firstElementChild.childNodes);box.querySelector('[data-post="'+(fresh?0:i)+'"]')?.closest("article")?.scrollIntoView({block:"nearest"});toast(fresh?"Tema publicado":"Respuesta publicada");
        });
      }
      draw();
    }


    function renderCourseDetail() {
      if(activeCourseId==="mision") return missionDetail();
      const course = state.courses.find(item => item.id === activeCourseId) || state.courses.find(c=>c.id==="intro");
      if (!course) return `<div class="cu-empty"><h2>Este curso no está disponible.</h2><button data-view="catalog">Volver a cursos</button></div>`;
      const personal = state.authenticated && state.role === "learner";
      if(insideCourse(course))return courseRoom(course);
      const progress = personal ? courseProgress(course) : 0;
      const done = personal ? progressCount(course) : 0;
      const current = Math.min(done,course.lessons.length - 1);
      const ready = enabledCourse(course) && isCertificateEligible(course);
      const youtube = course.youtube && !/^https?:\/\/(www\.)?youtube\.com\/?$/.test(course.youtube) ? course.youtube : "";
      const lessons = course.lessons.map((lesson,index) => `<li class="cu-lesson ${index < done ? "done" : index === current ? "current" : ""}">
        <span class="cu-lesson-index">${index < done ? acIcon("check",18) : String(index + 1).padStart(2,"0")}</span>
        <div><span class="cu-lesson-label">${index < done ? "Completada" : index === current ? "Siguiente lección" : "Lección " + String(index + 1).padStart(2,"0")}</span>
          <h3>${escapeHtml(lesson)}</h3><span class="cu-lesson-type">${acIcon("play",15)}${course.videos?.[index]||youtube?"Video y práctica":lessonQuestion(course,index)?"Actividad escrita":"Práctica"}</span></div>
        ${youtube && (enabledCourse(course)||state.role==="admin") && index === current ? `<a class="cu-video-link" href="${escapeHtml(youtube)}" target="_blank" rel="noopener noreferrer">Ver video ${acIcon("right",15)}</a>` : ""}
        ${lessonWork(course,index,done)}
      </li>`).join("");
      const action = !state.authenticated ? `<button class="cu-main-button" data-view="auth">Ingresar para aprender ${acIcon("right",18)}</button>`
        : state.role === "admin" ? `<button class="cu-main-button" data-view="admin">Ir al panel de cursos ${acIcon("right",18)}</button>`
        : !enabledCourse(course) ? `<p>${escapeHtml(courseState(course)[3])}</p>${visitSchool("courses","Revisar mi acceso")}`
        : progress<100&&lessonQuestion(course,current)?"":`<button class="cu-main-button" data-action="complete-lesson" data-course="${escapeHtml(course.id)}" ${progress === 100 ? "disabled" : ""}>${progress === 100 ? "Curso completado" : "Marcar lección como completada"} ${acIcon("right",18)}</button>`;
      return `<div class="cu-detail">
        ${student()&&learnerSections[returnToSchool]?`<button class="cu-back" data-learn="${returnToSchool}">Volver a ${learnerSections[returnToSchool][0].toLowerCase()}</button>`:`<button class="cu-back" data-view="${isStaff()?'admin':'catalog'}">${acIcon("back",18)} Volver a cursos</button>`}
        <header class="cu-detail-banner">
          <div class="cu-detail-copy"><span class="cu-kicker">${escapeHtml(course.category)}</span><h1>${escapeHtml(course.title)}</h1>
            <p>${escapeHtml(course.description)}</p>
            <div class="cu-detail-facts"><span>${acIcon("file",18)}${course.lessons.length} lecciones</span>
              <span>${acIcon("award",18)}${escapeHtml(course.access)}</span>
              <span>${youtube||course.videos?.some(Boolean)?acIcon("play",18)+"Videos de YouTube":acIcon("file",18)+"Práctica individual"}</span></div>
          </div><img src="${courseImage(course)}" alt="" loading="lazy">
        </header>
        
        <div class="cu-detail-grid">
          <section class="cu-lessons" aria-labelledby="cu-lessons-heading">
            <div class="cu-block-heading"><div><span class="cu-section-kicker">Tu recorrido</span><h2 id="cu-lessons-heading">Lecciones del curso</h2>
              <p>Avanza paso a paso y pon en práctica lo aprendido.</p></div>
              <span class="cu-stage-count">${done} / ${course.lessons.length} completadas</span></div>
            <div class="cu-detail-progress"><div><span>Progreso</span><strong>${progress}%</strong></div><div class="cu-track"><span style="width:${progress}%"></span></div></div>
            <ol class="cu-lesson-list">${lessons}</ol>
            <div class="cu-lesson-action">${action}
              <p>${youtube||course.videos?.some(Boolean) ? "Los videos se abren en YouTube." : ""} El progreso de la demostración se guarda en este navegador.</p></div>
          </section>
          <aside class="cu-certificate">
            <span class="cu-cert-icon">${acIcon("award",36)}</span><span class="cu-section-kicker">Tu próximo logro</span>
            <h2>Certificado del curso</h2><p>Se habilita cuando Cioratoria valida tu identidad, el pago si corresponde y completas el 100 % de las lecciones.</p>
            <div class="cu-requirements">
              <div>${acIcon("check",19)}<span>Identidad</span><strong class="${personal && state.identityValidated ? "ready" : ""}">${personal && state.identityValidated ? "Validada" : "Pendiente"}</strong></div>
              <div>${acIcon("check",19)}<span>Pago</span><strong class="${!course.paid || personal && course.paymentValidated ? "ready" : ""}">${!course.paid ? "No aplica" : personal && course.paymentValidated ? "Validado" : "Pendiente"}</strong></div>
              <div>${acIcon("check",19)}<span>Curso</span><strong class="${progress === 100 ? "ready" : ""}">${progress}%</strong></div>
            </div>
            ${learnerFeedback(course)}
            <button class="cu-cert-button" data-action="issue-certificate" data-course="${escapeHtml(course.id)}" ${ready ? "" : "disabled"}>${ready ? (certificateFor(course)?"Ver certificado":"Emitir certificado") : "Completa los requisitos"} ${acIcon("right",17)}</button>
          </aside>
        </div>
      </div>`;
    }



    function personPortrait(p,verified){
      const photo=p.photo
        ? `<img alt="Retrato de ${escapeHtml(p.name)}" src="${escapeHtml(p.photo)}">`
        : escapeHtml(initials(p.name));
      const portrait=`<span class="ac-portrait"><span class="portrait-window ${p.full?"original":""}">${photo}</span></span>`;
      return verified ? `<span class="ac-portrait-wrap">${portrait}${mark()}</span>` : portrait;
    }

    function userIdentity(){
      const admin=state.role==="admin";
      return `<div class="desk-brand">${acWaves()}${avatarMarkup()}<div><strong>${escapeHtml(admin?teamProfile().name:state.profile.name)}</strong><span>${admin?escapeHtml(teamProfile().position||"Administración"):"Mi aula"}</span></div></div>`;
    }
    function teamProfile(){return {name:"Equipo Cioratoria",photo:"",cell:"",position:"Coordinación académica",...state.teamProfile}}
    function profileShortcut(){
      const admin=state.role==="admin",p=admin?teamProfile():state.profile;
      const {percent,missing}=profileProgress(admin,p.photo,key=>{
        const value=String(p[key]||"").trim();
        return value&&(key!=="cell"||/^[+][1-9](?:[ ]*[0-9]){7,14}$/.test(value));
      });
      return `<button type="button" class="rail-progress" data-complete-profile data-full="${!missing.length}">
        <span><strong>${missing.length?"Completar perfil":"Perfil completo"}</strong><b>${percent}%</b>${acIcon("right",15)}</span>
        <i><i style="width:${percent}%"></i></i></button>`;
    }
    function profileProgress(admin,photo,valid){
      const items=[["photo","Foto de perfil","photo"],["name","Nombre","account"],["cell","Celular","account"],
        ...(admin?[["position","Cargo","prefs"]]:[["bio","Semblanza","career"],["topics","Temas y especialidades","career"],["events","Eventos como orador","career"]])];
      const missing=items.filter(([key])=>key==="photo"?!photo:!valid(key));
      const n=items.length-missing.length;
      return {missing,n,total:items.length,percent:Math.round(100*n/items.length)};
    }
    function profileAccreditation(){
      const request=acOwnRequest(),status=request?.status||state.accreditationRequest||"Sin iniciar";
      const revise=request&&[needsInfo,notApproved].includes(status);
      const action=revise?"Ver observaciones":request?"Seguir mi solicitud":"Solicitar mi acreditación";
      const note=revise?"Revisa los comentarios del equipo antes de volver a enviar tu solicitud.":request?"Consulta qué requisitos ha validado el equipo y cuáles siguen pendientes.":"El equipo de Cioratoria verifica tu identidad y el pago, y evalúa tu trayectoria antes de otorgar el sello.";
      return `<section class="desk-box profile-ac-info speaker-offer" aria-labelledby="profile-ac-title">
        <div class="offer-top"><span>${acIcon("award",19)} Acreditación de oradores</span>${pill(status,revise?"red":request?"amber":"blue")}</div>
        <div class="offer-body"><div><h2 id="profile-ac-title">${request?"Tu solicitud de acreditación":"Haz que te encuentren para tu próxima conferencia"}</h2>
        ${request?processLine(request):`<p>Destaca tu experiencia con el <strong>sello de Cioratoria</strong>. Con tu autorización, tu perfil acreditado podrá aparecer en el directorio, donde los organizadores podrán conocer tus habilidades y solicitarte una conferencia por WhatsApp.</p>`}</div>
        <figure>${mark()}</figure></div>
        <div class="offer-footer"><button type="button" ${request?'data-learn="accreditation"':'data-action="show-accreditation-form"'}>${action} ${acIcon("right",18)}</button><span>${note}</span></div>
      </section>`;
    }
    function renderProfile(){
      const admin=state.role==="admin",p=admin?teamProfile():state.profile,own=!admin&&state.approvedSpeakers.find(v=>v.own),verified=!!own&&state.accreditationRequest==="Acreditada";
      const fields=[["bio","Semblanza"],["topics","Temas y especialidades"],["events","Eventos como orador"],["accreditation","Acreditación y habilidades"]];
      return `<form id="${admin?"team-form":"profile-form"}" class="desk learner my-editor student-editor profile-v2">
        <aside class="profile-side">
          <section class="ac-person ac-${tone(own||{})}"><div class="ac-cover">${own?cover(own):""}${acWaves(true)}<div id="person-photo">${personPortrait(p,verified)}</div></div>
          <div class="person-meta"><h2 id="person-name">${escapeHtml(p.name)}</h2><span class="learn-status">${admin?"Administrador":verified?"Acreditación verificada":"Perfil de orador"}</span>
          <input id="photo-input" type="file" accept="image/png,image/jpeg,image/webp" hidden>
          <button type="button" class="learn-link" id="pick-photo">${acIcon("upload",17)} Cambiar foto</button><button type="button" id="remove-photo" ${p.photo?"":"hidden"}>Quitar foto</button></div></section>
          <section class="desk-box profile-meter" aria-label="Progreso del perfil">
            <div class="meter-title"><h3>Mi perfil</h3><strong id="meter-value"></strong></div>
            <progress max="100" value="0" aria-label="Perfil completado"></progress>
            <p id="meter-summary" role="status"></p>
            <div id="meter-links"></div>
            <small>Puedes guardar sin completar los datos opcionales.</small>
          </section>
          <button type="button" class="learn-link" ${admin?'data-view="admin"':'data-learn="overview"'}>${acIcon("back",16)} ${admin?"Volver al panel":"Volver a mi aula"}</button>
        </aside>
        <div class="desk-main"><header class="desk-banner">${acWaves()}<div><span>CIORATORIA · ${admin?"ADMINISTRACIÓN":"MI AULA"}</span><h1>${admin?"Mi perfil administrativo":"Mi perfil de orador"}</h1></div>${admin?'':`<button type="button" id="public-preview">Vista previa pública</button>`}</header>
        <nav class="pref-tabs" aria-label="Configuración del perfil">${(admin?[["account","Cuenta","people"],["prefs","Preferencias","settings"]]:[["account","Cuenta","people"],["career","Trayectoria","mic"],["privacy","Visibilidad","eye"]]).map(([id,title,icon])=>`<button type="button" data-pref="${id}" aria-controls="pref-${id}" aria-pressed="${id==="account"}">${acIcon(icon,18)}<span>${title}</span><small></small></button>`).join("")}</nav>
        <section id="pref-account" class="desk-box profile-block"><h2>${acIcon("people",20)} Datos de cuenta</h2>
        <div class="profile-pair"><label>Nombre para mostrar *<input class="ac-input" name="name" required maxlength="100" value="${escapeHtml(p.name)}"></label>
        ${registrationDetails(p,true).replace("Celular con indicativo internacional","Celular (opcional)")}</div><p class="profile-note">${admin?"El nombre y la foto se muestran en tu panel. El foro conserva la firma del equipo.":"Tu nombre y foto identifican tu perfil público. El celular es privado."}</p>${passwordPanel()}</section>
        ${admin?`<section hidden id="pref-prefs" class="desk-box profile-block"><h2>${acIcon("settings",20)} Preferencias del panel</h2>
        <label>Cargo en el equipo<input class="ac-input" name="position" maxlength="65" value="${escapeHtml(p.position)}"></label>
        <label>Sección al iniciar sesión<select class="ac-input" name="landing">${Object.entries(sections).map(([k,[title]])=>`<option value="${k}" ${state.firstScreen===k?"selected":""}>${title}</option>`).join("")}</select></label>
        <label class="compact-pref"><input type="checkbox" name="dense" ${state.compactRows?"checked":""}>Usar filas compactas en los listados</label></section>`:`
        <section hidden id="pref-career" class="desk-box profile-block"><h2>${acIcon("award",20)} Trayectoria como orador</h2>
        <label>Semblanza<textarea class="ac-input" rows="4" name="bio" placeholder="¿A quién ayudas, qué temas trabajas y cómo son tus charlas?">${escapeHtml(p.bio)}</textarea></label>
        <label>Temas y especialidades<input class="ac-input" name="topics" value="${escapeHtml(p.topics)}" placeholder="Liderazgo, debate, voz"></label>
<div class="topic-list" aria-label="Especialidades"></div>
        <label>Eventos como orador<textarea rows="4" class="ac-input" name="events" placeholder="Escribe un evento por línea.">${escapeHtml(p.events)}</textarea></label>
<div class="career-tools"><small class="career-count"></small><button type="button" class="ops-btn" data-new-event>＋ Añadir evento</button></div><p class="profile-note">Puedes editar cada evento en su línea. Guarda el perfil para conservar los cambios.</p></section>
        <section hidden id="pref-privacy" class="desk-box profile-block"><h2>${acIcon("eye",20)} Visibilidad pública</h2>
        <p class="profile-note">Tu celular es privado. Elige qué verá el público junto a tu nombre y foto. Puedes comprobar los cambios en la vista previa antes de guardarlos.</p>
        ${fields.map(([k,label],i)=>`<label class="scope-line"><span>${label}<small>${["Tu presentación como orador.","Las áreas en las que te especializas.","Los eventos que has incluido en tu trayectoria.","Permite que tu ficha acreditada aparezca en el directorio cuando Cioratoria la publique."][i]}</small></span><input type="checkbox" role="switch" name="show-${k}" ${p.visible[k]?"checked":""}></label>`).join("")}</section>`}
        <section class="desk-box person-actions"><span id="person-state" role="status">${admin?"Los cambios se guardan en este navegador.":"La vista previa incluye tus cambios sin guardar."}</span><button type="button" id="discard-profile" hidden>Deshacer cambios</button><button class="learn-btn" type="submit">Guardar perfil</button></section>
        ${admin?`<section class="desk-box staff-intro"><h2>Mi trabajo de revisión</h2><p>Las decisiones nuevas se registrarán con tu nombre guardado. En el foro se mantiene la firma del equipo.</p><button class="ops-btn" type="button" data-staff-return>Ir a verificaciones →</button></section>`:verified?renderRatingPanel(state.speakerScores[own.id]||p.ratings,true)+`<section class="desk-box">${badgeShelf(own.id)}</section>`:profileAccreditation()}</div></form>`;
    }
    function localKey(role){return "ci-local-login-v1-"+role}
function localLogin(role){
  try{return JSON.parse(storagePort.data.getItem(localKey(role))||"null")}catch{return null}
}
async function passwordProof(password,salt){
  const raw=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);
  const bits=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",iterations:600000,salt:new Uint8Array(salt)},raw,256);
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}
async function makeLogin(email,password){
  const salt=Array.from(crypto.getRandomValues(new Uint8Array(16)));
  return {email,salt,proof:await passwordProof(password,salt)};
}
async function matchesLogin(record,password){
  return !!record&&(await passwordProof(password,record.salt))===record.proof;
}
function passwordPanel(){
  const record=authLab?account:localLogin(state.role);
  const note=loginMethod==="google"?"Acceso con Google · La contraseña se gestiona en Google.":record?"Acceso por correo · "+escapeHtml(record.email):"Vuelve a ingresar para confirmar tu método de acceso.";
  return `<div class="login-setting"><div><strong>Contraseña de inicio de sesión</strong><p>${note}</p></div><button type="button" id="edit-login">Cambiar contraseña</button></div>`;
}
function editLogin(){
  if(!state.authenticated)return;
  const role=state.role,record=authLab?account:localLogin(role),title="Cambiar contraseña";
  if(loginMethod==="google"||!record){
    const google=loginMethod==="google";
    acDialog(title,"ac-form-dialog login-dialog",`<div class="ac-fields"><h2>Cambiar contraseña</h2>
      <p>${google?"Este acceso de prueba simula el ingreso con Google. Para cambiar la contraseña de una cuenta real, abre Seguridad en tu cuenta de Google y selecciona Contraseña.":"Esta sesión no tiene una contraseña de correo que podamos verificar. Cierra sesión y vuelve a entrar con el método que usaste al registrarte."}</p>
      ${google?'<a class="ac-btn" href="https://myaccount.google.com/security" target="_blank" rel="noopener noreferrer">Abrir seguridad de Google ↗</a>':""}</div>
      <div class="ac-form-actions"><button type="button" class="ac-btn ac-secondary" data-ac-close>Cerrar</button></div>`);
    return;
  }
  const field=(key,label)=>`<label>${label}<span><input name="${key}" type="password" autocomplete="off" required minlength="8" maxlength="128"><button type="button" data-reveal="${key}" aria-label="Mostrar ${label.toLowerCase()}">Mostrar</button></span></label>`;
  const d=acDialog(title,"ac-form-dialog login-dialog",`<form autocomplete="off"><div class="ac-fields"><h2>${title}</h2>
    <p>${authLab?"Confirma tu contraseña actual para cambiarla.":"Solo para probar el ingreso por correo en este navegador. No uses tu clave real. Tu contraseña de Google no cambia."}</p>
    <strong>${escapeHtml(record.email)}</strong>
    ${field("previous","Contraseña actual")}
    ${field("fresh","Nueva contraseña")}<small>Usa entre 8 y 128 caracteres.</small>
    ${field("repeat","Confirmar nueva contraseña")}<div role="alert"></div></div>
    <div class="ac-form-actions"><button type="button" class="ac-btn ac-secondary" data-ac-close>Cancelar</button><button type="submit" class="ac-btn">Guardar contraseña</button></div></form>`);
  const form=d.querySelector("form"),error=d.querySelector("[role=alert]"),submit=d.querySelector("[type=submit]");
  d.querySelectorAll("[data-reveal]").forEach(b=>b.onclick=()=>{
    const f=form.elements[b.dataset.reveal],show=f.type==="password";
    f.type=show?"text":"password";b.textContent=show?"Ocultar":"Mostrar";
    b.setAttribute("aria-label",b.textContent+" "+f.closest("label").firstChild.textContent.toLowerCase());
  });
  form.onsubmit=async e=>{
    e.preventDefault();if(submit.disabled)return;
    const data=new FormData(form),password=data.get("fresh"),email=record.email;
    const fail=t=>error.textContent=t;
    if(!password.trim())return fail("La contraseña no puede contener solo espacios.");
    if(password!==data.get("repeat"))return fail("Las contraseñas nuevas no coinciden.");
    if(password===data.get("previous"))return fail("Elige una contraseña distinta de la actual.");
    submit.disabled=true;error.textContent="";
    try{
      if(authLab){await authLab.change(data.get("previous"),password)}else{if(!await matchesLogin(record,data.get("previous")))return fail("La contraseña actual no es correcta.");
      const next=await makeLogin(email,password);
      if(!d.open||!state.authenticated||state.role!==role)return;
      if(localLogin(role)?.proof!==record?.proof)return fail("La clave cambió en otra pestaña. Vuelve a abrir este formulario.");
      if(localLogin(role==="admin"?"learner":"admin")?.email===email)return fail("Ese correo ya está en uso. Elige otro.");
      storagePort.data.setItem(localKey(role),JSON.stringify(next));}
      d.close();document.querySelector(".login-setting").outerHTML=passwordPanel();
      document.getElementById("edit-login").onclick=editLogin;
      toast("Contraseña actualizada.");
    }catch{fail("No se pudo cambiar la contraseña. Revisa tu clave actual.")}
    finally{submit.disabled=false}
  };
}
function bindProfile(){
      const form=document.querySelector("#profile-form,#team-form");if(!form)return;
      form.querySelector("#edit-login").onclick=editLogin;
      const admin=form.id==="team-form",base=admin?teamProfile():state.profile;
form.querySelector("[data-staff-return]")?.addEventListener("click",()=>{if(form.querySelector("#person-state").dataset.mode!=="idle"&&!confirm("¿Salir sin guardar los cambios de tu perfil?"))return;goDesk("reviews")});
      const own=state.approvedSpeakers.find(v=>v.own),verified=!!own&&state.accreditationRequest==="Acreditada";
      let photo=base.photo,busy=false;
      const remove=form.querySelector("#remove-photo"),undo=form.querySelector("#discard-profile");
      const tabs=[...form.querySelectorAll("[data-pref]")];
      function selectPref(key){
        for(const b of tabs){
          const selected=b.dataset.pref===key;
          b.setAttribute("aria-pressed",String(selected));
          form.querySelector("#pref-"+b.dataset.pref).hidden=!selected;
        }
      }
      for(const b of tabs)b.onclick=()=>selectPref(b.dataset.pref);
      form.addEventListener("invalid",e=>{
        const pane=e.target.closest(".profile-block");
        if(pane)selectPref(pane.id.slice(5));
      },true);
      function refreshProfile(message){
        const key=tabs.find(b=>b.getAttribute("aria-pressed")==="true")?.dataset.pref;
        render();document.querySelector('[data-pref="'+key+'"]')?.click();
        if(message){
          const saved=document.getElementById("person-state");
          saved.dataset.mode="saved";saved.textContent=message;
        }
      }
      remove.onclick=()=>{if(!busy){photo="";update()}};
      undo.onclick=()=>{if(!busy)refreshProfile("Cambios descartados")};
      form.addEventListener("restore-photo",e=>{photo=e.detail;update()});
      const name=form.elements.namedItem("name"),file=form.querySelector("#photo-input"),status=form.querySelector("#person-state");
      const save=form.querySelector('button[type="submit"]');
      const fields=[...form.querySelectorAll('.profile-block input:not([type="checkbox"]),.profile-block textarea,.profile-block select')];
      const controls=[...form.querySelectorAll('.profile-block input,.profile-block textarea,.profile-block select')];
      const read=f=>f.type==="checkbox"?f.checked:f.value;
      const initial=new Map(controls.map(f=>[f,read(f)]));
      const hints={topics:"Separa tus especialidades con comas.",events:"Escribe un evento por línea.",bio:"Cuenta quién eres, qué haces y a qué público te diriges."};
      const tips=new Map();
      for(const field of fields){
        const tip=document.createElement("small");
        tip.className="field-result";tip.id="hint-"+field.name;
        field.after(tip);field.setAttribute("aria-describedby",tip.id);tips.set(field,tip);
      }
      const meter=form.querySelector(".profile-meter"),links=meter.querySelector("#meter-links");
      let previousMissing="";
      function showProgress(){
        const {missing,n,total,percent}=profileProgress(admin,photo,key=>{
          const field=form.elements.namedItem(key);
          return field.value.trim()&&field.validity.valid;
        });
        const signature=JSON.stringify(missing);
        if(signature===previousMissing)return;
        previousMissing=signature;
        meter.dataset.full=String(!missing.length);
        meter.querySelector("#meter-value").textContent=percent+"%";
        if(photo)form.querySelector("#pick-photo").classList.remove("photo-prompt");
        for(const tab of tabs){
          const key=tab.dataset.pref;
          if(key==="privacy")continue;
          const totalFields=key==="account"?3:key==="career"?3:1;
          const pending=missing.filter(m=>m[2]===key||(key==="account"&&m[2]==="photo")).length;
          tab.querySelector("small").textContent=pending?(totalFields-pending)+"/"+totalFields:"✓ Listo";
          tab.querySelector("small").setAttribute("aria-label",pending?pending+" por completar":"Completo");
          tab.dataset.full=String(!pending);
        }
        meter.querySelector("progress").value=percent;
        meter.querySelector("#meter-summary").textContent=missing.length?n+" de "+total+" datos completos · Faltan "+missing.length:"¡Perfil completo! "+total+" de "+total+" datos.";
        meter.querySelector("small").hidden=!missing.length;
        links.innerHTML=Object.entries({photo:"Foto",account:"Cuenta",career:"Trayectoria",prefs:"Preferencias"}).map(([section,title])=>{
          const rows=missing.filter(item=>item[2]===section);
          return rows.length?`<div><strong>${title}</strong>${rows.map(([key,label])=>`<button type="button" data-missing="${key}" data-pane="${section}">${label}${acIcon("right",15)}</button>`).join("")}</div>`:"";
        }).join("");
      }
      links.onclick=e=>{
        const button=e.target.closest("[data-missing]");if(!button)return;
        if(button.dataset.missing==="photo"){form.querySelector("#pick-photo").click();return}
        selectPref(button.dataset.pane);
        const target=form.elements.namedItem(button.dataset.missing);
        target.focus({preventScroll:true});target.scrollIntoView({block:"center"});
      };
      function reviewFields(){
        name.setCustomValidity(name.value.trim()?"":"Escribe el nombre que quieres mostrar.");
        let invalid=null;
        for(const field of fields){
          const tip=tips.get(field),empty=!field.value.trim(),bad=!field.validity.valid;
          const mode=bad?"error":empty?"empty":"filled";
          if(bad&&!invalid)invalid=field;
          tip.dataset.mode=mode;field.setAttribute("aria-invalid",String(bad));
          tip.textContent=bad?(field===name?"Falta tu nombre. Escribe cómo quieres aparecer.":"Incluye el signo + y entre 8 y 15 dígitos en total. Ejemplo: +57 300 123 4567."):
            empty&&field.name==="cell"?phoneHelp:empty?"Opcional"+(hints[field.name]?" · "+hints[field.name]:""):
            field.name==="cell"?"Formato correcto":field.name==="landing"?"Seleccionada":"Completado";
        }
        showProgress();
        const privacy=form.querySelector('[data-pref="privacy"] small');
        if(privacy){const n=controls.filter(f=>f.type==="checkbox"&&f.checked).length;privacy.textContent=n===1?"1 visible":n+" visibles";}
        const changed=controls.filter(f=>initial.get(f)!==read(f));
        const dirty=changed.length>0||photo!==base.photo;
        for(const tab of tabs){
          const pane=form.querySelector("#pref-"+tab.dataset.pref);
          tab.dataset.mark=fields.some(f=>pane.contains(f)&&!f.validity.valid)?"error":changed.some(f=>pane.contains(f))?"edited":"";
        }
        undo.hidden=!dirty;save.disabled=busy||(!dirty&&!invalid);
        save.textContent=invalid?"Revisar datos":dirty?"Guardar cambios":"Guardar perfil";
        status.dataset.mode=invalid?"error":dirty?"edited":"idle";
        status.textContent=busy?"Preparando foto…":invalid?(invalid===name?"Falta el nombre en Cuenta.":"Revisa el celular en Cuenta."):dirty?"Cambios sin guardar en tu perfil":"Sin cambios pendientes";
      }
      reviewFields();
      function draft(){
        const data=new FormData(form),p={...base,photo,visible:{}};
        if(admin)return {photo,name:data.get("name").trim(),cell:data.get("cell").trim(),position:data.get("position").trim()};
        for(const k of ["name","topics","bio","events","cell"])p[k]=data.get(k).trim();
        for(const k of ["topics","bio","events","accreditation"])p.visible[k]=data.has("show-"+k);
        return p;
      }
      function update(){
        const p=draft();
        form.querySelector("#person-name").textContent=p.name||"Tu nombre";
        form.querySelector("#person-photo").innerHTML=personPortrait(p,!admin&&verified);
        remove.hidden=!photo;reviewFields();
      }
      form.oninput=e=>{if(e.target!==file)update()};
profileTools(form,admin);
      form.querySelector("#pick-photo").onclick=()=>file.click();
      file.onchange=async()=>{
        const f=file.files[0];if(!f)return;
        busy=true;file.disabled=true;save.disabled=true;status.textContent="Preparando foto…";
        try{
          if(!["image/png","image/webp","image/jpeg"].includes(f.type))throw Error();
          const b=await createImageBitmap(f),size=Math.min(b.width,b.height),canvas=document.createElement("canvas");
          canvas.width=canvas.height=Math.min(size,600);
          canvas.getContext("2d").drawImage(b,(b.width-size)/2,(b.height-size)/2,size,size,0,0,canvas.width,canvas.height);
          b.close();photo=canvas.toDataURL("image/webp",.91);update();
        }catch{status.textContent="Elige una foto PNG, JPG o WebP válida."}
        finally{busy=false;file.disabled=false;file.value="";const failed=status.textContent.startsWith("Elige una foto");reviewFields();if(failed){status.dataset.mode="error";status.textContent="No se cargó la foto. Elige un PNG, JPG o WebP válido."}}
      };
      form.onsubmit=e=>{
        e.preventDefault();if(busy)return;
        const p=draft();if(!p.name)return;
        if(admin){
          const {teamProfile,firstScreen,compactRows}=state;
          state.teamProfile=p;state.firstScreen=form.elements.landing.value;state.compactRows=form.elements.dense.checked;
          try{saveState()}catch{Object.assign(state,{teamProfile,firstScreen,compactRows});status.dataset.mode="error";status.textContent="No se pudo guardar. Prueba con una foto más pequeña.";return}
          refreshProfile("Perfil administrativo guardado");return;
        }
        const old=state.profile,oldName=own?.name;
        state.profile=p;if(own)own.name=p.name;const request=acOwnRequest();if(request)request.name=p.name;prepareChecks();
        try{saveState()}catch{state.profile=old;if(own)own.name=oldName;if(request)request.name=old.name;prepareChecks();status.dataset.mode="error";status.textContent="No hay espacio para guardar. Prueba con otra foto.";return}
        photoPreview=p.photo;refreshProfile("Perfil y visibilidad guardados");
      };
      if(admin)return;
      form.querySelector("#public-preview").onclick=()=>{
        if(busy||!form.reportValidity())return;
        const p=draft(),v=p.visible,show=verified&&v.accreditation;
        const topics=v.topics?p.topics.split(",").map(t=>t.trim()).filter(Boolean):[];
        const d=acDialog("Vista previa pública","ac-profile ac-"+tone(show?own:{}),`
          <div class="ac-id">${show?cover(own):""}${acWaves(true)}${personPortrait(p,show)}
          <div><div class="ac-kicker">${show?"Acreditación Cioratoria":"Perfil de orador"}</div><h2>${escapeHtml(p.name)}</h2>${show&&own.publicCard?`<p>${escapeHtml(own.publicCard.role)} · ${escapeHtml(own.publicCard.city)}</p>`:""}${show?bookingButton():""}</div></div>
          <div class="ac-panes preview-body">
          ${v.bio&&p.bio?`<h3>Semblanza</h3><p>${escapeHtml(p.bio)}</p>`:""}
          ${topics.length?`<h3>Temas y especialidades</h3><div class="ac-topics">${topics.map(t=>`<span>${escapeHtml(t)}</span>`).join("")}</div>`:""}
          ${v.events&&p.events?`<h3>Eventos como orador</h3><ul>${p.events.split("\n").filter(e=>e.trim()).map(e=>`<li>${escapeHtml(e)}</li>`).join("")}</ul>`:""}
          ${show?renderRatingPanel(state.speakerScores[own.id]||p.ratings,true)+badgeShelf(own.id):""}
          </div><div class="ac-form-actions"><button class="ac-btn" data-ac-close>Volver a editar</button></div>`);
        bindBooking(d,p);bindAcRadar(d);
      };
    }

    function ratingValue(ratings, id) {
      const value = Number(ratings && ratings[id]);
      return Math.max(0, Math.min(100, Number.isFinite(value) ? Math.round(value) : 0));
    }
    function ratingOverall(ratings) {
      const dimensions = state.ratingDimensions || [];
      return dimensions.length ? Math.round(dimensions.reduce((sum, dimension) => sum + ratingValue(ratings, dimension.id), 0) / dimensions.length) : 0;
    }
    // Acreditación · iconos y sello institucional

    function acIcon(key, size = 20) {
      const shapes = {
        home:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
        people:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2m0-17a4 4 0 0 1 0 8m2 2a5 5 0 0 1 4 5v2"/>',
        book:'<path d="M12 6q-4-3-10-2v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15"/>',
        chart:'<path d="M3 3v18h18m-14-5v-5m5 5V5m5 11V8"/>',
        medal:'<path d="m8 10-5-8h6l3 5 3-5h6l-5 8"/><circle cx="12" cy="15" r="7"/><path d="m9 15 2 2 4-4"/>',
        calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2"/>',
        settings:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/>',
        exit:'<path d="M10 4H3v16h7m-1-8h12m-5-5 5 5-5 5"/>',
        plus:'<path d="M12 4v16M4 12h16"/>',
        card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
        chat:'<path d="M5 3h14q3 0 3 3v9q0 3-3 3H9l-6 4V6q0-3 2-3Zm2 6h10m-10 4h6"/>',
        edit:'<path d="m4 16-1 5 5-1L21 7l-4-4L4 16Zm10-10 4 4"/>',
        eye:'<path d="M2 12q10-16 20 0-10 16-20 0Z"/><circle cx="12" cy="12" r="3.5"/>',


        search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
        right: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
        down: '<path d="m6 9 6 6 6-6"/>',
        back: '<path d="m15 5-7 7 7 7"/>',
        next: '<path d="m9 5 7 7-7 7"/>',
        pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.75"/>',
        seal: '<path fill="currentColor" stroke="none" d="M9.2 2a4 4 0 0 1 5.6 0 4.2 4.2 0 0 0 2.5 1.1 4 4 0 0 1 3.6 3.6A4.2 4.2 0 0 0 22 9.2a4 4 0 0 1 0 5.6 4.2 4.2 0 0 0-1.1 2.5 4 4 0 0 1-3.6 3.6 4.2 4.2 0 0 0-2.5 1.1 4 4 0 0 1-5.6 0 4.2 4.2 0 0 0-2.5-1.1 4 4 0 0 1-3.6-3.6A4.2 4.2 0 0 0 2 14.8a4 4 0 0 1 0-5.6 4.2 4.2 0 0 0 1.1-2.5 4 4 0 0 1 3.6-3.6A4.2 4.2 0 0 0 9.2 2Z"/><path d="m7.8 12 2.8 2.8 5.8-6.1" stroke="white" stroke-width="2.3"/>',
        check: '<path d="m5 12 4.5 4.5L19 7"/>',
        file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 12h8m-8 5h6"/>',
        close: '<path d="m6 6 12 12M6 18 18 6"/>',
        video: '<rect x="2" y="5" width="14" height="14" rx="3"/><path d="m16 10 6-3v10l-6-3"/>',
        play: '<rect x="2" y="4.5" width="20" height="15" rx="4"/><path d="m10 9 5 3-5 3z"/>',
        mic: '<rect x="8" y="2" width="8" height="13" rx="4"/><path d="M5 10v1a7 7 0 0 0 14 0v-1m-7 8v4m-3 0h6"/>',
        clock: '<circle cx="12" cy="12" r="9.25"/><path d="M12 6.5V12l4 2"/>',
        upload: '<path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4m-8 0V3m-5 5 5-5 5 5"/>',
        award: '<circle cx="12" cy="9" r="7"/><path d="m7 14-1 8 6-3 6 3-1-8M9 9l2 2 4-4"/>',
        info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 16v-5m0-3h.01"/>',
        world: '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M3 12h18"/>'
      };
      return `<svg class="ac-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[key]}</svg>`;
    }

    function acWaves(small = false) {
      const count = small ? 12 : 32;
      const curves = Array.from({length:count}, (_, i) => {
        const y = i / (count - 1);
        const d = small
          ? `M-5 ${49+y*42} C105 ${9+y*39} 240 ${173-y*90} 410 ${32+y*55}`
          : `M-10 ${270-y*32} C155 ${310-y*260} 250 ${40+y*342} 424 ${148+y*45} S644 ${5+y*298} 790 ${52+y*157}`;
        return `<path d="${d}"/>`;
      }).join("");
      return `<svg aria-hidden="true" class="ac-waves" viewBox="0 0 ${small ? "400 140" : "780 300"}" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="${small ? .95 : 1.1}">${curves}</svg>`;
    }

    function acMedal() {
      const rim = Array.from({length:96}, (_, i) => `<path d="M0 -103v${i % 4 ? 3 : 6}" transform="rotate(${i * 3.75})"/>`).join("");
      const leaf = Array.from({length:8}, (_, i) => `<path transform="rotate(${i*12})" d="M0 57Q-8 48 -15 50Q-10 57 0 57M0 58Q-7 65 -15 62Q-9 58 0 58"/>`).join("");
      return `<svg class="ac-medal" aria-hidden="true" viewBox="-124 -124 248 248">
        <defs>
          <linearGradient id="ac-metal" x2=".86" y2=".94"><stop stop-color="#8dc8ff"/><stop offset=".24" stop-color="#fff"/><stop offset=".51" stop-color="#91bce1"/><stop offset=".79" stop-color="#f7ffff"/><stop offset="1" stop-color="#609dce"/></linearGradient>
          <linearGradient id="ac-enamel" x1="0" y1="0" x2=".85" y2="1"><stop stop-color="#3275cd"/><stop offset=".67" stop-color="#102f77"/><stop offset="1" stop-color="#0a2057"/></linearGradient>
          <radialGradient id="ac-center" cx=".35" cy=".2" r=".9"><stop stop-color="#0e91d4"/><stop offset="1" stop-color="#183983"/></radialGradient>
          <path id="ac-arc-a" d="M-82 0a82 82 0 0 1 164 0"/>
          <path id="ac-arc-b" d="M-92 0a92 92 0 0 0 184 0"/>
          <path id="ac-star" d="m0-5.5 1.7 3.7 4 .3-3.1 2.9 1 4L0 3.2-3.6 5.4l1-4-3.1-2.9 4-.3Z"/>
        </defs>
        <circle r="112" fill="#062764"/><circle r="110" fill="url(#ac-enamel)" stroke="url(#ac-metal)" stroke-width="5"/>
        <circle r="106" stroke="#b8eaff" stroke-width="1" fill="none"/>
        <g stroke="#b1dbff" stroke-width="1.2">${rim}</g>
        <circle r="72.5" fill="url(#ac-center)" stroke="url(#ac-metal)" stroke-width="2.5"/>
        <circle r="68" fill="none" stroke="#94dcff" stroke-opacity=".7"/>
        <g text-anchor="middle" fill="#f4ffff" font-family="Arial, sans-serif" font-weight="700">
          <text font-size="16" letter-spacing="3.3"><textPath href="#ac-arc-a" startOffset="50%">CIORATORIA</textPath></text>
          <text font-size="14.3" letter-spacing="2.8"><textPath href="#ac-arc-b" startOffset="50%">ACREDITACIÓN</textPath></text>
        </g>
        <g fill="url(#ac-metal)"><use href="#ac-star" x="-86"/><use href="#ac-star" x="86"/></g>
        <g fill="#b4eaff" transform="translate(-1 -1) rotate(6)">${leaf}</g>
        <g fill="#b4eaff" transform="translate(1 -1) scale(-1 1) rotate(6)">${leaf}</g>
        <g fill="url(#ac-metal)">
          <rect x="-15" y="-38" width="30" height="50" rx="15"/>
          <path d="M-25-9v6a25 25 0 0 0 50 0v-6M0 23v12m-12 0h24" fill="none" stroke="url(#ac-metal)" stroke-width="5" stroke-linecap="round"/>
        </g>
        <path stroke="#2660a3" stroke-width="2.8" stroke-linecap="round" d="M-15-23h7m-7 7h7m-7 7h7m23-14H8m7 7H8m7 7H8"/>
        <g transform="translate(77 76)"><circle r="31" stroke="white" stroke-width="4" fill="#00a9e5"/><path d="m-14 0 9 9 19-20" fill="none" stroke="white" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/></g>
      </svg>`;
    }

    function renderRatingPanel(ratings, compact = false) {
      const axes = state.ratingDimensions.map((dimension,index) => ({
        label: escapeHtml(dimension.label), score: ratingValue(ratings,dimension.id),
        number: String(index + 1).padStart(2,"0")
      }));
      const overall = ratingOverall(ratings);
      const position = (i, radius) => {
        const angle = Math.PI * (2 * i / axes.length - .5);
        return [(150 + Math.cos(angle) * radius).toFixed(2),(154 + Math.sin(angle) * radius).toFixed(2)];
      };
      const polygon = level => axes.map((axis,i) => position(i,1.12 * (level ?? axis.score)).join(",")).join(" ");
      const rings = [100,80,60,40,20].map(value => `<polygon points="${polygon(value)}" class="ac-ring"/>`).join("");
      const spokes = axes.map((_,i) => `<path d="M150 154L${position(i,112).join(" ")}" class="ac-spoke"/>`).join("");
      const markers = axes.map((axis,i) => {
        const [x,y] = position(i,axis.score * 1.12);
        const [tx,ty] = position(i,137);
        return `<g class="ac-axis" data-axis="${i}"><title>${axis.label} · ${axis.score}/100</title>
          <circle cx="${x}" cy="${y}" r="5" class="ac-point"/>
          <circle cx="${tx}" cy="${ty}" r="14.5" class="ac-number"/>
          <text x="${tx}" y="${ty}" dy=".35em">${axis.number}</text></g>`;
      }).join("");
      const bars = axes.map((axis,i) => `<button type="button" class="ac-attribute" data-axis="${i}" aria-pressed="false">
        <span class="ac-order">${axis.number}</span><span class="ac-attr-name">${axis.label}</span><b>${axis.score}</b>
        <span class="ac-meter"><span style="width:${axis.score}%"></span></span></button>`).join("");
      const hub = axes.every(axis => axis.score >= 36);
      const gradient = compact ? "ac-detail-area" : "ac-own-area";
      return `<section class="ac-skills ${compact ? "ac-skills-detail" : "card"}">
        <div class="ac-skills-title"><h2>Mapa de habilidades</h2><span>${hub ? "Escala de 0 a 100" : "Global · " + overall + "/100"}</span></div>
        <div class="ac-skills-view">
          <svg class="ac-radar" viewBox="-3 -3 306 288" role="img" aria-label="Perfil de oratoria, promedio de ${overall} sobre 100">
            <defs><linearGradient id="${gradient}" x1=".1" y1=".15" x2=".8" y2="1">
              <stop stop-color="#40d5fc" stop-opacity=".64"/><stop offset="1" stop-color="#344bbf" stop-opacity=".38"/>
            </linearGradient></defs>
            ${rings}${spokes}<polygon fill="url(#${gradient})" points="${polygon()}" class="ac-area"/>${markers}
            ${hub ? `<circle cx="150" cy="154" r="33" class="ac-center"/>
              <text x="150" y="158" class="ac-average">${overall}</text><text x="150" y="173" class="ac-average-label">GLOBAL</text>` : ""}
          </svg>
          <div class="ac-attributes">${bars}</div>
        </div>
        <p class="ac-note">${acIcon("info",16)} Puntuaciones de muestra. El valor global es el promedio de los atributos.</p>
      </section>`;
    }

    function bindAcRadar(scope) {
      const panel = scope.querySelector(".ac-skills");
      if (!panel) return;
      let selected = null;
      const controls = [...panel.querySelectorAll("[data-axis]")];
      const focusAxis = id => controls.forEach(control => control.classList.toggle("is-active",control.dataset.axis === id));
      controls.forEach(control => {
        const id = control.dataset.axis;
        control.addEventListener("pointerenter", () => focusAxis(id));
        control.addEventListener("pointerleave", () => focusAxis(selected));
        control.addEventListener("focus", () => focusAxis(id));
        control.addEventListener("blur", () => focusAxis(selected));
        control.addEventListener("click", () => {
          selected = selected === id ? null : id;
          focusAxis(selected);
          panel.querySelectorAll(".ac-attribute").forEach(button => button.setAttribute("aria-pressed",String(button.dataset.axis === selected)));
        });
      });
    }


    const kinds={skill:"Habilidades",award:"Logros",cover:"Fondos"};
    const baseCovers={azure:"Azul",cyan:"Turquesa",violet:"Violeta"};
    const sampleBadges=[
      ["humor","humor","Humor en escena","Usa el humor para crear cercanía sin perder el hilo del mensaje."],
      ["debate","debate","Debate","Contrasta argumentos y responde objeciones con claridad."],
      ["family","family","Para toda la familia","Adapta el lenguaje y los ejemplos a públicos de distintas edades."],
      ["stories","stories","Narración oral","Convierte experiencias en historias con un cierre memorable."],
      ["voice","voice","Voz expresiva","Alterna ritmo, volumen y pausas para sostener la atención."],
      ["listen","listen","Escucha activa","Recoge preguntas del público y las integra en la charla."]
    ].map(([id,icon,title,desc])=>({id,icon,title,desc,kind:"skill"}));
    for(const [id,icon,title,desc] of [
      ["hours","hours","100 horas de oratoria","Acumuló cien horas de presentaciones y talleres."],
      ["stage","stage","25 escenarios","Presentó su trabajo en al menos 25 escenarios distintos."],
      ["world","world","Voz internacional","Participó en conferencias en más de un país."],
      ...[["MX","México"],["AR","Argentina"],["CO","Colombia"],["PE","Perú"],["EC","Ecuador"],["BO","Bolivia"]].map(([code,name])=>[code,code,name,"Participó como orador en un evento de "+name+"."])
    ]) sampleBadges.push({id,icon,title,desc,kind:"award"});
    state.design??={seal:"",items:sampleBadges,backgrounds:{},assigned:{
      jose:["humor","humor","debate","world","CO","MX"],luz:["family","family","listen","hours","BO","AR"],
      "demo-ana":["family","family","stage","CO","EC"],"demo-mateo":["debate","debate","world","BO","PE"],"demo-valeria":["stories","stories","hours","stage","AR","CO"]
    }};
    const design=()=>state.design;
    const art=id=>design().items.find(x=>x.id===id);
    const bg=p=>design().backgrounds[p.id]||p.tone||"azure";
    const tone=p=>baseCovers[bg(p)]?bg(p):"azure";
    function cover(p){
      const item=art(bg(p));
      return item?.kind==="cover"?`<img class="custom-cover" src="${escapeHtml(item.image)}" alt="">`:"";
    }
    function mark(){
      return design().seal?`<img class="custom-mark" src="${escapeHtml(design().seal)}" alt="Perfil acreditado">`:`<img class="custom-mark official-mark" src="perfil-acreditado.png?v=097a9d50" alt="Sello de perfil acreditado">`;
    }
    const insignias={
      humor:'<path d="M16 16q16 7 32 0v14q0 14-16 20-16-6-16-20Z M22 29q3-5 6 0m8 0q3-5 6 0M24 35q8 13 16 0Z"/>',
      debate:'<path d="M14 16h27v18H26l-8 7v-7h-4Z M46 25h5v19h-5v6l-8-6H28v-4M21 23h13m-13 5h8"/>',
      family:'<circle cx="32" cy="21" r="6"/><circle cx="17" cy="28" r="4"/><circle cx="47" cy="28" r="4"/><path d="M22 47v-6a10 10 0 0 1 20 0v6ZM17 45h-6v-4q0-6 7-6m29 10h6v-4q0-6-7-6"/>',
      stories:'<path d="M32 24q-7-6-19-5v24q12-1 19 5 7-6 19-5V19q-12-1-19 5v24M19 27l7 2m-7 5 7 2m12-7 7-2m-7 9 7-2"/>',
      voice:'<rect x="25" y="12" width="14" height="25" rx="7"/><path d="M18 29a14 14 0 0 0 28 0M32 43v8m-8 0h16M26 21h5m-5 6h5"/>',
      listen:'<path d="M16 29a13 13 0 1 1 23 8q-5 5-6 9a8 8 0 0 1-15-3m5-14a6 6 0 1 1 10 4l-5 6m19-17q5 7 0 14m5-19q8 12 0 24"/>',
      hours:'<circle cx="32" cy="35" r="15"/><path d="M27 14h10m-5 0v6m13 4 4-4M32 26v10l7 4"/>',
      stage:'<path d="M15 46h34M19 40h26M14 17h36M15 18q0 12 7 13l-5 9m32-22q0 12-7 13l5 9M32 31v9"/><circle cx="32" cy="26" r="4"/>',
      world:'<circle cx="32" cy="32" r="18"/><ellipse cx="32" cy="32" rx="8" ry="18"/><path d="M14 32h36M18 22q14 6 28 0M18 42q14-6 28 0"/>'
    };
    const ribbons={MX:["#00694a","white","#d72434"],AR:["#73bcfa","white","#73bcfa"],CO:["#ffce06","#12469b","#d01e34"],PE:["#da1930","white","#da1930"],EC:["#ffdc00","#034ea2","#e32b26"],BO:["#d52b1e","#f9e300","#007934"]};
    function artworkKey(x){
      const key=sampleBadges.find(b=>b.id===x?.icon)||sampleBadges.find(b=>b.id===x?.id);
      return key?.id||(x?.kind==="award"?"world":"voice");
    }
    function insigniaImage(key){
      const country=ribbons[key],gold=country||["world","world","stage"].includes(key);
      const shape=gold?'<circle cx="32" cy="32" r="30"/>':'<path d="M32 2 59 17v30L32 62 5 47V17Z"/>';
      const vertical=key==="MX"||key==="PE",wide=key==="CO"||key==="EC";
      const flag=country?`<clipPath id="disc"><circle cx="32" cy="32" r="22"/></clipPath><g clip-path="url(#disc)">${country.map((color,i)=>`<rect width="50" height="50" x="${vertical?8+16*i:7}" y="${vertical?7:wide?[8,32,43][i]:8+16*i}" fill="${color}"/>`).join("")}</g><rect x="17" y="33" width="30" height="17" rx="7" fill="#142852"/><text x="32" y="46" font-family="Arial,sans-serif" text-anchor="middle" fill="white" font-size="13" font-weight="bold">${key}</text>`:"";
      const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="rim" x2=".7" y2="1"><stop stop-color="${gold?"#ca821b":"#03bcee"}"/><stop offset=".48" stop-color="${gold?"#fff0aa":"#a8f4ff"}"/><stop offset="1" stop-color="${gold?"#b66d0b":"#1568cf"}"/></linearGradient><linearGradient id="core" x2=".35" y2="1"><stop stop-color="${gold?"#364785":"#138dd4"}"/><stop offset="1" stop-color="#10245e"/></linearGradient></defs><g fill="url(#rim)">${shape}</g><g fill="url(#core)" transform="translate(3.2 3.2) scale(.9)">${shape}</g>${flag||`<g stroke="${gold?"#ffe39b":"white"}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round" fill="none">${insignias[key]}</g>`}</svg>`;
      return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
    }
    function badgeIcon(x){
      if(!x.image&&["seal","cover"].includes(x.kind))return "";
      return `<span aria-hidden="true" class="badge-art ${x.kind}"><img src="${escapeHtml(x.image||insigniaImage(artworkKey(x)))}" alt=""></span>`;
    }
    function badgeStrip(id){
      const assigned=design().assigned[id]||[];
      const groups=["skill","award"].map(k=>{
        const items=design().items.filter(x=>x.kind===k&&assigned.includes(x.id));
        if(!items.length)return "";
        const slots = Math.max(3, Math.min(5, items.length));
        return `<div style="--slots:${slots}"><span>${kinds[k]}</span><div class="strip-icons">${items.map(x=>`<button type="button" data-tip="${escapeHtml(x.id)}" aria-label="${escapeHtml(x.title)}" aria-description="${escapeHtml(x.desc)}">${badgeIcon(x)}</button>`).join("")}</div></div>`;
      }).join("");
      return groups?`<div class="badge-strip">${groups}</div>`:"";
    }
    function bindTips(){
      const buttons=document.querySelectorAll(".ac-directory .ac-person .strip-icons [data-tip]");
      if(!buttons.length)return;
      const tip=document.createElement("div");
      tip.className="badge-float";tip.hidden=true;tip.setAttribute("role","tooltip");document.body.append(tip);
      let current,locked;
      function close(){tip.hidden=true;current=null;locked=null}
      function show(b){
        const x=art(b.dataset.tip);if(!x)return;
        current=b;tip.innerHTML=`<strong>${escapeHtml(x.title)}</strong>${escapeHtml(x.desc)}`;tip.hidden=false;
        const r=b.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
        tip.style.left=Math.max(10,Math.min(innerWidth-w-10,r.left+(r.width-w)/2))+"px";
        tip.style.top=Math.max(6,Math.min(innerHeight-h-6,r.top>h+10?r.top-h-9:r.bottom+9))+"px";
      }
      buttons.forEach(b=>{
        b.onpointerenter=e=>{if(e.pointerType==="mouse"){locked=null;show(b)}};
        b.onpointerleave=e=>{if(e.pointerType==="mouse"&&current===b)close()};
        b.onfocus=()=>show(b);
        b.onblur=()=>{if(current===b)close()};
        b.onclick=()=>{if(locked===b)return close();locked=b;show(b)};
      });
      const ctl=new AbortController(),opt={signal:ctl.signal};
      document.addEventListener("pointerdown",e=>{if(!e.target.closest("[data-tip]"))close()},opt);
      document.addEventListener("keydown",e=>{if(e.key==="Escape")close()},opt);
      window.addEventListener("resize",close,opt);window.addEventListener("scroll",close,opt);
      const dispose=()=>{ctl.abort();tip.remove()};
      disposeTips=dispose;
    }
    let disposeTips;

    function badgeBody(x){return badgeIcon(x)+`<span><strong>${escapeHtml(x.title)}</strong><small>${escapeHtml(x.desc)}</small></span>`}
    function badgeShelf(id){
      const assigned=design().assigned[id]||[];
      return `<div class="shelf">${["skill","award"].map(k=>{
        const items=design().items.filter(x=>x.kind===k&&assigned.includes(x.id));
        return `<h3>${k==="skill"?"Habilidades destacadas":"Logros"} <small>· ${items.length}</small></h3><div class="badge-grid">${items.map(x=>`<div class="badge-entry">${badgeBody(x)}</div>`).join("")||"<span>Sin asignar</span>"}</div>`;
      }).join("")}<p>Habilidades y logros de prueba. Las participaciones por país son ilustrativas.</p></div>`;
    }
    let studioPage="assign", chosenSpeaker="jose";
    function studio(){
      const people=allRatedSpeakers(),person=people.find(p=>p.id===chosenSpeaker)||people[0];
      const selected=design().assigned[person.id]||[];
      const nav=Object.entries({assign:"Por orador",...kinds,seal:"Sello"}).map(([key,label])=>`<button data-page="${key}" aria-pressed="${key===studioPage}">${label}</button>`).join("");
      let body;
      if(studioPage==="assign"){
        body=`<form id="award-form"><div class="studio-row"><label>Orador acreditado<select id="speaker-choice" class="ac-input">${people.map(p=>`<option value="${escapeHtml(p.id)}" ${p===person?"selected":""}>${escapeHtml(p.name)}</option>`).join("")}</select></label><button class="ac-btn">Guardar perfil</button></div>
          <div class="studio-layout"><div><div id="portrait-preview"></div><label>Fondo del perfil<select class="ac-input" name="background">${[...Object.entries(baseCovers),...design().items.filter(x=>x.kind==="cover").map(x=>[x.id,x.title])].map(([key,title])=>`<option value="${key}" ${bg(person)===key?"selected":""}>${escapeHtml(title)}</option>`).join("")}</select></label></div>
          <div>${["skill","award"].map(k=>`<h3>${kinds[k]}</h3><div class="badge-grid">${design().items.filter(x=>x.kind===k).map(x=>`<label class="badge-entry"><input type="checkbox" name="badges" value="${x.id}" ${selected.includes(x.id)?"checked":""}>${badgeBody(x)}</label>`).join("")||"Crea la primera distinción en el catálogo."}</div>`).join("")}</div></div><button class="ac-btn">Guardar perfil</button></form>`;
      }else if(studioPage==="seal"){
        body=`<h3>Sello de acreditación</h3><p>Se muestra debajo de la foto de todos los oradores acreditados.</p><div class="studio-row"><div class="seal-example">${mark()}</div><button data-create class="ac-btn">Cargar imagen</button><button class="ac-btn ac-secondary" data-reset-mark>Restaurar sello oficial</button></div>`;
      }else{
        body=`<div class="studio-row"><p>${studioPage==="cover"?"Puedes añadir imágenes a los tres fondos originales.":"Los cambios se aplican a todos los perfiles que tienen esta distinción."}</p><button data-create class="ac-btn">${{cover:"Subir fondo",skill:"Crear habilidad",award:"Crear logro"}[studioPage]}</button></div>
          <div class="badge-grid">${design().items.filter(x=>x.kind===studioPage).map(x=>`<div class="badge-entry">${badgeBody(x)}<button class="edit-item" data-edit="${x.id}">Editar</button></div>`).join("")||"Todavía no hay imágenes cargadas."}</div>`;
      }
      return `<div class="ac-queue studio"><div class="review-filters checks-nav">${nav}</div>${body}</div>`;
    }

    function studioAllowed(){return state.authenticated&&state.role==="admin"&&state.activeView==="admin"&&state.adminTab==="studio"}
    function storeDesign(change){
      if(!studioAllowed())return false;
      const old=structuredClone(state.design);
      change(state.design);
      try{saveState()}catch{state.design=old;alert("No hay espacio para guardar la imagen. Elige una más pequeña.");return false}
      render();toast("Cambios guardados en este navegador.");return true;
    }
    function editArt(x){
      if(!studioAllowed())return;
      const kind=x?.kind||studioPage, seal=kind==="seal", landscape=kind==="cover", badge=!seal&&!landscape;
      let image=x?.image||"";
      const dialog=acDialog("Editar diseño","ac-form-dialog",`
        ${acRequestHeader("Acreditación",seal?"Cambiar sello":(x?"Editar ":"Crear ")+({award:"logro",skill:"habilidad",cover:"fondo"})[kind],landscape?"Usa una imagen horizontal. Se recortará para cubrir la cabecera.":badge?"Selecciona un diseño de la colección o carga tu propia imagen.":"Usa una imagen horizontal con fondo transparente.")}
        <form><div class="ac-fields studio-fields">
        ${seal?"":`<label>Título<input name="title" class="ac-input" required maxlength="55" value="${escapeHtml(x?.title)}"></label>`}
        ${badge?`<label>Descripción<textarea required name="desc" class="ac-input" maxlength="240">${escapeHtml(x?.desc)}</textarea></label><label>Ícono de la colección<select class="ac-input" name="icon">${sampleBadges.map(a=>`<option value="${a.id}" ${a.id===artworkKey(x||{kind})?"selected":""}>${escapeHtml(a.title)}</option>`).join("")}</select></label>`:""}
        <label>Imagen PNG, JPG o WebP<input type="file" class="ac-input" accept="image/png,image/jpeg,image/webp"></label>
        <div class="asset-preview"></div><small role="alert"></small>
        </div><div class="ac-form-actions">${x?`<button type="button" class="ac-btn ac-secondary" data-remove>Eliminar</button>`:""}<button type="button" class="ac-btn ac-secondary" data-ac-close>Cancelar</button><button class="ac-btn" type="submit">Guardar</button></div></form>`);
      const form=dialog.querySelector("form"),file=form.querySelector("[type=file]"),msg=form.querySelector("small"),save=form.querySelector("[type=submit]"),icon=form.elements.namedItem("icon");
      function preview(){form.querySelector(".asset-preview").innerHTML=seal?(image?`<img class="ops-seal" src="${image}" alt="Sello">`:mark()):landscape&&image?`<img src="${image}" alt="Vista previa del fondo">`:badgeIcon({image,kind,icon:icon?.value||""})}
      preview();
      if(icon)icon.onchange=()=>{file.value="";image="";preview()};
      file.onchange=async()=>{
        const f=file.files[0];if(!f)return;
        save.disabled=true;file.disabled=true;if(icon)icon.disabled=true;
        msg.textContent="";
        try{
          if(!["image/png","image/webp","image/jpeg"].includes(f.type)||f.size>12000000)throw Error();
          const bitmap=await createImageBitmap(f),canvas=document.createElement("canvas");
          const ratio=Math.min(1,(landscape?1200:seal?840:192)/Math.max(bitmap.width,bitmap.height));
          canvas.width=Math.max(1,Math.round(bitmap.width*ratio));canvas.height=Math.max(1,Math.round(bitmap.height*ratio));
          canvas.getContext("2d").drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
          image=canvas.toDataURL("image/webp",.89);preview();
        }catch{file.value="";msg.textContent="Selecciona una imagen válida de hasta 12 MB."}
        finally{save.disabled=false;file.disabled=false;if(icon)icon.disabled=false}
      };
      form.querySelector("[data-remove]")?.addEventListener("click",()=>{
        if(!confirm("¿Eliminar «"+x.title+"» del catálogo y de los perfiles que lo usan?"))return;
        if(storeDesign(d=>{
          d.items=d.items.filter(a=>a.id!==x.id);
          for(const key in d.assigned)d.assigned[key]=d.assigned[key].filter(id=>id!==x.id);
          for(const key in d.backgrounds)if(d.backgrounds[key]===x.id)delete d.backgrounds[key];
        }))dialog.close();
      });
      form.onsubmit=e=>{
        e.preventDefault();if(save.disabled)return;
        const data=new FormData(form),title=data.get("title")?.trim(),desc=data.get("desc")?.trim(),symbol=icon?.value.trim();
        if((!seal&&!title)||(badge&&!desc)||(!image&&!symbol)){msg.textContent="Completa los campos y selecciona una imagen o un ícono.";return}
        if(storeDesign(d=>{
          if(seal){d.seal=image;return}
          const item={id:x?.id||"art-"+Date.now(),kind,title,desc,icon:symbol,image};
          if(x)d.items[d.items.indexOf(x)]=item;else d.items.push(item);
        }))dialog.close();
      };
    }
    function bindStudio(){
      const root=document.querySelector(".studio");
      if(!root||!studioAllowed())return;
      root.querySelectorAll("[data-page]").forEach(b=>b.onclick=()=>{studioPage=b.dataset.page;render()});
      root.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>editArt(art(b.dataset.edit)));
      root.querySelector("[data-create]")?.addEventListener("click",()=>editArt());
      root.querySelector("[data-reset-mark]")?.addEventListener("click",()=>storeDesign(d=>d.seal=""));
      const form=root.querySelector("form");if(!form)return;
      const select=form.querySelector("#speaker-choice"),background=form.elements.background;
      select.onchange=()=>{chosenSpeaker=select.value;render()};
      const p=allRatedSpeakers().find(v=>v.id===select.value);
      function preview(){
        const value=background.value;
        root.querySelector("#portrait-preview").innerHTML=`<div class="ac-person ac-${baseCovers[value]?value:"azure"}"><div class="ac-cover">${art(value)?.image?`<img class="custom-cover" src="${art(value).image}" alt="">`:""}${acWaves(true)}${acPortrait(p)}</div><h3>${escapeHtml(p.name)}</h3><div class="ops-awards">${new FormData(form).getAll("badges").map(id=>badgeIcon(art(id))).join("")}</div></div>`;
      }
      form.addEventListener("change",event=>{if(event.target!==select)preview()});preview();
      form.onsubmit=e=>{
        e.preventDefault();
        if(!allRatedSpeakers().some(v=>v.id===p.id))return;
        storeDesign(d=>{d.assigned[p.id]=new FormData(form).getAll("badges");d.backgrounds[p.id]=background.value});
      };
    }

    function acPortrait(profile, verified=true) {
      return personPortrait(profile,verified);
    }
    function acMetrics(profile) {

      return `<dl class="ac-metrics">${[[profile.years,"Experiencia"],[profile.events,"Eventos"],[profile.people,"Asistentes"]].map(([value,key]) =>
        `<div><dt>${key}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}</dl>`;
    }
    function renderAccreditedProfileCard(profile) {
      return `<article class="ac-person ac-${tone(profile)}">
        <div class="ac-cover">
          ${cover(profile)}${acWaves(true)}
          <div class="ac-grade"><strong>${ratingOverall(profile.ratings)}</strong>Global</div>${profile.full?`<span class="ci-code">${profile.accreditationId}</span>`:""}
          ${acPortrait(profile)}
        </div>
        <div class="ac-caption">
          <h3>${escapeHtml(profile.name)}</h3>
          <p>${escapeHtml(profile.role)}</p>
          <span class="ac-city">${flag(profile)}${escapeHtml(profile.city)}</span>
        </div>
        ${acMetrics(profile)}
        ${badgeStrip(profile.id)}
        <button class="ac-open" data-demo-speaker="${escapeHtml(profile.id)}" aria-label="Ver perfil de ${escapeHtml(profile.name)}">Ver perfil ${acIcon("right",18)}</button>
      </article>`;
    }

    function acAction() {
      if (state.role === "admin" && state.authenticated) return `<button class="ac-btn" data-ac-review>Revisar solicitudes ${acIcon("right",18)}</button>`;
      const label = {
        "Acreditada": "Ver mi acreditación", "En revisión": "Consultar solicitud", "Requiere información": "Actualizar solicitud","No aprobado":"Corregir solicitud"
      }[state.authenticated ? state.accreditationRequest : "Sin iniciar"] || "Solicitar acreditación";
      return `<button class="ac-btn" data-action="show-accreditation-form">${label} ${acIcon("right",18)}</button>`;
    }

    function acStatus() {
      if (!state.authenticated) {
        return `<div class="ac-status"><div class="ac-status-icon">${acIcon("file",24)}</div>
          <div><h3>¿Quieres acreditarte?</h3><p>Ingresa para iniciar el proceso o consultar una solicitud anterior.</p></div>
          <div class="speaker-actions">${acAction()}<button class="ac-btn ac-secondary" data-action="show-accreditation-form">Consultar solicitud</button></div>
        </div>`;
      }
      const admin = state.authenticated && state.role === "admin";
      const status = state.accreditationRequest;
      const copy = {
        "Sin iniciar": "Presenta tu trayectoria y elige entre un video y una reunión virtual.",
        "En revisión": "Cioratoria recibió tu solicitud. Aquí verás si el equipo necesita más información.",
        "No aprobado":"Revisa la decisión y presenta los ajustes que consideres necesarios.",
        "Requiere información": "El equipo te pidió completar la información. Abre tu solicitud para ver el comentario.",
        "Acreditada": "Cioratoria revisó tu trayectoria. Ya puedes consultar tu acreditación de muestra."
      };
      return `<div class="ac-status">
        <div class="ac-status-icon">${acIcon(admin ? "file" : status === "Acreditada" ? "award" : status === "En revisión" ? "clock" : "mic",24)}</div>
        <div><h3>${admin ? "Revisión de solicitudes" : "Mi solicitud"} <span class="ac-tag">${admin ? state.applications.filter(a=>a.status!==notApproved).length + " pendientes" : escapeHtml(status)}</span></h3>
        <p>${admin ? "Consulta la documentación y registra la decisión de Cioratoria." : copy[status] || copy["En revisión"]}</p></div>
        ${acAction()}
      </div>`;
    }


    function listedSpeakers(){
      const entries=state.approvedSpeakers.filter(p=>p.publicCard?.show&&state.speakerScores[p.id]&&(!p.own||state.profile.visible?.accreditation));
      return [...demoAccreditedProfiles,...entries.map(p=>{
        const card=p.publicCard,owner=p.own?state.profile:null;
        const bio=owner?(owner.visible.bio?owner.bio:""):card.bio;
        const topics=owner?(owner.visible.topics?owner.topics:""):card.topics;
        const events=owner&&owner.visible.events?owner.events:"";
        return {id:p.id,name:p.name,photo:owner?.photo||"",city:card.city,role:card.role,
          ratings:state.speakerScores[p.id],bio:bio||"Perfil acreditado por Cioratoria.",
          specialties:(topics||"").split(",").map(v=>v.trim()).filter(Boolean),highlights:events.split("\n").filter(Boolean),
          accreditationId:p.accreditationId||"CI-DEMO",accreditedAt:p.decision?.date||"Demostración",
          years:card.years?card.years+(card.years==="1"?" año":" años"):"—",events:card.events||"—",people:card.people||"—",
          validations:["Identidad","Pago de acreditación","Hoja de vida","Experiencia como orador"]};
      })];
    }
    function directoryEntry(id){
      if(!isStaff())return;
      const speaker=state.approvedSpeakers.find(p=>p.id===id);
      if(!speaker)return;
      const card=speaker.publicCard||{},allowed=!!state.speakerScores[id]&&(!speaker.own||state.profile.visible?.accreditation);
      const d=acDialog("Ficha del directorio","ac-form-dialog ops-dialog",`
        ${acRequestHeader("Ficha del directorio",speaker.name,"Completa la información pública. Los documentos y las notas de revisión son privados.")}
        <form><div class="ac-fields">
          <label>Presentación breve<input class="ac-input" required maxlength="70" name="role" value="${escapeHtml(card.role||"Orador acreditado")}"></label>
          <label>Ciudad y país<input class="ac-input" name="city" maxlength="70" required placeholder="Ej. La Paz, Bolivia" value="${escapeHtml(card.city)}"></label>
          ${speaker.own?'<p class="ops-info">La foto, la semblanza, los temas y los eventos se toman del perfil según sus opciones de visibilidad.</p>':`<label>Semblanza pública<textarea name="bio" class="ac-input" maxlength="600" rows="3">${escapeHtml(card.bio)}</textarea></label><label>Temas separados por comas<input class="ac-input" name="topics" maxlength="220" value="${escapeHtml(card.topics)}"></label>`}
          <div class="ops-numbers">${["years","events","people"].map((key,i)=>`<label>${["Años","Eventos","Asistentes"][i]}<input name="${key}" class="ac-input" type="number" min="0" max="${i===0?110:100000000}" value="${escapeHtml(card[key])}"></label>`).join("")}</div>
          ${allowed?"":`<p class="ops-info">${!state.speakerScores[id]?"Califica al orador antes de mostrarlo en el directorio.":"La persona ha ocultado la acreditación en su perfil."}</p>`}
          <label class="review-tick"><input name="show" type="checkbox" ${allowed?"":"disabled"} ${card.show&&allowed?"checked":""}> Mostrar en el directorio de esta demo</label>
        </div><div class="ac-form-actions"><button class="ac-btn ac-secondary" type="button" data-ac-close>Cancelar</button><button class="ac-btn">Guardar ficha</button></div></form>`);
      d.querySelector("form").onsubmit=e=>{
        e.preventDefault();
        const data=new FormData(e.target),values=Object.fromEntries([...data].map(([k,v])=>[k,v.trim()]));
        if(!values.role||!values.city)return alert("Completa la presentación y la ciudad.");
        commitAdmin(()=>{speaker.publicCard={...values,show:allowed&&data.has("show")}},"Ficha del directorio actualizada.",d);
      };
    }


    function renderAccreditation() {
      const countries = [...new Set(listedSpeakers().map(profile => profile.city.split(", ").pop()))].sort();
      const steps = [
        ["check","Verifica tu identidad y pago","El administrador comprueba tu documento y el soporte de pago de la acreditación antes de evaluar tu experiencia."],
        ["file","Comparte tu trayectoria","Presenta tu hoja de vida con la formación y los eventos en los que has participado."],
        ["video","Muestra tu experiencia","Envía un video de tu participación como orador o solicita una reunión virtual."],
        ["award","Recibe una respuesta","Cioratoria revisa tu experiencia y te indica si obtuviste la acreditación o si falta información."]
      ];
      return `<div class="ac-page">
        <section class="ac-directory" aria-labelledby="ac-directory-title">
          <header class="ac-banner finder">
            ${acWaves()}
            <div class="ac-intro">
            <span class="ac-kicker">Directorio de Cioratoria</span>
            <h1>Encuentra la voz para<br><span>tu próximo evento</span></h1>
            <p>¿Buscas un conferencista, un orador o un coach? Explora sus especialidades y conoce su trayectoria antes de elegir.</p>
            <div class="ac-tools" role="search" aria-label="Directorio de oradores">
              <label class="ac-control">${acIcon("search",19)}<input id="ac-search" type="search" placeholder="Busca por nombre, tema o habilidad" aria-label="Buscar por nombre, código, ciudad, tema o habilidad" autocomplete="off"></label>
              <label class="ac-control ac-country">${acIcon("world",18)}<select id="ac-country" aria-label="Filtrar por país"><option value="">Todos los países</option>${countries.map(country => `<option>${escapeHtml(country)}</option>`).join("")}</select>${acIcon("down",16)}</label>
            </div>
            </div>
          </header>
          <div class="ac-dir-head">
            <div><h2 id="ac-directory-title">Oradores acreditados</h2><p>Las puntuaciones, la experiencia y las cifras de participación son datos de prueba.</p></div>
            <span role="status" id="ac-count"></span>
          </div>
          <div class="ac-grid">${listedSpeakers().map(renderAccreditedProfileCard).join("")}</div>

          <div class="ac-empty" hidden>${acIcon("search",28)}<h3>No encontramos perfiles</h3><p>Prueba con otro nombre, especialidad o país.</p><button class="ac-btn ac-secondary" data-ac-reset>Limpiar filtros</button></div>
        </section>
        <section id="ac-process" tabindex="-1" aria-labelledby="ac-process-title">
          <div class="speaker-intro">
            <div>${mark()}</div>
            <div><span class="ac-kicker">Para oradores</span>
            <h2 id="ac-process-title">Cómo obtener la acreditación</h2>
            <p>Cioratoria revisa tu trayectoria y respalda tu experiencia con un perfil que muestra tus habilidades y logros. La acreditación es independiente de los certificados de los cursos.</p></div>
          </div>
          <ol class="ac-steps">${steps.map(([icon,title,desc], index) => `<li><div class="ac-step-top"><span>${acIcon(icon,24)}</span><b>Paso 0${index+1}</b></div><h3>${title}</h3><p>${desc}</p></li>`).join("")}</ol>
          ${acStatus()}
        </section>
      </div>`;
    }

    function bindAccreditation() {
      const directory = document.querySelector(".ac-directory");
      if (directory) {
        const search = directory.querySelector("#ac-search");
        const country = directory.querySelector("#ac-country");
        const cards = [...directory.querySelectorAll(".ac-person")];
        const fold = value => value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
        const filter = () => {
          const terms = fold(search.value).split(/\s+/);
          let count = 0;
          listedSpeakers().forEach((profile, index) => {
            const text = fold([profile.name,profile.full,profile.accreditationId,profile.city,profile.role,profile.full?"Misión Oratoria":"",...profile.specialties,...design().items.filter(x=>x.kind==="skill"&&design().assigned[profile.id]?.includes(x.id)).map(x=>x.title)].join(" "));
            const show = terms.every(term => text.includes(term)) && (!country.value || profile.city.split(", ").pop() === country.value);
            cards[index].hidden = !show;
            if (show) count++;
          });
          directory.querySelector("#ac-count").textContent = count === 1 ? "1 perfil" : count + " perfiles";
          directory.querySelector(".ac-empty").hidden = count > 0;
        };
        search.addEventListener("input",filter);
        country.addEventListener("change",filter);
        directory.querySelector("[data-ac-reset]").addEventListener("click", () => {
          search.value = country.value = "";
          filter();
          search.focus();
        });
        filter();
        document.querySelectorAll("[data-ac-review]").forEach(button => button.addEventListener("click", () => {
          if (!state.authenticated || state.role !== "admin") return;
          state.activeView = "admin";
          deskQuery=deskStatus="";state.adminTab = "reviews";
          render();
          window.scrollTo(0,0);
        }));
      }

    }

    function acDialog(title, className, content) {
      const dialog = document.createElement("dialog");
      dialog.className = "ac-dialog " + className;
      dialog.setAttribute("aria-label",title);
      dialog.innerHTML = `<div class="ac-scroll"><button autofocus class="ac-dismiss" type="button" aria-label="Cerrar">${acIcon("close",20)}</button>${content}</div>`;
      document.body.append(dialog);
      dialog.querySelector(".ac-dismiss").addEventListener("click", () => dialog.close());
      dialog.querySelectorAll("[data-ac-close]").forEach(el => el.addEventListener("click", () => dialog.close()));
      dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
      dialog.addEventListener("close", () => dialog.remove(), {once:true});
      dialog.showModal();
      return dialog;
    }

    function bookingButton(){
      return `<button type="button" class="conference"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 17a10 10 0 1 1 4 4l-6 1z"/><path stroke="none" fill="currentColor" d="M8 6c-4 3 5 14 9 11l1-2-4-2-1 1c-1-1-3-2-3-4l1-1-2-3Z"/></svg>Solicitar conferencia</button>`;
    }
    function bindBooking(parent,p){
      const trigger=parent.querySelector(".conference");
      if(!trigger)return;
      trigger.onclick=()=>{
        const bo=p.city?.endsWith("Bolivia");
        const dialog=acDialog("Solicitar conferencia","ac-form-dialog booking",`
          ${acRequestHeader("Solicitar conferencia",p.name,"Personaliza el mensaje para consultar disponibilidad y honorarios con Cioratoria.")}
          <form>
          <div class="ac-fields">
            <label>WhatsApp de Cioratoria<select class="ac-input" name="office">
              <option value="573132197682">Colombia · +57 313 219 7682</option><option value="59174283079" ${bo?"selected":""}>Bolivia · +591 742 83079</option>
            </select></label>
            <label>Tu nombre u organización<input class="ac-input" name="sender" maxlength="80" placeholder="Opcional"></label>
            <label>Evento o tema<input class="ac-input" name="eventName" maxlength="100" placeholder="Ej. Encuentro de liderazgo"></label>
            <div class="book-pair"><label>Fecha prevista<input class="ac-input" name="when" maxlength="60" placeholder="Por definir"></label>
            <label>Ciudad o modalidad<input class="ac-input" name="where" maxlength="75" placeholder="Ej. Bogotá o virtual"></label></div>
            <label>Mensaje para WhatsApp<textarea class="ac-input" name="message" rows="6" maxlength="1200" required></textarea></label>
            <button type="button" class="remake" hidden>Volver a generar con los datos del evento</button>
            <p>WhatsApp abrirá el mensaje listo para revisar y enviar.</p>
          </div>
          <div class="ac-form-actions"><button class="ac-btn ac-secondary" data-ac-close type="button">Cancelar</button><button class="ac-btn" type="submit">Abrir WhatsApp</button></div></form>`);
        const form=dialog.querySelector("form"),message=form.elements.message,reset=form.querySelector(".remake");
        function compose(){
          const data=new FormData(form),val=k=>data.get(k).trim();
          message.value=["¡Hola, Cioratoria!"+(val("sender")?" Soy "+val("sender")+".":""),"Me gustaría solicitar una conferencia con "+p.name+(p.accreditationId?" ("+p.accreditationId+")":"")+".",val("eventName")&&"Evento o tema: "+val("eventName"),val("when")&&"Fecha prevista: "+val("when"),val("where")&&"Lugar o modalidad: "+val("where"),"¿Podrían indicarme su disponibilidad, honorarios y los pasos para reservar? Muchas gracias."].filter(Boolean).join("\n");
          reset.hidden=true;message.setCustomValidity("");
        }
        compose();reset.onclick=compose;
        form.oninput=e=>{
          if(e.target===message){reset.hidden=false;message.setCustomValidity("")}
          else if(reset.hidden)compose();
        };
        form.onsubmit=e=>{
          e.preventDefault();
          if(!message.value.trim()){message.setCustomValidity("Escribe un mensaje.");message.reportValidity();return}
          window.open("https://wa.me/"+form.elements.office.value+"?text="+encodeURIComponent(message.value.trim()),"_blank","noopener,noreferrer");
        };
      };
    }

    function showDemoAccreditedProfile(profileId) {
      const profile = listedSpeakers().find(item => item.id === profileId);
      if (!profile) return;
      const visible = [...document.querySelectorAll(".ac-person:not([hidden]) [data-demo-speaker]")].map(btn => btn.dataset.demoSpeaker);
      const current = visible.indexOf(profileId);
      const names = ["Habilidades","Trayectoria","Acreditación"];
      const dialog = acDialog(profile.name, "ac-profile ac-" + tone(profile), `
        <div class="ac-id">
          ${cover(profile)}${acWaves(true)}${acPortrait(profile)}
          <div>
            <div class="ac-kicker">${profile.full ? "Miembro · "+profile.accreditationId : "Perfil acreditado · Muestra"}</div>
            <h2>${escapeHtml(profile.name)}</h2>
            <p>${escapeHtml(profile.role)}</p>
            <span class="ac-city">${flag(profile)}${escapeHtml(profile.city)}</span>
            ${bookingButton()}
          </div>
        </div>
        <div class="ac-tabs" role="tablist" aria-label="Secciones del perfil">${names.map((name,i) => `<button id="ac-tab-${i}" role="tab" aria-selected="${i===0}" aria-controls="ac-pane-${i}" tabindex="${i===0 ? 0 : -1}">${name}</button>`).join("")}</div>
        <div class="ac-panes">
          ${profile.full ? `<div id="ac-pane-0" role="tabpanel" aria-labelledby="ac-tab-0">${renderRatingPanel(profile.ratings,true)}${badgeShelf(profile.id)}</div><div id="ac-pane-1" role="tabpanel" aria-labelledby="ac-tab-1" hidden><h3>${profile.full}</h3><p>${profile.role} de Misión Oratoria. Junto con ${profile.id==="luz"?"José Luis Serrato Patiño":"Luz Mabel Escalera Delgado"} escribió el primer volumen de <em>Misión Oratoria, Viaje a otro mundo</em>.</p><h3>Temas que facilita</h3><div class="ac-topics">${profile.specialties.map(t=>`<span>${t}</span>`).join("")}</div><h3 style="margin-top:20px">Misión Oratoria</h3><p>Viaje a otro mundo · 7 sesiones · 20 horas</p><a class="ac-btn" target="_blank" href="mision-oratoria.pdf">Ver programa en PDF</a></div><div id="ac-pane-2" role="tabpanel" aria-labelledby="ac-tab-2" hidden><img class="credential-original" src="${profile.photo}" alt="Credencial de ${profile.name} · ${profile.accreditationId}"></div>` : `<div id="ac-pane-0" role="tabpanel" aria-labelledby="ac-tab-0">${renderRatingPanel(profile.ratings,true)}${badgeShelf(profile.id)}</div>
          <div id="ac-pane-1" role="tabpanel" aria-labelledby="ac-tab-1" tabindex="0" hidden>
            <h3>Semblanza</h3><p>${escapeHtml(profile.bio)}</p>
            <div class="ac-topics">${profile.specialties.map(topic => `<span>${escapeHtml(topic)}</span>`).join("")}</div>
            ${acMetrics(profile)}
            ${profile.highlights.length?"<h3>Eventos destacados</h3>":""}
            <ul class="ac-list">${profile.highlights.map(event => `<li>${acIcon("mic",18)}${escapeHtml(event)}</li>`).join("")}</ul>
          </div>
          <div id="ac-pane-2" role="tabpanel" aria-labelledby="ac-tab-2" tabindex="0" hidden>
            <div class="ac-credential">${acIcon("award",42)}<div><h3>Acreditación Cioratoria</h3><p>${escapeHtml(profile.accreditationId)} · ${escapeHtml(profile.accreditedAt)}</p></div></div>
            <h3>Revisión de la trayectoria</h3>
            <ul class="ac-list">${profile.validations.map(check => `<li>${acIcon("seal",19)}${escapeHtml(check)}</li>`).join("")}</ul>
            <p class="ac-note">${acIcon("info",16)}El código y los datos de esta acreditación son ficticios.</p>
          </div>
`}
        </div>
        ${visible.length > 1 ? `<div class="ac-browse"><span>Perfil ${current+1} de ${visible.length}</span><div>
          <button data-change="-1">${acIcon("back",16)} Anterior</button><button data-change="1">Siguiente ${acIcon("next",16)}</button></div></div>` : ""}`);
      const tabs = [...dialog.querySelectorAll('[role="tab"]')];
      const panels = [...dialog.querySelectorAll('[role="tabpanel"]')];
      function selectTab(index) {
        tabs.forEach((tab,i) => {
          tab.setAttribute("aria-selected",String(i === index));
          tab.tabIndex = i === index ? 0 : -1;
          panels[i].hidden = i !== index;
        });
        tabs[index].focus({preventScroll:true});
      }
      tabs.forEach((tab,i) => {
        tab.addEventListener("click", () => selectTab(i));
        tab.addEventListener("keydown", event => {
          const target = {ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[event.key];
          if (target !== undefined) { event.preventDefault(); selectTab(target); }
        });
      });
      dialog.querySelectorAll("[data-change]").forEach(btn => btn.addEventListener("click", () => {
        const next = (current + Number(btn.dataset.change) + visible.length) % visible.length;
        const section = tabs.findIndex(tab => tab.tabIndex === 0);
        dialog.close();
        dialog.remove();
        showDemoAccreditedProfile(visible[next]);
        if (section > 0) document.querySelector(".ac-profile #ac-tab-" + section)?.click();
      }));
      bindBooking(dialog,profile);bindAcRadar(dialog);
    }


    function acOwnRequest() {
      return state.applications.find(item => item.id === state.acRequestId || (!state.acRequestId && item.name === state.profile.name && !item.id.startsWith("sample-") && !["acc-1","acc-2"].includes(item.id)));
    }
    function acDetails(item) {
      const values = [["Estado",item.status],["Recibida",item.date],["Hoja de vida",item.cv],["Modalidad",item.mode === "video" ? "Video de experiencia" : item.mode === "call" ? "Reunión virtual" : ""],["Disponibilidad",item.availability],["Resumen",item.summary]];
      let link = "";
      if (item.video) {
        try {
          const url = new URL(item.video);
          if (["https:","http:"].includes(url.protocol)) link = `<div><dt>Video</dt><dd><a href="${escapeHtml(url.href)}" target="_blank" rel="noopener noreferrer">Abrir video ↗</a></dd></div>`;
        } catch {}
      }
      return `<dl class="ac-summary">${values.filter(([,value]) => value).map(([key,value]) => `<div><dt>${key}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}${link}</dl>`;
    }
    function acRequestHeader(kicker, title, description) {
      return `<div class="ac-form-head"><div class="ac-kicker">${kicker}</div><h2>${escapeHtml(title)}</h2><p>${escapeHtml(description)}</p></div>`;
    }

    function openAcRequest() {
      if (!state.authenticated) {
        pendingAcRequest = true;
        authMode = "login";
        state.activeView = "auth";
        render();
        window.scrollTo(0,0);
        return;
      }
      if (state.role === "admin") return;
      const item = acOwnRequest();
      const status = item?.status || state.accreditationRequest;
      if (status === "Acreditada" || status === "En revisión") {
        const granted = status === "Acreditada";
        const record = granted ? state.acApproved : item;
        acDialog("Estado de la solicitud","ac-form-dialog",`
          ${acRequestHeader("Mi acreditación",state.profile.name,granted ? "Cioratoria acreditó tu experiencia como orador." : "El equipo de Cioratoria está revisando tu solicitud.")}
          <div class="ac-fields"><div class="ac-credential">${acIcon(granted ? "award" : "clock",36)}<div>
            <h3>${granted ? "Acreditación Cioratoria" : "Solicitud en revisión"}</h3>
            <p>${granted ? "CI-DEMO-004" + (record?.approvedAt ? " · " + escapeHtml(record.approvedAt) : "") : "Te avisaremos aquí si falta información."}</p>
          </div></div>${record ? acDetails(record) : ""}
          <p class="ac-note">${acIcon("info",16)}Acreditación de demostración guardada en este navegador.</p></div>
          <div class="ac-form-actions"><button class="ac-btn" data-ac-close>Cerrar</button></div>`);
        return;
      }
      const video = !item || item.mode === "video";
      const [identity,payment]=item?accreditationChecks(item):[myIdentity(),null];
      const paid=payment?.status===confirmed;
      const steps=["Identidad","Trayectoria","Experiencia","Pago","Revisión"];
const flagged=item?requirements(item).filter(r=>isIssue(r.record)):[];
 const correctionsOnly=flagged.length>0;
 const fixCV=flagged.some(r=>r.key==="cv"),fixVideo=flagged.some(r=>r.key==="experience"),fixPay=flagged.some(r=>r.record===payment);
 const route=correctionsOnly?[0,...(fixCV?[1]:[]),...(fixVideo?[2]:[]),...(fixPay?[3]:[]),4]:[0,1,2,3,4];
 if(correctionsOnly)steps[0]="Observaciones";

      const dialog = acDialog("Solicitud de acreditación","ac-form-dialog ac-wizard",`
        <header class="wizard-head"><small>ACREDITACIÓN DE ORADORES</small><h2>${item?"Actualiza tu solicitud":"Solicita tu acreditación"}</h2>
        <div class="wizard-track">${route.map((k,i)=>`<span>${i+1}. ${steps[k]}</span>`).join("")}</div></header>
        <form id="accreditation-form" novalidate>
          <div class="ac-fields"><strong class="wizard-position" aria-live="polite"></strong>
          <section data-phase><h3>${correctionsOnly?"Responde a las observaciones":"Confirma tu nombre"}</h3>
          <p>${correctionsOnly?"Solo debes corregir los requisitos señalados. Las validaciones anteriores se conservan.":`Prepara tu hoja de vida, un video o tu disponibilidad para una entrevista. Puedes añadir la referencia de pago después. El equipo revisa primero tu identidad y el pago.`}</p>
          <div class="wizard-box"><strong>${escapeHtml(state.profile.name)}</strong><p>${identity?.status===confirmed?"Identidad ya validada por el equipo.":"Si el nombre no coincide con tu documento, corrígelo en Mi perfil. La verificación del documento se coordina con Cioratoria."}</p></div>
${correctionsOnly&&!flagged.some(r=>r.record===identity)?"":`<label class="wizard-check"><input type="checkbox" required>Confirmo que el nombre es correcto.</label>`}
          <p class="wizard-tip">Simulación local. Usa datos y documentos de prueba. No envíes documentos de identidad ni realices pagos reales desde este formulario.</p>
            ${item?.feedback ? `<div class="ac-feedback"><strong>Comentario de Cioratoria</strong><p>${escapeHtml(item.feedback)}</p></div>` : ""}
            ${correctionsOnly||item?.feedback?`<label class="ac-label">¿Qué has corregido o aclarado?<textarea name="response" class="ac-input" rows="2" required maxlength="500"></textarea></label>`:""}</section>
          <section data-phase hidden><h3>Comparte tu trayectoria</h3><p>Incluye tu formación y los eventos en los que has participado como orador.</p><label class="ac-label" for="cv-file">Hoja de vida</label>
            <label class="ac-upload">${acIcon("upload",22)}<span><strong id="ac-file-name">${escapeHtml(item?.cv || "Seleccionar archivo")}</strong><small>PDF, DOC o DOCX · Máximo 10 MB</small></span>
              <input id="cv-file" type="file" accept=".pdf,.doc,.docx" aria-label="Seleccionar hoja de vida">
            </label>
            <label class="ac-label" for="ac-summary">Experiencia como orador</label>
            <textarea class="ac-input" id="ac-summary" required maxlength="650" rows="3" placeholder="Cuéntanos sobre tus charlas, talleres o eventos.">${escapeHtml(item?.summary ?? [state.profile.bio,state.profile.events].filter(Boolean).join("\n").slice(0,650))}</textarea>
            </section><section data-phase hidden><h3>Muestra cómo hablas en público</h3><p>Comparte un enlace accesible a una charla o indica cuándo puedes reunirte con el equipo.</p><fieldset><legend class="ac-label">Elige una opción</legend>
              <div class="ac-choices">
                <label><input type="radio" name="mode" value="call" ${!video ? "checked" : ""}>${acIcon("video")}Reunión virtual</label>
                <label><input type="radio" name="mode" value="video" ${video ? "checked" : ""}>${acIcon("play")}Enviar video</label>
              </div>
            </fieldset>
            <div data-ac-mode="call"><label class="ac-label" for="interview-note">Disponibilidad para la reunión</label>
              <input class="ac-input" id="interview-note" required maxlength="160" placeholder="Ej. martes de 3 a 5 p. m., hora de Colombia" value="${escapeHtml(item?.availability)}"></div>
            <div data-ac-mode="video"><label class="ac-label" for="experience-video">Enlace al video</label>
              <input class="ac-input" id="experience-video" type="url" required pattern="https?://.+" placeholder="https://youtu.be/…" value="${escapeHtml(item?.video)}"></div>
          </section>
          <section data-phase hidden><h3>${paid?"Pago validado":"Cómo realizar el pago"}</h3>
          ${paid?'<p>El equipo ya confirmó tu pago. No necesitas pagar de nuevo.</p>':`
          <ol class="pay-guide"><li><strong>Espera las instrucciones de Cioratoria.</strong> El equipo te indicará cómo realizar el pago de la acreditación fuera del aula.</li>
          <li><strong>Guarda el comprobante.</strong> Busca el código que identifica la operación y conserva el soporte para la revisión.</li>
          <li><strong>Registra la referencia.</strong> El administrador debe cotejarla con el comprobante antes de aprobar el pago.</li></ol>
          <div class="wizard-box"><strong>Prueba del proceso sin cobro</strong><p>No hagas una transferencia real. Para probar la revisión, genera una referencia ficticia o continúa sin ella y agrégala después en «Mi acreditación».</p>
          <label class="ac-label">Referencia de prueba<input name="payRef" ${fixPay?"required":""} class="ac-input" maxlength="80" autocomplete="off" value="${escapeHtml(fixPay?"":payment?.studentReply?.message||"")}"></label>
          <button type="button" class="ac-btn ac-secondary" data-sample>Generar referencia de prueba</button></div>`}
          </section>
          <section data-phase hidden><h3>Revisa antes de enviar</h3><div class="wizard-summary"></div><p>El envío deja tu solicitud en revisión. Consulta el resultado en «Mi acreditación». El pago no garantiza la aprobación.</p></section>
          <p role="alert" class="wizard-error" hidden></p></div>
          <div class="ac-form-actions"><button class="ac-btn ac-secondary" type="button" data-back>Cancelar</button>
          <button class="ac-btn" type="button" data-next>Continuar ${acIcon("right",17)}</button>
            <button class="ac-btn" type="submit">${item ? "Reenviar solicitud" : "Enviar solicitud"} ${acIcon("right",17)}</button>
          </div>
        </form>`);
      const form = dialog.querySelector("#accreditation-form");
      const file = form.querySelector("#cv-file");
      file.addEventListener("change", () => {
        form.querySelector("#ac-file-name").textContent = file.files[0]?.name || item?.cv || "Seleccionar archivo";
      });
      function displayMode() {
        form.querySelectorAll("[data-ac-mode]").forEach(box => {
          box.hidden = box.dataset.acMode !== form.elements.mode.value;
          box.querySelector("input").disabled = box.hidden;
        });
      }
      let step=0;
      const phases=[...form.querySelectorAll("[data-phase]")],error=form.querySelector(".wizard-error"),sendBtn=form.querySelector("[type=submit]"),next=form.querySelector("[data-next]"),back=form.querySelector("[data-back]");
      const value=id=>form.querySelector("#"+id).value.trim();
      function valid(k){
        const fail=message=>{error.hidden=false;error.textContent=message;return false};
        const cv=file.files[0];
        if(k===1){
          if(!cv&&!item?.cv)return fail("Selecciona tu hoja de vida para continuar.");
          if(cv&&(!/\.(pdf|docx?)$/i.test(cv.name)||!cv.size||cv.size>10485760))return fail("Selecciona un PDF, DOC o DOCX de hasta 10 MB que no esté vacío.");
        }
        for(const field of phases[k].querySelectorAll("input,textarea")){
          if(field.disabled)continue;
          if(!field.validity.valid||field.required&&field.type!=="checkbox"&&!field.value.trim()){
            field.focus();return fail(field.type==="checkbox"?"Confirma tu nombre para continuar.":field.type==="url"?"Escribe un enlace completo que comience por https://.":field.name==="payRef"?"Genera una referencia de prueba para continuar.":"Completa el campo indicado para continuar.");
          }
        }
        return true;
      }
      function showStep(n){
        step=n;error.hidden=true;
        phases.forEach((p,i)=>p.hidden=n!==i);
        dialog.querySelectorAll(".wizard-track span").forEach((el,i)=>{el.className=route[i]<n?"done":route[i]===n?"active":""});
        form.querySelector(".wizard-position").textContent="Paso "+(route.indexOf(n)+1)+" de "+route.length+" · "+steps[n];
        back.textContent=n?"Atrás":"Cancelar";next.hidden=n===4;sendBtn.hidden=n!==4;
        if(n===4){
          const video=form.elements.mode.value==="video";
          const rows=[["Nombre",state.profile.name,0],["Hoja de vida",file.files[0]?.name||item?.cv,1],["Trayectoria",value("ac-summary"),1],[video?"Video":"Disponibilidad",value(video?"experience-video":"interview-note"),2],["Pago",paid?"Validado":!form.elements.payRef.value.trim()?"Referencia pendiente":form.elements.payRef.value.trim()+" · Pendiente de verificación",3]];
          form.querySelector(".wizard-summary").innerHTML=rows.map(([title,detail,key])=>`<div><span><strong>${title}</strong>${escapeHtml(detail)}</span>${route.includes(key)&&!(key===0&&correctionsOnly)?`<button type="button" data-edit-step="${key}">Revisar</button>`:""}</div>`).join("");
        }
        dialog.querySelector(".ac-scroll").scrollTop=0;
        if(n){const heading=phases[n].querySelector("h3");heading.tabIndex=-1;heading.focus({preventScroll:true})}
      }
      function advance(){if(step<4&&valid(step))showStep(route[route.indexOf(step)+1])}
      back.onclick=()=>{if(!sendBtn.disabled)step?showStep(route[route.indexOf(step)-1]):dialog.close()};
      next.onclick=advance;
      form.addEventListener("input",()=>error.hidden=true);
      form.addEventListener("click",e=>{
        if(sendBtn.disabled)return;
        if(e.target.hasAttribute("data-edit-step"))showStep(Number(e.target.dataset.editStep));
        if(e.target.hasAttribute("data-sample")){form.elements.payRef.value="PRUEBA-"+Date.now().toString().slice(-7);error.hidden=true}
      });
      showStep(0);
      displayMode();
      form.querySelectorAll('[name="mode"]').forEach(input => input.addEventListener("change",displayMode));
      form.addEventListener("submit", async event => {
        event.preventDefault();
        if(step<4)return advance();
        if(sendBtn.disabled)return;
        for(let k=0;k<4;k++)if(route.includes(k)&&!valid(k)){showStep(k);valid(k);return}
        const mode = form.elements.mode.value;
        const request = item ? structuredClone(item) : { id: "acc-" + Date.now(), type:"Acreditación" };
        Object.assign(request, {
          name:state.profile.name, status:"En revisión", mode,
          date: item?.date||new Date().toLocaleDateString("es-CO"), cv:file.files[0]?.name || item?.cv || "",
          summary:form.querySelector("#ac-summary").value.trim(),
          video:mode === "video" ? form.querySelector("#experience-video").value.trim() : "",
          availability:mode === "call" ? form.querySelector("#interview-note").value.trim() : "",
          detail: mode === "video" ? "Video de experiencia" : "Solicitud de reunión virtual"
        });
if(correctionsOnly){
   if(!fixCV){request.cv=item.cv;request.summary=item.summary}
   if(!fixVideo)for(const k of ["video","mode","availability","detail"])request[k]=item[k];
   else if(request.mode!=="call"||request.availability!==item.availability)delete request.meeting;
 }
 trackCase(request,item?"Correcciones enviadas":"Solicitud enviada",item?flagged.map(r=>r.title).join(" · "):"El equipo revisará primero la identidad y el pago.");
 if(!item)request.trail.shift();

        const attachment=file.files[0];
        if(attachment){
          if(!/\.(pdf|docx?)$/i.test(attachment.name)||attachment.size>10*1024*1024)return alert("Usa un PDF, DOC o DOCX de hasta 10 MB.");
          request.cvKey=crypto.randomUUID();
          const send=form.querySelector("[type=submit]");
          send.disabled=true;
          try{await cvStore(request.cvKey,attachment)}
          catch{alert("No se pudo guardar el documento en este navegador.");return}
          finally{send.disabled=false}
        }
        if(!dialog.open||!state.authenticated||state.role!=="learner")return;
        const original=structuredClone(state);
        request.response=form.querySelector("[name=response]")?.value.trim()||"";
        request.feedback="";
        if(item){
          for(const v of accreditationChecks(item)){
            if(v&&[needsInfo,notApproved].includes(v.status))v.status="Pendiente";
          }
          const changed=item.video!==request.video||item.mode!==request.mode||item.availability!==request.availability;
          for(const r of requirements(item).filter(r=>r.document)){
if(correctionsOnly?flagged.some(x=>x.key===r.key):r.status!==confirmed||(r.key==="cv"?attachment||item.summary!==request.summary:changed)){
              request.documentReviews??={};
              request.documentReviews[r.key]={status:"Pendiente",history:r.record.history||[]};
            }
          }
          state.applications[state.applications.indexOf(item)]=request;
        }else state.applications.push(request);
        state.acRequestId=request.id;
        state.accreditationRequest=request.status;
        prepareChecks();
        const payRow=accreditationChecks(request)[1];
        if(route.includes(3)&&payRow&&payRow.status!==confirmed&&form.elements.payRef?.value.trim()){
          payRow.studentReply={message:form.elements.payRef.value.trim(),date:new Date().toLocaleString("es-CO")};
        }
        try{saveState()}catch{state=original;alert("No se pudo guardar la solicitud. Revisa el espacio disponible.");return}


        dialog.close();

state.activeView="home";learnerTab="accreditation";render();window.scrollTo(0,0);toast(item?"Correcciones enviadas.":"Solicitud enviada a revisión.");
      });
    }



    function cvStore(key,file){
      return new Promise((resolve,reject)=>{
        const request=storagePort.documents.open("cioratoria-aula-archivos",1);
        request.onupgradeneeded=()=>request.result.createObjectStore("cv");
        request.onerror=()=>reject(request.error);
        request.onsuccess=()=>{
          const db=request.result;
          const tx=db.transaction("cv",file?"readwrite":"readonly");
          const store=tx.objectStore("cv"),op=file?store.put(file,key):store.get(key);
          tx.oncomplete=()=>{db.close();resolve(op.result)};
          tx.onabort=()=>{db.close();reject(tx.error)};
        };
      });
    }
    async function openCV(a){
      if(!isStaff()||!a?.cvKey)return;
      try{
        const file=await cvStore(a.cvKey);
        if(!file)throw Error();
        const link=document.createElement("a");
        link.href=URL.createObjectURL(file);link.download=a.cv;link.click();
        setTimeout(()=>URL.revokeObjectURL(link.href),60000);
      }catch{alert("El documento no está en este navegador. Solicita un nuevo archivo.")}
    }



    const learnerKey="learner-demo";
    const confirmed="Confirmado",needsInfo="Requiere información",notApproved="No aprobado";
    function applicantKey(item){
      return item===acOwnRequest()?learnerKey:item.userId||item.id;
    }
    function accreditationChecks(item){
      return [
        state.validations.find(v=>v.userId===applicantKey(item)&&v.type==="Identidad"),
        state.validations.find(v=>v.applicationId===item.id&&v.type==="Pago")
      ];
    }
    function prerequisitesConfirmed(item){
      return accreditationChecks(item).every(v=>v?.status===confirmed);
    }
    function activeValidation(v){
      return !v.courseId||state.courses.some(c=>c.id===v.courseId&&c.paid&&(v.userId!==learnerKey||!c.approval||c.requested||c.approved));
    }
    function checkRow(v){
      const payment=v.type==="Pago";
      return {key:v.id,title:payment?(v.applicationId?"Pago de acreditación":"Pago de curso"):"Identidad",
        icon:payment?"card":"people",status:v.status,detail:v.detail,record:v};
    }
    function requirements(item){
      const results=accreditationChecks(item).map(checkRow);
      const video=item.mode==="video"||!!item.video;
      for(const key of ["cv","experience"]){
        const isCV=key==="cv";
        const title=isCV?"Hoja de vida":video?"Video de solicitud":"Entrevista virtual";
        const detail=isCV?(item.cv||"Pendiente de adjuntar"):video?(item.video?"Enlace recibido":"Falta el enlace"):(item.availability||"Por coordinar");
        const record=item.documentReviews?.[key]||{status:item.reviewedEvidence?.[key]?confirmed:"Pendiente",history:[]};
        results.push({key,title,detail,icon:isCV?"file":video?"play":"video",record,status:record.status==="Validado"?confirmed:record.status,document:true});
      }
      return results;
    }
    function caseStatus(status){
      if(status===confirmed)return pill("Validado","green");
      if(status===notApproved)return pill("No aprobado","red");
      return status===needsInfo?pill("Por corregir","red"):pill("Pendiente","amber");
    }
    function caseFiles(){
 function priority(person){
  const a=person.application;
  if(!a)return person.approved?8:6;
  if(a.meeting?.change)return 0;
  if(requirements(a).every(r=>r.status===confirmed))return 1;
  if(a.status===notApproved)return 7;
  if(a.status===needsInfo)return 5;
  return a.response?2:3;
 }
      const people=new Map();
      function group(key,name){
        if(!people.has(key))people.set(key,{key,name,other:[]});
        return people.get(key);
      }
      const used=new Set();
      for(const item of state.applications){
        const person=group(applicantKey(item),item.name);
        person.application=item;
        for(const v of accreditationChecks(item))used.add(v.id);
      }
      for(const person of state.approvedSpeakers)group(person.own?learnerKey:person.userId||person.id,person.name).approved=person;
      for(const v of state.validations)if(activeValidation(v)&&!used.has(v.id)&&!state.approvedSpeakers.some(p=>p.archive?.some(r=>r.key===v.id)))group(v.userId,v.name).other.push(checkRow(v));
      return `${caseQueue()}<section class="desk-box">${controls("Buscar por nombre o trámite",["Solicitud","Entrevistas","Listos para acreditar","Por corregir","No aprobados","Acreditado","Identidad","Pago"])}
        <div class="ops-files">${[...people.values()].sort((a,b)=>priority(a)-priority(b)).map(({key,name,application,other,approved})=>{
          const tasks=application?requirements(application):[];
          const done=tasks.filter(r=>r.status===confirmed).length;
          const ready=done===4;
          const rows=tasks.concat(other);
          const corrections=rows.some(r=>r.status===needsInfo);
          const denied=rows.some(r=>r.status===notApproved);
          const pending=other.filter(r=>r.status!==confirmed&&r.status!==notApproved).length;
          const filter=[application?.mode==="call"&&!application?.video&&tasks[3]?.status!==confirmed?"Entrevistas":"",denied?"No aprobados":"",application&&application.status!==notApproved?"Solicitud":"",ready?"Listos para acreditar":"",corrections?"Por corregir":"",approved?"Acreditado":"",...rows.map(r=>r.record.type||"")];
          const subtitle=application?(application.meeting?.change?"Solicitó otro horario":application.response?"Corrección recibida":application.meeting?.confirmed?"Entrevista confirmada":"Solicitud de acreditación"):approved?"Perfil acreditado":"Verificaciones de usuario";
          const label=application?.status===notApproved?"No aprobada":!application&&denied&&!pending?"No aprobado":corrections?"Por corregir":application?.meeting?.change?"Cambio de horario":application?(ready?"Listo para acreditar":done+" de 4 validados"):pending?pending+" por revisar":"Al día";
          return `<details class="ops-file" data-row="${filter.join("|")}" data-owner="${escapeHtml(key)}" ${activeFile===key?"open":""}>
            <summary><span class="desk-avatar">${escapeHtml(initials(name))}</span>${textCell(name,subtitle)}
              <span class="ops-progress">${pill(label,corrections||denied?"red":ready||(!application&&!pending)?"green":"blue")}
              ${application?`<span class="ops-track"><i style="width:${done*25}%"></i></span>`:""}</span>${acIcon("down",19)}</summary>
            <div class="ops-records">
<div class="case-id">${textCell("Expediente",application?.date?"Recibido el "+application.date:name)}${toolButton("Ver ficha","member",key,"people")}</div>
 ${application?processLine(application)+interviewBox(application,true):""}
            ${application?`<div class="ops-instruction">${corrections?"Se solicitaron cambios. Revisa el historial antes de continuar.":application.status===notApproved?"Solicitud no aprobada. Para reconsiderarla, abre el requisito con observaciones y registra una nueva decisión.":ready?"Se completaron las cuatro verificaciones.":prerequisitesConfirmed(application)?"Evalúa la trayectoria y la experiencia.":"Confirma identidad y pago para validar la hoja de vida y la experiencia."}</div>`:""}
            ${tasks.map(row=>caseLine(row,application)).join("")}
${application?caseTrail(application):""}
            ${application?`<div class="ops-final">${corrections?pill("Seguimiento pendiente","amber"):""}
              <button class="ops-btn primary" data-do="decide" data-key="${escapeHtml(application.id)}" ${ready?"":"disabled"}>${acIcon("award",18)} Otorgar acreditación</button></div>`:""}
            ${approved?`${approved.trail?caseTrail(approved):""}<div class="ops-final">${textCell("Acreditación otorgada",approved.decision?.date||"")} ${approved.archive?toolButton("Ver expediente","archive",approved.id):""}${toolButton("Calificar","score",approved.id,"chart")}${toolButton("Distinciones","design",approved.id,"medal")}${toolButton("Ficha pública","entry",approved.id,"eye")}</div>`:""}
            ${other.length&&(approved||application)?"<h3>Otras verificaciones</h3>":""}
            ${other.map(row=>caseLine(row)).join("")}
            </div></details>`;
        }).join("")}</div></section>`;
    }
    function caseLine(row,application){
      const done=row.status===confirmed;
      const detail=row.status==="Pendiente"?(row.record.studentReply?{note:"Referencia recibida · "+row.record.studentReply.date}:null):row.record.history?.at(-1);
      const label=done?"Ver registro":row.status==="Pendiente"?"Revisar":"Resolver";
      return `<article class="ops-line"><span class="ops-icon ${done?"done":""}">${acIcon(done?"check":row.icon,19)}</span>
        ${textCell(row.title,detail?detail.note:row.detail)}${caseStatus(row.status)}
        <button class="ops-btn ${!done&&(!row.document||prerequisitesConfirmed(application))?"primary":""}" data-do="review" data-key="${escapeHtml(row.key)}" data-app="${escapeHtml(application?.id)}" aria-label="${label} · ${row.title}">${label}</button></article>`;
    }
    function reviewCheck(id){
      const v=state.validations.find(x=>x.id===id);
      if(!v)return;
      const a=state.applications.find(a=>accreditationChecks(a).includes(v));
      resolveRequirement(checkRow(v),a);
    }
    function reviewHistory(record){
      return (record.history||[]).slice().reverse().map(h=>`<div class="ops-log">${caseStatus(h.status)}<small>${escapeHtml(h.date)} · ${escapeHtml(h.by)}</small><p>${escapeHtml(h.note)}</p></div>`).join("");
    }
    function updateApplicant(a){
      const missed=requirements(a).filter(r=>r.status===needsInfo||r.status===notApproved);
      a.status=missed.some(r=>r.status===notApproved)?notApproved:missed.length?needsInfo:"En revisión";
      a.feedback=missed.map(r=>r.title+" — "+(r.record.history?.at(-1)?.note||"Verifica el soporte.")).join("\n");
      if(acOwnRequest()===a)state.accreditationRequest=a.status;
    }
    function resolveRequirement(row,a){
      if(!isStaff()||!row)return;
      const locked=row.document&&!prerequisitesConfirmed(a);
      const done=row.status===confirmed;
      const title=row.title;
      const subject=a?.name||row.record.name;
      const isVideo=row.key==="experience"&&!!a?.video;
      const prompts={
        "Identidad":"Comparé el documento con el nombre y la foto de la persona.",
        "Hoja de vida":"Revisé la formación y la trayectoria de la persona en su hoja de vida.",
        "Video de solicitud":"Vi el video y evalué la experiencia como orador.",
        "Entrevista virtual":"Realicé la entrevista y evalué la experiencia como orador."
      };
      const instruction=prompts[title]||"Verifiqué el titular, el importe y la referencia del comprobante.";
      let support="";
      if(row.key==="cv"&&a.cvKey)support='<button type="button" class="ops-btn" data-open-cv>Descargar hoja de vida</button>';
      if(isVideo){
        try{
          const url=new URL(a.video);
          if(["https:","http:"].includes(url.protocol))support=`<a class="ops-btn" href="${escapeHtml(url.href)}" target="_blank" rel="noopener noreferrer">Abrir video</a>`;
        }catch{}
      }
      const d=acDialog(title,"ac-form-dialog ops-dialog",`
        ${acRequestHeader("Expediente · "+escapeHtml(subject),title,row.detail)}
        <form><div class="ac-fields">
          ${row.document&&a.summary?textCell("Experiencia declarada",a.summary):""}
          ${support||(!done?`<p class="ops-info">${row.title==="Entrevista virtual"?"Registra la fecha y el resultado de la reunión.":row.key==="cv"&&a.cv?"Este expediente solo conserva el nombre del archivo. Pide una nueva copia o registra la referencia de la revisión externa.":row.document?"Falta el soporte en la demo. Solicítalo o indica en la nota dónde lo revisaste.":"Comprueba el soporte por fuera de la demo e indica la referencia en la nota."}</p>`:"")}
          ${row.record.studentReply?textCell("Referencia del estudiante · "+row.record.studentReply.date,row.record.studentReply.message):""}${a?.response?textCell("Respuesta del solicitante",a.response):""}${reviewHistory(row.record)}
          ${locked?'<p class="ops-info">Primero valida la identidad y el pago. Puedes solicitar la información que falte.</p>':""}
          ${done?"":`<label>Decisión<select required name="decision" class="ac-input"><option value="">Selecciona una decisión</option>
            ${locked?"":'<option value="Confirmado">Validar requisito</option>'}<option value="Requiere información">Solicitar corrección</option><option value="No aprobado">No aprobar</option>
          </select></label><label>Nota de revisión<textarea class="ac-input" rows="3" name="note" required maxlength="500" placeholder="Explica tu decisión o detalla qué debe corregirse."></textarea></label>
          <label class="review-tick"><input name="verify" type="checkbox"> ${instruction}</label>
          <small data-inform>El solicitante verá el motivo en su panel.</small>`}
        </div><div class="ac-form-actions"><button class="ac-btn ac-secondary" type="button" data-ac-close>${done?"Cerrar":"Cancelar"}</button>
        ${done?"":'<button class="ac-btn" type="submit">Confirmar validación</button>'}</div></form>`);
      d.querySelector("[data-open-cv]")?.addEventListener("click",()=>openCV(a));
      if(done)return;
      const form=d.querySelector("form"),fields=form.elements;
      function sync(){
        const valid=fields.decision.value===confirmed;
        fields.verify.closest("label").hidden=!valid;
        fields.verify.required=valid;
form.querySelector("[data-inform]").textContent=valid?"Nota interna de verificación.":"Si pides cambios o no apruebas, el solicitante verá esta nota.";
        form.querySelector("[type=submit]").textContent=valid?"Confirmar validación":fields.decision.value===needsInfo?"Solicitar corrección":"Guardar decisión";
      }
      fields.decision.onchange=sync;sync();
      fields.note.oninput=()=>fields.note.setCustomValidity("");
      form.onsubmit=e=>{
        e.preventDefault();
        const note=fields.note.value.trim(),status=fields.decision.value;
        if(!note){fields.note.setCustomValidity("Escribe una nota.");fields.note.reportValidity();return}
        if(!d.open||!isStaff()||status===confirmed&&(!fields.verify.checked||row.document&&!prerequisitesConfirmed(a)))return;
        if(a&&!state.applications.includes(a))return;
        if(!row.document&&!state.validations.includes(row.record))return;
        const log={date:new Date().toLocaleString("es-CO"),by:teamProfile().name,note,status};
        activeFile=a?applicantKey(a):row.record.userId;
        commitAdmin(()=>{
          if(row.document){
            a.documentReviews??={};
            a.documentReviews[row.key]={status,history:[...(row.record.history||[]),log]};
          }else{
            row.record.status=status;
            (row.record.history??=[]).push(log);
          }
if(a)trackCase(a,title+" · "+(status===confirmed?"Validado":status),status===confirmed?"":note);
          if(a)updateApplicant(a);if(deskStatus==="Entrevistas"||status===notApproved||deskStatus==="Por corregir"||deskStatus==="No aprobados")deskStatus="";
        },title+" · "+(status===confirmed?"Validado":status),d);
      };
    }
    function finalizeCase(a){
      if(!isStaff()||!a||!requirements(a).every(r=>r.status===confirmed))return;
      const dialog=acDialog("Otorgar acreditación","ac-form-dialog ops-dialog",`
        ${acRequestHeader("Decisión final",a.name,"Se validaron los cuatro requisitos. La persona quedará disponible en Calificaciones y Distinciones.")}
        <div class="ac-fields">${requirements(a).map(r=>`<div class="ops-next">${textCell(r.title,r.record.history?.at(-1)?.note)}${caseStatus(r.status)}</div>`).join("")}</div>
        <div class="ac-form-actions"><button class="ac-btn ac-secondary" data-ac-close>Volver</button><button class="ac-btn" data-approve>Confirmar acreditación</button></div>`);
      dialog.querySelector("[data-approve]").onclick=()=>{
        if(!dialog.open||!state.applications.includes(a)||!requirements(a).every(r=>r.status===confirmed))return;
        const own=acOwnRequest()===a;
        activeFile=applicantKey(a);
        commitAdmin(()=>{
          const date=new Date().toLocaleDateString("es-CO");
          a.status="Acreditada";
trackCase(a,"Acreditación otorgada","Ya puedes consultar tu credencial.");
          const accreditationId=own?"CI-DEMO-004":"CI-DEMO-"+String(5+state.approvedSpeakers.length).padStart(3,"0");
          state.approvedSpeakers.push({trail:a.trail,id:a.id,name:a.name,own,accreditationId,userId:activeFile,archive:structuredClone(requirements(a)),decision:{career:true,experience:true,date,by:teamProfile().name}});
          if(own){
            state.speakerScores[a.id]={...state.profile.ratings};
            state.accreditationRequest="Acreditada";
            state.acApproved={...a,approvedAt:date};
          }
          state.applications=state.applications.filter(x=>x!==a);
          deskStatus="";
        },"Acreditación otorgada a "+a.name,dialog);
      };
    }
    function archiveDialog(id){
      const p=state.approvedSpeakers.find(p=>p.id===id);
      if(!isStaff()||!p?.archive)return;
      acDialog("Registro de acreditación","ac-form-dialog ops-dialog",`${acRequestHeader("Acreditación otorgada",p.name,p.decision.date)}
        <div class="ac-fields">${p.archive.map(r=>`<section><h3>${r.title}</h3>${reviewHistory(r.record)}</section>`).join("")}</div>`);
    }


    function ensureApplicationChecks(){
      for(const item of state.applications){
        const userId=applicantKey(item);
        const [identity,payment]=accreditationChecks(item);
        if(!identity)state.validations.push({id:"identity-"+item.id,userId,name:item.name,type:"Identidad",status:"Pendiente",detail:"Documento de identidad"});
        if(!payment)state.validations.push({id:"ac-payment-"+item.id,userId,name:item.name,type:"Pago",status:"Pendiente",applicationId:item.id,detail:"Acreditación de orador"});
      }
    }

    function prepareChecks(){
if(state.authenticated)seedAgenda();
      const sample=state.courses.find(c=>c.id==="practica");
      if(sample&&!sample.notes&&sample.lessons.length===3){
        sample.teacher??="Equipo Cioratoria";
        sample.modules=["01 · Mensaje","02 · Apertura","03 · Ensayo"];
        sample.notes=["Piensa en una persona concreta del público. ¿Qué podría hacer de otra manera mañana gracias a tu charla? Resume tu idea en una frase.\n\nEjemplo: en la próxima reunión, haz una pausa antes de responder.","Prueba dos comienzos para la misma idea. En uno haz una pregunta y en el otro cuenta una escena breve. Lee ambos en voz alta y elige el que invite a escuchar la siguiente frase.","Graba una apertura de 30 segundos y escúchala sin mirar la pantalla. Identifica dónde aceleras, marca una pausa y repite el ejercicio. Compara los dos intentos."];
        sample.criteria=["Una idea concreta, un público definido y una razón para recordarla.","Una primera frase breve, conectada con el mensaje central y capaz de despertar interés.","Una observación sobre el ensayo y un cambio específico para la próxima presentación."];
      }
      for(const item of state.validations){
        if(item.userId) continue;
        item.userId={"val-maria":learnerKey,"val-1":"andres","val-2":"camila"}[item.id] || item.id;
        if(item.type==="Pago") item.courseId=state.courses.find(c=>c.title===item.detail)?.id;
      }
      function ensure(course){
        const type=course?"Pago":"Identidad";
        let row=state.validations.find(v=>v.userId===learnerKey && v.type===type && v.courseId===course?.id);
        if(!row){
          row={id:course?"payment-"+course.id:"val-maria",userId:learnerKey,courseId:course?.id,type,status:"Pendiente",detail:course?.title||"Perfil de orador"};
          state.validations.push(row);
        }
        row.name=state.profile.name;
        return row.status===confirmed;
      }
      if(state.identityValidated && !state.validations.some(v=>v.userId===learnerKey && v.type==="Identidad")){
        state.validations.push({id:"val-maria",name:state.profile.name,userId:learnerKey,type:"Identidad",detail:"Perfil de orador",status:confirmed,history:[{status:confirmed,by:"Validación anterior",date:"",note:"Registrada antes de la actualización"}]});
      }
      state.identityValidated=ensure();
      for(const course of state.courses) if(course.paid) course.paymentValidated=ensure(course);
      ensureApplicationChecks();
    }

    function learnerFeedback(course){
      if(!state.authenticated || state.role!=="learner")return "";
      return state.validations.filter(v=>v.userId===learnerKey && [needsInfo,notApproved].includes(v.status) && !v.applicationId && (!v.courseId||v.courseId===course.id)).map(v=>`<p class="review-message"><strong>${v.type} · ${escapeHtml(v.status)}</strong><br>${escapeHtml(v.history?.at(-1)?.note || "Contacta al equipo de Cioratoria.")}</p>`).join("");
    }


    let deskQuery="",deskStatus="",activeFile="";
    let selectedRecord="";
    function entryUser(e){
      if(e.own)return learnerKey;
      if(e.userId)return e.userId;
      if(e.date==="Ejemplo"&&e.author==="Camila Torres")return "camila";
      if(e.date==="Ejemplo"&&e.author==="Daniel Mora")return "example-daniel";
      return "";
    }
    function adminPeople(){
      const records=new Map();
      function get(id,name){
        if(!records.has(id))records.set(id,{id,name,checks:[],answers:[],courses:[],certs:[],log:state.staffRecords?.[id]?.log||[],tracked:!!state.staffRecords?.[id]?.tracked});
        return records.get(id);
      }
      const student=get(learnerKey,state.profile.name);
      student.info=state.profile;
      student.certs=state.certificates;
      student.courses=adminEnrollments();
      for(const a of state.applications)get(applicantKey(a),a.name).application=a;
      for(const v of state.validations)if(v.userId&&activeValidation(v))get(v.userId,v.name).checks.push(v);
      for(const p of allRatedSpeakers())get(p.own?learnerKey:p.userId||p.id,p.name).speaker=p;
      for(const c of state.courses)for(const e of submissions(c)){
        const id=entryUser(e);if(id)get(id,e.author).answers.push({e,c});
      }
      const team=teamProfile();get("ci-team",team.name).team=team;
      for(const u of records.values()){
        const a=u.application;
        u.pending=u.answers.filter(x=>!x.e.feedback).length+u.courses.filter(c=>c.approval&&c.requested&&!c.approved).length+
          Number(!!a&&a.status!==notApproved)+u.checks.filter(v=>!(a&&accreditationChecks(a).includes(v))&&![confirmed,notApproved].includes(v.status)).length;
        u.roles=[u.team&&"Administración",(u.info||u.answers.length)&&"Estudiantes",a&&"Solicitantes",u.speaker&&"Acreditados"].filter(Boolean);
        u.label=u.roles.map(x=>({Estudiantes:"Estudiante",Solicitantes:"Solicitante",Acreditados:"Orador acreditado",Administración:"Administración"})[x]).join(" · ")||"Verificación";
        u.code=u.speaker?.accreditationId||u.id;
        u.photo=(u.info||u.team||u.speaker)?.photo;
      }
      return [...records.values()].sort((a,b)=>Number(b.tracked)-Number(a.tracked)||b.pending-a.pending||a.name.localeCompare(b.name,"es"));
    }
    function staffContact(u){
      const info=u.info||u.team||u.application||u.speaker||{};
      return {email:info.email||"",cell:info.cell||info.phone||"",...state.staffRecords?.[u.id]?.contact};
    }
    function editStaffContact(id){
      if(!isStaff()||selectedRecord!==id)return;
      const u=adminPeople().find(x=>x.id===id);if(!u)return;
      const data=staffContact(u);
      const d=acDialog("Contacto administrativo","ac-form-dialog ops-dialog",`${acRequestHeader("Contacto administrativo",u.name,"Solo para seguimiento en este navegador. No modifica el acceso ni el perfil público. Usa datos de prueba.")}
        <form class="ac-fields"><label>Correo de contacto<input class="ac-input" type="email" name="email" maxlength="150" value="${escapeHtml(data.email)}"></label>
        <label>Celular<input class="ac-input" type="tel" name="cell" maxlength="25" value="${escapeHtml(data.cell)}"></label>
        <button class="ops-btn primary">Guardar contacto</button></form>`);
      d.querySelector("form").onsubmit=e=>{
        e.preventDefault();if(!isStaff()||selectedRecord!==id)return;
        const f=e.target.elements,contact={email:f.email.value.trim(),cell:f.cell.value.trim()};
        if(contact.cell&&!/^\+?[0-9]{7,15}$/.test(contact.cell.replace(/[ ()-]/g,""))){f.cell.setCustomValidity("Revisa el número y el indicativo de país.");f.cell.reportValidity();f.cell.oninput=()=>f.cell.setCustomValidity("");return}
        commitAdmin(()=>{
          state.staffRecords??={};const r=state.staffRecords[id]??={tracked:false,log:[]};
          r.contact=contact;r.log.unshift({text:"Contacto administrativo actualizado",by:teamProfile().name,date:new Date().toLocaleString("es-CO")});
        },"Contacto actualizado.",d)
      }
    }
    function memberFace(u){
      return u.photo&&/^(data:image\/|[a-z0-9_-]+\.(png|jpe?g|webp)$)/i.test(u.photo)?`<img class="member-face" src="${escapeHtml(u.photo)}" alt="">`:`<span class="member-face" aria-hidden="true">${escapeHtml(initials(u.name))}</span>`;
    }
    function userDirectory(){
      const people=adminPeople(),person=people.find(u=>u.id===selectedRecord);
      if(person)return memberFile(person);
      const stats=[["","Personas","people"],["Pendientes","Por atender","file"],["Acreditados","Acreditados","award"],["Seguimiento","En seguimiento","calendar"]];
      return `<div class="desk-stats people-stats">${stats.map(([key,title,icon])=>`<button data-slice="${key}" aria-pressed="${deskStatus===key}"><span>${acIcon(icon,21)}<strong>${people.filter(p=>!key||(key==="Pendientes"?p.pending:key==="Seguimiento"?p.tracked:p.speaker)).length}</strong></span>${title}</button>`).join("")}</div>
        <section class="desk-box people-list"><div class="desk-head"><h2>Directorio de usuarios</h2></div>
        ${controls("Buscar nombre, código o correo",["Estudiantes","Solicitantes","Acreditados","Administración","Pendientes","Seguimiento","Verificaciones"])}
        ${people.map(u=>`<article class="member-row" data-row="${[...u.roles,!u.roles.length?"Verificaciones":"",u.tracked?"Seguimiento":"",u.pending?"Pendientes":""].join("|")}">
          ${memberFace(u)}<div class="member-text"><strong>${escapeHtml(u.name)}</strong><small>${escapeHtml(u.label)}${u.speaker?.accreditationId?" · "+escapeHtml(u.code):""}</small><span hidden> ${escapeHtml(u.id)} ${escapeHtml(staffContact(u).email)}</span></div>
          <div class="member-tags">${u.tracked?'<span class="follow">En seguimiento</span>':""}${u.pending?`<span class="attention">${u.pending} por atender</span>`:""}</div>
          ${toolButton("Ver ficha","member",u.id)}</article>`).join("")}</section>`;
    }
    function memberFile(u){
      const esc=escapeHtml,p=u.speaker,a=u.application,info=staffContact(u);
      const row=(title,detail,action="")=>`<div class="member-item">${textCell(title,detail)}${action}</div>`;
      const section=(title,content)=>content?`<section class="desk-box"><h2>${title}</h2>${content}</section>`:"";
      const related=a?accreditationChecks(a):[];
      const review=u.checks.filter(v=>!related.includes(v)&&!p?.archive?.some(x=>x.key===v.id));
      const history=u.checks.flatMap(v=>(v.history||[]).map(h=>row(v.type+" · "+h.status,[h.date,h.by,h.note].filter(Boolean).join(" · ")))).join("");
      const who=u.team?"Equipo":u.label;
      return `<div class="member-back">${toolButton("Volver al directorio","back-members","","back")}${toolButton(u.tracked?"Finalizar seguimiento":"Iniciar seguimiento","track-member",u.id,"",u.tracked?"":"primary")}</div>
        <section class="desk-box member-intro">${memberFace(u)}<div><h2>${esc(u.name)}</h2><p>${esc(who)}${p?.accreditationId?" · "+esc(u.code):""}</p></div>${u.tracked?'<span class="follow">En seguimiento</span>':""}</section>
        <div class="member-grid"><div>
        ${section("Datos de contacto",row("Correo electrónico",info.email||"Sin registrar")+row("Celular",info.cell||info.phone||"Sin registrar")+(u.team?toolButton("Editar mi perfil","team-profile"):toolButton("Editar contacto","contact-member",u.id,"edit")))}
        ${section("Acreditación y verificaciones",(a?row("Solicitud · "+a.status,requirements(a).filter(r=>r.status===confirmed).length+" de 4 requisitos validados",toolButton("Revisar expediente","open-file",u.id)):"")+
        (p?row("Perfil acreditado",p.accreditationId||"Orador acreditado",p.archive?toolButton("Historial","archive",p.id):"")+`<div class="member-back">${toolButton("Calificaciones","score",p.id)}${toolButton("Distinciones","design",p.id)}</div>`:"")+
        review.map(v=>row(v.type+" · "+v.status,v.detail||"",toolButton("Revisar","check",v.id))).join(""))}
        ${section("Cursos e inscripciones",u.courses.map(c=>row(c.title,enrollmentStatus(c)+" · "+courseProgress(c)+" % completado",toolButton("Ver acceso","enrollment",c.id))).join(""))}
        ${section("Entregas",u.answers.map(({e,c})=>row(c.title+" · Lección "+(Number(e.lesson)+1),e.feedback?gradeLabel(e)+" · "+gradeText(e):"Pendiente de revisión",toolButton("Ver entrega","member-answer",c.id))).join("")||(u.info?"<p>Sin entregas registradas.</p>":""))}
        ${section("Certificados",u.certs.map(x=>row(x.course,x.id+" · "+x.issued)).join("")||(u.info?"<p>Sin certificados emitidos.</p>":""))}
        </div><div>
        <section class="desk-box"><h2>Seguimiento del equipo</h2><form id="member-note"><label>Nota de seguimiento<textarea required maxlength="800" rows="3" placeholder="Añade un acuerdo o una próxima acción"></textarea></label><small>Se guarda en este navegador. Evita datos sensibles.</small><button class="ops-btn primary">Guardar nota</button></form>
        ${u.log.map(h=>row(h.text,h.by+" · "+h.date)).join("")||"<p>Sin notas de seguimiento.</p>"}</section>
        ${section("Historial de verificaciones",history)}</div></div>`;
    }
    function staffUpdate(id,note){
      const u=adminPeople().find(x=>x.id===id);
      if(!u||selectedRecord!==id||!isStaff())return;
      commitAdmin(()=>{
        state.staffRecords??={};
        const r=state.staffRecords[id]??={tracked:false,log:[]};
        if(!note)r.tracked=!r.tracked;
        r.log.unshift({text:note||(r.tracked?"Seguimiento iniciado":"Seguimiento finalizado"),date:new Date().toLocaleString("es-CO",{dateStyle:"short",timeStyle:"short"}),by:teamProfile().name});
      },note?"Nota guardada.":"Seguimiento actualizado.");
    }
    function adminEnrollments(){
      return state.courses.filter(c=>c.id!=="mision"&&(!c.approval||c.requested||c.approved||c.rejection||c.progress||c.paymentValidated));
    }
    function learningDesk(mode){
      const forum=mode==="forums",cert=mode==="certificates";
      const courses=cert?adminEnrollments():state.courses.filter(c=>c.id!=="mision");
      const items=courses.map(c=>{
        const entries=forum?courseTopics(c):submissions(c),n=forum?entries.filter(t=>!t.replies.length&&!t.resolved).length:ungraded(c);
        const issued=certificateFor(c),eligible=isCertificateEligible(c);
        const status=cert?(issued?"Emitido":eligible?"Disponible":"Por completar"):forum?(n?"Sin respuesta":"Al día"):(n?"Por revisar":"Al día");
        const detail=cert?(issued?issued.id+" · "+issued.issued:[!evaluationReady(c)&&"Actividades por aprobar",courseProgress(c)+" %",!state.identityValidated&&"Falta identidad",c.paid&&!c.paymentValidated&&"Falta pago"].filter(Boolean).join(" · ")):forum?entries.filter(t=>t.reported).length+" reportados · "+entries.length+" temas · "+n+" sin respuesta":entries.length+" entregas · "+n+" por revisar";
        return `<article class="ops-line" data-row="${status}">${textCell((cert?state.profile.name+" · ":"")+c.title,detail)}${pill(status)}${cert?toolButton("Ver ficha","member",learnerKey):forum?toolButton("Moderar","forum",c.id):toolButton("Ver entregas","answers",c.id)}</article>`;
      });
      return `<section class="desk-box">${controls(cert?"Buscar persona, curso o código":"Buscar curso",cert?["Emitido","Disponible","Por completar"]:forum?["Sin respuesta","Al día"]:["Por revisar","Al día"])}${items.join("")||"<p>Sin registros todavía.</p>"}</section>`;
    }

    const sections = {
      overview:["Resumen","home"], users:["Usuarios","people"], enroll:["Inscripciones","people"], courses:["Cursos","book"], grading:["Entregas","file"], forums:["Foros","chat"], certificates:["Certificados","medal"],
      reviews:["Acreditación y verificaciones","award"], scores:["Calificaciones","chart"], studio:["Distinciones y diseño","medal"],
      agenda:["Agenda de eventos","calendar"],dimensions:["Ajustes","settings"]
    };
    const groupLabels={enroll:"Formación",reviews:"Perfiles acreditados",agenda:"Eventos",dimensions:"Configuración"};
    const deskTitles={overview:"Panel de administración",users:"Gestión de usuarios",grading:"Entregas y evaluación",forums:"Moderación de foros",dimensions:"Ajustes del aula"};
    function isStaff(){
      return state.authenticated && state.role==="admin";
    }
    function goDesk(tab,options={}){
      if(!isStaff()||!Object.hasOwn(sections,tab))return;
      selectedRecord="";state.adminTab=tab;
      state.activeView="admin";
      deskQuery=options.search||"";
      deskStatus=options.filter||"";
      activeFile=options.file||"";
      if(options.person){chosenSpeaker=options.person;studioPage="assign"}
      render();
      window.scrollTo(0,0);
      if(activeFile)document.querySelector(".ops-file[open] summary")?.scrollIntoView({block:"nearest"});
    }
    function commitAdmin(change,message,dialog){
      if(!isStaff())return false;
      const before=structuredClone(state);
      try{
        change();
        prepareChecks();
        saveState();
      }catch(error){
        state=before;
        alert("No se pudo guardar. Revisa el espacio disponible en el navegador y vuelve a intentarlo.");
        return false;
      }
      dialog?.close();
      render();
      toast(message);
      return true;
    }
    function pill(label,tone="blue"){
      return `<span class="ops-pill ${tone}">${escapeHtml(label)}</span>`;
    }
    function toolButton(text,action,value="",icon="",style=""){
      return `<button type="button" class="ops-btn ${style}" data-do="${action}" data-key="${escapeHtml(value)}">${icon?acIcon(icon,17):""}${escapeHtml(text)}</button>`;
    }
    function textCell(title,detail){
      return `<div class="ops-copy"><strong>${escapeHtml(title)}</strong>${detail?`<small>${escapeHtml(detail)}</small>`:""}</div>`;
    }
    function emptyPanel(title,detail,icon){
      return `<div class="ops-empty">${acIcon(icon,30)}<h3>${escapeHtml(title)}</h3><p>${escapeHtml(detail)}</p></div>`;
    }
    function controls(placeholder,choices=[]){
      return `<div class="ops-tools"><label>${acIcon("search",19)}<input type="search" aria-label="${placeholder}" placeholder="${placeholder}" value="${escapeHtml(deskQuery)}"></label>
        ${choices.length?`<select aria-label="Filtrar resultados"><option value="">Todos</option>${choices.map(x=>`<option ${x===deskStatus?"selected":""}>${x}</option>`).join("")}</select>`:""}
        <span class="result-count" aria-live="polite"></span></div>`;
    }
    function adminMenu(tab){
      const counts={grading:state.courses.reduce((sum,c)=>sum+ungraded(c),0),enroll:requests().length,reviews:state.applications.filter(a=>a.status!==notApproved).length};
      return `<nav aria-label="Administración" class="desk-menu team-nav">
        ${userIdentity()}
        ${profileShortcut()}
        <button class="ops-toggle" aria-controls="admin-links" aria-expanded="false">${acIcon("home",18)} ${sections[tab][0]} ${acIcon("down",18)}</button>
        <div id="admin-links">${Object.entries(sections).map(([key,[label,icon]])=>`
          ${groupLabels[key]?`<button class="ci-fold" data-group="${key}" aria-expanded="true">${groupLabels[key]}${acIcon("down",16)}</button>`:""}
          <button data-admin-tab="${key}" aria-current="${tab===key?"page":"false"}">${acIcon(icon,19)}<span>${label}</span>${counts[key]?`<b aria-label="${counts[key]} pendientes" title="Solicitudes abiertas">${counts[key]}</b>`:""}</button>`).join("")}
          <button class="desk-exit" data-action="logout">${acIcon("exit",19)}Cerrar sesión</button>
        </div></nav>`;
    }
    function wrapDesk(tab,body){
      const actions={
        overview:`<div class="ops-actions">${toolButton("Usuarios","users","","people")}${toolButton("Crear curso","create","","plus")}</div>`,
        courses:toolButton("Crear curso","create","","plus"),
        agenda:toolButton("Crear evento","event","","plus"),
        reviews:`<button class="learn-btn" data-jump="scores">Calificaciones</button>`,
        scores:toolButton("Editar categorías","dimensions","","settings"),
        enroll:toolButton("Ver cursos","courses","","book"),
        studio:`<button class="learn-btn" data-jump="reviews">Revisar solicitudes</button>`
      };
      const group=["reviews","scores","studio"].includes(tab)?"Perfiles acreditados":["enroll","courses","grading","forums","certificates"].includes(tab)?"Formación":groupLabels[tab]||"Cioratoria";
      return `<div class="desk ops ${state.compactRows?"compact":""}">${adminMenu(tab)}
        <div class="desk-main"><header class="desk-banner">${acWaves()}<div><span>${group} · Administración</span><h1>${deskTitles[tab]||sections[tab][0]}</h1></div>${actions[tab]||""}</header>
        ${body}
        <p class="desk-foot">Demostración · Los cambios se guardan en este navegador.</p></div></div>`;
    }
    function requests(){return state.courses.filter(c=>c.approval&&c.requested&&!c.approved)}
    function ungraded(c){return submissions(c).filter(x=>!x.feedback).length}
    function pendingTasks(){
      const tasks=[];
      for(const c of requests())tasks.push([state.profile.name,c.title,"Inscripción","enrollment",c.id,"people"]);
      for(const c of state.courses){
        const number=ungraded(c);
        if(number)tasks.push([c.title,number===1?"Una actividad sin comentario":number+" actividades sin comentario","Entregas","answers",c.id,"book"]);
for(const t of state.discussions?.[c.id]||[])if(t.reported)tasks.push([c.title,t.title,"Foro","report-forum",c.id,"chat"]);      }
      const linked=new Set();
      for(const a of state.applications){
        const rows=requirements(a);
        accreditationChecks(a).forEach(v=>linked.add(v.id));
        if(a.status===notApproved)continue;
        const pending=rows.filter(r=>r.status!==confirmed);
        const next=pending[0];
        const summary=next?`${4-pending.length} de 4 validados · ${next.title}${next.status===needsInfo?" por corregir":""}`:"4 de 4 validados · Emitir decisión";
        tasks.push([a.name,summary,"Acreditación","open-file",applicantKey(a),"award"]);
      }
      for(const v of state.validations){
        if(activeValidation(v)&&!linked.has(v.id)&&v.status!==confirmed&&v.status!==notApproved)tasks.push([v.name,v.detail+" · "+(v.studentReply&&v.status==="Pendiente"?"Referencia recibida":v.status),v.type,"check",v.id,v.type==="Pago"?"card":"people"]);
      }
      return tasks;
    }
    function overview(){
      const tasks=pendingTasks();
      const stats=[
        ["reviews",state.applications.filter(a=>a.status!==notApproved).length,"Solicitudes de acreditación","award","Solicitud"],
        ["enroll",requests().length,"Inscripciones por aprobar","people","Por aprobar"],
        ["grading",state.courses.reduce((n,c)=>n+ungraded(c),0),"Entregas por revisar","file","Por revisar"],
        ["courses",state.courses.length,"Cursos en catálogo","book",""]
      ];
      const next=sortedEvents().find(event=>eventStage(event)==="Próximos");
      return `<div class="desk-stats">${stats.map(([key,count,title,icon,filter])=>`<button data-jump="${key}" data-filter-key="${filter}"><span>${acIcon(icon,21)}<strong>${count}</strong></span>${title}</button>`).join("")}</div>
        <section class="desk-box"><div class="desk-head"><h2>Tareas pendientes</h2>${pill(tasks.length+" tareas")}</div><p class="admin-intro">Incluye solicitudes, verificaciones independientes y cursos con entregas por revisar.</p>
        ${tasks.length?controls("Buscar persona o curso",["Inscripción","Acreditación","Identidad","Pago","Entregas","Foro"]):emptyPanel("Al día","Las nuevas solicitudes aparecerán aquí.","check")}
        ${tasks.map(([name,detail,kind,action,key,icon])=>`<article class="ops-line" data-row="${kind}"><span class="ops-icon">${acIcon(icon,20)}</span>${textCell(name,detail)}${pill(kind)}${toolButton(kind==="Acreditación"?"Abrir ficha":"Revisar",action,key)}</article>`).join("")}</section>
        <section class="desk-box ops-next">${acIcon("calendar",26)}${next?textCell(next.title,displayDate(next)+" · "+next.place):textCell("Agenda de eventos","Programa el próximo encuentro de Cioratoria.")}${toolButton("Abrir agenda","agenda")}</section>`;
    }
    function enrollmentStatus(c){
      if(c.rejection)return "No aprobada";
      if(c.approval&&!c.approved)return "Por aprobar";
      return c.paid&&!c.paymentValidated?"Pago pendiente":"Activa";
    }
    function coursePayment(c){
      return state.validations.find(v=>v.type==="Pago"&&v.courseId===c.id&&v.userId===learnerKey);
    }
    function enrollments(){
      const list=adminEnrollments();
      return `<section class="desk-box">${controls("Buscar estudiante o curso",["Por aprobar","Activa","Pago pendiente","No aprobada"])}
        ${list.map(c=>{
          const status=enrollmentStatus(c);
          const detail=state.profile.name+" · "+(c.rejection||c.access);
          return `<article class="ops-line" data-row="${status}"><span class="desk-avatar">${escapeHtml(initials(state.profile.name))}</span>${textCell(c.title,detail)}
            ${pill(status,status==="Activa"?"green":c.rejection?"red":"amber")}${toolButton(status==="Por aprobar"?"Revisar":"Ver acceso","enrollment",c.id)}</article>`;
        }).join("")||emptyPanel("Sin inscripciones","Las solicitudes de los estudiantes aparecerán aquí.","people")}</section>`;
    }
    function reviewEnrollment(c){
      if(!c||!isStaff())return;
      const pending=c.approval&&!c.approved&&(c.requested||c.rejection);
      const pay=c.paid&&coursePayment(c);
      const d=acDialog("Inscripción","ac-form-dialog ops-dialog",`${acRequestHeader("Inscripción · "+enrollmentStatus(c),c.title,state.profile.name)}
        <div class="ac-fields">
          ${textCell("Acceso",c.access)}
          ${textCell("Avance",progressCount(c)+" de "+c.lessons.length+" lecciones")}
          ${pay?`<div class="ops-next">${textCell("Pago del curso",pay.status)}<button class="ops-btn" type="button" data-pay>${c.paymentValidated?"Ver registro":"Revisar pago"}</button></div>`:""}
          ${pending?`<label>Motivo si decides rechazar la solicitud<textarea class="ac-input" rows="3" maxlength="300">${escapeHtml(c.rejection)}</textarea></label>`:""}
        </div><div class="ac-form-actions"><button class="ac-btn ac-secondary" data-ac-close>Cerrar</button>
        ${pending?'<button class="ac-btn ac-secondary" data-decline>Rechazar</button><button class="ac-btn" data-grant>Aprobar inscripción</button>':""}</div>`);
      d.querySelector("[data-pay]")?.addEventListener("click",()=>{d.close();reviewCheck(pay.id)});
      if(!pending)return;
      const note=d.querySelector("textarea");
      note.oninput=()=>note.setCustomValidity("");
      d.querySelector("[data-decline]").onclick=()=>{
        if(!note.value.trim()){note.setCustomValidity("Indica el motivo para el estudiante.");note.reportValidity();return}
        commitAdmin(()=>{c.requested=false;c.approved=false;c.rejection=note.value.trim()},"Solicitud rechazada.",d);
      };

      d.querySelector("[data-grant]").onclick=()=>commitAdmin(()=>{
        c.requested=false;c.approved=true;delete c.rejection;
      },c.paid&&!c.paymentValidated?"Inscripción aprobada. Falta validar el pago.":"Acceso habilitado.",d);
    }
    function renderAdminCourses(){
      const courses=state.courses;
      return `<section class="desk-box">${controls("Buscar curso o categoría",["Publicados","Borradores","En preparación","Con entregas pendientes","Con aprobación","De pago"])}
        <div class="ops-library">${(state.courseDrafts||[]).map(c=>`<article class="ops-course" data-row="Borradores"><div class="ops-cover color-draft">${acIcon("edit",26)}Borrador</div><div class="ops-course-body"><h2>${escapeHtml(c.title)}</h2><p>${escapeHtml(c.category)} · Solo para el equipo</p></div><div class="ops-actions">${toolButton("Continuar","resume-draft",c.id,"edit","primary")}${toolButton("Descartar","discard",c.id)}</div></article>`).join("")}${courses.map(c=>{
          const proposal=c.id==="mision";
          const pending=ungraded(c);
          const topics=proposal?[]:courseTopics(c);
          const replies=topics.reduce((n,t)=>n+t.replies.length,0);
          const filters=[proposal?"En preparación":"Publicados",c.paid?"De pago":"",c.approval?"Con aprobación":"",pending?"Con entregas pendientes":""];
          return `<article class="ops-course" data-row="${filters.join("|")}">
            <div class="ops-cover color-${c.tone||"blue"}">${acWaves()}${acIcon(proposal?"mic":"book",32)}<span>${escapeHtml(c.category)}</span></div>
            <div class="ops-course-body"><div class="ops-next">${pill(c.access,proposal?"amber":"blue")}${pending?pill(pending+" por revisar","amber"):""}</div>
            <h2>${escapeHtml(c.title)}</h2><p>${c.lessons.length} ${c.lessons.length===1?"lección":"lecciones"} · ${proposal?"Propuesta de formación":`${topics.length} ${topics.length===1?"tema":"temas"} · ${replies} ${replies===1?"respuesta":"respuestas"}`}</p></div>
            <div class="ops-actions">
              ${proposal?toolButton("Usar programa","template",c.id,"book","primary"):
              toolButton("Foro","forum",c.id,"chat","primary")+toolButton("Entregas ("+submissions(c).length+")","answers",c.id,"file")+toolButton("Editar","edit-course",c.id,"edit")+toolButton("Duplicar","template",c.id)}
              <button class="ops-btn" data-course="${escapeHtml(c.id)}">${acIcon("eye",17)}${proposal?"Ver propuesta":"Vista previa"}</button>
            </div></article>`;
        }).join("")}</div></section>`;
    }



    function sortedEvents(){
      return [...(state.adminEvents||[])].sort((a,b)=>a.date.localeCompare(b.date)||(a.time||"").localeCompare(b.time||""));
    }
    function eventStage(event){
      if(event.cancelled)return "Cancelados";
      const today=new Date();
      today.setHours(0,0,0,0);
return eventInstant(event)+(event.duration||60)*60000<Date.now()?"Pasados":"Próximos";
    }
    function displayDate(event){
      const day=new Date(event.date+"T12:00:00").toLocaleDateString("es-CO",{dateStyle:"long"});
return day+(event.time?" · "+event.time:"")+(event.zone?" UTC"+event.zone:"")+(event.time?" · "+(event.duration||60)+" min":"");
    }
    function eventAgenda(){
      const events=sortedEvents();
      return `<section class="desk-box"><details class="month-box"><summary>Calendario mensual</summary><div data-calendar></div></details>${events.length?controls("Buscar evento o lugar",["Próximos","Pasados","Cancelados","Con inscritos"]):""}
      ${["Próximos","Pasados","Cancelados"].map(stage=>{
        const group=events.filter(e=>eventStage(e)===stage);
        if(stage==="Pasados")group.reverse();
        return group.map(e=>{
          const date=new Date(e.date+"T12:00:00");
return eventCard(e,true);



        }).join("");
      }).join("")||emptyPanel("Agenda disponible","Crea un evento con su fecha, hora y lugar para verlo en la agenda del equipo.","calendar")}</section>`;
    }
    function editAgenda(id){
      if(!isStaff()||state.adminTab!=="agenda")return;
      const list=state.adminEvents||[],item=list.find(e=>e.id===id);
      const label=item?"Gestionar evento":"Crear evento";
      const dialog=acDialog(label,"ac-form-dialog ops-dialog",`${acRequestHeader("Agenda del equipo",label,"Define la hora y el aforo. El enlace de acceso se muestra solo a estudiantes inscritos.")}
        <form><div class="ac-fields"><label>Nombre del evento<input name="title" class="ac-input" maxlength="140" required value="${escapeHtml(item?.title)}"></label>
        <div class="lab-pair"><label>Fecha<input name="date" type="date" class="ac-input" required value="${escapeHtml(item?.date)}"></label><label>Hora<input name="time" type="time" required class="ac-input" value="${escapeHtml(item?.time)}"></label></div>
        <label>Lugar o modalidad<input class="ac-input" name="place" maxlength="160" required value="${escapeHtml(item?.place)}" placeholder="Ciudad, auditorio o reunión virtual"></label>
<div class="lab-pair"><label>Zona horaria<select class="ac-input" name="zone">${[["-05:00","Bogotá · UTC−5"],["-04:00","La Paz · UTC−4"],["-06:00","Ciudad de México · UTC−6"],["-03:00","Buenos Aires · UTC−3"],["+00:00","UTC"],["","Hora local"]].map(([v,label])=>`<option value="${v}" ${(item?item.zone||"":"-05:00")===v?"selected":""}>${label}</option>`).join("")}</select></label><label>Cupos (opcional)<input type="number" class="ac-input" min="${Math.max(1,item?attendeeCount(item):0)}" max="100000" name="capacity" value="${item?.capacity||""}"></label></div>
<label>Facilitador o equipo<input name="host" class="ac-input" maxlength="100" value="${escapeHtml(item?.host||"")}"></label>
<label>Descripción<textarea class="ac-input" rows="3" maxlength="700" name="about">${escapeHtml(item?.about||"")}</textarea></label>
<label>Enlace de la sala (opcional)<input name="link" type="url" class="ac-input" maxlength="550" placeholder="https://…" value="${escapeHtml(item?.link||"")}"></label>
<label>Duración en minutos<input class="ac-input" name="duration" type="number" min="1" max="1440" required value="${item?.duration||60}"></label>        <label class="review-tick"><input type="checkbox" name="forStudents" ${!item||item.forStudents?"checked":""}> Mostrar en la agenda de los estudiantes</label>
        ${item?`<label>Estado<select class="ac-input" name="status"><option>Programado</option><option ${item.cancelled?"selected":""}>Cancelado</option></select></label>`:""}</div>
        <div class="ac-form-actions"><button class="ac-btn ac-secondary" type="button" data-ac-close>Volver</button><button class="ac-btn">Guardar evento</button></div></form>`);
      dialog.querySelector("form").onsubmit=e=>{
        e.preventDefault();
        const data=new FormData(e.target);
        const next={...item,duration:Number(data.get("duration")),host:data.get("host").trim(),about:data.get("about").trim(),zone:data.get("zone"),capacity:Number(data.get("capacity")),link:data.get("link").trim(),id:item?.id||crypto.randomUUID(),title:data.get("title").trim(),place:data.get("place").trim(),date:data.get("date"),time:data.get("time"),forStudents:data.has("forStudents"),cancelled:data.get("status")==="Cancelado"};
        if(!next.title||!next.place)return alert("Completa el nombre y el lugar.");
if(next.link&&!safeMaterial(next.link))return alert("Escribe un enlace HTTPS válido.");
if(item?.registered&&item.forStudents&&!item.cancelled&&!next.forStudents)return alert("Hay inscripciones. Cancela el evento antes de retirarlo de la agenda de estudiantes.");
if(item?.attended&&eventInstant(next)!==eventInstant(item))return alert("Este evento ya tiene asistencia registrada.");
        deskStatus=deskQuery="";
commitAdmin(()=>{state.adminEvents=item?list.map(v=>v.id===id?next:v):[...list,next];if(next.forStudents)news("learner","Eventos",next.cancelled?"Evento cancelado":item?"Evento actualizado":"Nuevo evento",next.title+" · "+displayDate(next),next.id)},"Evento guardado.",dialog);
      };
    }

    function scorePanel(){
      const speakers=allRatedSpeakers();
      return `<section class="desk-box">${controls("Buscar orador o código",["Sin calificar","Calificados"])}
        ${speakers.map(person=>`<article class="ops-line ops-speaker" data-row="${person.ratings?"Calificados":"Sin calificar"}">
          ${person.photo?acPortrait(person,false):`<span class="desk-avatar">${escapeHtml(initials(person.name))}</span>`}
          ${textCell(person.name,(person.accreditationId||"Perfil acreditado")+(person.decision?(listedSpeakers().some(p=>p.id===person.id)?" · En directorio":" · Sin publicar"):""))}
          ${person.ratings?`<span class="ops-rating"><b>${ratingOverall(person.ratings)}</b> / 100</span>`:pill("Sin calificar","amber")}
          <div class="ops-actions">${toolButton(person.ratings?"Editar nota":"Calificar","score",person.id,"chart")}${toolButton("Distinciones","design",person.id)}${state.approvedSpeakers.some(p=>p.id===person.id)?toolButton("Ficha pública","entry",person.id):""}</div>
        </article>`).join("")}</section>`;
    }
    function preferences(){
      return `<form class="desk-box ops-settings" id="ops-prefs">
        ${connectionSummary()}<h2>Preferencias del panel</h2>
        <div class="lab-pair">
          <label>Página al iniciar sesión<select name="start">${Object.entries(sections).map(([key,[label]])=>`<option value="${key}" ${key===(state.firstScreen||"overview")?"selected":""}>${label}</option>`).join("")}</select></label>
          <label>Espaciado de las listas<select name="density"><option value="normal">Normal</option><option value="compact" ${state.compactRows?"selected":""}>Compacto</option></select></label>
        </div>
        <h2>Categorías de evaluación</h2><p>Los nombres se usan en todos los gráficos. Las notas de ejemplo corresponden a ${escapeHtml(state.profile.name)}.</p>
        <div class="ops-rubric"><strong>Habilidad</strong><strong>Nota sobre 100</strong>${state.ratingDimensions.map(d=>`<input aria-label="Nombre de ${escapeHtml(d.label)}" name="label-${d.id}" required maxlength="36" value="${escapeHtml(d.label)}"><input aria-label="Nota de ${escapeHtml(d.label)}" name="score-${d.id}" required type="number" min="0" max="100" value="${ratingValue(state.profile.ratings,d.id)}">`).join("")}</div>
        <div class="ops-final"><button class="ops-btn" type="reset">Descartar cambios</button><button class="ops-btn primary">Guardar ajustes</button></div></form>`;
    }
    function savePreferences(e){
      e.preventDefault();
      const data=new FormData(e.target);
      const dimensions=state.ratingDimensions.map(d=>({...d,label:data.get("label-"+d.id).trim()}));
      if(dimensions.some(d=>!d.label)||new Set(dimensions.map(d=>d.label.toLowerCase())).size!==dimensions.length)return alert("Usa un nombre distinto para cada habilidad.");
      commitAdmin(()=>{
        state.ratingDimensions=dimensions;
        state.compactRows=data.get("density")==="compact";
        state.firstScreen=data.get("start");
        for(const d of dimensions)state.profile.ratings[d.id]=Number(data.get("score-"+d.id));
        const own=state.approvedSpeakers.find(p=>p.own);
        if(own)state.speakerScores[own.id]={...state.profile.ratings};
      },"Ajustes guardados.");
    }

    function renderAdmin(){
      if(state.firstScreen==="validations")state.firstScreen="reviews";
      if(state.adminTab==="validations")state.adminTab="reviews";
      const views={overview,users:userDirectory,grading:()=>learningDesk("grading"),forums:()=>learningDesk("forums"),certificates:()=>learningDesk("certificates"),enroll:enrollments,courses:renderAdminCourses,reviews:caseFiles,scores:scorePanel,
        studio:()=>`<section class="desk-box">${studio()}</section>`,agenda:eventAgenda,dimensions:preferences};
      if(!Object.hasOwn(views,state.adminTab))state.adminTab="overview";
      return wrapDesk(state.adminTab,views[state.adminTab]());
    }
    function bindDesk(){
      const root=document.querySelector(".ops:not(.school)");
      if(!root||!isStaff())return;
      const toggle=root.querySelector(".ops-toggle");
      for(const btn of root.querySelectorAll(".ci-fold")){
        const entries=[];
        for(let el=btn.nextElementSibling;el?.hasAttribute("data-admin-tab");el=el.nextElementSibling)entries.push(el);
        function expand(show){
          btn.setAttribute("aria-expanded",String(show));
          entries.forEach(el=>el.hidden=!show);
        }
        expand(entries.some(el=>el.getAttribute("aria-current")==="page")||storagePort.session.getItem("ci-fold-"+btn.dataset.group)!=="closed");
        btn.onclick=()=>{
          const show=btn.getAttribute("aria-expanded")!=="true";
          storagePort.session.setItem("ci-fold-"+btn.dataset.group,show?"open":"closed");expand(show)
        };
      }
      const current=root.querySelector("[data-admin-tab][aria-current=page]"),rail=root.querySelector(".team-nav");
      if(current&&rail&&current.getBoundingClientRect().bottom>rail.getBoundingClientRect().bottom)rail.scrollTop=current.offsetTop-rail.clientHeight/2;
      root.querySelector("#member-note")?.addEventListener("submit",e=>{
        e.preventDefault();const field=e.target.querySelector("textarea");
        if(!field.value.trim())return field.focus();
        staffUpdate(selectedRecord,field.value.trim());
      });
      toggle.onclick=()=>toggle.setAttribute("aria-expanded",String(toggle.getAttribute("aria-expanded")!=="true"));
      root.querySelectorAll("[data-jump]").forEach(b=>b.onclick=()=>goDesk(b.dataset.jump,{filter:b.dataset.filterKey}));
      root.querySelectorAll(".ops-file").forEach(node=>node.ontoggle=()=>{
        if(node.open)activeFile=node.dataset.owner;
        else if(activeFile===node.dataset.owner)activeFile="";
      });
      root.querySelector("#ops-prefs")?.addEventListener("submit",savePreferences);
      root.addEventListener("click",e=>{
        const button=e.target.closest("[data-do]");
        if(!button||!isStaff())return;
        const {do:task,key,app}=button.dataset;
        const course=state.courses.find(c=>c.id===key);
        const application=state.applications.find(a=>a.id===app);
        switch(task){
case "schedule":return scheduleInterview(state.applications.find(a=>a.id===key));
          case "member":
            if(state.adminTab!=="users"){deskQuery=deskStatus="";state.adminTab="users"}
            selectedRecord=key;render();window.scrollTo(0,0);return;
          case "back-members":{
            const previous=selectedRecord;selectedRecord="";render();
            Array.from(document.querySelectorAll('[data-do="member"]')).find(b=>b.dataset.key===previous)?.focus();return;
          }
          case "contact-member":return editStaffContact(key);
          case "track-member":return staffUpdate(key);
          case "member-answer":return reviewAnswers(course,selectedRecord);
          case "team-profile":state.activeView="profile";render();window.scrollTo(0,0);return;
          case "create":return buildCourse();
          case "template":return buildCourse(course,true);
          case "resume-draft":return buildCourse(state.courseDrafts.find(x=>x.id===key));
          case "discard":
            if(confirm("¿Descartar este borrador? No se podrá recuperar."))commitAdmin(()=>{state.courseDrafts=state.courseDrafts.filter(x=>x.id!==key);deskStatus=""},"Borrador descartado.");
            return;
          case "edit-course":return buildCourse(course);
          case "enrollment":return reviewEnrollment(course);
          case "answers":
            if(!canModerate())goDesk("grading");
            return reviewAnswers(course);
          case "report-forum":goDesk("forums");moderateForum(key);{const sel=document.querySelector(".mod-tools select");sel.selectedIndex=4;sel.onchange()}return;case "forum":return moderateForum(key);
          case "event":return editAgenda(key);
          case "check":return reviewCheck(key);
          case "review":
            if(!application)return reviewCheck(key);
            return resolveRequirement(requirements(application).find(r=>r.key===key),application);
          case "decide":return finalizeCase(state.applications.find(a=>a.id===key));
          case "archive":return archiveDialog(key);
          case "open-file":return goDesk("reviews",{file:key});
          case "score":return editScores(key);
          case "design":return goDesk("studio",{person:key});
          case "entry":return directoryEntry(key);
          case "directory":goDesk("reviews");return;
          default:goDesk(task);
        }
      });
      const bar=root.querySelector(".ops-tools");
      if(!bar)return;
      const search=bar.querySelector("input"),select=bar.querySelector("select");
      const rows=[...root.querySelectorAll("[data-row]")];
      const empty=document.createElement("div");
      empty.className="ops-empty";
      empty.innerHTML='<p>No hay coincidencias.</p><button class="ops-btn">Limpiar filtros</button>';
      bar.after(empty);
      const fold=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
      function filter(){
        deskQuery=search.value;
        deskStatus=select?.value||"";
        root.querySelectorAll("[data-slice]").forEach(el=>el.setAttribute("aria-pressed",String(el.dataset.slice===deskStatus)));
        let count=0;
        for(const row of rows){
          const matches=fold(deskQuery).split(/\s+/).every(t=>fold(row.textContent).includes(t));
          row.hidden=!matches||!!deskStatus&&!row.dataset.row.split("|").includes(deskStatus);
          if(!row.hidden)count++;
        }
        empty.hidden=count>0||!rows.length;
        bar.querySelector(".result-count").textContent=count+" de "+rows.length;
      }
      root.querySelectorAll("[data-slice]").forEach(el=>el.onclick=()=>{select.value=el.dataset.slice;search.value="";filter()});
      search.oninput=filter;
      if(select)select.onchange=filter;
      empty.querySelector("button").onclick=()=>{search.value="";if(select)select.value="";filter();search.focus()};
      filter();
    }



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

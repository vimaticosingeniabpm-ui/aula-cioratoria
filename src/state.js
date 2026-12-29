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

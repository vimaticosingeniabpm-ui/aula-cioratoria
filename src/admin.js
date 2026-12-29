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



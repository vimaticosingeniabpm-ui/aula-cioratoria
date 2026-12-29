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

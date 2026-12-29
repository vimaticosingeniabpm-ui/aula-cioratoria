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

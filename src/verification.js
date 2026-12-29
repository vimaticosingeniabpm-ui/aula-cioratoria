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


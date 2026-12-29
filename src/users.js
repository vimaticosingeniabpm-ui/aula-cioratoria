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

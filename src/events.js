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

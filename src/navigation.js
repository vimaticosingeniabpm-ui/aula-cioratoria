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

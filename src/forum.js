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


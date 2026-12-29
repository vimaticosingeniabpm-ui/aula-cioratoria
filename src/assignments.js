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



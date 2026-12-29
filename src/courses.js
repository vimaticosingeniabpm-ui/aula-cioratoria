    function courseImage(course) {
      const images = {
        intro: "practica-ensayo-640.webp",
        mentoria: "oratoria-taller.webp",
        certificacion: "formacion-taller-640.webp"
      };
      return "https://cioratoria.ingenia-bpm-9224.chatgpt.site/assets/" + (images[course.id] || "formacion-taller-640.webp");
    }
    function courseProgressForView(course) {
      return state.authenticated && state.role === "learner" ? courseProgress(course) : 0;
    }
    function courseCard(course) {
      if(course.id==="mision") return missionFeature();
      const progress = courseProgressForView(course);
      const studentState=student()?courseState(course):null;
      const status = studentState?studentState[0]:progress === 100 ? "Completado" : progress > 0 ? "En curso" : course.approval&&!course.approved ? (course.requested?"En revisión":"Con aprobación") : "Disponible";
      const accessIcon = course.approval ? "file" : course.paid ? "award" : "check";
      const buttonText = !studentState?"Ver programa":studentState[2]||"Ver requisitos";
      const search = [course.title,course.category,course.description,course.access].join(" ");
      return `<article class="cu-card" data-course-search="${escapeHtml(search)}">
        <div class="cu-card-image"><img src="${courseImage(course)}" alt="" loading="lazy">
          <span class="cu-card-status ${progress > 0 ? "started" : ""}">${status}</span>
          <span class="cu-card-mark">CIORATORIA · AULA</span>
        </div>
        <div class="cu-card-body">
          <div class="cu-card-meta"><span>${escapeHtml(course.category)}</span><span>${course.lessons.length} lecciones</span></div>
          <h3>${escapeHtml(course.title)}</h3><p>${escapeHtml(course.description)}</p>
          <div class="cu-access">${acIcon(accessIcon,18)}<span>${escapeHtml(course.access)}</span></div>
          ${progress ? `<div class="cu-progress-label"><span>Tu avance</span><strong>${progress}%</strong></div><div class="cu-track"><span style="width:${progress}%"></span></div>` : ""}
          <button class="cu-card-button" ${studentState&&!studentState[2]?"data-access":"data-course"}="${escapeHtml(course.id)}">${buttonText} ${acIcon("right",18)}</button>
        </div>
      </article>`;
    }
    function renderCatalog() {
      const personal = state.authenticated && state.role === "learner";
      const inProgress = personal ? state.courses.find(course => enabledCourse(course)&&courseProgress(course) > 0 && courseProgress(course) < 100) : null;
      const completed = personal ? state.courses.filter(course => courseProgress(course) === 100).length : 0;
      const totalLessons = state.courses.reduce((sum, course) => sum + course.lessons.length, 0);
      const visibleCourses = state.courses.filter(course => !personal || currentFilter === "Todos" || (currentFilter === "En curso" ? courseProgressForView(course) > 0 && courseProgressForView(course) < 100 : currentFilter === "Completados" ? courseProgressForView(course) === 100 : courseProgressForView(course) === 0));
      return `<div class="cu-page">${personal?"":`<header class="cu-banner">
          ${acWaves()}
          <div class="cu-banner-copy"><span class="cu-kicker">Formación Cioratoria</span><h1>Aprende a hablar <span>en público</span></h1>
            <p>Encuentra cursos, mentorías y talleres para preparar tu próxima presentación.</p>
            <button class="cu-main-button" data-scroll-courses>Explorar cursos ${acIcon("down",19)}</button>
          </div>
          <div class="cu-banner-art" aria-hidden="true"><div class="cu-orbit"><span>${acIcon("mic",66)}</span></div><p></p></div>
        </header>
        <div class="cu-stats"><div>${acIcon("file",24)}<span><strong>${state.courses.length.toString().padStart(2,"0")}</strong>Programas</span></div>
          <div>${acIcon("play",25)}<span><strong>${totalLessons}</strong>Sesiones y lecciones</span></div>
          <div>${acIcon("award",26)}<span><strong>${personal ? completed : "20 h"}</strong>${personal ? "Completados" : "Misión Oratoria"}</span></div></div>
        `}${inProgress ? `<section class="cu-resume">
          <img src="${courseImage(inProgress)}" alt="" loading="lazy">
          <div><span>Continúa donde quedaste</span><h2>${escapeHtml(inProgress.title)}</h2>
            <div class="cu-progress-label"><span>${progressCount(inProgress)} de ${inProgress.lessons.length} lecciones</span><strong>${courseProgress(inProgress)}%</strong></div>
            <div class="cu-track"><span style="width:${courseProgress(inProgress)}%"></span></div>
          </div><button class="cu-main-button cu-outline" data-course="${escapeHtml(inProgress.id)}">Retomar curso ${acIcon("right",17)}</button></section>` : ""}
        <section id="cu-courses" class="cu-catalog" aria-labelledby="cu-catalog-title">
          <div class="cu-catalog-head"><div><span class="cu-section-kicker">Explora el aula</span><h2 id="cu-catalog-title">Elige tu próximo curso</h2>
            <p>Encuentra una ruta de aprendizaje para tu etapa como orador.</p></div><div class="cu-count" id="cu-count" aria-live="polite"></div></div>
          <div class="cu-toolbar"><div class="cu-filters" role="group" aria-label="Filtrar cursos por avance">
            ${(personal?["Todos","En curso","Por comenzar","Completados"]:["Todos"]).map(filter => `<button class="cu-filter ${currentFilter === filter ? "selected" : ""}" data-filter="${filter}" aria-pressed="${currentFilter === filter}">${filter}</button>`).join("")}
            </div><label class="cu-search">${acIcon("search",19)}<input id="cu-search" type="search" value="${escapeHtml(courseQuery)}" placeholder="Buscar cursos" aria-label="Buscar cursos"></label>
          </div>
          <div class="cu-grid">${visibleCourses.map(courseCard).join("")}</div>
          <div class="cu-empty" hidden>${acIcon("search",28)}<h3>No hay cursos en esta búsqueda</h3><p>Prueba con otro nombre o cambia el filtro.</p>
            <button class="cu-main-button cu-outline" data-clear-course-search>Limpiar búsqueda</button></div>
        </section>
      </div>`;
    }
    function updateCourseCatalog() {
      const catalog = document.getElementById("cu-courses");
      if (!catalog) return;
      const fold = value => value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
      const terms = fold(courseQuery).split(/\s+/);
      let count = 0;
      catalog.querySelectorAll(".cu-card").forEach(card => {
        const searchable = fold(card.dataset.courseSearch || "");
        card.hidden = !terms.every(term => searchable.includes(term));
        if (!card.hidden) count++;
      });
      catalog.querySelector("#cu-count").textContent = count === 1 ? "1 curso" : count + " cursos";
      catalog.querySelector(".cu-empty").hidden = count > 0;
    }
    function bindCourseCatalog() {
      const search = document.getElementById("cu-search");
      if (!search) return;
      search.addEventListener("input", () => { courseQuery = search.value; updateCourseCatalog(); });
      document.querySelector("[data-scroll-courses]")?.addEventListener("click", () => {
        document.getElementById("cu-courses")?.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
      });
      document.querySelector("[data-clear-course-search]")?.addEventListener("click", () => {
        search.value = "";
        courseQuery = "";
        currentFilter = "Todos";
        render();
        document.getElementById("cu-search")?.focus();
      });
      updateCourseCatalog();
    }



    function buildCourse(course,asTemplate=false){
      if(!isStaff()||course?.id==="mision"&&!asTemplate)return;
      const draft=course?.draft===true;
      const editing=!!course&&!draft&&!asTemplate;
      const title=editing?"Editar curso":draft?"Continuar borrador":asTemplate?"Crear a partir de otro curso":"Crear curso";
      const locked=editing&&(courseProgress(course)>0||submissions(course).length>0||!!certificateFor(course));
      const accessTypes=["Acceso abierto","Requiere aprobación","Pago requerido","Aprobación y pago"];
      const categories=["Curso introductorio","Acompañamiento individual","Formación avanzada","Taller de prueba"];
      const options=(list,current)=>[...new Set([...list,current].filter(Boolean))].map(value=>`<option ${value===current?"selected":""}>${escapeHtml(value)}</option>`).join("");
      const dialog=acDialog(title,"lab ops-dialog course-editor",`
        ${acRequestHeader("Diseño del curso",title,editing?course.title:"Prepara el contenido y revisa la experiencia del estudiante antes de publicar.")}
<ol class="ops-steps"><li>Información</li><li>Lecciones</li><li>Actividades</li><li>Acceso</li><li>Vista previa</li></ol>
        <form class="lab-form" novalidate>
          <section data-stage="0">
            <label>Nombre del curso<input name="title" required maxlength="100" value="${escapeHtml(asTemplate&&course.id!=="mision"?("Copia de "+course.title).slice(0,100):course?.title)}" placeholder="Ej. Hablar con confianza"></label>
            <label>¿Qué aprenderá el grupo?<textarea name="description" rows="3" maxlength="650" required>${escapeHtml(course?.description)}</textarea></label>
            <div class="lab-pair"><label>Categoría<select name="category">${options(categories,course?.category)}</select></label>
<label>Docente o equipo<input name="teacher" maxlength="90" value="${escapeHtml(course?.teacher||teamProfile().name)}"></label></div>

          </section>
          <section data-stage="1" hidden><h3>Temario y recursos</h3>
<p>Organiza el temario por módulos. Añade una explicación, un video o un recurso para cada lección.</p>
            ${locked?"<p>Las lecciones tienen actividad registrada. Su orden y cantidad se conservan para respetar los avances.</p>":""}
            <div data-units></div>
            ${locked?"":'<button class="lab-link" type="button" data-add>＋ Añadir lección</button>'}
</section><section data-stage="2" hidden><h3>Actividades y criterios de evaluación</h3>
<p>Escribe una consigna para pedir una entrega individual. Déjala vacía si la lección es solo de estudio.</p><div data-activities></div></section>
<section data-stage="3" hidden><h3>Inscripción y certificado</h3>
<label>Acceso al curso<select name="access">${options(accessTypes,asTemplate?"Requiere aprobación":course?.access)}</select></label>
<p data-access-info></p>
<label>Evaluación para el certificado<select name="assessment" ${editing&&certificateFor(course)?"disabled":""}><option value="optional">Solo retroalimentación</option><option value="required" ${(course?.graded??!editing)?"selected":""}>Exigir actividades aprobadas</option></select></label>
<p>Siempre se exige completar el curso, verificar la identidad y validar el pago cuando corresponda.</p>
            <label>${editing?"Nuevo anuncio fijado en el foro (opcional)":"Pregunta inicial del foro (opcional)"}<textarea name="opening" rows="2" maxlength="400" placeholder="¿Qué te gustaría practicar en este curso?">${escapeHtml(course?.opening)}</textarea></label>
          </section>
          <section data-stage="4" hidden></section>
          <div class="ops-final"><button type="button" class="ops-btn" data-prev>Cancelar</button>${editing?"":'<button class="ops-btn" type="button" data-draft>Guardar borrador</button>'}<button class="ops-btn primary">Continuar</button></div>
        </form>`);
      const form=dialog.querySelector("form"),fields=form.elements;
      const units=form.querySelector("[data-units]"),back=form.querySelector("[data-prev]");
      const stages=[...form.querySelectorAll("[data-stage]")];
      let step=0;
      function updateNumbers(){
        [...units.children].forEach((el,i)=>{
          el.querySelector("strong").textContent="Lección "+(i+1);
          if(!locked){
            el.querySelector("[data-up]").disabled=i===0;
            el.querySelector("[data-delete]").disabled=units.children.length===1;
          }
        });
      }
function addUnit(name="",url="",q="",pos=-1){
        const row=document.createElement("div");
        row.className="lab-unit";
        row.innerHTML=`<div class="lab-row"><strong></strong>${locked?"":'<div><button type="button" class="ops-btn" data-up>Subir</button> <button type="button" class="ops-btn" data-delete>Quitar</button></div>'}</div>
          <label>Título<input required maxlength="140" value="${escapeHtml(name)}"></label>
          <label>Video de YouTube (opcional)<input type="url" maxlength="500" placeholder="https://youtu.be/…" value="${escapeHtml(url)}"></label>
<label>Módulo<input maxlength="90" placeholder="Ej. Fundamentos de la voz" value="${escapeHtml(course?.modules?.[pos])}"></label>
<label>Contenido de la lección<textarea rows="4" maxlength="6000" placeholder="Explica la idea principal, incluye un ejemplo y propone una práctica.">${escapeHtml(course?.notes?.[pos])}</textarea></label>
<label>Material de apoyo · enlace HTTPS (opcional)<input type="url" maxlength="600" placeholder="https://…" value="${escapeHtml(course?.resources?.[pos])}"></label>`;
row.task=document.createElement("div");row.task.className="lab-unit";
row.task.innerHTML=`<strong></strong><label>Consigna<textarea maxlength="900" rows="3" placeholder="¿Qué debe entregar el estudiante?">${escapeHtml(q)}</textarea></label><label>Criterios de evaluación<textarea rows="2" maxlength="800" placeholder="Ej. Claridad, estructura y conexión con el público">${escapeHtml(course?.criteria?.[pos])}</textarea></label>`;
        if(locked&&(units.children.length<progressCount(course)||submissions(course).some(s=>s.lesson===units.children.length))){
row.task.querySelectorAll("textarea").forEach(t=>t.readOnly=true);
row.task.insertAdjacentHTML("beforeend","<small>Actividad protegida porque ya tiene avances o entregas.</small>");
        }
        if(!locked){
          row.querySelector("[data-up]").onclick=()=>{if(row.previousElementSibling)units.insertBefore(row,row.previousElementSibling);updateNumbers()};
          row.querySelector("[data-delete]").onclick=()=>{if(units.children.length>1)row.remove();updateNumbers()};
        }
        units.append(row);updateNumbers();
      }
      if(course)course.lessons.forEach((name,i)=>addUnit(name,course.videos?.[i]||(!i&&course.youtube&&!/youtube\.com\/?$/.test(course.youtube)?course.youtube:""),lessonQuestion(course,i),i));
      else addUnit();
      form.querySelector("[data-add]")?.addEventListener("click",()=>{addUnit();units.lastElementChild.querySelector("input").focus()});
      fields.access.onchange=()=>{
        const value=fields.access.value;
        const conditions=[/aprobación/i.test(value)&&"aprobar la inscripción",/pago/i.test(value)&&"validar el pago"].filter(Boolean);
        form.querySelector("[data-access-info]").textContent=conditions.length?"Para dar acceso, el equipo deberá "+conditions.join(" y ")+".":"Los estudiantes podrán empezar al ingresar.";
      };
      fields.access.onchange();
      function read(){
const rows=[...units.children].map(row=>[...row.querySelectorAll("input,textarea"),...row.task.querySelectorAll("textarea")].map(input=>input.value.trim()));
        const access=fields.access.value;
        return {title:fields.namedItem("title").value.trim(),description:fields.description.value.trim(),category:fields.category.value,access,paid:/pago/i.test(access),approval:/aprobación/i.test(access),youtube:"",
teacher:fields.teacher.value.trim(),graded:fields.assessment.value==="required"&&rows.some(r=>r[5]),lessons:rows.map(r=>r[0]),videos:rows.map(r=>r[1]),modules:rows.map(r=>r[2]),notes:rows.map(r=>r[3]),resources:rows.map(r=>r[4]),questions:rows.map(r=>r[5]),criteria:rows.map(r=>r[5]?r[6]:"")};
      }
      function show(index){
        step=index;
        stages.forEach((stage,i)=>stage.hidden=i!==index);
        dialog.querySelectorAll(".ops-steps li").forEach((el,i)=>el.setAttribute("data-index",i+1)||el.setAttribute("aria-current",i===step?"step":"false"));
        back.textContent=index?"Atrás":"Cancelar";
form.querySelector(".primary").textContent=["Continuar","Definir actividades","Configurar acceso","Vista previa",editing?"Guardar cambios":"Publicar curso"][step];
if(index===2)form.querySelector("[data-activities]").replaceChildren(...[...units.children].map((row,i)=>{row.task.querySelector("strong").textContent=(i+1)+". "+row.querySelector("input").value;return row.task}));
if(index===3){const has=read().questions.some(Boolean);fields.assessment.parentElement.hidden=!has;}
dialog.querySelector(".ops-steps").setAttribute("aria-label","Paso "+(step+1)+" de 5");
if(index===4){
          const c=read();
          stages[4].innerHTML=`<span class="cu-section-kicker">${escapeHtml(c.category)}</span><h2>${escapeHtml(c.title)}</h2>
          <p>${escapeHtml(c.description)}</p>${pill(c.access)}
<p>${escapeHtml(c.teacher)} · ${c.lessons.length} lecciones · ${c.questions.filter(Boolean).length} actividades</p><p>${c.graded?"Se exige aprobar las entregas.":"Las notas son informativas."}</p>
          ${c.lessons.map((name,i)=>`<div class="lab-unit"><span class="module-label">${escapeHtml(c.modules[i])}</span><strong>${i+1}. ${escapeHtml(name)}</strong>
${lessonMaterial(c,i)}
            <p>${escapeHtml(c.questions[i]||"Sin entrega escrita")}</p><small>${escapeHtml(c.criteria[i])}</small></div>`).join("")}
          <h3>Foro del curso</h3><p>${escapeHtml(fields.opening.value.trim()||(editing?"Se conservarán las conversaciones del grupo.":"El grupo podrá iniciar conversaciones."))}</p>`;
        }
        dialog.querySelector(".ac-scroll").scrollTop=0;
      }
      show(0);
      form.querySelector("[data-draft]")?.addEventListener("click",()=>{
        const values=read();
        if(!values.title){show(0);fields.namedItem("title").focus();return}
        const id=draft?course.id:crypto.randomUUID();
        const entry={...values,id,draft:true,opening:fields.opening.value.trim()};
        commitAdmin(()=>{
          state.courseDrafts=[entry,...(state.courseDrafts||[]).filter(x=>x.id!==id)];
          state.adminTab="courses";deskQuery="";deskStatus="Borradores";
        },"Borrador guardado. Solo lo ve el equipo.",dialog);
      });
      back.onclick=()=>step?show(step-1):dialog.close();
      form.oninput=e=>e.target.setCustomValidity("");
      form.onsubmit=e=>{
        e.preventDefault();
        if(!dialog.open||!isStaff())return;
        for(const input of stages[step].querySelectorAll("input,textarea")){
          if(input.required&&!input.value.trim())input.setCustomValidity("Completa este campo.");
if(input.type==="url"&&input.value.trim()){
 const isVideo=input===input.closest(".lab-unit").querySelector("input[type=url]");
 if(isVideo?!videoCode(input.value):!safeMaterial(input.value))input.setCustomValidity(isVideo?"Usa el enlace a un video de YouTube.":"Usa un enlace HTTPS válido.");
}
          if(!input.reportValidity())return;
        }
if(step<4)return show(step+1);
        const next=read(),opening=fields.opening.value.trim();
        const id=editing?course.id:"course-"+Date.now();
        commitAdmin(()=>{
          state.discussions??={};
          if(editing){
            if(!next.approval){course.requested=false;course.approved=false;delete course.rejection}
            Object.assign(course,next);
            const payment=coursePayment(course);
            if(payment)payment.detail=course.title;
          }else{
            if(draft)state.courseDrafts=state.courseDrafts.filter(x=>x.id!==course.id);
            state.courses.unshift({...next,id,tone:"mint",progress:0,paymentValidated:false});
            state.discussions[id]=[];
          }
          if(opening)(state.discussions[id]??=[]).unshift({...teamMessage(opening),title:editing?"Anuncio del equipo":"Pregunta de apertura",pinned:true,replies:[]});
          state.adminTab="courses";state.activeView="admin";deskQuery=deskStatus="";currentFilter="Todos";courseQuery="";
        },editing?"Curso actualizado.":"Curso publicado en el catálogo.",dialog);
      };
    }



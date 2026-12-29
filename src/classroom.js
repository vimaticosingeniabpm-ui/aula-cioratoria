    function renderCourseDetail() {
      if(activeCourseId==="mision") return missionDetail();
      const course = state.courses.find(item => item.id === activeCourseId) || state.courses.find(c=>c.id==="intro");
      if (!course) return `<div class="cu-empty"><h2>Este curso no está disponible.</h2><button data-view="catalog">Volver a cursos</button></div>`;
      const personal = state.authenticated && state.role === "learner";
      if(insideCourse(course))return courseRoom(course);
      const progress = personal ? courseProgress(course) : 0;
      const done = personal ? progressCount(course) : 0;
      const current = Math.min(done,course.lessons.length - 1);
      const ready = enabledCourse(course) && isCertificateEligible(course);
      const youtube = course.youtube && !/^https?:\/\/(www\.)?youtube\.com\/?$/.test(course.youtube) ? course.youtube : "";
      const lessons = course.lessons.map((lesson,index) => `<li class="cu-lesson ${index < done ? "done" : index === current ? "current" : ""}">
        <span class="cu-lesson-index">${index < done ? acIcon("check",18) : String(index + 1).padStart(2,"0")}</span>
        <div><span class="cu-lesson-label">${index < done ? "Completada" : index === current ? "Siguiente lección" : "Lección " + String(index + 1).padStart(2,"0")}</span>
          <h3>${escapeHtml(lesson)}</h3><span class="cu-lesson-type">${acIcon("play",15)}${course.videos?.[index]||youtube?"Video y práctica":lessonQuestion(course,index)?"Actividad escrita":"Práctica"}</span></div>
        ${youtube && (enabledCourse(course)||state.role==="admin") && index === current ? `<a class="cu-video-link" href="${escapeHtml(youtube)}" target="_blank" rel="noopener noreferrer">Ver video ${acIcon("right",15)}</a>` : ""}
        ${lessonWork(course,index,done)}
      </li>`).join("");
      const action = !state.authenticated ? `<button class="cu-main-button" data-view="auth">Ingresar para aprender ${acIcon("right",18)}</button>`
        : state.role === "admin" ? `<button class="cu-main-button" data-view="admin">Ir al panel de cursos ${acIcon("right",18)}</button>`
        : !enabledCourse(course) ? `<p>${escapeHtml(courseState(course)[3])}</p>${visitSchool("courses","Revisar mi acceso")}`
        : progress<100&&lessonQuestion(course,current)?"":`<button class="cu-main-button" data-action="complete-lesson" data-course="${escapeHtml(course.id)}" ${progress === 100 ? "disabled" : ""}>${progress === 100 ? "Curso completado" : "Marcar lección como completada"} ${acIcon("right",18)}</button>`;
      return `<div class="cu-detail">
        ${student()&&learnerSections[returnToSchool]?`<button class="cu-back" data-learn="${returnToSchool}">Volver a ${learnerSections[returnToSchool][0].toLowerCase()}</button>`:`<button class="cu-back" data-view="${isStaff()?'admin':'catalog'}">${acIcon("back",18)} Volver a cursos</button>`}
        <header class="cu-detail-banner">
          <div class="cu-detail-copy"><span class="cu-kicker">${escapeHtml(course.category)}</span><h1>${escapeHtml(course.title)}</h1>
            <p>${escapeHtml(course.description)}</p>
            <div class="cu-detail-facts"><span>${acIcon("file",18)}${course.lessons.length} lecciones</span>
              <span>${acIcon("award",18)}${escapeHtml(course.access)}</span>
              <span>${youtube||course.videos?.some(Boolean)?acIcon("play",18)+"Videos de YouTube":acIcon("file",18)+"Práctica individual"}</span></div>
          </div><img src="${courseImage(course)}" alt="" loading="lazy">
        </header>
        
        <div class="cu-detail-grid">
          <section class="cu-lessons" aria-labelledby="cu-lessons-heading">
            <div class="cu-block-heading"><div><span class="cu-section-kicker">Tu recorrido</span><h2 id="cu-lessons-heading">Lecciones del curso</h2>
              <p>Avanza paso a paso y pon en práctica lo aprendido.</p></div>
              <span class="cu-stage-count">${done} / ${course.lessons.length} completadas</span></div>
            <div class="cu-detail-progress"><div><span>Progreso</span><strong>${progress}%</strong></div><div class="cu-track"><span style="width:${progress}%"></span></div></div>
            <ol class="cu-lesson-list">${lessons}</ol>
            <div class="cu-lesson-action">${action}
              <p>${youtube||course.videos?.some(Boolean) ? "Los videos se abren en YouTube." : ""} El progreso de la demostración se guarda en este navegador.</p></div>
          </section>
          <aside class="cu-certificate">
            <span class="cu-cert-icon">${acIcon("award",36)}</span><span class="cu-section-kicker">Tu próximo logro</span>
            <h2>Certificado del curso</h2><p>Se habilita cuando Cioratoria valida tu identidad, el pago si corresponde y completas el 100 % de las lecciones.</p>
            <div class="cu-requirements">
              <div>${acIcon("check",19)}<span>Identidad</span><strong class="${personal && state.identityValidated ? "ready" : ""}">${personal && state.identityValidated ? "Validada" : "Pendiente"}</strong></div>
              <div>${acIcon("check",19)}<span>Pago</span><strong class="${!course.paid || personal && course.paymentValidated ? "ready" : ""}">${!course.paid ? "No aplica" : personal && course.paymentValidated ? "Validado" : "Pendiente"}</strong></div>
              <div>${acIcon("check",19)}<span>Curso</span><strong class="${progress === 100 ? "ready" : ""}">${progress}%</strong></div>
            </div>
            ${learnerFeedback(course)}
            <button class="cu-cert-button" data-action="issue-certificate" data-course="${escapeHtml(course.id)}" ${ready ? "" : "disabled"}>${ready ? (certificateFor(course)?"Ver certificado":"Emitir certificado") : "Completa los requisitos"} ${acIcon("right",17)}</button>
          </aside>
        </div>
      </div>`;
    }



    function personPortrait(p,verified){
      const photo=p.photo
        ? `<img alt="Retrato de ${escapeHtml(p.name)}" src="${escapeHtml(p.photo)}">`
        : escapeHtml(initials(p.name));
      const portrait=`<span class="ac-portrait"><span class="portrait-window ${p.full?"original":""}">${photo}</span></span>`;
      return verified ? `<span class="ac-portrait-wrap">${portrait}${mark()}</span>` : portrait;
    }

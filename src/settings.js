    function scorePanel(){
      const speakers=allRatedSpeakers();
      return `<section class="desk-box">${controls("Buscar orador o código",["Sin calificar","Calificados"])}
        ${speakers.map(person=>`<article class="ops-line ops-speaker" data-row="${person.ratings?"Calificados":"Sin calificar"}">
          ${person.photo?acPortrait(person,false):`<span class="desk-avatar">${escapeHtml(initials(person.name))}</span>`}
          ${textCell(person.name,(person.accreditationId||"Perfil acreditado")+(person.decision?(listedSpeakers().some(p=>p.id===person.id)?" · En directorio":" · Sin publicar"):""))}
          ${person.ratings?`<span class="ops-rating"><b>${ratingOverall(person.ratings)}</b> / 100</span>`:pill("Sin calificar","amber")}
          <div class="ops-actions">${toolButton(person.ratings?"Editar nota":"Calificar","score",person.id,"chart")}${toolButton("Distinciones","design",person.id)}${state.approvedSpeakers.some(p=>p.id===person.id)?toolButton("Ficha pública","entry",person.id):""}</div>
        </article>`).join("")}</section>`;
    }
    function preferences(){
      return `<form class="desk-box ops-settings" id="ops-prefs">
        ${connectionSummary()}<h2>Preferencias del panel</h2>
        <div class="lab-pair">
          <label>Página al iniciar sesión<select name="start">${Object.entries(sections).map(([key,[label]])=>`<option value="${key}" ${key===(state.firstScreen||"overview")?"selected":""}>${label}</option>`).join("")}</select></label>
          <label>Espaciado de las listas<select name="density"><option value="normal">Normal</option><option value="compact" ${state.compactRows?"selected":""}>Compacto</option></select></label>
        </div>
        <h2>Categorías de evaluación</h2><p>Los nombres se usan en todos los gráficos. Las notas de ejemplo corresponden a ${escapeHtml(state.profile.name)}.</p>
        <div class="ops-rubric"><strong>Habilidad</strong><strong>Nota sobre 100</strong>${state.ratingDimensions.map(d=>`<input aria-label="Nombre de ${escapeHtml(d.label)}" name="label-${d.id}" required maxlength="36" value="${escapeHtml(d.label)}"><input aria-label="Nota de ${escapeHtml(d.label)}" name="score-${d.id}" required type="number" min="0" max="100" value="${ratingValue(state.profile.ratings,d.id)}">`).join("")}</div>
        <div class="ops-final"><button class="ops-btn" type="reset">Descartar cambios</button><button class="ops-btn primary">Guardar ajustes</button></div></form>`;
    }
    function savePreferences(e){
      e.preventDefault();
      const data=new FormData(e.target);
      const dimensions=state.ratingDimensions.map(d=>({...d,label:data.get("label-"+d.id).trim()}));
      if(dimensions.some(d=>!d.label)||new Set(dimensions.map(d=>d.label.toLowerCase())).size!==dimensions.length)return alert("Usa un nombre distinto para cada habilidad.");
      commitAdmin(()=>{
        state.ratingDimensions=dimensions;
        state.compactRows=data.get("density")==="compact";
        state.firstScreen=data.get("start");
        for(const d of dimensions)state.profile.ratings[d.id]=Number(data.get("score-"+d.id));
        const own=state.approvedSpeakers.find(p=>p.own);
        if(own)state.speakerScores[own.id]={...state.profile.ratings};
      },"Ajustes guardados.");
    }

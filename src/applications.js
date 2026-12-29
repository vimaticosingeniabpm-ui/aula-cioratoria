    function acOwnRequest() {
      return state.applications.find(item => item.id === state.acRequestId || (!state.acRequestId && item.name === state.profile.name && !item.id.startsWith("sample-") && !["acc-1","acc-2"].includes(item.id)));
    }
    function acDetails(item) {
      const values = [["Estado",item.status],["Recibida",item.date],["Hoja de vida",item.cv],["Modalidad",item.mode === "video" ? "Video de experiencia" : item.mode === "call" ? "Reunión virtual" : ""],["Disponibilidad",item.availability],["Resumen",item.summary]];
      let link = "";
      if (item.video) {
        try {
          const url = new URL(item.video);
          if (["https:","http:"].includes(url.protocol)) link = `<div><dt>Video</dt><dd><a href="${escapeHtml(url.href)}" target="_blank" rel="noopener noreferrer">Abrir video ↗</a></dd></div>`;
        } catch {}
      }
      return `<dl class="ac-summary">${values.filter(([,value]) => value).map(([key,value]) => `<div><dt>${key}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}${link}</dl>`;
    }
    function acRequestHeader(kicker, title, description) {
      return `<div class="ac-form-head"><div class="ac-kicker">${kicker}</div><h2>${escapeHtml(title)}</h2><p>${escapeHtml(description)}</p></div>`;
    }

    function openAcRequest() {
      if (!state.authenticated) {
        pendingAcRequest = true;
        authMode = "login";
        state.activeView = "auth";
        render();
        window.scrollTo(0,0);
        return;
      }
      if (state.role === "admin") return;
      const item = acOwnRequest();
      const status = item?.status || state.accreditationRequest;
      if (status === "Acreditada" || status === "En revisión") {
        const granted = status === "Acreditada";
        const record = granted ? state.acApproved : item;
        acDialog("Estado de la solicitud","ac-form-dialog",`
          ${acRequestHeader("Mi acreditación",state.profile.name,granted ? "Cioratoria acreditó tu experiencia como orador." : "El equipo de Cioratoria está revisando tu solicitud.")}
          <div class="ac-fields"><div class="ac-credential">${acIcon(granted ? "award" : "clock",36)}<div>
            <h3>${granted ? "Acreditación Cioratoria" : "Solicitud en revisión"}</h3>
            <p>${granted ? "CI-DEMO-004" + (record?.approvedAt ? " · " + escapeHtml(record.approvedAt) : "") : "Te avisaremos aquí si falta información."}</p>
          </div></div>${record ? acDetails(record) : ""}
          <p class="ac-note">${acIcon("info",16)}Acreditación de demostración guardada en este navegador.</p></div>
          <div class="ac-form-actions"><button class="ac-btn" data-ac-close>Cerrar</button></div>`);
        return;
      }
      const video = !item || item.mode === "video";
      const [identity,payment]=item?accreditationChecks(item):[myIdentity(),null];
      const paid=payment?.status===confirmed;
      const steps=["Identidad","Trayectoria","Experiencia","Pago","Revisión"];
const flagged=item?requirements(item).filter(r=>isIssue(r.record)):[];
 const correctionsOnly=flagged.length>0;
 const fixCV=flagged.some(r=>r.key==="cv"),fixVideo=flagged.some(r=>r.key==="experience"),fixPay=flagged.some(r=>r.record===payment);
 const route=correctionsOnly?[0,...(fixCV?[1]:[]),...(fixVideo?[2]:[]),...(fixPay?[3]:[]),4]:[0,1,2,3,4];
 if(correctionsOnly)steps[0]="Observaciones";

      const dialog = acDialog("Solicitud de acreditación","ac-form-dialog ac-wizard",`
        <header class="wizard-head"><small>ACREDITACIÓN DE ORADORES</small><h2>${item?"Actualiza tu solicitud":"Solicita tu acreditación"}</h2>
        <div class="wizard-track">${route.map((k,i)=>`<span>${i+1}. ${steps[k]}</span>`).join("")}</div></header>
        <form id="accreditation-form" novalidate>
          <div class="ac-fields"><strong class="wizard-position" aria-live="polite"></strong>
          <section data-phase><h3>${correctionsOnly?"Responde a las observaciones":"Confirma tu nombre"}</h3>
          <p>${correctionsOnly?"Solo debes corregir los requisitos señalados. Las validaciones anteriores se conservan.":`Prepara tu hoja de vida, un video o tu disponibilidad para una entrevista. Puedes añadir la referencia de pago después. El equipo revisa primero tu identidad y el pago.`}</p>
          <div class="wizard-box"><strong>${escapeHtml(state.profile.name)}</strong><p>${identity?.status===confirmed?"Identidad ya validada por el equipo.":"Si el nombre no coincide con tu documento, corrígelo en Mi perfil. La verificación del documento se coordina con Cioratoria."}</p></div>
${correctionsOnly&&!flagged.some(r=>r.record===identity)?"":`<label class="wizard-check"><input type="checkbox" required>Confirmo que el nombre es correcto.</label>`}
          <p class="wizard-tip">Simulación local. Usa datos y documentos de prueba. No envíes documentos de identidad ni realices pagos reales desde este formulario.</p>
            ${item?.feedback ? `<div class="ac-feedback"><strong>Comentario de Cioratoria</strong><p>${escapeHtml(item.feedback)}</p></div>` : ""}
            ${correctionsOnly||item?.feedback?`<label class="ac-label">¿Qué has corregido o aclarado?<textarea name="response" class="ac-input" rows="2" required maxlength="500"></textarea></label>`:""}</section>
          <section data-phase hidden><h3>Comparte tu trayectoria</h3><p>Incluye tu formación y los eventos en los que has participado como orador.</p><label class="ac-label" for="cv-file">Hoja de vida</label>
            <label class="ac-upload">${acIcon("upload",22)}<span><strong id="ac-file-name">${escapeHtml(item?.cv || "Seleccionar archivo")}</strong><small>PDF, DOC o DOCX · Máximo 10 MB</small></span>
              <input id="cv-file" type="file" accept=".pdf,.doc,.docx" aria-label="Seleccionar hoja de vida">
            </label>
            <label class="ac-label" for="ac-summary">Experiencia como orador</label>
            <textarea class="ac-input" id="ac-summary" required maxlength="650" rows="3" placeholder="Cuéntanos sobre tus charlas, talleres o eventos.">${escapeHtml(item?.summary ?? [state.profile.bio,state.profile.events].filter(Boolean).join("\n").slice(0,650))}</textarea>
            </section><section data-phase hidden><h3>Muestra cómo hablas en público</h3><p>Comparte un enlace accesible a una charla o indica cuándo puedes reunirte con el equipo.</p><fieldset><legend class="ac-label">Elige una opción</legend>
              <div class="ac-choices">
                <label><input type="radio" name="mode" value="call" ${!video ? "checked" : ""}>${acIcon("video")}Reunión virtual</label>
                <label><input type="radio" name="mode" value="video" ${video ? "checked" : ""}>${acIcon("play")}Enviar video</label>
              </div>
            </fieldset>
            <div data-ac-mode="call"><label class="ac-label" for="interview-note">Disponibilidad para la reunión</label>
              <input class="ac-input" id="interview-note" required maxlength="160" placeholder="Ej. martes de 3 a 5 p. m., hora de Colombia" value="${escapeHtml(item?.availability)}"></div>
            <div data-ac-mode="video"><label class="ac-label" for="experience-video">Enlace al video</label>
              <input class="ac-input" id="experience-video" type="url" required pattern="https?://.+" placeholder="https://youtu.be/…" value="${escapeHtml(item?.video)}"></div>
          </section>
          <section data-phase hidden><h3>${paid?"Pago validado":"Cómo realizar el pago"}</h3>
          ${paid?'<p>El equipo ya confirmó tu pago. No necesitas pagar de nuevo.</p>':`
          <ol class="pay-guide"><li><strong>Espera las instrucciones de Cioratoria.</strong> El equipo te indicará cómo realizar el pago de la acreditación fuera del aula.</li>
          <li><strong>Guarda el comprobante.</strong> Busca el código que identifica la operación y conserva el soporte para la revisión.</li>
          <li><strong>Registra la referencia.</strong> El administrador debe cotejarla con el comprobante antes de aprobar el pago.</li></ol>
          <div class="wizard-box"><strong>Prueba del proceso sin cobro</strong><p>No hagas una transferencia real. Para probar la revisión, genera una referencia ficticia o continúa sin ella y agrégala después en «Mi acreditación».</p>
          <label class="ac-label">Referencia de prueba<input name="payRef" ${fixPay?"required":""} class="ac-input" maxlength="80" autocomplete="off" value="${escapeHtml(fixPay?"":payment?.studentReply?.message||"")}"></label>
          <button type="button" class="ac-btn ac-secondary" data-sample>Generar referencia de prueba</button></div>`}
          </section>
          <section data-phase hidden><h3>Revisa antes de enviar</h3><div class="wizard-summary"></div><p>El envío deja tu solicitud en revisión. Consulta el resultado en «Mi acreditación». El pago no garantiza la aprobación.</p></section>
          <p role="alert" class="wizard-error" hidden></p></div>
          <div class="ac-form-actions"><button class="ac-btn ac-secondary" type="button" data-back>Cancelar</button>
          <button class="ac-btn" type="button" data-next>Continuar ${acIcon("right",17)}</button>
            <button class="ac-btn" type="submit">${item ? "Reenviar solicitud" : "Enviar solicitud"} ${acIcon("right",17)}</button>
          </div>
        </form>`);
      const form = dialog.querySelector("#accreditation-form");
      const file = form.querySelector("#cv-file");
      file.addEventListener("change", () => {
        form.querySelector("#ac-file-name").textContent = file.files[0]?.name || item?.cv || "Seleccionar archivo";
      });
      function displayMode() {
        form.querySelectorAll("[data-ac-mode]").forEach(box => {
          box.hidden = box.dataset.acMode !== form.elements.mode.value;
          box.querySelector("input").disabled = box.hidden;
        });
      }
      let step=0;
      const phases=[...form.querySelectorAll("[data-phase]")],error=form.querySelector(".wizard-error"),sendBtn=form.querySelector("[type=submit]"),next=form.querySelector("[data-next]"),back=form.querySelector("[data-back]");
      const value=id=>form.querySelector("#"+id).value.trim();
      function valid(k){
        const fail=message=>{error.hidden=false;error.textContent=message;return false};
        const cv=file.files[0];
        if(k===1){
          if(!cv&&!item?.cv)return fail("Selecciona tu hoja de vida para continuar.");
          if(cv&&(!/\.(pdf|docx?)$/i.test(cv.name)||!cv.size||cv.size>10485760))return fail("Selecciona un PDF, DOC o DOCX de hasta 10 MB que no esté vacío.");
        }
        for(const field of phases[k].querySelectorAll("input,textarea")){
          if(field.disabled)continue;
          if(!field.validity.valid||field.required&&field.type!=="checkbox"&&!field.value.trim()){
            field.focus();return fail(field.type==="checkbox"?"Confirma tu nombre para continuar.":field.type==="url"?"Escribe un enlace completo que comience por https://.":field.name==="payRef"?"Genera una referencia de prueba para continuar.":"Completa el campo indicado para continuar.");
          }
        }
        return true;
      }
      function showStep(n){
        step=n;error.hidden=true;
        phases.forEach((p,i)=>p.hidden=n!==i);
        dialog.querySelectorAll(".wizard-track span").forEach((el,i)=>{el.className=route[i]<n?"done":route[i]===n?"active":""});
        form.querySelector(".wizard-position").textContent="Paso "+(route.indexOf(n)+1)+" de "+route.length+" · "+steps[n];
        back.textContent=n?"Atrás":"Cancelar";next.hidden=n===4;sendBtn.hidden=n!==4;
        if(n===4){
          const video=form.elements.mode.value==="video";
          const rows=[["Nombre",state.profile.name,0],["Hoja de vida",file.files[0]?.name||item?.cv,1],["Trayectoria",value("ac-summary"),1],[video?"Video":"Disponibilidad",value(video?"experience-video":"interview-note"),2],["Pago",paid?"Validado":!form.elements.payRef.value.trim()?"Referencia pendiente":form.elements.payRef.value.trim()+" · Pendiente de verificación",3]];
          form.querySelector(".wizard-summary").innerHTML=rows.map(([title,detail,key])=>`<div><span><strong>${title}</strong>${escapeHtml(detail)}</span>${route.includes(key)&&!(key===0&&correctionsOnly)?`<button type="button" data-edit-step="${key}">Revisar</button>`:""}</div>`).join("");
        }
        dialog.querySelector(".ac-scroll").scrollTop=0;
        if(n){const heading=phases[n].querySelector("h3");heading.tabIndex=-1;heading.focus({preventScroll:true})}
      }
      function advance(){if(step<4&&valid(step))showStep(route[route.indexOf(step)+1])}
      back.onclick=()=>{if(!sendBtn.disabled)step?showStep(route[route.indexOf(step)-1]):dialog.close()};
      next.onclick=advance;
      form.addEventListener("input",()=>error.hidden=true);
      form.addEventListener("click",e=>{
        if(sendBtn.disabled)return;
        if(e.target.hasAttribute("data-edit-step"))showStep(Number(e.target.dataset.editStep));
        if(e.target.hasAttribute("data-sample")){form.elements.payRef.value="PRUEBA-"+Date.now().toString().slice(-7);error.hidden=true}
      });
      showStep(0);
      displayMode();
      form.querySelectorAll('[name="mode"]').forEach(input => input.addEventListener("change",displayMode));
      form.addEventListener("submit", async event => {
        event.preventDefault();
        if(step<4)return advance();
        if(sendBtn.disabled)return;
        for(let k=0;k<4;k++)if(route.includes(k)&&!valid(k)){showStep(k);valid(k);return}
        const mode = form.elements.mode.value;
        const request = item ? structuredClone(item) : { id: "acc-" + Date.now(), type:"Acreditación" };
        Object.assign(request, {
          name:state.profile.name, status:"En revisión", mode,
          date: item?.date||new Date().toLocaleDateString("es-CO"), cv:file.files[0]?.name || item?.cv || "",
          summary:form.querySelector("#ac-summary").value.trim(),
          video:mode === "video" ? form.querySelector("#experience-video").value.trim() : "",
          availability:mode === "call" ? form.querySelector("#interview-note").value.trim() : "",
          detail: mode === "video" ? "Video de experiencia" : "Solicitud de reunión virtual"
        });
if(correctionsOnly){
   if(!fixCV){request.cv=item.cv;request.summary=item.summary}
   if(!fixVideo)for(const k of ["video","mode","availability","detail"])request[k]=item[k];
   else if(request.mode!=="call"||request.availability!==item.availability)delete request.meeting;
 }
 trackCase(request,item?"Correcciones enviadas":"Solicitud enviada",item?flagged.map(r=>r.title).join(" · "):"El equipo revisará primero la identidad y el pago.");
 if(!item)request.trail.shift();

        const attachment=file.files[0];
        if(attachment){
          if(!/\.(pdf|docx?)$/i.test(attachment.name)||attachment.size>10*1024*1024)return alert("Usa un PDF, DOC o DOCX de hasta 10 MB.");
          request.cvKey=crypto.randomUUID();
          const send=form.querySelector("[type=submit]");
          send.disabled=true;
          try{await cvStore(request.cvKey,attachment)}
          catch{alert("No se pudo guardar el documento en este navegador.");return}
          finally{send.disabled=false}
        }
        if(!dialog.open||!state.authenticated||state.role!=="learner")return;
        const original=structuredClone(state);
        request.response=form.querySelector("[name=response]")?.value.trim()||"";
        request.feedback="";
        if(item){
          for(const v of accreditationChecks(item)){
            if(v&&[needsInfo,notApproved].includes(v.status))v.status="Pendiente";
          }
          const changed=item.video!==request.video||item.mode!==request.mode||item.availability!==request.availability;
          for(const r of requirements(item).filter(r=>r.document)){
if(correctionsOnly?flagged.some(x=>x.key===r.key):r.status!==confirmed||(r.key==="cv"?attachment||item.summary!==request.summary:changed)){
              request.documentReviews??={};
              request.documentReviews[r.key]={status:"Pendiente",history:r.record.history||[]};
            }
          }
          state.applications[state.applications.indexOf(item)]=request;
        }else state.applications.push(request);
        state.acRequestId=request.id;
        state.accreditationRequest=request.status;
        prepareChecks();
        const payRow=accreditationChecks(request)[1];
        if(route.includes(3)&&payRow&&payRow.status!==confirmed&&form.elements.payRef?.value.trim()){
          payRow.studentReply={message:form.elements.payRef.value.trim(),date:new Date().toLocaleString("es-CO")};
        }
        try{saveState()}catch{state=original;alert("No se pudo guardar la solicitud. Revisa el espacio disponible.");return}


        dialog.close();

state.activeView="home";learnerTab="accreditation";render();window.scrollTo(0,0);toast(item?"Correcciones enviadas.":"Solicitud enviada a revisión.");
      });
    }



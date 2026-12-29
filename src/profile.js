    function userIdentity(){
      const admin=state.role==="admin";
      return `<div class="desk-brand">${acWaves()}${avatarMarkup()}<div><strong>${escapeHtml(admin?teamProfile().name:state.profile.name)}</strong><span>${admin?escapeHtml(teamProfile().position||"Administración"):"Mi aula"}</span></div></div>`;
    }
    function teamProfile(){return {name:"Equipo Cioratoria",photo:"",cell:"",position:"Coordinación académica",...state.teamProfile}}
    function profileShortcut(){
      const admin=state.role==="admin",p=admin?teamProfile():state.profile;
      const {percent,missing}=profileProgress(admin,p.photo,key=>{
        const value=String(p[key]||"").trim();
        return value&&(key!=="cell"||/^[+][1-9](?:[ ]*[0-9]){7,14}$/.test(value));
      });
      return `<button type="button" class="rail-progress" data-complete-profile data-full="${!missing.length}">
        <span><strong>${missing.length?"Completar perfil":"Perfil completo"}</strong><b>${percent}%</b>${acIcon("right",15)}</span>
        <i><i style="width:${percent}%"></i></i></button>`;
    }
    function profileProgress(admin,photo,valid){
      const items=[["photo","Foto de perfil","photo"],["name","Nombre","account"],["cell","Celular","account"],
        ...(admin?[["position","Cargo","prefs"]]:[["bio","Semblanza","career"],["topics","Temas y especialidades","career"],["events","Eventos como orador","career"]])];
      const missing=items.filter(([key])=>key==="photo"?!photo:!valid(key));
      const n=items.length-missing.length;
      return {missing,n,total:items.length,percent:Math.round(100*n/items.length)};
    }
    function profileAccreditation(){
      const request=acOwnRequest(),status=request?.status||state.accreditationRequest||"Sin iniciar";
      const revise=request&&[needsInfo,notApproved].includes(status);
      const action=revise?"Ver observaciones":request?"Seguir mi solicitud":"Solicitar mi acreditación";
      const note=revise?"Revisa los comentarios del equipo antes de volver a enviar tu solicitud.":request?"Consulta qué requisitos ha validado el equipo y cuáles siguen pendientes.":"El equipo de Cioratoria verifica tu identidad y el pago, y evalúa tu trayectoria antes de otorgar el sello.";
      return `<section class="desk-box profile-ac-info speaker-offer" aria-labelledby="profile-ac-title">
        <div class="offer-top"><span>${acIcon("award",19)} Acreditación de oradores</span>${pill(status,revise?"red":request?"amber":"blue")}</div>
        <div class="offer-body"><div><h2 id="profile-ac-title">${request?"Tu solicitud de acreditación":"Haz que te encuentren para tu próxima conferencia"}</h2>
        ${request?processLine(request):`<p>Destaca tu experiencia con el <strong>sello de Cioratoria</strong>. Con tu autorización, tu perfil acreditado podrá aparecer en el directorio, donde los organizadores podrán conocer tus habilidades y solicitarte una conferencia por WhatsApp.</p>`}</div>
        <figure>${mark()}</figure></div>
        <div class="offer-footer"><button type="button" ${request?'data-learn="accreditation"':'data-action="show-accreditation-form"'}>${action} ${acIcon("right",18)}</button><span>${note}</span></div>
      </section>`;
    }
    function renderProfile(){
      const admin=state.role==="admin",p=admin?teamProfile():state.profile,own=!admin&&state.approvedSpeakers.find(v=>v.own),verified=!!own&&state.accreditationRequest==="Acreditada";
      const fields=[["bio","Semblanza"],["topics","Temas y especialidades"],["events","Eventos como orador"],["accreditation","Acreditación y habilidades"]];
      return `<form id="${admin?"team-form":"profile-form"}" class="desk learner my-editor student-editor profile-v2">
        <aside class="profile-side">
          <section class="ac-person ac-${tone(own||{})}"><div class="ac-cover">${own?cover(own):""}${acWaves(true)}<div id="person-photo">${personPortrait(p,verified)}</div></div>
          <div class="person-meta"><h2 id="person-name">${escapeHtml(p.name)}</h2><span class="learn-status">${admin?"Administrador":verified?"Acreditación verificada":"Perfil de orador"}</span>
          <input id="photo-input" type="file" accept="image/png,image/jpeg,image/webp" hidden>
          <button type="button" class="learn-link" id="pick-photo">${acIcon("upload",17)} Cambiar foto</button><button type="button" id="remove-photo" ${p.photo?"":"hidden"}>Quitar foto</button></div></section>
          <section class="desk-box profile-meter" aria-label="Progreso del perfil">
            <div class="meter-title"><h3>Mi perfil</h3><strong id="meter-value"></strong></div>
            <progress max="100" value="0" aria-label="Perfil completado"></progress>
            <p id="meter-summary" role="status"></p>
            <div id="meter-links"></div>
            <small>Puedes guardar sin completar los datos opcionales.</small>
          </section>
          <button type="button" class="learn-link" ${admin?'data-view="admin"':'data-learn="overview"'}>${acIcon("back",16)} ${admin?"Volver al panel":"Volver a mi aula"}</button>
        </aside>
        <div class="desk-main"><header class="desk-banner">${acWaves()}<div><span>CIORATORIA · ${admin?"ADMINISTRACIÓN":"MI AULA"}</span><h1>${admin?"Mi perfil administrativo":"Mi perfil de orador"}</h1></div>${admin?'':`<button type="button" id="public-preview">Vista previa pública</button>`}</header>
        <nav class="pref-tabs" aria-label="Configuración del perfil">${(admin?[["account","Cuenta","people"],["prefs","Preferencias","settings"]]:[["account","Cuenta","people"],["career","Trayectoria","mic"],["privacy","Visibilidad","eye"]]).map(([id,title,icon])=>`<button type="button" data-pref="${id}" aria-controls="pref-${id}" aria-pressed="${id==="account"}">${acIcon(icon,18)}<span>${title}</span><small></small></button>`).join("")}</nav>
        <section id="pref-account" class="desk-box profile-block"><h2>${acIcon("people",20)} Datos de cuenta</h2>
        <div class="profile-pair"><label>Nombre para mostrar *<input class="ac-input" name="name" required maxlength="100" value="${escapeHtml(p.name)}"></label>
        ${registrationDetails(p,true).replace("Celular con indicativo internacional","Celular (opcional)")}</div><p class="profile-note">${admin?"El nombre y la foto se muestran en tu panel. El foro conserva la firma del equipo.":"Tu nombre y foto identifican tu perfil público. El celular es privado."}</p>${passwordPanel()}</section>
        ${admin?`<section hidden id="pref-prefs" class="desk-box profile-block"><h2>${acIcon("settings",20)} Preferencias del panel</h2>
        <label>Cargo en el equipo<input class="ac-input" name="position" maxlength="65" value="${escapeHtml(p.position)}"></label>
        <label>Sección al iniciar sesión<select class="ac-input" name="landing">${Object.entries(sections).map(([k,[title]])=>`<option value="${k}" ${state.firstScreen===k?"selected":""}>${title}</option>`).join("")}</select></label>
        <label class="compact-pref"><input type="checkbox" name="dense" ${state.compactRows?"checked":""}>Usar filas compactas en los listados</label></section>`:`
        <section hidden id="pref-career" class="desk-box profile-block"><h2>${acIcon("award",20)} Trayectoria como orador</h2>
        <label>Semblanza<textarea class="ac-input" rows="4" name="bio" placeholder="¿A quién ayudas, qué temas trabajas y cómo son tus charlas?">${escapeHtml(p.bio)}</textarea></label>
        <label>Temas y especialidades<input class="ac-input" name="topics" value="${escapeHtml(p.topics)}" placeholder="Liderazgo, debate, voz"></label>
<div class="topic-list" aria-label="Especialidades"></div>
        <label>Eventos como orador<textarea rows="4" class="ac-input" name="events" placeholder="Escribe un evento por línea.">${escapeHtml(p.events)}</textarea></label>
<div class="career-tools"><small class="career-count"></small><button type="button" class="ops-btn" data-new-event>＋ Añadir evento</button></div><p class="profile-note">Puedes editar cada evento en su línea. Guarda el perfil para conservar los cambios.</p></section>
        <section hidden id="pref-privacy" class="desk-box profile-block"><h2>${acIcon("eye",20)} Visibilidad pública</h2>
        <p class="profile-note">Tu celular es privado. Elige qué verá el público junto a tu nombre y foto. Puedes comprobar los cambios en la vista previa antes de guardarlos.</p>
        ${fields.map(([k,label],i)=>`<label class="scope-line"><span>${label}<small>${["Tu presentación como orador.","Las áreas en las que te especializas.","Los eventos que has incluido en tu trayectoria.","Permite que tu ficha acreditada aparezca en el directorio cuando Cioratoria la publique."][i]}</small></span><input type="checkbox" role="switch" name="show-${k}" ${p.visible[k]?"checked":""}></label>`).join("")}</section>`}
        <section class="desk-box person-actions"><span id="person-state" role="status">${admin?"Los cambios se guardan en este navegador.":"La vista previa incluye tus cambios sin guardar."}</span><button type="button" id="discard-profile" hidden>Deshacer cambios</button><button class="learn-btn" type="submit">Guardar perfil</button></section>
        ${admin?`<section class="desk-box staff-intro"><h2>Mi trabajo de revisión</h2><p>Las decisiones nuevas se registrarán con tu nombre guardado. En el foro se mantiene la firma del equipo.</p><button class="ops-btn" type="button" data-staff-return>Ir a verificaciones →</button></section>`:verified?renderRatingPanel(state.speakerScores[own.id]||p.ratings,true)+`<section class="desk-box">${badgeShelf(own.id)}</section>`:profileAccreditation()}</div></form>`;
    }
    function localKey(role){return "ci-local-login-v1-"+role}
function localLogin(role){
  try{return JSON.parse(storagePort.data.getItem(localKey(role))||"null")}catch{return null}
}
async function passwordProof(password,salt){
  const raw=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);
  const bits=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",iterations:600000,salt:new Uint8Array(salt)},raw,256);
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}
async function makeLogin(email,password){
  const salt=Array.from(crypto.getRandomValues(new Uint8Array(16)));
  return {email,salt,proof:await passwordProof(password,salt)};
}
async function matchesLogin(record,password){
  return !!record&&(await passwordProof(password,record.salt))===record.proof;
}
function passwordPanel(){
  const record=firebaseWebKey?account:localLogin(state.role);
  const note=loginMethod==="google"?"Acceso con Google · La contraseña se gestiona en Google.":record?"Acceso por correo · "+escapeHtml(record.email):"Vuelve a ingresar para confirmar tu método de acceso.";
  return `<div class="login-setting"><div><strong>Contraseña de inicio de sesión</strong><p>${note}</p></div><button type="button" id="edit-login">Cambiar contraseña</button></div>`;
}
function editLogin(){
  if(!state.authenticated)return;
  const role=state.role,record=firebaseWebKey?account:localLogin(role),title="Cambiar contraseña";
  if(loginMethod==="google"||!record){
    const google=loginMethod==="google";
    acDialog(title,"ac-form-dialog login-dialog",`<div class="ac-fields"><h2>Cambiar contraseña</h2>
      <p>${google?"Este acceso de prueba simula el ingreso con Google. Para cambiar la contraseña de una cuenta real, abre Seguridad en tu cuenta de Google y selecciona Contraseña.":"Esta sesión no tiene una contraseña de correo que podamos verificar. Cierra sesión y vuelve a entrar con el método que usaste al registrarte."}</p>
      ${google?'<a class="ac-btn" href="https://myaccount.google.com/security" target="_blank" rel="noopener noreferrer">Abrir seguridad de Google ↗</a>':""}</div>
      <div class="ac-form-actions"><button type="button" class="ac-btn ac-secondary" data-ac-close>Cerrar</button></div>`);
    return;
  }
  const field=(key,label)=>`<label>${label}<span><input name="${key}" type="password" autocomplete="off" required minlength="8" maxlength="128"><button type="button" data-reveal="${key}" aria-label="Mostrar ${label.toLowerCase()}">Mostrar</button></span></label>`;
  const d=acDialog(title,"ac-form-dialog login-dialog",`<form autocomplete="off"><div class="ac-fields"><h2>${title}</h2>
    <p>${firebaseWebKey?"Confirma tu contraseña actual para cambiarla.":"Solo para probar el ingreso por correo en este navegador. No uses tu clave real. Tu contraseña de Google no cambia."}</p>
    <strong>${escapeHtml(record.email)}</strong>
    ${field("previous","Contraseña actual")}
    ${field("fresh","Nueva contraseña")}<small>Usa entre 8 y 128 caracteres.</small>
    ${field("repeat","Confirmar nueva contraseña")}<div role="alert"></div></div>
    <div class="ac-form-actions"><button type="button" class="ac-btn ac-secondary" data-ac-close>Cancelar</button><button type="submit" class="ac-btn">Guardar contraseña</button></div></form>`);
  const form=d.querySelector("form"),error=d.querySelector("[role=alert]"),submit=d.querySelector("[type=submit]");
  d.querySelectorAll("[data-reveal]").forEach(b=>b.onclick=()=>{
    const f=form.elements[b.dataset.reveal],show=f.type==="password";
    f.type=show?"text":"password";b.textContent=show?"Ocultar":"Mostrar";
    b.setAttribute("aria-label",b.textContent+" "+f.closest("label").firstChild.textContent.toLowerCase());
  });
  form.onsubmit=async e=>{
    e.preventDefault();if(submit.disabled)return;
    const data=new FormData(form),password=data.get("fresh"),email=record.email;
    const fail=t=>error.textContent=t;
    if(!password.trim())return fail("La contraseña no puede contener solo espacios.");
    if(password!==data.get("repeat"))return fail("Las contraseñas nuevas no coinciden.");
    if(password===data.get("previous"))return fail("Elige una contraseña distinta de la actual.");
    submit.disabled=true;error.textContent="";
    try{
      if(firebaseWebKey){const user=await authRequest("signInWithPassword",{email,password:data.get("previous"),returnSecureToken:true});if(!d.open||account!==record||user.localId!==record.uid)return;await authRequest("update",{idToken:user.idToken,password,returnSecureToken:true})}else{if(!await matchesLogin(record,data.get("previous")))return fail("La contraseña actual no es correcta.");
      const next=await makeLogin(email,password);
      if(!d.open||!state.authenticated||state.role!==role)return;
      if(localLogin(role)?.proof!==record?.proof)return fail("La clave cambió en otra pestaña. Vuelve a abrir este formulario.");
      if(localLogin(role==="admin"?"learner":"admin")?.email===email)return fail("Ese correo ya está en uso. Elige otro.");
      storagePort.data.setItem(localKey(role),JSON.stringify(next));}
      d.close();document.querySelector(".login-setting").outerHTML=passwordPanel();
      document.getElementById("edit-login").onclick=editLogin;
      toast("Contraseña actualizada.");
    }catch{fail("No se pudo cambiar la contraseña. Revisa tu clave actual.")}
    finally{submit.disabled=false}
  };
}
function bindProfile(){
      const form=document.querySelector("#profile-form,#team-form");if(!form)return;
      form.querySelector("#edit-login").onclick=editLogin;
      const admin=form.id==="team-form",base=admin?teamProfile():state.profile;
form.querySelector("[data-staff-return]")?.addEventListener("click",()=>{if(form.querySelector("#person-state").dataset.mode!=="idle"&&!confirm("¿Salir sin guardar los cambios de tu perfil?"))return;goDesk("reviews")});
      const own=state.approvedSpeakers.find(v=>v.own),verified=!!own&&state.accreditationRequest==="Acreditada";
      let photo=base.photo,busy=false;
      const remove=form.querySelector("#remove-photo"),undo=form.querySelector("#discard-profile");
      const tabs=[...form.querySelectorAll("[data-pref]")];
      function selectPref(key){
        for(const b of tabs){
          const selected=b.dataset.pref===key;
          b.setAttribute("aria-pressed",String(selected));
          form.querySelector("#pref-"+b.dataset.pref).hidden=!selected;
        }
      }
      for(const b of tabs)b.onclick=()=>selectPref(b.dataset.pref);
      form.addEventListener("invalid",e=>{
        const pane=e.target.closest(".profile-block");
        if(pane)selectPref(pane.id.slice(5));
      },true);
      function refreshProfile(message){
        const key=tabs.find(b=>b.getAttribute("aria-pressed")==="true")?.dataset.pref;
        render();document.querySelector('[data-pref="'+key+'"]')?.click();
        if(message){
          const saved=document.getElementById("person-state");
          saved.dataset.mode="saved";saved.textContent=message;
        }
      }
      remove.onclick=()=>{if(!busy){photo="";update()}};
      undo.onclick=()=>{if(!busy)refreshProfile("Cambios descartados")};
      form.addEventListener("restore-photo",e=>{photo=e.detail;update()});
      const name=form.elements.namedItem("name"),file=form.querySelector("#photo-input"),status=form.querySelector("#person-state");
      const save=form.querySelector('button[type="submit"]');
      const fields=[...form.querySelectorAll('.profile-block input:not([type="checkbox"]),.profile-block textarea,.profile-block select')];
      const controls=[...form.querySelectorAll('.profile-block input,.profile-block textarea,.profile-block select')];
      const read=f=>f.type==="checkbox"?f.checked:f.value;
      const initial=new Map(controls.map(f=>[f,read(f)]));
      const hints={topics:"Separa tus especialidades con comas.",events:"Escribe un evento por línea.",bio:"Cuenta quién eres, qué haces y a qué público te diriges."};
      const tips=new Map();
      for(const field of fields){
        const tip=document.createElement("small");
        tip.className="field-result";tip.id="hint-"+field.name;
        field.after(tip);field.setAttribute("aria-describedby",tip.id);tips.set(field,tip);
      }
      const meter=form.querySelector(".profile-meter"),links=meter.querySelector("#meter-links");
      let previousMissing="";
      function showProgress(){
        const {missing,n,total,percent}=profileProgress(admin,photo,key=>{
          const field=form.elements.namedItem(key);
          return field.value.trim()&&field.validity.valid;
        });
        const signature=JSON.stringify(missing);
        if(signature===previousMissing)return;
        previousMissing=signature;
        meter.dataset.full=String(!missing.length);
        meter.querySelector("#meter-value").textContent=percent+"%";
        if(photo)form.querySelector("#pick-photo").classList.remove("photo-prompt");
        for(const tab of tabs){
          const key=tab.dataset.pref;
          if(key==="privacy")continue;
          const totalFields=key==="account"?3:key==="career"?3:1;
          const pending=missing.filter(m=>m[2]===key||(key==="account"&&m[2]==="photo")).length;
          tab.querySelector("small").textContent=pending?(totalFields-pending)+"/"+totalFields:"✓ Listo";
          tab.querySelector("small").setAttribute("aria-label",pending?pending+" por completar":"Completo");
          tab.dataset.full=String(!pending);
        }
        meter.querySelector("progress").value=percent;
        meter.querySelector("#meter-summary").textContent=missing.length?n+" de "+total+" datos completos · Faltan "+missing.length:"¡Perfil completo! "+total+" de "+total+" datos.";
        meter.querySelector("small").hidden=!missing.length;
        links.innerHTML=Object.entries({photo:"Foto",account:"Cuenta",career:"Trayectoria",prefs:"Preferencias"}).map(([section,title])=>{
          const rows=missing.filter(item=>item[2]===section);
          return rows.length?`<div><strong>${title}</strong>${rows.map(([key,label])=>`<button type="button" data-missing="${key}" data-pane="${section}">${label}${acIcon("right",15)}</button>`).join("")}</div>`:"";
        }).join("");
      }
      links.onclick=e=>{
        const button=e.target.closest("[data-missing]");if(!button)return;
        if(button.dataset.missing==="photo"){form.querySelector("#pick-photo").click();return}
        selectPref(button.dataset.pane);
        const target=form.elements.namedItem(button.dataset.missing);
        target.focus({preventScroll:true});target.scrollIntoView({block:"center"});
      };
      function reviewFields(){
        name.setCustomValidity(name.value.trim()?"":"Escribe el nombre que quieres mostrar.");
        let invalid=null;
        for(const field of fields){
          const tip=tips.get(field),empty=!field.value.trim(),bad=!field.validity.valid;
          const mode=bad?"error":empty?"empty":"filled";
          if(bad&&!invalid)invalid=field;
          tip.dataset.mode=mode;field.setAttribute("aria-invalid",String(bad));
          tip.textContent=bad?(field===name?"Falta tu nombre. Escribe cómo quieres aparecer.":"Incluye el signo + y entre 8 y 15 dígitos en total. Ejemplo: +57 300 123 4567."):
            empty&&field.name==="cell"?phoneHelp:empty?"Opcional"+(hints[field.name]?" · "+hints[field.name]:""):
            field.name==="cell"?"Formato correcto":field.name==="landing"?"Seleccionada":"Completado";
        }
        showProgress();
        const privacy=form.querySelector('[data-pref="privacy"] small');
        if(privacy){const n=controls.filter(f=>f.type==="checkbox"&&f.checked).length;privacy.textContent=n===1?"1 visible":n+" visibles";}
        const changed=controls.filter(f=>initial.get(f)!==read(f));
        const dirty=changed.length>0||photo!==base.photo;
        for(const tab of tabs){
          const pane=form.querySelector("#pref-"+tab.dataset.pref);
          tab.dataset.mark=fields.some(f=>pane.contains(f)&&!f.validity.valid)?"error":changed.some(f=>pane.contains(f))?"edited":"";
        }
        undo.hidden=!dirty;save.disabled=busy||(!dirty&&!invalid);
        save.textContent=invalid?"Revisar datos":dirty?"Guardar cambios":"Guardar perfil";
        status.dataset.mode=invalid?"error":dirty?"edited":"idle";
        status.textContent=busy?"Preparando foto…":invalid?(invalid===name?"Falta el nombre en Cuenta.":"Revisa el celular en Cuenta."):dirty?"Cambios sin guardar en tu perfil":"Sin cambios pendientes";
      }
      reviewFields();
      function draft(){
        const data=new FormData(form),p={...base,photo,visible:{}};
        if(admin)return {photo,name:data.get("name").trim(),cell:data.get("cell").trim(),position:data.get("position").trim()};
        for(const k of ["name","topics","bio","events","cell"])p[k]=data.get(k).trim();
        for(const k of ["topics","bio","events","accreditation"])p.visible[k]=data.has("show-"+k);
        return p;
      }
      function update(){
        const p=draft();
        form.querySelector("#person-name").textContent=p.name||"Tu nombre";
        form.querySelector("#person-photo").innerHTML=personPortrait(p,!admin&&verified);
        remove.hidden=!photo;reviewFields();
      }
      form.oninput=e=>{if(e.target!==file)update()};
profileTools(form,admin);
      form.querySelector("#pick-photo").onclick=()=>file.click();
      file.onchange=async()=>{
        const f=file.files[0];if(!f)return;
        busy=true;file.disabled=true;save.disabled=true;status.textContent="Preparando foto…";
        try{
          if(!["image/png","image/webp","image/jpeg"].includes(f.type))throw Error();
          const b=await createImageBitmap(f),size=Math.min(b.width,b.height),canvas=document.createElement("canvas");
          canvas.width=canvas.height=Math.min(size,600);
          canvas.getContext("2d").drawImage(b,(b.width-size)/2,(b.height-size)/2,size,size,0,0,canvas.width,canvas.height);
          b.close();photo=canvas.toDataURL("image/webp",.91);update();
        }catch{status.textContent="Elige una foto PNG, JPG o WebP válida."}
        finally{busy=false;file.disabled=false;file.value="";const failed=status.textContent.startsWith("Elige una foto");reviewFields();if(failed){status.dataset.mode="error";status.textContent="No se cargó la foto. Elige un PNG, JPG o WebP válido."}}
      };
      form.onsubmit=e=>{
        e.preventDefault();if(busy)return;
        const p=draft();if(!p.name)return;
        if(admin){
          const {teamProfile,firstScreen,compactRows}=state;
          state.teamProfile=p;state.firstScreen=form.elements.landing.value;state.compactRows=form.elements.dense.checked;
          try{saveState()}catch{Object.assign(state,{teamProfile,firstScreen,compactRows});status.dataset.mode="error";status.textContent="No se pudo guardar. Prueba con una foto más pequeña.";return}
          refreshProfile("Perfil administrativo guardado");return;
        }
        const old=state.profile,oldName=own?.name;
        state.profile=p;if(own)own.name=p.name;const request=acOwnRequest();if(request)request.name=p.name;prepareChecks();
        try{saveState()}catch{state.profile=old;if(own)own.name=oldName;if(request)request.name=old.name;prepareChecks();status.dataset.mode="error";status.textContent="No hay espacio para guardar. Prueba con otra foto.";return}
        photoPreview=p.photo;refreshProfile("Perfil y visibilidad guardados");
      };
      if(admin)return;
      form.querySelector("#public-preview").onclick=()=>{
        if(busy||!form.reportValidity())return;
        const p=draft(),v=p.visible,show=verified&&v.accreditation;
        const topics=v.topics?p.topics.split(",").map(t=>t.trim()).filter(Boolean):[];
        const d=acDialog("Vista previa pública","ac-profile ac-"+tone(show?own:{}),`
          <div class="ac-id">${show?cover(own):""}${acWaves(true)}${personPortrait(p,show)}
          <div><div class="ac-kicker">${show?"Acreditación Cioratoria":"Perfil de orador"}</div><h2>${escapeHtml(p.name)}</h2>${show&&own.publicCard?`<p>${escapeHtml(own.publicCard.role)} · ${escapeHtml(own.publicCard.city)}</p>`:""}${show?bookingButton():""}</div></div>
          <div class="ac-panes preview-body">
          ${v.bio&&p.bio?`<h3>Semblanza</h3><p>${escapeHtml(p.bio)}</p>`:""}
          ${topics.length?`<h3>Temas y especialidades</h3><div class="ac-topics">${topics.map(t=>`<span>${escapeHtml(t)}</span>`).join("")}</div>`:""}
          ${v.events&&p.events?`<h3>Eventos como orador</h3><ul>${p.events.split("\n").filter(e=>e.trim()).map(e=>`<li>${escapeHtml(e)}</li>`).join("")}</ul>`:""}
          ${show?renderRatingPanel(state.speakerScores[own.id]||p.ratings,true)+badgeShelf(own.id):""}
          </div><div class="ac-form-actions"><button class="ac-btn" data-ac-close>Volver a editar</button></div>`);
        bindBooking(d,p);bindAcRadar(d);
      };
    }

    function ratingValue(ratings, id) {
      const value = Number(ratings && ratings[id]);
      return Math.max(0, Math.min(100, Number.isFinite(value) ? Math.round(value) : 0));
    }
    function ratingOverall(ratings) {
      const dimensions = state.ratingDimensions || [];
      return dimensions.length ? Math.round(dimensions.reduce((sum, dimension) => sum + ratingValue(ratings, dimension.id), 0) / dimensions.length) : 0;
    }
    // Acreditación · iconos y sello institucional

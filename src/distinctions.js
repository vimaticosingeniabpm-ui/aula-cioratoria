    const kinds={skill:"Habilidades",award:"Logros",cover:"Fondos"};
    const baseCovers={azure:"Azul",cyan:"Turquesa",violet:"Violeta"};
    const sampleBadges=[
      ["humor","humor","Humor en escena","Usa el humor para crear cercanía sin perder el hilo del mensaje."],
      ["debate","debate","Debate","Contrasta argumentos y responde objeciones con claridad."],
      ["family","family","Para toda la familia","Adapta el lenguaje y los ejemplos a públicos de distintas edades."],
      ["stories","stories","Narración oral","Convierte experiencias en historias con un cierre memorable."],
      ["voice","voice","Voz expresiva","Alterna ritmo, volumen y pausas para sostener la atención."],
      ["listen","listen","Escucha activa","Recoge preguntas del público y las integra en la charla."]
    ].map(([id,icon,title,desc])=>({id,icon,title,desc,kind:"skill"}));
    for(const [id,icon,title,desc] of [
      ["hours","hours","100 horas de oratoria","Acumuló cien horas de presentaciones y talleres."],
      ["stage","stage","25 escenarios","Presentó su trabajo en al menos 25 escenarios distintos."],
      ["world","world","Voz internacional","Participó en conferencias en más de un país."],
      ...[["MX","México"],["AR","Argentina"],["CO","Colombia"],["PE","Perú"],["EC","Ecuador"],["BO","Bolivia"]].map(([code,name])=>[code,code,name,"Participó como orador en un evento de "+name+"."])
    ]) sampleBadges.push({id,icon,title,desc,kind:"award"});
    state.design??={seal:"",items:sampleBadges,backgrounds:{},assigned:{
      jose:["humor","humor","debate","world","CO","MX"],luz:["family","family","listen","hours","BO","AR"],
      "demo-ana":["family","family","stage","CO","EC"],"demo-mateo":["debate","debate","world","BO","PE"],"demo-valeria":["stories","stories","hours","stage","AR","CO"]
    }};
    const design=()=>state.design;
    const art=id=>design().items.find(x=>x.id===id);
    const bg=p=>design().backgrounds[p.id]||p.tone||"azure";
    const tone=p=>baseCovers[bg(p)]?bg(p):"azure";
    function cover(p){
      const item=art(bg(p));
      return item?.kind==="cover"?`<img class="custom-cover" src="${escapeHtml(item.image)}" alt="">`:"";
    }
    function mark(){
      return design().seal?`<img class="custom-mark" src="${escapeHtml(design().seal)}" alt="Perfil acreditado">`:`<img class="custom-mark official-mark" src="perfil-acreditado.png?v=097a9d50" alt="Sello de perfil acreditado">`;
    }
    const insignias={
      humor:'<path d="M16 16q16 7 32 0v14q0 14-16 20-16-6-16-20Z M22 29q3-5 6 0m8 0q3-5 6 0M24 35q8 13 16 0Z"/>',
      debate:'<path d="M14 16h27v18H26l-8 7v-7h-4Z M46 25h5v19h-5v6l-8-6H28v-4M21 23h13m-13 5h8"/>',
      family:'<circle cx="32" cy="21" r="6"/><circle cx="17" cy="28" r="4"/><circle cx="47" cy="28" r="4"/><path d="M22 47v-6a10 10 0 0 1 20 0v6ZM17 45h-6v-4q0-6 7-6m29 10h6v-4q0-6-7-6"/>',
      stories:'<path d="M32 24q-7-6-19-5v24q12-1 19 5 7-6 19-5V19q-12-1-19 5v24M19 27l7 2m-7 5 7 2m12-7 7-2m-7 9 7-2"/>',
      voice:'<rect x="25" y="12" width="14" height="25" rx="7"/><path d="M18 29a14 14 0 0 0 28 0M32 43v8m-8 0h16M26 21h5m-5 6h5"/>',
      listen:'<path d="M16 29a13 13 0 1 1 23 8q-5 5-6 9a8 8 0 0 1-15-3m5-14a6 6 0 1 1 10 4l-5 6m19-17q5 7 0 14m5-19q8 12 0 24"/>',
      hours:'<circle cx="32" cy="35" r="15"/><path d="M27 14h10m-5 0v6m13 4 4-4M32 26v10l7 4"/>',
      stage:'<path d="M15 46h34M19 40h26M14 17h36M15 18q0 12 7 13l-5 9m32-22q0 12-7 13l5 9M32 31v9"/><circle cx="32" cy="26" r="4"/>',
      world:'<circle cx="32" cy="32" r="18"/><ellipse cx="32" cy="32" rx="8" ry="18"/><path d="M14 32h36M18 22q14 6 28 0M18 42q14-6 28 0"/>'
    };
    const ribbons={MX:["#00694a","white","#d72434"],AR:["#73bcfa","white","#73bcfa"],CO:["#ffce06","#12469b","#d01e34"],PE:["#da1930","white","#da1930"],EC:["#ffdc00","#034ea2","#e32b26"],BO:["#d52b1e","#f9e300","#007934"]};
    function artworkKey(x){
      const key=sampleBadges.find(b=>b.id===x?.icon)||sampleBadges.find(b=>b.id===x?.id);
      return key?.id||(x?.kind==="award"?"world":"voice");
    }
    function insigniaImage(key){
      const country=ribbons[key],gold=country||["world","world","stage"].includes(key);
      const shape=gold?'<circle cx="32" cy="32" r="30"/>':'<path d="M32 2 59 17v30L32 62 5 47V17Z"/>';
      const vertical=key==="MX"||key==="PE",wide=key==="CO"||key==="EC";
      const flag=country?`<clipPath id="disc"><circle cx="32" cy="32" r="22"/></clipPath><g clip-path="url(#disc)">${country.map((color,i)=>`<rect width="50" height="50" x="${vertical?8+16*i:7}" y="${vertical?7:wide?[8,32,43][i]:8+16*i}" fill="${color}"/>`).join("")}</g><rect x="17" y="33" width="30" height="17" rx="7" fill="#142852"/><text x="32" y="46" font-family="Arial,sans-serif" text-anchor="middle" fill="white" font-size="13" font-weight="bold">${key}</text>`:"";
      const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="rim" x2=".7" y2="1"><stop stop-color="${gold?"#ca821b":"#03bcee"}"/><stop offset=".48" stop-color="${gold?"#fff0aa":"#a8f4ff"}"/><stop offset="1" stop-color="${gold?"#b66d0b":"#1568cf"}"/></linearGradient><linearGradient id="core" x2=".35" y2="1"><stop stop-color="${gold?"#364785":"#138dd4"}"/><stop offset="1" stop-color="#10245e"/></linearGradient></defs><g fill="url(#rim)">${shape}</g><g fill="url(#core)" transform="translate(3.2 3.2) scale(.9)">${shape}</g>${flag||`<g stroke="${gold?"#ffe39b":"white"}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round" fill="none">${insignias[key]}</g>`}</svg>`;
      return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
    }
    function badgeIcon(x){
      if(!x.image&&["seal","cover"].includes(x.kind))return "";
      return `<span aria-hidden="true" class="badge-art ${x.kind}"><img src="${escapeHtml(x.image||insigniaImage(artworkKey(x)))}" alt=""></span>`;
    }
    function badgeStrip(id){
      const assigned=design().assigned[id]||[];
      const groups=["skill","award"].map(k=>{
        const items=design().items.filter(x=>x.kind===k&&assigned.includes(x.id));
        if(!items.length)return "";
        const slots = Math.max(3, Math.min(5, items.length));
        return `<div style="--slots:${slots}"><span>${kinds[k]}</span><div class="strip-icons">${items.map(x=>`<button type="button" data-tip="${escapeHtml(x.id)}" aria-label="${escapeHtml(x.title)}" aria-description="${escapeHtml(x.desc)}">${badgeIcon(x)}</button>`).join("")}</div></div>`;
      }).join("");
      return groups?`<div class="badge-strip">${groups}</div>`:"";
    }
    function bindTips(){
      const buttons=document.querySelectorAll(".ac-directory .ac-person .strip-icons [data-tip]");
      if(!buttons.length)return;
      const tip=document.createElement("div");
      tip.className="badge-float";tip.hidden=true;tip.setAttribute("role","tooltip");document.body.append(tip);
      let current,locked;
      function close(){tip.hidden=true;current=null;locked=null}
      function show(b){
        const x=art(b.dataset.tip);if(!x)return;
        current=b;tip.innerHTML=`<strong>${escapeHtml(x.title)}</strong>${escapeHtml(x.desc)}`;tip.hidden=false;
        const r=b.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
        tip.style.left=Math.max(10,Math.min(innerWidth-w-10,r.left+(r.width-w)/2))+"px";
        tip.style.top=Math.max(6,Math.min(innerHeight-h-6,r.top>h+10?r.top-h-9:r.bottom+9))+"px";
      }
      buttons.forEach(b=>{
        b.onpointerenter=e=>{if(e.pointerType==="mouse"){locked=null;show(b)}};
        b.onpointerleave=e=>{if(e.pointerType==="mouse"&&current===b)close()};
        b.onfocus=()=>show(b);
        b.onblur=()=>{if(current===b)close()};
        b.onclick=()=>{if(locked===b)return close();locked=b;show(b)};
      });
      const ctl=new AbortController(),opt={signal:ctl.signal};
      document.addEventListener("pointerdown",e=>{if(!e.target.closest("[data-tip]"))close()},opt);
      document.addEventListener("keydown",e=>{if(e.key==="Escape")close()},opt);
      window.addEventListener("resize",close,opt);window.addEventListener("scroll",close,opt);
      const dispose=()=>{ctl.abort();tip.remove()};
      disposeTips=dispose;
    }
    let disposeTips;

    function badgeBody(x){return badgeIcon(x)+`<span><strong>${escapeHtml(x.title)}</strong><small>${escapeHtml(x.desc)}</small></span>`}
    function badgeShelf(id){
      const assigned=design().assigned[id]||[];
      return `<div class="shelf">${["skill","award"].map(k=>{
        const items=design().items.filter(x=>x.kind===k&&assigned.includes(x.id));
        return `<h3>${k==="skill"?"Habilidades destacadas":"Logros"} <small>· ${items.length}</small></h3><div class="badge-grid">${items.map(x=>`<div class="badge-entry">${badgeBody(x)}</div>`).join("")||"<span>Sin asignar</span>"}</div>`;
      }).join("")}<p>Habilidades y logros de prueba. Las participaciones por país son ilustrativas.</p></div>`;
    }
    let studioPage="assign", chosenSpeaker="jose";
    function studio(){
      const people=allRatedSpeakers(),person=people.find(p=>p.id===chosenSpeaker)||people[0];
      const selected=design().assigned[person.id]||[];
      const nav=Object.entries({assign:"Por orador",...kinds,seal:"Sello"}).map(([key,label])=>`<button data-page="${key}" aria-pressed="${key===studioPage}">${label}</button>`).join("");
      let body;
      if(studioPage==="assign"){
        body=`<form id="award-form"><div class="studio-row"><label>Orador acreditado<select id="speaker-choice" class="ac-input">${people.map(p=>`<option value="${escapeHtml(p.id)}" ${p===person?"selected":""}>${escapeHtml(p.name)}</option>`).join("")}</select></label><button class="ac-btn">Guardar perfil</button></div>
          <div class="studio-layout"><div><div id="portrait-preview"></div><label>Fondo del perfil<select class="ac-input" name="background">${[...Object.entries(baseCovers),...design().items.filter(x=>x.kind==="cover").map(x=>[x.id,x.title])].map(([key,title])=>`<option value="${key}" ${bg(person)===key?"selected":""}>${escapeHtml(title)}</option>`).join("")}</select></label></div>
          <div>${["skill","award"].map(k=>`<h3>${kinds[k]}</h3><div class="badge-grid">${design().items.filter(x=>x.kind===k).map(x=>`<label class="badge-entry"><input type="checkbox" name="badges" value="${x.id}" ${selected.includes(x.id)?"checked":""}>${badgeBody(x)}</label>`).join("")||"Crea la primera distinción en el catálogo."}</div>`).join("")}</div></div><button class="ac-btn">Guardar perfil</button></form>`;
      }else if(studioPage==="seal"){
        body=`<h3>Sello de acreditación</h3><p>Se muestra debajo de la foto de todos los oradores acreditados.</p><div class="studio-row"><div class="seal-example">${mark()}</div><button data-create class="ac-btn">Cargar imagen</button><button class="ac-btn ac-secondary" data-reset-mark>Restaurar sello oficial</button></div>`;
      }else{
        body=`<div class="studio-row"><p>${studioPage==="cover"?"Puedes añadir imágenes a los tres fondos originales.":"Los cambios se aplican a todos los perfiles que tienen esta distinción."}</p><button data-create class="ac-btn">${{cover:"Subir fondo",skill:"Crear habilidad",award:"Crear logro"}[studioPage]}</button></div>
          <div class="badge-grid">${design().items.filter(x=>x.kind===studioPage).map(x=>`<div class="badge-entry">${badgeBody(x)}<button class="edit-item" data-edit="${x.id}">Editar</button></div>`).join("")||"Todavía no hay imágenes cargadas."}</div>`;
      }
      return `<div class="ac-queue studio"><div class="review-filters checks-nav">${nav}</div>${body}</div>`;
    }

    function studioAllowed(){return state.authenticated&&state.role==="admin"&&state.activeView==="admin"&&state.adminTab==="studio"}
    function storeDesign(change){
      if(!studioAllowed())return false;
      const old=structuredClone(state.design);
      change(state.design);
      try{saveState()}catch{state.design=old;alert("No hay espacio para guardar la imagen. Elige una más pequeña.");return false}
      render();toast("Cambios guardados en este navegador.");return true;
    }
    function editArt(x){
      if(!studioAllowed())return;
      const kind=x?.kind||studioPage, seal=kind==="seal", landscape=kind==="cover", badge=!seal&&!landscape;
      let image=x?.image||"";
      const dialog=acDialog("Editar diseño","ac-form-dialog",`
        ${acRequestHeader("Acreditación",seal?"Cambiar sello":(x?"Editar ":"Crear ")+({award:"logro",skill:"habilidad",cover:"fondo"})[kind],landscape?"Usa una imagen horizontal. Se recortará para cubrir la cabecera.":badge?"Selecciona un diseño de la colección o carga tu propia imagen.":"Usa una imagen horizontal con fondo transparente.")}
        <form><div class="ac-fields studio-fields">
        ${seal?"":`<label>Título<input name="title" class="ac-input" required maxlength="55" value="${escapeHtml(x?.title)}"></label>`}
        ${badge?`<label>Descripción<textarea required name="desc" class="ac-input" maxlength="240">${escapeHtml(x?.desc)}</textarea></label><label>Ícono de la colección<select class="ac-input" name="icon">${sampleBadges.map(a=>`<option value="${a.id}" ${a.id===artworkKey(x||{kind})?"selected":""}>${escapeHtml(a.title)}</option>`).join("")}</select></label>`:""}
        <label>Imagen PNG, JPG o WebP<input type="file" class="ac-input" accept="image/png,image/jpeg,image/webp"></label>
        <div class="asset-preview"></div><small role="alert"></small>
        </div><div class="ac-form-actions">${x?`<button type="button" class="ac-btn ac-secondary" data-remove>Eliminar</button>`:""}<button type="button" class="ac-btn ac-secondary" data-ac-close>Cancelar</button><button class="ac-btn" type="submit">Guardar</button></div></form>`);
      const form=dialog.querySelector("form"),file=form.querySelector("[type=file]"),msg=form.querySelector("small"),save=form.querySelector("[type=submit]"),icon=form.elements.namedItem("icon");
      function preview(){form.querySelector(".asset-preview").innerHTML=seal?(image?`<img class="ops-seal" src="${image}" alt="Sello">`:mark()):landscape&&image?`<img src="${image}" alt="Vista previa del fondo">`:badgeIcon({image,kind,icon:icon?.value||""})}
      preview();
      if(icon)icon.onchange=()=>{file.value="";image="";preview()};
      file.onchange=async()=>{
        const f=file.files[0];if(!f)return;
        save.disabled=true;file.disabled=true;if(icon)icon.disabled=true;
        msg.textContent="";
        try{
          if(!["image/png","image/webp","image/jpeg"].includes(f.type)||f.size>12000000)throw Error();
          const bitmap=await createImageBitmap(f),canvas=document.createElement("canvas");
          const ratio=Math.min(1,(landscape?1200:seal?840:192)/Math.max(bitmap.width,bitmap.height));
          canvas.width=Math.max(1,Math.round(bitmap.width*ratio));canvas.height=Math.max(1,Math.round(bitmap.height*ratio));
          canvas.getContext("2d").drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
          image=canvas.toDataURL("image/webp",.89);preview();
        }catch{file.value="";msg.textContent="Selecciona una imagen válida de hasta 12 MB."}
        finally{save.disabled=false;file.disabled=false;if(icon)icon.disabled=false}
      };
      form.querySelector("[data-remove]")?.addEventListener("click",()=>{
        if(!confirm("¿Eliminar «"+x.title+"» del catálogo y de los perfiles que lo usan?"))return;
        if(storeDesign(d=>{
          d.items=d.items.filter(a=>a.id!==x.id);
          for(const key in d.assigned)d.assigned[key]=d.assigned[key].filter(id=>id!==x.id);
          for(const key in d.backgrounds)if(d.backgrounds[key]===x.id)delete d.backgrounds[key];
        }))dialog.close();
      });
      form.onsubmit=e=>{
        e.preventDefault();if(save.disabled)return;
        const data=new FormData(form),title=data.get("title")?.trim(),desc=data.get("desc")?.trim(),symbol=icon?.value.trim();
        if((!seal&&!title)||(badge&&!desc)||(!image&&!symbol)){msg.textContent="Completa los campos y selecciona una imagen o un ícono.";return}
        if(storeDesign(d=>{
          if(seal){d.seal=image;return}
          const item={id:x?.id||"art-"+Date.now(),kind,title,desc,icon:symbol,image};
          if(x)d.items[d.items.indexOf(x)]=item;else d.items.push(item);
        }))dialog.close();
      };
    }
    function bindStudio(){
      const root=document.querySelector(".studio");
      if(!root||!studioAllowed())return;
      root.querySelectorAll("[data-page]").forEach(b=>b.onclick=()=>{studioPage=b.dataset.page;render()});
      root.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>editArt(art(b.dataset.edit)));
      root.querySelector("[data-create]")?.addEventListener("click",()=>editArt());
      root.querySelector("[data-reset-mark]")?.addEventListener("click",()=>storeDesign(d=>d.seal=""));
      const form=root.querySelector("form");if(!form)return;
      const select=form.querySelector("#speaker-choice"),background=form.elements.background;
      select.onchange=()=>{chosenSpeaker=select.value;render()};
      const p=allRatedSpeakers().find(v=>v.id===select.value);
      function preview(){
        const value=background.value;
        root.querySelector("#portrait-preview").innerHTML=`<div class="ac-person ac-${baseCovers[value]?value:"azure"}"><div class="ac-cover">${art(value)?.image?`<img class="custom-cover" src="${art(value).image}" alt="">`:""}${acWaves(true)}${acPortrait(p)}</div><h3>${escapeHtml(p.name)}</h3><div class="ops-awards">${new FormData(form).getAll("badges").map(id=>badgeIcon(art(id))).join("")}</div></div>`;
      }
      form.addEventListener("change",event=>{if(event.target!==select)preview()});preview();
      form.onsubmit=e=>{
        e.preventDefault();
        if(!allRatedSpeakers().some(v=>v.id===p.id))return;
        storeDesign(d=>{d.assigned[p.id]=new FormData(form).getAll("badges");d.backgrounds[p.id]=background.value});
      };
    }

    function acPortrait(profile, verified=true) {
      return personPortrait(profile,verified);
    }
    function acMetrics(profile) {

      return `<dl class="ac-metrics">${[[profile.years,"Experiencia"],[profile.events,"Eventos"],[profile.people,"Asistentes"]].map(([value,key]) =>
        `<div><dt>${key}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}</dl>`;
    }
    function renderAccreditedProfileCard(profile) {
      return `<article class="ac-person ac-${tone(profile)}">
        <div class="ac-cover">
          ${cover(profile)}${acWaves(true)}
          <div class="ac-grade"><strong>${ratingOverall(profile.ratings)}</strong>Global</div>${profile.full?`<span class="ci-code">${profile.accreditationId}</span>`:""}
          ${acPortrait(profile)}
        </div>
        <div class="ac-caption">
          <h3>${escapeHtml(profile.name)}</h3>
          <p>${escapeHtml(profile.role)}</p>
          <span class="ac-city">${flag(profile)}${escapeHtml(profile.city)}</span>
        </div>
        ${acMetrics(profile)}
        ${badgeStrip(profile.id)}
        <button class="ac-open" data-demo-speaker="${escapeHtml(profile.id)}" aria-label="Ver perfil de ${escapeHtml(profile.name)}">Ver perfil ${acIcon("right",18)}</button>
      </article>`;
    }

    function acAction() {
      if (state.role === "admin" && state.authenticated) return `<button class="ac-btn" data-ac-review>Revisar solicitudes ${acIcon("right",18)}</button>`;
      const label = {
        "Acreditada": "Ver mi acreditación", "En revisión": "Consultar solicitud", "Requiere información": "Actualizar solicitud","No aprobado":"Corregir solicitud"
      }[state.authenticated ? state.accreditationRequest : "Sin iniciar"] || "Solicitar acreditación";
      return `<button class="ac-btn" data-action="show-accreditation-form">${label} ${acIcon("right",18)}</button>`;
    }

    function acStatus() {
      if (!state.authenticated) {
        return `<div class="ac-status"><div class="ac-status-icon">${acIcon("file",24)}</div>
          <div><h3>¿Quieres acreditarte?</h3><p>Ingresa para iniciar el proceso o consultar una solicitud anterior.</p></div>
          <div class="speaker-actions">${acAction()}<button class="ac-btn ac-secondary" data-action="show-accreditation-form">Consultar solicitud</button></div>
        </div>`;
      }
      const admin = state.authenticated && state.role === "admin";
      const status = state.accreditationRequest;
      const copy = {
        "Sin iniciar": "Presenta tu trayectoria y elige entre un video y una reunión virtual.",
        "En revisión": "Cioratoria recibió tu solicitud. Aquí verás si el equipo necesita más información.",
        "No aprobado":"Revisa la decisión y presenta los ajustes que consideres necesarios.",
        "Requiere información": "El equipo te pidió completar la información. Abre tu solicitud para ver el comentario.",
        "Acreditada": "Cioratoria revisó tu trayectoria. Ya puedes consultar tu acreditación de muestra."
      };
      return `<div class="ac-status">
        <div class="ac-status-icon">${acIcon(admin ? "file" : status === "Acreditada" ? "award" : status === "En revisión" ? "clock" : "mic",24)}</div>
        <div><h3>${admin ? "Revisión de solicitudes" : "Mi solicitud"} <span class="ac-tag">${admin ? state.applications.filter(a=>a.status!==notApproved).length + " pendientes" : escapeHtml(status)}</span></h3>
        <p>${admin ? "Consulta la documentación y registra la decisión de Cioratoria." : copy[status] || copy["En revisión"]}</p></div>
        ${acAction()}
      </div>`;
    }


    function listedSpeakers(){
      const entries=state.approvedSpeakers.filter(p=>p.publicCard?.show&&state.speakerScores[p.id]&&(!p.own||state.profile.visible?.accreditation));
      return [...demoAccreditedProfiles,...entries.map(p=>{
        const card=p.publicCard,owner=p.own?state.profile:null;
        const bio=owner?(owner.visible.bio?owner.bio:""):card.bio;
        const topics=owner?(owner.visible.topics?owner.topics:""):card.topics;
        const events=owner&&owner.visible.events?owner.events:"";
        return {id:p.id,name:p.name,photo:owner?.photo||"",city:card.city,role:card.role,
          ratings:state.speakerScores[p.id],bio:bio||"Perfil acreditado por Cioratoria.",
          specialties:(topics||"").split(",").map(v=>v.trim()).filter(Boolean),highlights:events.split("\n").filter(Boolean),
          accreditationId:p.accreditationId||"CI-DEMO",accreditedAt:p.decision?.date||"Demostración",
          years:card.years?card.years+(card.years==="1"?" año":" años"):"—",events:card.events||"—",people:card.people||"—",
          validations:["Identidad","Pago de acreditación","Hoja de vida","Experiencia como orador"]};
      })];
    }
    function directoryEntry(id){
      if(!isStaff())return;
      const speaker=state.approvedSpeakers.find(p=>p.id===id);
      if(!speaker)return;
      const card=speaker.publicCard||{},allowed=!!state.speakerScores[id]&&(!speaker.own||state.profile.visible?.accreditation);
      const d=acDialog("Ficha del directorio","ac-form-dialog ops-dialog",`
        ${acRequestHeader("Ficha del directorio",speaker.name,"Completa la información pública. Los documentos y las notas de revisión son privados.")}
        <form><div class="ac-fields">
          <label>Presentación breve<input class="ac-input" required maxlength="70" name="role" value="${escapeHtml(card.role||"Orador acreditado")}"></label>
          <label>Ciudad y país<input class="ac-input" name="city" maxlength="70" required placeholder="Ej. La Paz, Bolivia" value="${escapeHtml(card.city)}"></label>
          ${speaker.own?'<p class="ops-info">La foto, la semblanza, los temas y los eventos se toman del perfil según sus opciones de visibilidad.</p>':`<label>Semblanza pública<textarea name="bio" class="ac-input" maxlength="600" rows="3">${escapeHtml(card.bio)}</textarea></label><label>Temas separados por comas<input class="ac-input" name="topics" maxlength="220" value="${escapeHtml(card.topics)}"></label>`}
          <div class="ops-numbers">${["years","events","people"].map((key,i)=>`<label>${["Años","Eventos","Asistentes"][i]}<input name="${key}" class="ac-input" type="number" min="0" max="${i===0?110:100000000}" value="${escapeHtml(card[key])}"></label>`).join("")}</div>
          ${allowed?"":`<p class="ops-info">${!state.speakerScores[id]?"Califica al orador antes de mostrarlo en el directorio.":"La persona ha ocultado la acreditación en su perfil."}</p>`}
          <label class="review-tick"><input name="show" type="checkbox" ${allowed?"":"disabled"} ${card.show&&allowed?"checked":""}> Mostrar en el directorio de esta demo</label>
        </div><div class="ac-form-actions"><button class="ac-btn ac-secondary" type="button" data-ac-close>Cancelar</button><button class="ac-btn">Guardar ficha</button></div></form>`);
      d.querySelector("form").onsubmit=e=>{
        e.preventDefault();
        const data=new FormData(e.target),values=Object.fromEntries([...data].map(([k,v])=>[k,v.trim()]));
        if(!values.role||!values.city)return alert("Completa la presentación y la ciudad.");
        commitAdmin(()=>{speaker.publicCard={...values,show:allowed&&data.has("show")}},"Ficha del directorio actualizada.",d);
      };
    }


    function renderAccreditation() {
      const countries = [...new Set(listedSpeakers().map(profile => profile.city.split(", ").pop()))].sort();
      const steps = [
        ["check","Verifica tu identidad y pago","El administrador comprueba tu documento y el soporte de pago de la acreditación antes de evaluar tu experiencia."],
        ["file","Comparte tu trayectoria","Presenta tu hoja de vida con la formación y los eventos en los que has participado."],
        ["video","Muestra tu experiencia","Envía un video de tu participación como orador o solicita una reunión virtual."],
        ["award","Recibe una respuesta","Cioratoria revisa tu experiencia y te indica si obtuviste la acreditación o si falta información."]
      ];
      return `<div class="ac-page">
        <section class="ac-directory" aria-labelledby="ac-directory-title">
          <header class="ac-banner finder">
            ${acWaves()}
            <div class="ac-intro">
            <span class="ac-kicker">Directorio de Cioratoria</span>
            <h1>Encuentra la voz para<br><span>tu próximo evento</span></h1>
            <p>¿Buscas un conferencista, un orador o un coach? Explora sus especialidades y conoce su trayectoria antes de elegir.</p>
            <div class="ac-tools" role="search" aria-label="Directorio de oradores">
              <label class="ac-control">${acIcon("search",19)}<input id="ac-search" type="search" placeholder="Busca por nombre, tema o habilidad" aria-label="Buscar por nombre, código, ciudad, tema o habilidad" autocomplete="off"></label>
              <label class="ac-control ac-country">${acIcon("world",18)}<select id="ac-country" aria-label="Filtrar por país"><option value="">Todos los países</option>${countries.map(country => `<option>${escapeHtml(country)}</option>`).join("")}</select>${acIcon("down",16)}</label>
            </div>
            </div>
          </header>
          <div class="ac-dir-head">
            <div><h2 id="ac-directory-title">Oradores acreditados</h2><p>Las puntuaciones, la experiencia y las cifras de participación son datos de prueba.</p></div>
            <span role="status" id="ac-count"></span>
          </div>
          <div class="ac-grid">${listedSpeakers().map(renderAccreditedProfileCard).join("")}</div>

          <div class="ac-empty" hidden>${acIcon("search",28)}<h3>No encontramos perfiles</h3><p>Prueba con otro nombre, especialidad o país.</p><button class="ac-btn ac-secondary" data-ac-reset>Limpiar filtros</button></div>
        </section>
        <section id="ac-process" tabindex="-1" aria-labelledby="ac-process-title">
          <div class="speaker-intro">
            <div>${mark()}</div>
            <div><span class="ac-kicker">Para oradores</span>
            <h2 id="ac-process-title">Cómo obtener la acreditación</h2>
            <p>Cioratoria revisa tu trayectoria y respalda tu experiencia con un perfil que muestra tus habilidades y logros. La acreditación es independiente de los certificados de los cursos.</p></div>
          </div>
          <ol class="ac-steps">${steps.map(([icon,title,desc], index) => `<li><div class="ac-step-top"><span>${acIcon(icon,24)}</span><b>Paso 0${index+1}</b></div><h3>${title}</h3><p>${desc}</p></li>`).join("")}</ol>
          ${acStatus()}
        </section>
      </div>`;
    }

    function bindAccreditation() {
      const directory = document.querySelector(".ac-directory");
      if (directory) {
        const search = directory.querySelector("#ac-search");
        const country = directory.querySelector("#ac-country");
        const cards = [...directory.querySelectorAll(".ac-person")];
        const fold = value => value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
        const filter = () => {
          const terms = fold(search.value).split(/\s+/);
          let count = 0;
          listedSpeakers().forEach((profile, index) => {
            const text = fold([profile.name,profile.full,profile.accreditationId,profile.city,profile.role,profile.full?"Misión Oratoria":"",...profile.specialties,...design().items.filter(x=>x.kind==="skill"&&design().assigned[profile.id]?.includes(x.id)).map(x=>x.title)].join(" "));
            const show = terms.every(term => text.includes(term)) && (!country.value || profile.city.split(", ").pop() === country.value);
            cards[index].hidden = !show;
            if (show) count++;
          });
          directory.querySelector("#ac-count").textContent = count === 1 ? "1 perfil" : count + " perfiles";
          directory.querySelector(".ac-empty").hidden = count > 0;
        };
        search.addEventListener("input",filter);
        country.addEventListener("change",filter);
        directory.querySelector("[data-ac-reset]").addEventListener("click", () => {
          search.value = country.value = "";
          filter();
          search.focus();
        });
        filter();
        document.querySelectorAll("[data-ac-review]").forEach(button => button.addEventListener("click", () => {
          if (!state.authenticated || state.role !== "admin") return;
          state.activeView = "admin";
          deskQuery=deskStatus="";state.adminTab = "reviews";
          render();
          window.scrollTo(0,0);
        }));
      }

    }

    function acDialog(title, className, content) {
      const dialog = document.createElement("dialog");
      dialog.className = "ac-dialog " + className;
      dialog.setAttribute("aria-label",title);
      dialog.innerHTML = `<div class="ac-scroll"><button autofocus class="ac-dismiss" type="button" aria-label="Cerrar">${acIcon("close",20)}</button>${content}</div>`;
      document.body.append(dialog);
      dialog.querySelector(".ac-dismiss").addEventListener("click", () => dialog.close());
      dialog.querySelectorAll("[data-ac-close]").forEach(el => el.addEventListener("click", () => dialog.close()));
      dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
      dialog.addEventListener("close", () => dialog.remove(), {once:true});
      dialog.showModal();
      return dialog;
    }

    function bookingButton(){
      return `<button type="button" class="conference"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 17a10 10 0 1 1 4 4l-6 1z"/><path stroke="none" fill="currentColor" d="M8 6c-4 3 5 14 9 11l1-2-4-2-1 1c-1-1-3-2-3-4l1-1-2-3Z"/></svg>Solicitar conferencia</button>`;
    }
    function bindBooking(parent,p){
      const trigger=parent.querySelector(".conference");
      if(!trigger)return;
      trigger.onclick=()=>{
        const bo=p.city?.endsWith("Bolivia");
        const dialog=acDialog("Solicitar conferencia","ac-form-dialog booking",`
          ${acRequestHeader("Solicitar conferencia",p.name,"Personaliza el mensaje para consultar disponibilidad y honorarios con Cioratoria.")}
          <form>
          <div class="ac-fields">
            <label>WhatsApp de Cioratoria<select class="ac-input" name="office">
              <option value="573132197682">Colombia · +57 313 219 7682</option><option value="59174283079" ${bo?"selected":""}>Bolivia · +591 742 83079</option>
            </select></label>
            <label>Tu nombre u organización<input class="ac-input" name="sender" maxlength="80" placeholder="Opcional"></label>
            <label>Evento o tema<input class="ac-input" name="eventName" maxlength="100" placeholder="Ej. Encuentro de liderazgo"></label>
            <div class="book-pair"><label>Fecha prevista<input class="ac-input" name="when" maxlength="60" placeholder="Por definir"></label>
            <label>Ciudad o modalidad<input class="ac-input" name="where" maxlength="75" placeholder="Ej. Bogotá o virtual"></label></div>
            <label>Mensaje para WhatsApp<textarea class="ac-input" name="message" rows="6" maxlength="1200" required></textarea></label>
            <button type="button" class="remake" hidden>Volver a generar con los datos del evento</button>
            <p>WhatsApp abrirá el mensaje listo para revisar y enviar.</p>
          </div>
          <div class="ac-form-actions"><button class="ac-btn ac-secondary" data-ac-close type="button">Cancelar</button><button class="ac-btn" type="submit">Abrir WhatsApp</button></div></form>`);
        const form=dialog.querySelector("form"),message=form.elements.message,reset=form.querySelector(".remake");
        function compose(){
          const data=new FormData(form),val=k=>data.get(k).trim();
          message.value=["¡Hola, Cioratoria!"+(val("sender")?" Soy "+val("sender")+".":""),"Me gustaría solicitar una conferencia con "+p.name+(p.accreditationId?" ("+p.accreditationId+")":"")+".",val("eventName")&&"Evento o tema: "+val("eventName"),val("when")&&"Fecha prevista: "+val("when"),val("where")&&"Lugar o modalidad: "+val("where"),"¿Podrían indicarme su disponibilidad, honorarios y los pasos para reservar? Muchas gracias."].filter(Boolean).join("\n");
          reset.hidden=true;message.setCustomValidity("");
        }
        compose();reset.onclick=compose;
        form.oninput=e=>{
          if(e.target===message){reset.hidden=false;message.setCustomValidity("")}
          else if(reset.hidden)compose();
        };
        form.onsubmit=e=>{
          e.preventDefault();
          if(!message.value.trim()){message.setCustomValidity("Escribe un mensaje.");message.reportValidity();return}
          window.open("https://wa.me/"+form.elements.office.value+"?text="+encodeURIComponent(message.value.trim()),"_blank","noopener,noreferrer");
        };
      };
    }

    function showDemoAccreditedProfile(profileId) {
      const profile = listedSpeakers().find(item => item.id === profileId);
      if (!profile) return;
      const visible = [...document.querySelectorAll(".ac-person:not([hidden]) [data-demo-speaker]")].map(btn => btn.dataset.demoSpeaker);
      const current = visible.indexOf(profileId);
      const names = ["Habilidades","Trayectoria","Acreditación"];
      const dialog = acDialog(profile.name, "ac-profile ac-" + tone(profile), `
        <div class="ac-id">
          ${cover(profile)}${acWaves(true)}${acPortrait(profile)}
          <div>
            <div class="ac-kicker">${profile.full ? "Miembro · "+profile.accreditationId : "Perfil acreditado · Muestra"}</div>
            <h2>${escapeHtml(profile.name)}</h2>
            <p>${escapeHtml(profile.role)}</p>
            <span class="ac-city">${flag(profile)}${escapeHtml(profile.city)}</span>
            ${bookingButton()}
          </div>
        </div>
        <div class="ac-tabs" role="tablist" aria-label="Secciones del perfil">${names.map((name,i) => `<button id="ac-tab-${i}" role="tab" aria-selected="${i===0}" aria-controls="ac-pane-${i}" tabindex="${i===0 ? 0 : -1}">${name}</button>`).join("")}</div>
        <div class="ac-panes">
          ${profile.full ? `<div id="ac-pane-0" role="tabpanel" aria-labelledby="ac-tab-0">${renderRatingPanel(profile.ratings,true)}${badgeShelf(profile.id)}</div><div id="ac-pane-1" role="tabpanel" aria-labelledby="ac-tab-1" hidden><h3>${profile.full}</h3><p>${profile.role} de Misión Oratoria. Junto con ${profile.id==="luz"?"José Luis Serrato Patiño":"Luz Mabel Escalera Delgado"} escribió el primer volumen de <em>Misión Oratoria, Viaje a otro mundo</em>.</p><h3>Temas que facilita</h3><div class="ac-topics">${profile.specialties.map(t=>`<span>${t}</span>`).join("")}</div><h3 style="margin-top:20px">Misión Oratoria</h3><p>Viaje a otro mundo · 7 sesiones · 20 horas</p><a class="ac-btn" target="_blank" href="mision-oratoria.pdf">Ver programa en PDF</a></div><div id="ac-pane-2" role="tabpanel" aria-labelledby="ac-tab-2" hidden><img class="credential-original" src="${profile.photo}" alt="Credencial de ${profile.name} · ${profile.accreditationId}"></div>` : `<div id="ac-pane-0" role="tabpanel" aria-labelledby="ac-tab-0">${renderRatingPanel(profile.ratings,true)}${badgeShelf(profile.id)}</div>
          <div id="ac-pane-1" role="tabpanel" aria-labelledby="ac-tab-1" tabindex="0" hidden>
            <h3>Semblanza</h3><p>${escapeHtml(profile.bio)}</p>
            <div class="ac-topics">${profile.specialties.map(topic => `<span>${escapeHtml(topic)}</span>`).join("")}</div>
            ${acMetrics(profile)}
            ${profile.highlights.length?"<h3>Eventos destacados</h3>":""}
            <ul class="ac-list">${profile.highlights.map(event => `<li>${acIcon("mic",18)}${escapeHtml(event)}</li>`).join("")}</ul>
          </div>
          <div id="ac-pane-2" role="tabpanel" aria-labelledby="ac-tab-2" tabindex="0" hidden>
            <div class="ac-credential">${acIcon("award",42)}<div><h3>Acreditación Cioratoria</h3><p>${escapeHtml(profile.accreditationId)} · ${escapeHtml(profile.accreditedAt)}</p></div></div>
            <h3>Revisión de la trayectoria</h3>
            <ul class="ac-list">${profile.validations.map(check => `<li>${acIcon("seal",19)}${escapeHtml(check)}</li>`).join("")}</ul>
            <p class="ac-note">${acIcon("info",16)}El código y los datos de esta acreditación son ficticios.</p>
          </div>
`}
        </div>
        ${visible.length > 1 ? `<div class="ac-browse"><span>Perfil ${current+1} de ${visible.length}</span><div>
          <button data-change="-1">${acIcon("back",16)} Anterior</button><button data-change="1">Siguiente ${acIcon("next",16)}</button></div></div>` : ""}`);
      const tabs = [...dialog.querySelectorAll('[role="tab"]')];
      const panels = [...dialog.querySelectorAll('[role="tabpanel"]')];
      function selectTab(index) {
        tabs.forEach((tab,i) => {
          tab.setAttribute("aria-selected",String(i === index));
          tab.tabIndex = i === index ? 0 : -1;
          panels[i].hidden = i !== index;
        });
        tabs[index].focus({preventScroll:true});
      }
      tabs.forEach((tab,i) => {
        tab.addEventListener("click", () => selectTab(i));
        tab.addEventListener("keydown", event => {
          const target = {ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[event.key];
          if (target !== undefined) { event.preventDefault(); selectTab(target); }
        });
      });
      dialog.querySelectorAll("[data-change]").forEach(btn => btn.addEventListener("click", () => {
        const next = (current + Number(btn.dataset.change) + visible.length) % visible.length;
        const section = tabs.findIndex(tab => tab.tabIndex === 0);
        dialog.close();
        dialog.remove();
        showDemoAccreditedProfile(visible[next]);
        if (section > 0) document.querySelector(".ac-profile #ac-tab-" + section)?.click();
      }));
      bindBooking(dialog,profile);bindAcRadar(dialog);
    }


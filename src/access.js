// El paquete público nunca carga el SDK. La compilación de laboratorio inyecta el adaptador.
const authLab=location.hostname==="127.0.0.1" && typeof createAuthLab==="function"?createAuthLab():null;
const requestReset=email=>authLab.requestReset(email);
function enterLab(user){
  account=user;schoolKey=demoKey+"-lab-"+user.uid;
  const courses=state.courses;
  state=loadState();
  if(!state.courses.some(c=>c.id==="practica"))state.courses.unshift(structuredClone(courses.find(c=>c.id==="practica")));
  if(!state.courses.some(c=>c.id===mission.id))state.courses.unshift(mission);
  if(!lastShared){
    state.profile.name=user.name||user.email.split("@")[0];
    state.profile.cell=storagePort.session.getItem("lab-cell-"+user.uid)||"";
    state.profile.bio=state.profile.topics=state.profile.events=state.profile.photo="";
  }
  loginMethod=user.method;state.authenticated=true;state.role=user.role;
  learnerTab="overview";state.adminTab="overview";
  state.activeView=user.role==="admin"?"admin":"home";
  saveState();
  if(pendingAcRequest&&user.role==="learner")return returnToAcRequest();
  render();
}
async function startLab(){
  try{
    const q=new URLSearchParams(location.search),code=q.get("oobCode"),mode=q.get("mode");
    if(code){
      history.replaceState(null,"",location.pathname);
      await authLab.logout();
      state.activeView="auth";render();
      if(mode==="verifyEmail"){await authLab.verifyEmail(code);toast("Correo verificado. Ya puedes ingresar.");return}
      if(mode==="resetPassword"){
        const d=acDialog("Restablecer contraseña","ac-form-dialog login-dialog",`<form><div class="ac-fields"><h2>Elige una nueva contraseña</h2><label>Nueva contraseña<input name="clave" type="password" autocomplete="new-password" required minlength="8" maxlength="128"></label><label>Confirma la contraseña<input name="repite" type="password" autocomplete="new-password" required minlength="8" maxlength="128"></label><p role="alert"></p><button class="ac-btn">Guardar contraseña</button></div></form>`);
        d.querySelector("form").onsubmit=async e=>{
          e.preventDefault();const form=e.target,msg=form.querySelector("[role=alert]"),btn=form.querySelector("button");
          if(form.clave.value!==form.repite.value){msg.textContent="Las contraseñas no coinciden.";return}
          btn.disabled=true;
          try{await authLab.reset(code,form.clave.value);d.close();toast("Contraseña actualizada. Vuelve a ingresar.")}
          catch{msg.textContent="El enlace no es válido o caducó. Solicita otro.";btn.disabled=false}
        };return;
      }
      throw Error("INVALID_ACTION");
    }
    const user=await authLab.restore();if(user)return enterLab(user);
  }catch{state.activeView="auth";render();toast("Vuelve a ingresar o solicita otro enlace.");return}
  render();
}
function forgotPassword(){
  const start=document.getElementById("auth-email")?.value.trim()||"";
  const dialog=acDialog("Recuperar contraseña","ac-form-dialog login-dialog",`<form><div class="ac-fields">
  <h2>Recupera tu contraseña</h2>
  <p>Escribe el correo con el que te registraste en Cioratoria. Abre el enlace que recibirás para elegir una nueva contraseña.</p>
  <label>Correo electrónico<input name="email" type="email" autocomplete="email" required maxlength="254" placeholder="nombre@ejemplo.com" value="${escapeHtml(start)}"></label>
  ${authLab?"":"<p role='status'>El envío de correos aún no está habilitado. Las cuentas locales de prueba no pueden recibir enlaces.</p>"}
  <div role="alert"></div><small>Si ingresas con Google, recupera el acceso desde tu cuenta de Google.</small></div>
  <div class="ac-form-actions"><button type="button" class="ac-btn ac-secondary" data-ac-close>Volver</button><button class="ac-btn" type="submit" ${authLab?"":"disabled"}>Enviar enlace</button></div></form>`);
  const form=dialog.querySelector("form"),btn=form.querySelector("[type=submit]"),err=form.querySelector("[role=alert]");
  form.onsubmit=async e=>{
    e.preventDefault();if(btn.disabled||!authLab)return;
    const email=form.elements.email.value.trim().toLowerCase();
    btn.disabled=true;btn.textContent="Enviando…";err.textContent="";
    try{
      await requestReset(email);if(!dialog.open)return;
      form.innerHTML=`<div class="ac-fields"><h2>Revisa tu correo</h2><p>Si existe una cuenta con ese correo, recibirás un enlace para restablecer la contraseña.</p><p>Busca también en correo no deseado. Si el enlace caducó, solicita uno nuevo.</p><button type="button" class="ac-btn">Volver a ingresar</button></div>`;
      form.querySelector("button").onclick=()=>{dialog.close();document.getElementById("auth-email").value=email;document.getElementById("auth-password").value=""};
    }catch{err.textContent="No se pudo solicitar el enlace. Inténtalo de nuevo en unos minutos.";btn.disabled=false;btn.textContent="Reintentar"}
  };
}

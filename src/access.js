    const firebaseWebKey="";
async function authRequest(action,data){
  if(!firebaseWebKey)throw Error("UNCONFIGURED");
  const res=await fetch("https://identitytoolkit.googleapis.com/v1/accounts:"+action+"?key="+encodeURIComponent(firebaseWebKey),{method:"POST",headers:{"Content-Type":"application/json","X-Firebase-Locale":"es"},body:JSON.stringify(data)});
  const result=await res.json();
  if(!res.ok)throw Error(result.error?.message||"NETWORK");
  return result;
}
async function requestReset(email){
  try{await authRequest("sendOobCode",{requestType:"PASSWORD_RESET",email})}
  catch(e){if(e.message!=="EMAIL_NOT_FOUND")throw e}
}
function forgotPassword(){
  const start=document.getElementById("auth-email")?.value.trim()||"";
  const dialog=acDialog("Recuperar contraseña","ac-form-dialog login-dialog",`<form><div class="ac-fields">
  <h2>Recupera tu contraseña</h2>
  <p>Escribe el correo con el que te registraste en Cioratoria. Abre el enlace que recibirás para elegir una nueva contraseña.</p>
  <label>Correo electrónico<input name="email" type="email" autocomplete="email" required maxlength="254" placeholder="nombre@ejemplo.com" value="${escapeHtml(start)}"></label>
  ${firebaseWebKey?"":"<p role='status'>El envío de correos aún no está habilitado. Las cuentas locales de prueba no pueden recibir enlaces.</p>"}
  <div role="alert"></div><small>Si ingresas con Google, recupera el acceso desde tu cuenta de Google.</small></div>
  <div class="ac-form-actions"><button type="button" class="ac-btn ac-secondary" data-ac-close>Volver</button><button class="ac-btn" type="submit" ${firebaseWebKey?"":"disabled"}>Enviar enlace</button></div></form>`);
  const form=dialog.querySelector("form"),btn=form.querySelector("[type=submit]"),err=form.querySelector("[role=alert]");
  form.onsubmit=async e=>{
    e.preventDefault();if(btn.disabled||!firebaseWebKey)return;
    const email=form.elements.email.value.trim().toLowerCase();
    btn.disabled=true;btn.textContent="Enviando…";err.textContent="";
    try{
      await requestReset(email);if(!dialog.open)return;
      form.innerHTML=`<div class="ac-fields"><h2>Revisa tu correo</h2><p>Si existe una cuenta con ese correo, recibirás un enlace para restablecer la contraseña.</p><p>Busca también en correo no deseado. Si el enlace caducó, solicita uno nuevo.</p><button type="button" class="ac-btn">Volver a ingresar</button></div>`;
      form.querySelector("button").onclick=()=>{dialog.close();document.getElementById("auth-email").value=email;document.getElementById("auth-password").value=""};
    }catch{err.textContent="No se pudo solicitar el enlace. Inténtalo de nuevo en unos minutos.";btn.disabled=false;btn.textContent="Reintentar"}
  };
}

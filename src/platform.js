const storagePort = Object.freeze({
  data: Object.freeze({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)}),
  session: Object.freeze({getItem:k=>sessionStorage.getItem(k),setItem:(k,v)=>sessionStorage.setItem(k,v),removeItem:k=>sessionStorage.removeItem(k)}),
  documents: Object.freeze({open:(...args)=>indexedDB.open(...args)})
});
function disabledPort(label,...operations){
  const methods=operations.map(name=>[name,async()=>{throw Error("INTEGRATION_DISABLED: "+label+"."+name)}]);
  return Object.freeze({label,enabled:false,...Object.fromEntries(methods)});
}
const connections=Object.freeze({
  database:disabledPort("Base de datos","query","save"),
  identity:disabledPort("Acceso externo","signIn","resetPassword","changePassword"),
  mail:disabledPort("Correo","sendResetLink","sendCertificate"),
  payments:disabledPort("Pagos en línea","createOrder","getStatus"),
  files:disabledPort("Archivos en la nube","upload","getSignedUrl"),
  alerts:disabledPort("Notificaciones externas","subscribe","notify")
});
function connectionSummary(){
  const services=[
    ['Cloud Firestore','Cursos, perfiles, foros y solicitudes'],
    ['Authentication','Correo, Google y permisos de acceso'],
    ['Cloud Storage','Fotos, entregas y documentos privados'],
    ['Cloud Functions','Aprobaciones y emisión de certificados'],
    ['Cloud Messaging','Avisos en dispositivos'],
    ['Firebase Hosting','Publicación futura del aula']
  ];
  return `<section class="ci-infra" aria-label="Estado de Firebase">
    <header><h2>Datos y conexiones</h2><strong>Modo local</strong></header>
    <p>Los datos se guardan en este navegador. Firebase está sin conectar y no se han transferido datos.</p>
    <details><summary>Acceso y permisos · Firebase Authentication</summary>
      <div class="ci-services"><div><b>Correo y contraseña</b><span>Registro, verificación de correo y recuperación mediante enlace.</span></div>
      <div><b>Cuenta de Google</b><span>En el aula pública se conserva el selector de perfiles de prueba.</span></div>
      <div><b>Roles</b><span>En Firebase, cada cuenta comienza como estudiante. Solo el servidor podrá otorgar permisos de administración.</span></div></div>
      <p>Pruebas locales. No se crean cuentas en la nube ni se envían correos.</p></details>
    <details><summary>Ver arquitectura de Firebase</summary>
    <div class="ci-services">${services.map(([name,info])=>`<div><b>${name}</b><span>${info}</span></div>`).join('')}</div>
    <p>Servicios previstos para próximas fases. No se envían correos ni se realizan cobros.</p></details>
  </section>`;
}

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
  return '<section class="desk-box"><h2>Datos y conexiones</h2><p>Los cambios se guardan en este navegador. No se sincronizan entre dispositivos.</p><div class="lab-pair">'+Object.values(connections).map(c=>'<div style="padding:12px;background:#f2f7ff;border-radius:10px">'+c.label+' · <strong>Sin conectar</strong></div>').join("")+'</div></section>';
}

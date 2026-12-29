// Contratos de documentos, sin SDK ni credenciales. Se usan IDs de Firebase Auth.
const paths={
 account:'usuarios/:uid', notice:'usuarios/:uid/avisos/:id', profile:'perfiles/:uid',
 speaker:'directorio/:id', distinction:'distinciones/:id', score:'calificaciones/:id',
 course:'cursos/:curso', lesson:'cursos/:curso/lecciones/:id', task:'cursos/:curso/actividades/:id',
 enrollment:'cursos/:curso/inscripciones/:uid', topic:'cursos/:curso/temas/:tema',
 reply:'cursos/:curso/temas/:tema/respuestas/:id', submission:'entregas/:id',
 progress:'progreso/:id', assessment:'evaluacionesPrivadas/:id',
 application:'solicitudes/:solicitud', requirement:'solicitudes/:solicitud/requisitos/:tipo',
 payment:'pagos/:id', identity:'identidades/:id', certificate:'certificados/:id',
 verification:'verificar/:codigo',event:'eventos/:evento',attendance:'eventos/:evento/asistentes/:uid',
 audit:'auditoria/:id', settings:'configuracion/:id'
};
const requirements=['identidad','pago','hojaDeVida','experiencia'];
function pathFor(kind,params={}){
 if(!Object.hasOwn(paths,kind))throw Error('Colección desconocida');
 return paths[kind].replace(/:([a-zA-Z]+)/g,(_,key)=>{
  const id=params[key];
  if(typeof id!=='string'|| !/^[a-zA-Z0-9_-]{1,128}$/.test(id)||/^__.*__$/.test(id)
     ||(key==='tipo'&&!requirements.includes(id)))throw Error('Identificador inválido: '+key);
  return id;
 });
}
// Solo para el futuro servidor. Leer documentos autorizados dentro de la misma transacción.
function canApprove(checks){
 return requirements.every(k=>checks[k]?.estado==='confirmado' && !!checks[k].revisor);
}
function canIssue({activo,identidad,pago,requierePago,lecciones,completadas,obligatorias,aprobadas}){
 return activo===true && identidad===true && (requierePago===false||pago===true)
  && lecciones.length>0 && lecciones.every(id=>completadas.includes(id))
  && obligatorias.every(id=>aprobadas.includes(id));
}
function publicSpeaker(profile,record){
 if(!profile.publicar||record.estado!=='acreditado')return null;
 return {nombre:profile.nombre,codigo:record.codigo,visible:true};
}
module.exports={pathFor,canApprove,canIssue,publicSpeaker,paths,requirements};
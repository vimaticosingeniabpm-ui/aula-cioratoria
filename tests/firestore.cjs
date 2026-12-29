// Exclusivamente el emulador en loopback con datos sintéticos.
const assert=require('node:assert/strict');
const project='demo-cioratoria';
const root='http://127.0.0.1:8188/v1/projects/'+project+'/databases/(default)/documents/';
const enc=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
const mock=uid=>enc({alg:'none',typ:'JWT'})+'.'+enc({sub:uid,user_id:uid,aud:project,iss:'https://securetoken.google.com/'+project,admin:uid==='equipo',email_verified:uid!=='sinverificar',iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+3600,firebase:{sign_in_provider:'password'}})+'.';
let count=0;
async function test(uid,path,expected,data){
 const headers={'Content-Type':'application/json'};
 if(uid)headers.Authorization='Bearer '+(uid==='seed'?'owner':mock(uid));
 const fields=data&&Object.fromEntries(Object.entries(data).map(([k,v])=>[k,typeof v==='boolean'?{booleanValue:v}:{stringValue:v}]));
 const r=await fetch(root+path,{headers,method:data?'PATCH':'GET',body:data?JSON.stringify({fields}):undefined,redirect:'error'});
 const result=await r.text();
 assert.equal(r.status,expected,[uid,path,result.slice(0,160)].join(' '));count++;
}
(async()=>{
 for(const id of ['ana','luz','equipo','suspendido','sinverificar'])await test('seed','usuarios/'+id,200,{activo:id!=='suspendido'});
 for(const [path,data] of Object.entries({
 'cursos/oratoria':{publicado:true},'cursos/oratoria/inscripciones/ana':{estado:'activa'},
 'cursos/oratoria/lecciones/1':{titulo:'Práctica'},'cursos/oratoria/temas/1':{texto:'Foro'},
 'solicitudes/1':{uid:'ana'},'solicitudes/1/requisitos/pago':{estado:'pendiente'},
 'directorio/1':{visible:true},'directorio/2':{visible:false},'pagos/1':{uid:'ana'},
 'usuarios/ana/avisos/1':{leido:false},'verificar/test':{vigente:true}
 }))await test('seed',path,200,data);
 for(const p of ['cursos/oratoria','directorio/1','verificar/test'])await test('',p,200);
 for(const p of ['usuarios/ana','solicitudes/1','solicitudes/1/requisitos/pago','pagos/1','cursos/oratoria/lecciones/1','cursos/oratoria/temas/1']){
  for(const u of ['','luz','sinverificar','suspendido'])await test(u,p,403);
  for(const u of ['ana','equipo'])await test(u,p,200);
 }
 await test('','directorio/2',403);
 await test('','verificar',403);
 await test('ana','usuarios/ana',403,{admin:true});
 await test('equipo','pagos/1',403,{estado:'confirmado'});
 await test('ana','usuarios/ana/avisos/1',200,{leido:true});
 await test('ana','usuarios/ana/avisos/1',403,{texto:'alterado'});
 const perfil={nombre:'Ana',semblanza:'',temas:'',trayectoria:'',publicar:false};
 await test('ana','perfiles/ana',200,perfil);
 await test('ana','perfiles/ana',403,{...perfil,acreditado:true});
 await test('luz','perfiles/ana',403,perfil);
 for(const [uid,author,expected] of [['ana','ana',200],['ana','luz',403],['luz','luz',403],['equipo','equipo',200]]){
  const name='projects/'+project+'/databases/(default)/documents/cursos/oratoria/temas/'+crypto.randomUUID();
  const r=await fetch(root.slice(0,-1)+':commit',{method:'POST',headers:{Authorization:'Bearer '+mock(uid),'Content-Type':'application/json'},body:JSON.stringify({writes:[{update:{name,fields:{uid:{stringValue:author},titulo:{stringValue:'Pregunta'},texto:{stringValue:'Contenido'}}},updateTransforms:[{fieldPath:'creado',setToServerValue:'REQUEST_TIME'}]}]}),redirect:'error'});
  assert.equal(r.status,expected,await r.text());count++;
 }
 console.log(count,'comprobaciones OK');
})()
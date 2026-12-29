const assert=require('node:assert/strict');
const {pathFor,canApprove,canIssue,publicSpeaker,paths,requirements}=require('../firebase/model.cjs');
for(const name of Object.keys(paths)){
 const p=pathFor(name,{uid:'a',id:'b',curso:'c',tema:'d',solicitud:'e',tipo:'pago',codigo:'f',evento:'g'});
 assert.equal(p.split('/').length%2,0);
}
assert.throws(()=>pathFor('account',{uid:'a/b'}));
assert.throws(()=>pathFor('requirement',{solicitud:'x',tipo:'otro'}));
const checks={};
for(const key of requirements){
 assert.equal(canApprove(checks),false);
 checks[key]={estado:'confirmado',revisor:'admin'};
}
assert.ok(canApprove(checks));
const valid={activo:true,identidad:true,requierePago:true,pago:true,lecciones:['1'],completadas:['1'],obligatorias:['a'],aprobadas:['a']};
assert.ok(canIssue(valid));
for(const field of ['activo','identidad','pago','completadas','aprobadas','lecciones']){
 assert.equal(canIssue({...valid,[field]:Array.isArray(valid[field])?[]:false}),false);
}
const profile={nombre:'A',telefono:'privado',publicar:true},record={estado:'acreditado',codigo:'CI'};
assert.deepEqual(publicSpeaker(profile,record),{nombre:'A',codigo:'CI',visible:true});
assert.equal(publicSpeaker({...profile,publicar:false},record),null);
console.log(Object.keys(paths).length,'rutas y reglas de negocio OK');
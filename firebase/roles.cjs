// Herramienta de consola local. No hay endpoint de asignación de roles.
const {initializeApp}=require('firebase-admin/app');
const {getAuth}=require('firebase-admin/auth');
process.env.FIREBASE_AUTH_EMULATOR_HOST='127.0.0.1:9198';
const auth=getAuth(initializeApp({projectId:'demo-cioratoria'}));
async function assign(uid,role){
 if(!uid||!['learner','admin','suspended'].includes(role))throw Error('Usa UID y learner, admin o suspended');
 const user=await auth.getUser(uid);
 if(!user.emailVerified && role==='admin')throw Error('Verifica el correo primero');
 await auth.setCustomUserClaims(uid,{...user.customClaims,admin:role==='admin',suspended:role==='suspended'});
 await auth.updateUser(uid,{disabled:role==='suspended'});
 await auth.revokeRefreshTokens(uid);
}
if(require.main===module)assign(...process.argv.slice(2)).then(()=>console.log('Rol local actualizado. Vuelve a iniciar sesión.'));
module.exports={assign};
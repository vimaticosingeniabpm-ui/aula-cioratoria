// Entrada exclusiva de emulación. No se importa desde GitHub Pages.
import {initializeApp} from 'firebase/app';
import {initializeAuth,connectAuthEmulator,browserSessionPersistence,browserPopupRedirectResolver,
  createUserWithEmailAndPassword,updateProfile,sendEmailVerification,signOut,
  signInWithEmailAndPassword,GoogleAuthProvider,signInWithPopup,signInWithCredential,sendPasswordResetEmail,
  verifyPasswordResetCode,confirmPasswordReset,applyActionCode,EmailAuthProvider,
  reauthenticateWithCredential,updatePassword,getIdTokenResult} from 'firebase/auth';

export function createLocalAuth(testGoogle){
 const app=initializeApp({projectId:'demo-cioratoria',apiKey:'demo-key',authDomain:'localhost',appId:'demo-cioratoria'});
 const auth=initializeAuth(app,{persistence:browserSessionPersistence,popupRedirectResolver:browserPopupRedirectResolver});
 connectAuthEmulator(auth,'http://127.0.0.1:9198',{disableWarnings:true});
 const logout=()=>signOut(auth);
 const validate=p=>{if(typeof p!=='string'||p.length<8||p.length>128||!p.trim())throw Error('PASSWORD_POLICY')};
 async function session(user){
  try{
   await user.reload();
   const {claims,signInProvider}=await getIdTokenResult(user,true);
   if(!user.emailVerified||claims.email_verified!==true)throw Error('VERIFY_EMAIL');
   if(claims.suspended===true)throw Error('SUSPENDED');
   return {uid:user.uid,email:user.email,name:user.displayName,role:claims.admin===true?'admin':'learner',method:signInProvider==='google.com'?'google':'email'};
  }catch(e){await logout();throw e}
 }
 return Object.freeze({
  async register(email,password,name){
   validate(password);
   if(!name.trim()||name.length>100)throw Error('NAME');
   const {user}=await createUserWithEmailAndPassword(auth,email,password);
   try{await updateProfile(user,{displayName:name.trim()});await sendEmailVerification(user);return user.uid}
   finally{await logout()}
  },
  async login(email,password){return session((await signInWithEmailAndPassword(auth,email,password)).user)},
  async google(){
   const result=testGoogle
    ?await signInWithCredential(auth,GoogleAuthProvider.credential(JSON.stringify({sub:testGoogle,email:testGoogle,email_verified:true,name:'Invitado local'})))
    :await signInWithPopup(auth,new GoogleAuthProvider());
   return session(result.user);
  },
  async restore(){await auth.authStateReady();return auth.currentUser?session(auth.currentUser):null},
  async requestReset(email){
   try{await sendPasswordResetEmail(auth,email)}catch(e){if(e.code!=='auth/user-not-found')throw e}
  },
  verifyEmail:code=>applyActionCode(auth,code),
  async reset(code,password){validate(password);await verifyPasswordResetCode(auth,code);await confirmPasswordReset(auth,code,password);await logout()},
  async change(previous,password){
   validate(password);
   const u=auth.currentUser;
   if(!u)throw Error('NO_SESSION');
   await reauthenticateWithCredential(u,EmailAuthProvider.credential(u.email,previous));
   await updatePassword(u,password)
  },logout
 });
}
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),{buildSync}=require('esbuild');
const {assign}=require('../firebase/roles.cjs');
const base=path.resolve(__dirname,'..');
const bundle=buildSync({entryPoints:[path.join(base,'firebase/auth.mjs')],bundle:true,write:false,globalName:'Lab',nodePaths:(process.env.NODE_PATH||'').split(path.delimiter)}).outputFiles[0].text;
const origin='http://127.0.0.1:9198/';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.EDGE_PATH||undefined});
 try{
 const ctx=await b.newContext(),p=await ctx.newPage();p.setDefaultTimeout(5000);
 await ctx.route('**/*',r=>{
   const url=new URL(r.request().url());
   if(url.origin+'/'===origin && /^\/(identitytoolkit|securetoken|emulator|__\/|www\.googleapis)/.test(url.pathname))return r.continue();
   if(url.origin+'/'!==origin)return r.abort();
   const file=url.pathname.slice(1)||'index.html';
   if(file==='aula.js')return r.fulfill({contentType:'text/javascript',body:bundle+'\nconst createAuthLab=()=>Lab.createLocalAuth("google'+Date.now()+'@example.invalid");\n'+fs.readFileSync(path.join(base,file),'utf8')});
   if(!/^(index\.html|styles\/[a-z]+\.css|[\w-]+\.(png|jpg))$/.test(file))return r.abort();
   return r.fulfill({path:path.join(base,file)});
 });
 p.on('pageerror',e=>console.log('ERROR',e.message));
 const email='alumno'+Date.now()+'@example.invalid',pass='Clave-local-912',next='Cambio-local-912';
 const access=()=>p.evaluate(()=>{state.activeView='auth';render()});
 const login=async password=>{await access();await p.fill('#auth-email',email);await p.fill('#auth-password',password);await p.click('#auth-submit')};
 const code=async type=>{
   const {oobCodes}=await (await fetch('http://127.0.0.1:9198/emulator/v1/projects/demo-cioratoria/oobCodes')).json();
   return oobCodes.find(c=>c.email===email&&c.requestType===type).oobCode;
 };
 await p.goto(origin);await p.waitForSelector('main');await access();
 await p.click('[data-auth-mode=register]');await p.fill('#auth-name','Persona de prueba');await p.fill('[name=cell]','+57 300 123 4567');
 await p.fill('#auth-email',email);await p.fill('#auth-password',pass);await p.click('#auth-submit');
 await p.waitForFunction(()=>document.querySelector('.login-warning')?.textContent.includes('enlace'));
 await login(pass);await p.waitForFunction(()=>document.querySelector('.login-warning')?.textContent.includes('Verifica'));
 assert.equal(await p.evaluate(()=>state.authenticated),false);
 await p.goto(origin+'?mode=verifyEmail&oobCode='+await code('VERIFY_EMAIL'));
 await p.getByText('Correo verificado.',{exact:false}).first().waitFor();
 await login(pass);await p.waitForSelector('.account-out');
 const uid=await p.evaluate(()=>account.uid);
 assert.equal(await p.evaluate(()=>state.role),'learner');
 console.log('OK registro, verificación e ingreso');
 await p.evaluate(([a,b])=>authLab.change(a,b),[pass,next]);
 await p.click('.account-out');await p.waitForSelector('main');await access();
 await p.fill('#auth-email',email);await p.click('.auth-forgot');await p.click('dialog button[type=submit]');
 await p.getByText('Revisa tu correo',{exact:true}).waitFor();
 const reset=await code('PASSWORD_RESET');
 await p.goto(origin+'?mode=resetPassword&oobCode='+reset);
 await p.fill('[name=clave]',pass);await p.fill('[name=repite]',pass);await p.click('dialog form button');
 await p.waitForSelector('dialog[open]',{state:'hidden'});
 assert.ok(await p.evaluate(code=>authLab.reset(code,'NuevaClave99').then(()=>false,()=>true),reset));
 console.log('OK cambio, recuperación y bloqueo de reutilización');
 await assign(uid,'admin');await login(pass);await p.waitForSelector('.account-out');
 assert.equal(await p.evaluate(()=>state.role),'admin');
 await assign(uid,'learner');await p.reload();await p.waitForSelector('main');
 if(!await p.evaluate(()=>state.authenticated))await login(pass);
 await p.waitForSelector('.account-out');assert.equal(await p.evaluate(()=>state.role),'learner');
 await assign(uid,'suspended');await p.reload();await p.waitForSelector('main');assert.equal(await p.evaluate(()=>state.authenticated),false);
 console.log('OK administración, retiro de permisos y suspensión');
 await access();
 await p.click('[data-action=google-auth]');await p.waitForSelector('.account-out');
 assert.deepEqual(await p.evaluate(()=>[loginMethod,state.role]),['google','learner']);
 console.log('OK proveedor Google con identidad sintética');
 }finally{await b.close()}
})()
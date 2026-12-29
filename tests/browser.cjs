// Node + Playwright. Ejecutar desde la raíz con node tests/browser.cjs
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=process.argv[2]||require('url').pathToFileURL(require('path').resolve(__dirname,'../index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.EDGE_PATH||undefined});
 try{
  for(const width of [1366,390,320]){
   const mobile=width<600;
   const p=await browser.newPage({viewport:{width,height:850},isMobile:mobile,hasTouch:mobile});
   p.setDefaultTimeout(4000);
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
   const click=selector=>p.locator(selector).first()[mobile?'tap':'click']();
   await p.goto(url);
   for(const role of ['learner','admin']){
    await p.evaluate(()=>{state.activeView='auth';render()});
    await click('[data-action=google-auth]');
    await click('[data-google-role='+role+']');
    assert.equal(await p.evaluate(()=>state.authenticated&&state.role),role);
    if(role==='learner'){
     await p.evaluate(()=>{activeCourseId='practica';state.activeView='courseDetail';render()});
     for(const tab of ['lessons','work','forum']){
      await click('[data-section='+tab+']');
      await p.reload();
      assert.equal(await p.locator('.room-tabs [aria-pressed=true]').getAttribute('data-section'),tab);
     }
     await p.evaluate(()=>saveState());
     assert.equal(await p.evaluate(()=>['loginMethod','account','role','roomSection'].some(k=>k in JSON.parse(localStorage.getItem(schoolKey)))),false);
    }else{
     for(const tab of ['overview','users','courses','grading','forums','certificates','reviews','scores','studio','agenda','dimensions']){
      await p.evaluate(t=>goDesk(t),tab);
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,tab);
     }
    }
    await click('.account-out');
    await p.reload();
    assert.equal(await p.evaluate(()=>state.authenticated),false);
   }
   assert.deepEqual(errors,[]);
   console.log('OK',width);
   await p.close();
  }
 }finally{await browser.close()}
})()

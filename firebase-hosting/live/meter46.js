(()=>{
let engine
function mount(input,after){
 if(!input||!after)return
 const box=document.createElement('div')
 box.className='meter46'
 box.innerHTML='<div class="rank46" aria-live="polite"><strong>Fortaleza estimada</strong><output>Sin evaluar</output></div><div class="bars46" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="tip46"></div>'
 after.after(box)
 box.id='meter-'+(input.id||input.name)
 input.setAttribute('aria-describedby',[(input.getAttribute('aria-describedby')||'').replace(/meter-\S+/g,''),box.id].join(' ').trim())
 const label=box.querySelector('output'),tip=box.querySelector('.tip46')
 let seq=0
 function paint(n,txt,help){
 label.textContent=txt;tip.textContent=help
 box.dataset.level=n
 box.querySelectorAll('i').forEach((x,i)=>x.classList.toggle('lit',i<n))
 }
 async function update(){
 const id=++seq,len=input.value.length;if(box.hidden)return
 if(!len)return paint(0,'Sin evaluar','Usa entre 8 y 128 caracteres. Te recomendamos al menos 16 y una clave única para Cioratoria.')
 if(len<8||!input.value.trim())return paint(1,'Muy débil','Necesitas al menos 8 caracteres. Prueba con varias palabras que no tengan relación entre sí.')
 try{
 engine??=import('/estimate46.js')
 const {score}=await engine
 if(id!==seq||!input.isConnected)return
 const n=Math.max(1,Math.min(score(input.value),len<12?2:len<16?3:4))
 paint(n,['','Muy débil','Débil','Aceptable','Fuerte'][n],n<3?'Evita nombres, fechas y secuencias. Añade palabras que no estén relacionadas.':len<16?'Alárgala hasta 16 caracteres o más para reforzarla.':n===3?'Añade otra palabra poco predecible.':'No la reutilices en otras cuentas. Puedes guardarla en un gestor de contraseñas.')
 }catch{engine=null;paint(0,'No disponible','Usa una contraseña única de al menos 16 caracteres.')}
 }
 box.refresh46=update;input.addEventListener('input',update)
 input.addEventListener('focus',update)
 update()
}
function scan(){
 const reg=document.querySelector('[data-auth-mode="register"][aria-selected="true"]')
 const field=document.querySelector('#auth-password')
 if(field){
 const old=document.getElementById('meter-auth-password')
 if(old){const was=old.hidden;old.hidden=!reg;if(reg&&was)old.refresh46()}
 else if(reg)mount(field,field.closest('.auth-input-wrap'))
 }
 for(const inp of document.querySelectorAll('#fresh45,dialog input[name=fresh]')){
 const anchor=inp.id==='fresh45'?inp.closest('.input44'):inp.closest('label')
 if(anchor&&!anchor.nextElementSibling?.classList.contains('meter46')){
 if(anchor.nextElementSibling?.matches('#rules45,small'))anchor.nextElementSibling.hidden=true
 mount(inp,anchor)
 }
 }
}
new MutationObserver(ms=>{if(ms.some(m=>m.type==='attributes'||Array.from(m.addedNodes).some(n=>n.nodeType===1&&(n.matches('input,.auth-panel,dialog')||n.querySelector('input')))))scan()}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-selected']})
scan()
})()
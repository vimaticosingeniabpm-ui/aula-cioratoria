window.CIPhotos=(()=>{
const staged=new Map(),cache=new Map(),id=x=>/^foto:[a-f0-9-]{36}$/.test(x)
const valid=x=>/^(https:\/\/[^\s"'()]+|\/assets\/[\w./%-]+)$/i.test(x)
const el=(tag,cls='',text='')=>{const x=document.createElement(tag);x.className=cls;x.textContent=text;return x}
const btn=(text,label=text)=>{const b=el('button','',text);b.type='button';b.title=label;b.setAttribute('aria-label',label);return b}
async function show(img,src,priv=false,after){
 img.dataset.target=src
 img.removeAttribute('src')
 if(!src)return
 try{
 let url=src
 if(id(src)){
 const key=(priv?'equipo/':'marca/')+src.slice(5)
 if(!staged.has(src)&&!cache.has(key))cache.set(key,CIPhotos.read((priv?'equipo/':'marca/')+'foto-'+src.slice(5)).then(x=>{if(!x?.data)throw Error();return x.data}).catch(e=>{cache.delete(key);throw e}))
 url=staged.get(src)||await cache.get(key)
 }else if(!valid(src))return
 if(img.dataset.target===src){img.src=url;after?.(url)}
 }catch{if(img.dataset.target===src)img.alt='Foto no disponible'}
}
async function optimize(file){
 if(!file.size||file.size>32*1024*1024||/svg/i.test(file.type))throw Error('Selecciona una foto de hasta 32 MB.')
 const img=new Image(),url=URL.createObjectURL(file)
 try{
 img.src=url;await img.decode()
 const c=document.createElement('canvas'),ctx=c.getContext('2d',{alpha:false})
 for(const n of [1600,1280,1024,800,600]){
 const scale=Math.min(1,n/Math.max(img.naturalWidth,img.naturalHeight))
 c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale))
 ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,c.width,c.height)
 for(const quality of [.85,.72,.58]){
 const data=c.toDataURL('image/jpeg',quality)
 if(data.startsWith('data:image/jpeg')&&data.length<=190000)return data
 }
 }
 throw Error()
 }finally{URL.revokeObjectURL(url)}
}
function editor(root,item={}){
 const priv=item.visible===false||item.forStudents===false||!!item.cancelled
 const photos=structuredClone(item.photos||[]),created=new Set(),remaining=()=>20-photos.filter(p=>id(p.src)).length
 let cover=item.cover||'',busy=false,drag=-1
 root.classList.add('ph16')
 root.innerHTML='<div class="ph-cover"><img alt="Portada"><div><b>Portada del evento</b><p></p></div></div><div class="ph-tools"><input type="file" accept="image/*" multiple hidden><button type="button">＋ Subir fotos</button><button type="button">Añadir enlace</button></div><p class="ph-info">Hasta 20 fotos del dispositivo por evento, además de las enlazadas. Elige una portada y usa las flechas para ordenar la galería.</p><div role="status" aria-live="polite"></div><div class="ph-grid"></div>'
 const thumb=root.querySelector('img'),grid=root.querySelector('.ph-grid'),status=root.querySelector('[role=status]'),file=root.querySelector('input')
 const [upload,link]=root.querySelectorAll('.ph-tools button'),form=root.closest('form')
 file.style.display='none'
 upload.onclick=()=>file.click()
 link.onclick=()=>{const url=prompt('Dirección HTTPS de la imagen');if(!url)return;if(!valid(url.trim()))return alert('Revisa el enlace HTTPS de la imagen.');photos.push({src:url.trim(),caption:'',alt:''});if(!cover)cover=url.trim();draw()}
 function move(i,j){
 if(j<0||j>=photos.length||busy)return
 photos.splice(j,0,photos.splice(i,1)[0]);draw()
 grid.children[j].focus();status.textContent='Foto en la posición '+(j+1)+' de '+photos.length
 }
 function draw(){
 grid.replaceChildren();thumb.hidden=!cover
 const heading=root.closest('details')?.querySelector('summary')
 if(heading)heading.textContent='Portada y galería · '+photos.length+(photos.length===1?' foto':' fotos')
 if(cover)show(thumb,cover,priv)
 root.querySelector('.ph-cover p').textContent=cover?'Se mostrará en la tarjeta del evento.':'La primera foto será la portada hasta que elijas otra.'
 upload.disabled=busy||remaining()<=0;link.disabled=busy
 photos.forEach((p,i)=>{
 const box=el('article',p.src===cover?'ph-chosen':''),pic=el('img'),bar=el('div','ph-bar'),num=el('span','ph-num',String(i+1)),pick=btn(p.src===cover?'✓ Portada':'Usar de portada'),up=btn('←','Mover antes'),down=btn('→','Mover después'),remove=btn('Quitar','Quitar foto '+(i+1))
 box.tabIndex=-1;box.draggable=true;pic.draggable=false;pic.alt=p.alt||'Foto '+(i+1);show(pic,p.src,priv)
 pick.setAttribute('aria-pressed',String(p.src===cover));pick.onclick=()=>{cover=p.src;draw();status.textContent='Portada seleccionada. Guarda los cambios para aplicarla.'}
 up.disabled=i===0;down.disabled=i===photos.length-1;up.onclick=()=>move(i,i-1);down.onclick=()=>move(i,i+1)
 box.ondragstart=e=>{drag=i;e.dataTransfer.setData('text/plain',String(i))};box.ondragover=e=>{if(drag>=0)e.preventDefault()};box.ondrop=e=>{e.preventDefault();if(drag>=0)move(drag,i);drag=-1};box.ondragend=()=>{drag=-1}
 remove.onclick=()=>{photos.splice(i,1);if(cover===p.src)cover=photos[0]?.src||'';draw()}
 bar.append(up,down,remove);box.append(pic,num,pick,bar)
 const details=el('details');details.append(el('summary','','Descripción'))
 for(const [k,label] of [['caption','Pie de foto'],['alt','Texto alternativo']]){
 const input=el('input'),l=el('label','',label);input.value=p[k]||'';input.maxLength=500;input.oninput=()=>p[k]=input.value;l.append(input);details.append(l)
 }
 box.append(details);grid.append(box)
 })
 }
 file.onchange=async()=>{
 const files=[...file.files];file.value='';if(!files.length||busy)return
 if(files.length>remaining()){status.textContent='Puedes añadir '+remaining()+' fotos más.';return}
 busy=true;upload.disabled=link.disabled=true;grid.inert=true
 const errors=[]
 try{for(const [i,f] of files.entries()){
 status.textContent='Preparando foto '+(i+1)+' de '+files.length+'…'
 try{
 const data=await optimize(f);if(!root.isConnected)return
 const src='foto:'+crypto.randomUUID();created.add(src);staged.set(src,data);photos.push({src,caption:'',alt:''});if(!cover)cover=src
 }catch{errors.push(f.name)}
 }}finally{busy=false;grid.inert=false;draw();status.textContent=errors.length?'No se pudieron abrir '+errors.join(', ')+'. Usa JPG, PNG o WebP de hasta 32 MB.':photos.length+' fotos preparadas. Guarda los cambios para conservarlas.'}
 }
 let keep=false
 root.closest('dialog')?.addEventListener('close',()=>{for(const key of created)if(!keep||!photos.some(p=>p.src===key))staged.delete(key)},{once:true})
 draw()
 return ()=>{if(busy){alert('Espera a que termine la preparación de las fotos.');return null}keep=true;return {photos:structuredClone(photos),cover}}
}
function preview(root,item,priv=false){
 const pics=item.photos||[],cover=item.cover||pics[0]?.src
 if(!cover)return
 root.className='ph-view';const img=el('img');img.alt=item.title;show(img,cover,priv);root.append(img)
 if(pics.length){
 const open=btn('Ver galería · '+pics.length)
 open.onclick=()=>{
 const d=el('dialog','ph-light'),main=el('img'),label=el('p'),prev=btn('←','Foto anterior'),next=btn('→','Foto siguiente'),close=btn('Cerrar'),bar=el('div')
 let i=0
 function update(n){i=(n+pics.length)%pics.length;const p=pics[i];main.alt=p.alt||item.title;label.textContent=(i+1)+' / '+pics.length+(p.caption?' · '+p.caption:'');show(main,p.src,priv)}
 prev.onclick=()=>update(i-1);next.onclick=()=>update(i+1);close.onclick=()=>d.close()
 d.onkeydown=e=>{if(e.key==='ArrowLeft')prev.click();if(e.key==='ArrowRight')next.click()}
 d.onclose=()=>d.remove();bar.append(prev,close,next);d.append(main,label,bar);document.body.append(d);update(0);d.showModal()
 }
 root.append(open)
 }
}
return {staged,editor,show,preview,id}
})()
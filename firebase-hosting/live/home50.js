(async()=>{
 const card=document.querySelector('.home-program-grid .home-program')
 if(!card)return
 const courses=[]
 let token=''
 do{
 const r=await fetch('https://firestore.googleapis.com/v1/projects/cioratoria-aula/databases/(default)/documents/catalogo?pageSize=100&pageToken='+encodeURIComponent(token),{cache:'no-store'})
 if(!r.ok)return
 const page=await r.json()
 for(const d of page.documents||[]){
 const c=JSON.parse(d.fields.json.stringValue)
 if(c.offer?.channel==='home')courses.push(c)
 }
 token=page.nextPageToken
 }while(token)
 const c=courses.sort((a,b)=>b.offer.featured-a.offer.featured)[0]
 if(!c)return
 const img=card.querySelector('img'),o=c.offer
 const cover=['mission37.png','formacion-taller-640.webp','practica-ensayo-640.webp'].includes(o.cover)?o.cover:'formacion-taller-640.webp'
 img.referrerPolicy='no-referrer';img.onerror=()=>{img.onerror=null;img.src='/assets/'+cover}
 img.src=/^https:\/\//i.test(o.image)?o.image:'/assets/'+cover
 img.style.objectPosition='center'
 card.querySelector('h3').textContent=c.title
 card.querySelector('h3+p').textContent=c.description.length>205?c.description.slice(0,202).replace(/\s+\S*$/,'')+'…':c.description
 card.href='/cursos/#oferta-'+encodeURIComponent(c.id)
 card.querySelector('span').textContent='Conocer el curso'
})().catch(()=>{})
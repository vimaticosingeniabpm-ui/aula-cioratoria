(async()=>{
 const card=document.querySelector('#destacado84')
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
 const o=c.offer,view=card.cloneNode(true),get=s=>view.querySelector(s),img=get('img')
 const cover=['mission37.png','formacion-taller-640.webp','practica-ensayo-640.webp'].includes(o.cover)?o.cover:'formacion-taller-640.webp'
 img.referrerPolicy='no-referrer';img.onerror=()=>{img.onerror=null;img.src='/assets/'+cover}
 img.src=/^https:\/\//i.test(o.image)?o.image:'/assets/'+cover
 get('h3').textContent=c.title
 get('strong').textContent=o.subtitle||''
 get('strong+p').textContent=c.description
 const facts=[o.hours&&o.hours+' horas',c.lessons?.length&&c.lessons.length+(c.lessons.length===1?' lección':' lecciones'),o.mode,c.paid?(o.price?o.currency+' '+Number(o.price).toLocaleString('es-CO'):'Consultar precio'):'Gratuito',c.approval&&'Con aprobación']
 get('.facts84').replaceChildren(...facts.filter(Boolean).map(t=>Object.assign(document.createElement('b'),{textContent:t})))
 const [content,buy,contact]=view.querySelectorAll('.buy84 a')
 const wa=m=>'https://wa.me/573132197682?text='+encodeURIComponent('Hola, Cioratoria. '+m+' «'+c.title+'».')
 content.href='/cursos/#oferta-'+encodeURIComponent(c.id)
 if(c.paid)buy.href=wa('Quiero comprar el curso')
 else{buy.textContent=c.approval?'Solicitar acceso':'Ingresar al aula';buy.href='/ingresar/?curso='+encodeURIComponent(c.id);buy.removeAttribute('target')}
 contact.href=wa('Quisiera más información sobre')
 card.replaceWith(view)
})().catch(()=>{})
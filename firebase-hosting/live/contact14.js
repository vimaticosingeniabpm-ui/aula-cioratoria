const form=document.querySelector('#orientacion form'),channel=form.elements.canal,send=form.querySelector('button'),msg=form.elements.mensaje
channel.onchange=()=>send.innerText=channel.value==='email'?'Abrir mi correo →':'Abrir WhatsApp →'
form.onsubmit=e=>{
 e.preventDefault()
 if(!msg.value.trim()){msg.focus();return}
 const body=encodeURIComponent(msg.value.trim())
 if(channel.value==='email')location.href='mailto:cursos@cioratoria.com?subject=Consulta%20de%20oratoria&body='+body
 else window.open('https://wa.me/'+channel.value+'?text='+body,'_blank','noopener,noreferrer')
}
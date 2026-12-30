(()=>{
const form=document.querySelector('.ask19'),message=form.elements.mensaje,count=document.querySelector('#count19'),channel=form.elements.canal
const examples=[
'Hola, Cioratoria. Quiero mejorar mi forma de hablar en público. ¿Qué curso me recomiendan para empezar?',
'Hola, Cioratoria. Me gustaría organizar una capacitación de oratoria para mi equipo. ¿Qué modalidades ofrecen?',
'Hola, Cioratoria. Busco un conferencista para un evento. ¿Podrían ayudarme a elegir un perfil y consultar su disponibilidad?',
'Hola, Cioratoria. Quiero acreditar mi experiencia como orador. ¿Qué documentos necesito y cómo inicio el proceso?',
'Hola, Cioratoria. Me gustaría conocer las fechas de los próximos encuentros y cómo inscribirme.'
]
const update=()=>{count.textContent=message.value.length+' / 850';message.setCustomValidity('')}
if(new URLSearchParams(location.search).get('motivo')==='equipo'&&!message.value){message.value=examples[1];update()}
message.oninput=update
form.querySelectorAll('.topics19 button').forEach((button,i)=>button.onclick=()=>{
 if(message.value.trim()&&!examples.includes(message.value)&&!confirm('¿Reemplazar tu mensaje por este ejemplo?'))return
 message.value=examples[i];update();message.focus();message.setSelectionRange(message.value.length,message.value.length)
})
const hint=()=>form.querySelector('[role=status]').textContent=channel.value==='email'?'Se abrirá tu aplicación de correo. Allí podrás adjuntar archivos y confirmar el envío.':'Se abrirá WhatsApp con tu mensaje listo para revisar y enviar.'
form.onchange=hint;hint();update()
form.onsubmit=e=>{
 e.preventDefault()
 if(!message.value.trim()){message.setCustomValidity('Escribe tu mensaje antes de continuar.');message.reportValidity();return}
 const body=encodeURIComponent(message.value.trim())
 if(channel.value==='email')location.href='mailto:cursos@cioratoria.com?subject=Consulta%20de%20oratoria&body='+body
 else window.open('https://wa.me/'+channel.value+'?text='+body,'_blank','noopener,noreferrer')
}
})()
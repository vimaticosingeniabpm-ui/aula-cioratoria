const phoneHelp="Escribe + y el indicativo de tu país antes del número. Ejemplo para Colombia: +57 300 123 4567.";
function registrationDetails(p={},profile=false){
return `<div class="signup-extra"><label>Celular con indicativo internacional<input type="tel" autocomplete="tel" name="cell" maxlength="25" pattern="[+][1-9](?:[ ]*[0-9]){7,14}" aria-describedby="${profile?'hint-cell':'signup-phone-help'}" value="${escapeHtml(p.cell||'')}"></label>${profile?'':`<small id="signup-phone-help">${phoneHelp}</small>`}
</div>`;
}
function toggleRegistration(login){
document.querySelectorAll('#auth-name-field input,#auth-name-field select').forEach(el=>{el.disabled=login;el.required=!login});
document.querySelector('.auth-forgot').hidden=!login;
}

    const sessions = [
      ["Identidad y manejo de nervios","Luz Mabel y José Luis","Reconoce tu estilo, define una meta y explora cómo manejar el miedo a hablar en público.","Elige un tema y graba tu diagnóstico inicial en un video de uno a dos minutos."],
      ["Preparación y apertura","Luz Mabel","Prepara el mensaje con C.E.N.T.R.O. y practica cómo captar la atención con C.H.I.S.P.A.","Diseña tres aperturas y graba la que mejor conecte con tu audiencia."],
      ["Estructura y recuperación del hilo","Luz Mabel","Organiza tus ideas con O.R.B.I.T.A. y aprende a retomar el discurso con G.P.S.","Dibuja el mapa de tu discurso, crea tu tarjeta G.P.S. y ensaya cómo recuperar el hilo."],
      ["Voz y presencia corporal","José Luis","Trabaja la pronunciación, las pausas, la mirada y la postura con S.O.N.A.R.","Graba dos versiones del mismo fragmento y compara tu voz y tu expresión corporal."],
      ["Experiencias que conectan","José Luis","Explora VAKOG y diseña una experiencia que facilite la comprensión de tu mensaje.","Prepara un recurso sensorial o una actividad y registra tu ensayo."],
      ["Cierre e integración","José Luis y Luz Mabel","Construye un cierre con H.U.E.L.L.A. e integra la presentación con D.N.A.","Completa el guion, graba el ensayo final y evalúa tu desempeño."],
      ["Misión final","Participación propuesta de ambos autores","Presenta tu intervención en cinco minutos, responde una pregunta durante un minuto y recibe dos minutos de retroalimentación. Compara tu intervención con el video inicial y define tu plan de mejora."]
    ];
    const mission = {id:"mision",title:"Misión Oratoria",category:"Viaje a otro mundo",description:"Prepara y presenta tu propia conferencia con el acompañamiento de Luz Mabel Escalera y José Luis Serrato.",access:"En preparación",lessons:sessions.map(s=>s[0]),progress:0};
    const memberDemoRatings = {voice:95,presence:95,structure:95,connection:95,improv:95};
    const members = [
      {id:"jose",years:"12 años",events:"86",people:"3.200",ratings:memberDemoRatings,name:"José Luis Serrato",full:"José Luis Serrato Patiño",city:"Colombia",photo:"jose-luis-ci001.png",tone:"azure",accreditationId:"CI 001",role:"Autor y facilitador",specialties:["Manejo de nervios","Voz y presencia corporal","Recursos sensoriales","Cierre del discurso"]},
      {id:"luz",years:"14 años",events:"98",people:"4.500",ratings:memberDemoRatings,name:"Luz Mabel Escalera",full:"Luz Mabel Escalera Delgado",city:"Bolivia",photo:"luz-mabel-ci002.png",tone:"cyan",accreditationId:"CI 002",role:"Autora y facilitadora",specialties:["Estilo personal","Preparación y apertura","Estructura del discurso","Integración del mensaje"]}
    ];
    function flag(p) {
      if(!/(Colombia|Bolivia)$/.test(p.city))return "";
      return '<i aria-hidden="true" class="national '+(p.city.endsWith("Bolivia")?"bo":"co")+'"></i>';
    }
    function facilitators(){
      return `<div class="facilitators">${[members[1],members[0]].map(p=>`<button data-demo-speaker="${p.id}">${acPortrait(p,false)}<span>${p.name}<small>${flag(p)} ${p.city}</small></span></button>`).join("")}</div>`;
    }
    function missionFeature(){
      return `<article class="cu-card mission" data-course-search="Misión Oratoria Viaje a otro mundo José Luis Serrato Patiño Luz Mabel Escalera Delgado virtual presencial en preparación">
        <div class="space">${acWaves()}<div class="orbit-mic">${acIcon("mic",64)}</div><b>DESPEGA · NAVEGA · ATERRIZA</b></div>
        <div class="mission-copy"><span class="cu-section-kicker">Curso destacado · En preparación</span><h3>Misión Oratoria <span>Viaje a otro mundo</span></h3>
        <p>Convierte una idea en una conferencia de cinco minutos. Ensaya con los autores del libro y recibe comentarios sobre tu presentación.</p>
        <div class="facts"><span>20 horas</span><span>7 sesiones</span><span>Virtual o presencial</span></div>
        <button class="cu-main-button" data-course="mision">Ver programa ${acIcon("right",18)}</button></div></article>`;
    }
    function missionDetail(){
      return `<div class="cu-detail mission-detail"><button class="cu-back" data-view="${state.role==="admin"?"admin":"catalog"}">${acIcon("back",18)} Volver a cursos</button>
        <header class="cu-detail-banner"><div class="cu-detail-copy"><span class="cu-kicker">Curso en preparación</span><h1>Misión Oratoria <span>Viaje a otro mundo</span></h1>
        <p>Trabaja sobre una misma presentación desde el primer ensayo hasta el cierre. Aprende a controlar los nervios, ordenar tus ideas y conectar con tu audiencia.</p>
        <div class="cu-detail-facts"><span>20 horas</span><span>Virtual o presencial</span><span>7 encuentros de 2 horas</span></div></div>
        <div class="space">${acWaves()}<div class="orbit-mic">${acIcon("mic",64)}</div><b>DESPEGA · NAVEGA · ATERRIZA</b></div></header>
        <div class="cu-detail-grid"><section class="cu-lessons"><span class="cu-section-kicker">14 horas directas y 6 de práctica individual</span><h2>Las siete sesiones</h2>
        <p>Abre cada sesión para conocer el tema y la actividad que prepararás por tu cuenta.</p>
        ${sessions.map(([title,who,body,task],i)=>`<details ${i===0?"open":""}><summary><b>0${i+1}</b><span>${title}<small>${who} · 2 h</small></span></summary><p>${body}</p>${task?`<p class="task"><strong>Misión individual · 1 h</strong>${task}</p>`:""}</details>`).join("")}</section>
        <aside class="cu-certificate"><span class="cu-section-kicker">Equipo facilitador</span><h2>Conoce a los autores</h2>${facilitators()}
        <h3>Tu presentación final</h3><p>Te llevarás una intervención preparada y un plan de mejora. La devolución 3-2-1 identifica tres fortalezas, dos ajustes y una idea que quedó en la audiencia.</p>
        <a class="cu-main-button" href="mision-oratoria.pdf" target="_blank" rel="noopener">${acIcon("file",18)} Abrir propuesta en PDF</a></aside></div></div>`;
    }

    const defaultState = {
      role: "learner",
      authenticated: false,
      activeView: "auth",
      adminTab: "overview",
      ratingDimensions: [{ id: "voice", label: "Voz" }, { id: "presence", label: "Presencia escénica" }, { id: "structure", label: "Estructura del mensaje" }, { id: "connection", label: "Conexión con la audiencia" }, { id: "improv", label: "Improvisación" }],
      profile: {
        name: "María Fernanda Ríos",
        bio: "Me interesa ayudar a las personas a comunicar sus ideas con claridad y seguridad. Actualmente estoy fortaleciendo mi práctica en presentaciones y liderazgo.",
        topics: "Comunicación, liderazgo, presentaciones",
        events: "Encuentro de Jóvenes Comunicadores · 2025",
        visible: { bio: true, topics: true, events: false, accreditation: true },
        photo: "",
        ratings: { voice: 82, presence: 78, structure: 86, connection: 84, improv: 74 }
      },
      identityValidated: false,
      courses: [
        { id: "intro", title: "El arte de hablar en público", category: "Curso introductorio", description: "Entrena la voz, el lenguaje corporal y la estructura de un discurso con una ruta práctica a tu ritmo.", access: "Pago requerido", paid: true, approval: false, paymentValidated: false, progress: 60, lessons: ["La idea central", "Voz y respiración", "Lenguaje corporal", "Estructura del discurso", "Ensayo final"], youtube: "https://www.youtube.com/", tone: "mint" },
        { id: "mentoria", title: "Mentoría en oratoria", category: "Acompañamiento individual", description: "Prepara una presentación real con orientación personalizada y un plan de práctica.", access: "Requiere aprobación", paid: false, approval: true, paymentValidated: false, progress: 0, lessons: ["Definir el objetivo", "Diseñar el mensaje", "Practicar la presentación", "Ensayo acompañado"], youtube: "https://www.youtube.com/", tone: "peach" },
        { id: "certificacion", title: "Certificación de orador internacional", category: "Formación avanzada", description: "Una ruta de formación, práctica y evaluación para desarrollar tu experiencia como conferencista.", access: "Aprobación y pago", paid: true, approval: true, paymentValidated: false, progress: 0, lessons: ["Voz y presencia", "Diseño de discursos", "Conexión con la audiencia", "Práctica guiada", "Presentación final"], youtube: "https://www.youtube.com/", tone: "lilac" }
      ],
      accreditationRequest: "Sin iniciar",
      applications: [
        { id: "acc-1", name: "Santiago Mejía", mode:"call",summary:"En esta solicitud de prueba, Santiago solicita una entrevista para presentar su trayectoria.", type: "Acreditación", detail: "Hoja de vida adjunta", status: "En revisión" },
        { id: "acc-2", name: "Lucía Fernanda Paz",mode:"video",type: "Acreditación", detail: "Video de experiencia recibido", status: "Requiere entrevista" }
      ],
      validations: [
        { id: "val-maria", name: "María Fernanda Ríos", type: "Identidad", detail: "Perfil de orador", status: "Pendiente" },
        { id: "val-1", name: "Andrés Salcedo", type: "Identidad", detail: "Registro de usuario", status: "Pendiente" },
        { id: "val-2", name: "Camila Torres", type: "Pago", detail: "El arte de hablar en público", status: "Pendiente" }
      ],
      certificates: []
    };


    // Account and navigation belong to the current demo tab. Content is shared.

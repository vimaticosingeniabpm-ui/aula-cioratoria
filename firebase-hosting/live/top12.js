customElements.define('ci-top',class extends HTMLElement{
 connectedCallback(){
 if(this.shadowRoot)return;
 const root=this.attachShadow({mode:'open'}),active=this.getAttribute('page');
 const routes=[['inicio','/','Inicio'],['catalog','/cursos/','Cursos'],['eventos','/eventos/','Eventos'],['accreditation','/acreditacion/','Acreditación'],['nosotros','/nosotros/','Nosotros'],['contacto','/contacto/','Contacto']];
 root.innerHTML=`<style>
 :host{display:block;position:sticky;top:0;z-index:99;background:white;border-bottom:1px solid #dae5f5;box-shadow:0 3px 15px #10295d06;color:#284775;font:16px/1.3 "CI Sans",Arial,sans-serif}
 div{height:66px;margin:auto;max-width:1180px;padding:0 30px;display:flex;align-items:center;gap:32px}
 img{display:block;width:184px;height:50px;object-fit:contain}
 a{text-decoration:none;color:#48608a;display:block;position:relative}
 nav{display:flex;gap:clamp(17px,2.6vw,34px);align-items:center;margin-left:auto}
 nav a{padding:11px 0}
 nav a:hover,nav a[aria-current]{color:#084bbd;font-weight:700}
 nav a[aria-current]:after{content:"";position:absolute;inset:auto 0 0;height:3px;border-radius:6px;background:#00adee}
 .login{padding:12px 23px;background:#154aa9;border-radius:12px;color:white;font-weight:700;box-shadow:0 4px 12px #10357626}
 .login:hover{background:#0c337e}
 button{display:none}
 @media(max-width:940px){
 div{height:62px;padding:0 14px;gap:10px}img{width:min(42vw,166px)}
 .login{margin-left:auto;padding:10px 15px;font-size:15px}
 button{display:grid;place-items:center;width:40px;height:40px;color:#113673;border:none;background:#eef5ff;border-radius:11px}
 nav{display:none;position:absolute;top:100%;left:0;right:0;padding:12px 18px 20px;background:white;border-top:1px solid #dde6f4;box-shadow:0 16px 16px #142e581a;max-height:70vh;overflow:auto}
 nav.open{display:block}nav a{padding:12px 15px;border-radius:10px}nav a[aria-current]{background:#eaf4ff}nav a[aria-current]:after{display:none}
 }</style><div><a href="/" aria-label="Cioratoria, inicio"><img src="/cioratoria-logo-mejorado.png" alt="Cioratoria"></a>
 <nav id="pages" aria-label="Navegación principal">${routes.map(([k,url,label])=>'<a href="'+url+'" '+(k===active?'aria-current="page"':'')+'>'+label+'</a>').join('')}</nav>
 <a class="login" href="/ingresar/">Ingresar</a><button aria-label="Abrir menú" aria-controls="pages" aria-expanded="false"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button></div>`;
 const b=root.querySelector('button'),n=root.querySelector('nav');
 const toggle=v=>{n.classList.toggle('open',v);b.setAttribute('aria-expanded',String(v));b.setAttribute('aria-label',v?'Cerrar menú':'Abrir menú')};
 b.onclick=()=>{toggle(!n.classList.contains('open'));if(n.classList.contains('open'))n.firstElementChild.focus()};
 root.onkeydown=e=>{if(e.key==='Escape'){toggle(false);b.focus()}};
 this.out=e=>{if(!e.composedPath().includes(this))toggle(false)};
 document.addEventListener('click',this.out);document.addEventListener('focusin',this.out);
 }
 disconnectedCallback(){document.removeEventListener('click',this.out);document.removeEventListener('focusin',this.out)}
})
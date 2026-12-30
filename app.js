const A=[["Fantasma","1b","#ff6b7a","Deportivo plateado con luces rojas. Equilibrado y fácil de controlar, ideal para empezar.",[6,6,6]],
["Turbo Fuego","2b","#ff9a3c","Rojo, con motor a la vista y gran alerón. El más explosivo al arrancar, pero el que más cuesta girar.",[6,8,3]],
["Rayo Neón","3b","#6fe0ff","Azul oscuro con turbina y líneas de luz. El más rápido en rectas largas, aunque tarda en llegar.",[7,3,4]],
["Selva 4x4","4b","#8ee65a","Todoterreno verde con faros en el techo. No es el más veloz, pero nadie gira mejor.",[4,7,8]]]; // mismas barras que el juego (Catalogo.asset)
const M={"1bv":"media/1b.mp4","1bj":"media/1b.jpg","2bv":"media/2b.mp4","2bj":"media/2b.jpg","3bv":"media/3b.mp4","3bj":"media/3b.jpg","4bv":"media/4b.mp4","4bj":"media/4b.jpg"},$=i=>document.getElementById(i),N=["Velocidad","Aceleración","Giro"],vs=[$('v')]; // el tráiler y el gameplay tienen sus propios controles
const clips=[$('vtrailer'),$('gameplay')];clips.forEach(v=>v.onplay=()=>clips.forEach(o=>o!==v&&o.pause())); // solo suena uno a la vez
let cur=0,enVista=true,on=true;
function play(){vs.forEach(v=>on&&enVista?v.play().catch(()=>{}):v.pause());$('play').textContent=on?'Pausar videos':'Reproducir videos';document.querySelector('[data-c=quieto]').setAttribute('aria-pressed',!on);document.body.classList.toggle('quieto',!on)}
let t;
function ver(i){const v=$('v');clearTimeout(t);if(i===cur||!on){v.style.opacity=1;carga(i);return}cur=i;v.style.opacity=0;t=setTimeout(()=>{v.onloadeddata=v.onerror=()=>v.style.opacity=1;carga(i)},300)}
function acento(){const b=document.body.classList;document.body.style.setProperty('--ac',b.contains('alto')?'#ffe600':b.contains('claro')?'#c4005a':A[cur][2])}
function carga(i){cur=i;const[n,k,c,d,s]=A[i];window.speechSynthesis?.cancel();acento();
$('v').poster=M[k+'j'];$('v').src=M[k+'v'];$('v').setAttribute('aria-label','Auto '+n);$('n').textContent=n;$('d').textContent=d;
$('s').innerHTML=s.map((x,j)=>`<div class="st"><span>${N[j]}</span><i aria-hidden="true"><b style="width:${x*10}%"></b></i><span>${x}/10</span></div>`).join('');
[...$('tabs').children].forEach((b,j)=>b.setAttribute('aria-pressed',i==j));play()}
A.forEach((a,i)=>{const b=document.createElement('button');b.innerHTML=`<img src="${M[a[1]+'j']}" alt="">${a[0]}`;b.onclick=()=>ver(i);$('tabs').append(b)});
const mover=()=>{on=!on;P.quieto=!on;guardar();play()};
$('play').onclick=mover;
$('leer').onclick=()=>{if(!window.speechSynthesis){$('av').textContent='Tu navegador no permite leer en voz alta.';return}const[n,,,d,s]=A[cur];const u=new SpeechSynthesisUtterance(n+'. '+d+' '+s.map((x,j)=>N[j]+' '+x+' de 10').join('. '));u.lang='es-ES';speechSynthesis.cancel();speechSynthesis.speak(u)};
$('tabs').onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();const i=(cur+d+A.length)%A.length;ver(i);$('tabs').children[i].focus()};
let P={t:'',quieto:matchMedia('(prefers-reduced-motion: reduce)').matches,z:100,lect:false,alias:'',plan:'Ninguno'};
try{Object.assign(P,JSON.parse(localStorage.getItem('gpn')))}catch(e){}
const Q=s=>document.querySelectorAll(s),guardar=()=>{try{localStorage.setItem('gpn',JSON.stringify(P))}catch(e){}};
function aplicar(){const b=document.body;b.classList.toggle('oscuro',P.t=='oscuro');b.classList.toggle('claro',P.t=='claro');b.classList.toggle('alto',P.t=='alto');b.classList.toggle('lect',P.lect);
document.documentElement.style.fontSize=P.z+'%';Q('[data-t]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.t==P.t));Q('[data-z]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.z==P.z));
Q('[data-c=lect]')[0].setAttribute('aria-pressed',P.lect);$('miplan').textContent=P.plan;$('alias').value=P.alias;acento();guardar()}
Q('[data-t]').forEach(x=>x.onclick=()=>{P.t=x.dataset.t;aplicar()});
Q('[data-z]').forEach(x=>x.onclick=()=>{P.z=+x.dataset.z;aplicar()});
Q('[data-c=lect]')[0].onclick=()=>{P.lect=!P.lect;aplicar()};
Q('[data-c=quieto]')[0].onclick=mover;
$('alias').oninput=e=>{P.alias=e.target.value;guardar()};
Q('[data-p]').forEach(x=>x.onclick=()=>{P.plan=x.dataset.p;aplicar();$('okp').textContent='Elegiste el plan '+P.plan+'. Lo verás en Configuración.'});
$('fd').onsubmit=e=>{e.preventDefault();$('okd').textContent='Listo, '+e.target.nombre.value+'. Solicitud de demo registrada (simulación).';e.target.reset()};
const TIT={demo:'Solicitar demo',planes:'Planes',ajustes:'Configuración'},PARTES=['autos','pistas','jugar'];
// Cambia de página con un fundido, si el navegador puede y el movimiento está activado
function ruta(){const x=location.hash.slice(1),id=TIT[x]?x:'inicio',cambia=$(id).hidden;
if(cambia&&on&&document.startViewTransition)document.startViewTransition(()=>mostrar(x,id,true));else mostrar(x,id,cambia)}
function mostrar(x,id,cambia){Q('.vista').forEach(s=>s.hidden=s.id!=id);if(id!='inicio')clips.forEach(v=>v.pause());document.title=(TIT[id]?TIT[id]+' · ':'')+'Gran Prize GP'+(TIT[id]?'':': carreras arcade');
Q('#menu a').forEach(a=>a.hash=='#'+(PARTES.includes(x)?x:id)?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));callar();if(PARTES.includes(x))$(x).scrollIntoView();else scrollTo(0,0);
if(cambia){const h=$(id).querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true})}} // el lector de pantalla anuncia la página nueva
function menu(x){$('menu').classList.toggle('abierto',x);$('abrir').setAttribute('aria-expanded',x);$('abrir').textContent=x?'Cerrar':'Menú'}
$('abrir').onclick=()=>menu($('abrir').getAttribute('aria-expanded')!='true');
$('menu').addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});
function callar(){window.speechSynthesis?.cancel();$('leerp').textContent='Leer pantalla'}
$('leerp').onclick=()=>{if(!window.speechSynthesis){$('leerp').textContent='Lectura no disponible';return}if(speechSynthesis.speaking){callar();return}
const u=new SpeechSynthesisUtterance(document.querySelector('.vista:not([hidden])').innerText);u.lang='es-ES';u.onend=callar;$('leerp').textContent='Detener lectura';speechSynthesis.speak(u)};
// Lleva al contenido de la pantalla actual, sin cambiar de página
document.querySelector('.skip').onclick=e=>{e.preventDefault();const h=document.querySelector('.vista:not([hidden]) h1');h.tabIndex=-1;h.scrollIntoView({block:'center'});h.focus({preventScroll:true})};
addEventListener('hashchange',ruta);on=!P.quieto;aplicar();carga(0);ruta();
// El video solo corre mientras se ve
if(window.IntersectionObserver)new IntersectionObserver(e=>{enVista=e[e.length-1].isIntersecting;play()}).observe($('v'));
// Maquetas 3D de las pistas: se giran arrastrando, con las flechas o solas. Sin librerías.
// Los datos (media/maqueta-*.js) se cargan al acercarse a la sección. Si algo falla, se queda la foto.
(()=>{
const RAD=Math.PI/180,VERT=`#version 300 es
in vec3 p;in vec4 c;uniform mat4 m;uniform vec3 min0,tam;uniform vec4 suelo;out vec4 col;out vec2 uv;
void main(){vec3 q=min0+p*tam;uv=vec2((q.x-suelo.x)/suelo.z,1.-(q.z-suelo.y)/suelo.w);col=c;gl_Position=m*vec4(q.x,q.y,-q.z,1.);}`,
FRAG=`#version 300 es
precision mediump float;in vec4 col;in vec2 uv;uniform sampler2D foto;out vec4 o;
void main(){o=vec4(mix(col.rgb,texture(foto,uv).rgb,col.a),1.);}`,
VEST=`#version 300 es
in vec4 e;uniform mat4 m;uniform float dpr;out float b;void main(){vec4 q=m*vec4(e.xyz,0.);gl_Position=vec4(q.xy,q.w*.9999,q.w);gl_PointSize=(1.+2.*e.w*e.w)*dpr;b=.35+.65*e.w;}`,
FEST=`#version 300 es
precision mediump float;in float b;out vec4 o;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;o=vec4(vec3(b),1.);}`;

const cargar=clave=>new Promise((si,no)=>{if(window.MAQUETAS?.[clave])return si(MAQUETAS[clave]);const s=document.createElement('script');s.src=`media/maqueta-${clave}.js`;s.onload=()=>si(MAQUETAS[clave]);s.onerror=no;document.head.append(s)});

async function abrir(M){
  const gz=Uint8Array.from(atob(M.datos),c=>c.charCodeAt(0));M.datos='';
  const b=new Uint8Array(await new Response(new Blob([gz]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const n=M.n,pos=new Uint16Array(n*4),col=new Uint8Array(n*4),ind=new Uint32Array(M.i),des=z=>(z>>>1)^-(z&1);
  let k=0;
  for(let e=0;e<3;e++)for(let i=0,a=0;i<n;i++,k+=2)pos[i*4+e]=a+=des(b[k]|b[k+1]<<8);
  for(let e=0;e<4;e++)for(let i=0;i<n;i++)col[i*4+e]=b[k++];
  for(let i=0,a=0,t=M.i;i<t;i++)ind[i]=a+=des(b[k+i]|b[k+i+t]<<8|b[k+i+2*t]<<16);
  const foto=new Image();foto.src=M.foto;await foto.decode();M.foto='';
  return{pos,col,ind,foto}
}

function programa(gl,v,f,nombres){
  const p=gl.createProgram();
  for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);gl.attachShader(p,x)}
  nombres.forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  return p
}

async function montar(caja){
  const lienzo=caja.querySelector('canvas'),gl=lienzo.getContext('webgl2',{antialias:true,alpha:false});
  if(!gl||!window.DecompressionStream)return;
  const M=await cargar(caja.dataset.maqueta),D=await abrir(M);
  const P=programa(gl,VERT,FRAG,['p','c']),u=x=>gl.getUniformLocation(P,x),bufer=(tipo,d)=>{gl.bindBuffer(tipo,gl.createBuffer());gl.bufferData(tipo,d,gl.STATIC_DRAW)};
  const va=gl.createVertexArray();gl.bindVertexArray(va);
  bufer(gl.ARRAY_BUFFER,D.pos);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.UNSIGNED_SHORT,false,8,0);
  bufer(gl.ARRAY_BUFFER,D.col);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.UNSIGNED_BYTE,true,4,0);
  bufer(gl.ELEMENT_ARRAY_BUFFER,D.ind);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,D.foto);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const x of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,x,gl.CLAMP_TO_EDGE);
  const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);
  gl.useProgram(P);gl.uniform3fv(u('min0'),M.min);gl.uniform3fv(u('tam'),M.tam.map(x=>x/16383));gl.uniform4fv(u('suelo'),M.suelo);const uM=u('m');

  let E=null; // estrellas, solo en la pista del espacio
  if(caja.hasAttribute('data-estrellas')){
    const d=new Float32Array(700*4);for(let i=0;i<700;i++){const y=Math.random()*2-1,a=Math.random()*6.283,r=Math.sqrt(1-y*y);d.set([r*Math.cos(a),y,r*Math.sin(a),Math.random()**3],i*4)}
    E={p:programa(gl,VEST,FEST,['e']),v:gl.createVertexArray()};gl.bindVertexArray(E.v);bufer(gl.ARRAY_BUFFER,d);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
    E.m=gl.getUniformLocation(E.p,'m');E.d=gl.getUniformLocation(E.p,'dpr')
  }
  gl.enable(gl.DEPTH_TEST);gl.clearColor(8/255,10/255,18/255,1);

  // Puntos que siempre deben caber: el borde del circuito
  const borde=[];
  if(E)for(let i=0;i<M.n;i+=Math.ceil(M.n/300))borde.push([0,1,2].map(e=>(M.min[e]+D.pos[i*4+e]*M.tam[e]/16383)*(e==2?-1:1)));
  else for(let i=0;i<48;i++){const a=i*Math.PI/24;borde.push([Math.cos(a)*(M.suelo[2]/2-38),4,Math.sin(a)*(M.suelo[3]/2-38)])}
  let giro=+caja.dataset.giro||0,alto=36,zoom=1,vG=0,gM=giro,aM=alto,zM=1,espera=0,visible=false,antes=0,sucio=true,pedido=0;

  function pintar(){
    const dpr=Math.min(devicePixelRatio||1,2),w=Math.round(lienzo.clientWidth*dpr),h=Math.round(lienzo.clientHeight*dpr);
    if(!w||!h)return;if(lienzo.width!=w||lienzo.height!=h){lienzo.width=w;lienzo.height=h}
    const g=giro*RAD,a=alto*RAD,cg=Math.cos(g),sg=Math.sin(g),ca=Math.cos(a),sa=Math.sin(a),asp=w/h,f=1/Math.tan(19*RAD);
    const c=1,l=6000; // Cámara que orbita alrededor del centro
    const der=[cg,0,-sg],arr=[-sg*sa,ca,-cg*sa],atr=[sg*ca,sa,cg*ca],m=new Float32Array(16);
    // Se aleja lo justo para que quepa desde cualquier lado
    let dist=0;for(const[x,y,z]of borde){const X=der[0]*x+der[2]*z,Y=arr[0]*x+arr[1]*y+arr[2]*z,Z=atr[0]*x+atr[1]*y+atr[2]*z;dist=Math.max(dist,Z+Math.abs(X)*f/asp*1.06,Z+Math.abs(Y)*f*1.06)}
    dist/=zoom;
    for(let i=0;i<3;i++){m[i*4]=der[i]*f/asp;m[i*4+1]=arr[i]*f;m[i*4+2]=atr[i]*(c+l)/(c-l);m[i*4+3]=-atr[i]}
    const z=-dist;m[14]=(z*(c+l)+2*c*l)/(c-l);m[15]=-z;
    gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.useProgram(P);gl.uniformMatrix4fv(uM,false,m);gl.bindVertexArray(va);gl.drawElements(gl.TRIANGLES,D.ind.length,gl.UNSIGNED_INT,0);
    if(E){gl.useProgram(E.p);gl.uniformMatrix4fv(E.m,false,m);gl.uniform1f(E.d,dpr);gl.bindVertexArray(E.v);gl.depthFunc(gl.LEQUAL);gl.drawArrays(gl.POINTS,0,700);gl.depthFunc(gl.LESS)}
  }
  function paso(t){
    pedido=0;if(!visible)return;
    const dt=Math.min((t-antes)/1000,.05);antes=t;const quieto=document.body.classList.contains('quieto');
    if(!agarre&&!quieto){if(t>espera)gM+=9*dt;else{gM+=vG*dt;vG*=Math.exp(-4*dt)}}
    const s=quieto?1:1-Math.exp(-14*dt),a=[giro,alto,zoom];
    giro+=(gM-giro)*s;alto+=(aM-alto)*s;zoom+=(zM-zoom)*s;
    if(sucio||Math.abs(a[0]-giro)+Math.abs(a[1]-alto)+Math.abs(a[2]-zoom)>1e-4){pintar();sucio=false}
    pedir()
  }
  const pedir=()=>{if(!pedido&&visible)pedido=requestAnimationFrame(paso)};
  const tocar=()=>{espera=performance.now()+5000;caja.classList.add('usada')};
  const mover=(g,a)=>{gM+=g;aM=Math.min(85,Math.max(10,aM+a));tocar()},acercar=k=>{zM=Math.min(3.5,Math.max(1,zM*k));tocar()};

  // Arrastrar. Con el dedo, deslizar hacia arriba o abajo sigue moviendo la página
  let agarre=null;
  lienzo.addEventListener('pointerdown',e=>{if(e.button)return;agarre={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp};vG=0;lienzo.setPointerCapture(e.pointerId);tocar()});
  lienzo.addEventListener('pointermove',e=>{if(e.pointerId!==agarre?.id)return;const k=200/lienzo.clientWidth,g=-(e.clientX-agarre.x)*k,dt=Math.max(1,e.timeStamp-agarre.t);
    mover(g,(e.clientY-agarre.y)*k);vG=vG*.6+g/dt*400;Object.assign(agarre,{x:e.clientX,y:e.clientY,t:e.timeStamp})});
  const soltar=e=>{if(e.pointerId===agarre?.id){if(e.timeStamp-agarre.t>80)vG=0;agarre=null;tocar()}};
  lienzo.addEventListener('pointerup',soltar);lienzo.addEventListener('pointercancel',soltar);
  lienzo.addEventListener('keydown',e=>{const f={ArrowLeft:()=>mover(-12,0),ArrowRight:()=>mover(12,0),ArrowUp:()=>mover(0,6),ArrowDown:()=>mover(0,-6),'+':()=>acercar(1.25),'-':()=>acercar(.8)}[e.key];if(f){e.preventDefault();f()}});
  caja.querySelector('[data-zoom="+"]').onclick=()=>acercar(1.35);caja.querySelector('[data-zoom="-"]').onclick=()=>acercar(1/1.35);

  lienzo.addEventListener('webglcontextlost',()=>{visible=false;caja.classList.remove('lista')});
  new ResizeObserver(()=>{sucio=true}).observe(lienzo);
  new IntersectionObserver(e=>{visible=e[e.length-1].isIntersecting;antes=performance.now();sucio=true;pedir()}).observe(caja);
  pintar();caja.classList.add('lista');lienzo.tabIndex=0;caja.querySelector('img').alt=''
}

const cajas=document.querySelectorAll('[data-maqueta]');
if(!window.IntersectionObserver)return;
const cerca=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;cerca.unobserve(e.target);montar(e.target).catch(x=>console.warn('Maqueta 3D no disponible:',x))}),{rootMargin:'500px'});
cajas.forEach(c=>cerca.observe(c))
})();

/* Relógio MediTurno em 3D. WebGL2 puro, sem biblioteca.
   Um só contexto desenha todos os relógios e copia cada um para o seu <canvas>. */
(function(){
"use strict";
const S=.00308,TAU=Math.PI*2;
/* linha do eletro, tirada do logo */
const ECG_G=[[-.862,-.345,.007],[-.79,-.338,.0165],[-.762,-.296,.0165],[-.700,-.126,.0165],[-.592,-.480,.0165]];
const ECG_L=[[-.585,-.474,.0185],[-.453,.29,.0185],[-.337,-.78,.0185],[-.193,-.145,.0185],[-.058,-.487,.0185],[.012,-.362,.0185],[.05,-.345,.0175],[.865,-.345,.005]];
const MARCAS=[];
for(let i=0;i<12;i++){const a=i*TAU/12,o=i%3===0;MARCAS.push({a,o,r0:o?.70:.755,r1:.845,w:o?.0185:.0095})}

/* ---------- malha ---------- */
const FL=8; // x y z nx ny nz mat t
function malha(){return{v:[],i:[]}}
function vert(m,p,n,mat,t){m.v.push(p[0],p[1],p[2],n[0],n[1],n[2],mat,t);return m.v.length/FL-1}
function torno(m,perfil,mat,seg=180){ // perfil: [[r,z,nr,nz],...]
  const b=m.v.length/FL,k=perfil.length;
  for(let j=0;j<=seg;j++){const a=j/seg*TAU,c=Math.cos(a),s=Math.sin(a);
    for(const p of perfil)vert(m,[p[0]*c,p[0]*s,p[1]],[p[2]*c,p[2]*s,p[3]],mat,a)}
  for(let j=0;j<seg;j++)for(let q=0;q<k-1;q++){const A=b+j*k+q,B=A+1,C=A+k,D=C+1;m.i.push(A,C,B,B,C,D)}
}
function faixa(m,r0,z0,r1,z1,mat){let nr=z1-z0,nz=r0-r1;const l=Math.hypot(nr,nz);nr/=l;nz/=l;torno(m,[[r0,z0,nr,nz],[r1,z1,nr,nz]],mat)}
function arco(m,cr,cz,R,a0,a1,mat,n=8){const p=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;p.push([cr+R*Math.cos(a),cz+R*Math.sin(a),Math.cos(a),Math.sin(a)])}torno(m,p,mat)}
/* traço em relevo: meia-elipse com pontas e cantos redondos */
function traco(m,pts,z,alt,mat,t0=0,t1=1){
  const N=12;let L=0;const ac=[0];
  for(let i=1;i<pts.length;i++){L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);ac.push(L)}
  const T=i=>t0+(t1-t0)*ac[i]/L;
  for(let i=1;i<pts.length;i++){const A=pts[i-1],B=pts[i],dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy),px=-dy/l,py=dx/l,b=m.v.length/FL;
    for(const[P,t]of[[A,T(i-1)],[B,T(i)]]){const w=P[2],h=w*alt;
      for(let k=0;k<=N;k++){const a=k/N*Math.PI,c=Math.cos(a),s=Math.sin(a);let nx=px*c/w,ny=py*c/w,nz=s/h;const q=Math.hypot(nx,ny,nz);
        vert(m,[P[0]+px*c*w,P[1]+py*c*w,z+s*h],[nx/q,ny/q,nz/q],mat,t)}}
    for(let k=0;k<N;k++){const a=b+k,c=b+N+1+k;m.i.push(a,a+1,c,a+1,c+1,c)}}
  pts.forEach((P,i)=>{const b=m.v.length/FL,w=P[2],h=w*alt,V=6,U=20;
    for(let v=0;v<=V;v++)for(let u=0;u<=U;u++){const e=v/V*Math.PI/2,a=u/U*TAU,c=Math.cos(e);const x=c*Math.cos(a),y=c*Math.sin(a),s=Math.sin(e);
      let n=[x/w,y/w,s/h];const q=Math.hypot(...n);vert(m,[P[0]+x*w,P[1]+y*w,z+s*h],n.map(g=>g/q),mat,T(i))}
    for(let v=0;v<V;v++)for(let u=0;u<U;u++){const A=b+v*(U+1)+u,B=A+U+1;m.i.push(A,A+1,B,A+1,B+1,B)}})
}
/* ponteiro facetado, com aresta no meio */
function ponteiro(m,tail,len,w0,wm,w1,z,h,mat){
  const est=[[-tail,w0*.72],[0,w0],[len*.22,wm],[len-.02,w1],[len,w1*.35]];
  for(let i=1;i<est.length;i++)for(const s of[-1,1]){const[a,wa]=est[i-1],[b,wb]=est[i];
    const P=[[0,a,z+h],[s*wa,a,z+h*.35],[0,b,z+h],[s*wb,b,z+h*.35]];
    const w=(wa+wb)/2;let n=[s*h*.65,0,w];const q=Math.hypot(...n);n=n.map(g=>g/q);
    const I=P.map(p=>vert(m,p,n,mat,0));s>0?m.i.push(I[0],I[1],I[2],I[1],I[3],I[2]):m.i.push(I[0],I[2],I[1],I[1],I[2],I[3]);
    const Q=[[s*wa,a,z+h*.35],[s*wa,a,z],[s*wb,b,z+h*.35],[s*wb,b,z]].map(p=>vert(m,p,[s,0,0],mat,0));m.i.push(Q[0],Q[1],Q[2],Q[1],Q[3],Q[2])}
}
/* materiais: 0 lateral escovada, 1 filete polido, 2 rehaut escuro, 3 mostrador, 4 latão, 5 grafite, 6 esmalte laranja, 7 fundo, 8 vidro */
function corpo(){const m=malha();
  torno(m,[[0,-.105,0,-1],[.955,-.105,0,-1]],7);
  arco(m,.955,-.06,.045,-Math.PI/2,0,1);
  faixa(m,1,-.06,1,.066,0);
  arco(m,.976,.066,.024,0,Math.PI/2,1);
  faixa(m,.976,.09,.962,.09,1);
  faixa(m,.962,.09,.945,.066,1);
  faixa(m,.945,.066,.925,.0,2);
  torno(m,[[.925,0,0,1],[0,0,0,1]],3);
  for(const k of MARCAS){const s=Math.sin(k.a),c=Math.cos(k.a);traco(m,[[s*k.r0,c*k.r0,k.w],[s*k.r1,c*k.r1,k.w]],.0,k.o?.95:.8,k.o?4:5)}
  traco(m,ECG_G,0,.75,5,0,.12);traco(m,ECG_L,0,.75,6,.12,1);
  return m}
function pino(m){torno(m,[[.05,.028,1,0],[.05,.066,1,0]],4,48);arco(m,.042,.066,.008,0,Math.PI/2,4,5);torno(m,[[.042,.074,0,1],[.022,.074,0,1]],4,48);
  torno(m,[[.022,.074,1,0],[.022,.079,1,0]],4,32);torno(m,[[.022,.079,.5,.86],[.012,.084,.3,.95],[0,.086,0,1]],4,32)}
function pMin(){const m=malha();torno(m,[[.056,.022,1,0],[.056,.034,1,0]],5,48);torno(m,[[.056,.034,0,1],[0,.034,0,1]],5,48);ponteiro(m,.0,.80,.036,.033,.0125,.022,.016,5);return m}
function pHora(){const m=malha();ponteiro(m,.0,.575,.036,.034,.0145,.042,.018,4);pino(m);return m}
function pSeg(){const m=malha();ponteiro(m,.19,.79,.0125,.0095,.005,.076,.006,5);torno(m,[[.03,.082,0,1],[0,.082,0,1]],5,32);for(let i=7;i<m.v.length;i+=FL)m.v[i]=-9;return m}
function vidro(){const m=malha(),p=[];for(let i=0;i<=14;i++){const r=.95*(1-i/14),k=.05;p.push([r,.084+.022*(1-(r/.95)**2),r*k/.95,1])}
  for(const q of p){const l=Math.hypot(q[2],q[3]);q[2]/=l;q[3]/=l}torno(m,p,8,120);return m}

/* ---------- luz ---------- */
const VS=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec2 k;
uniform mat3 R;uniform float gz,esc;out vec3 L,N,V,NL;flat out int M;out float T;
void main(){float c=cos(gz),s=sin(gz);mat2 g=mat2(c,-s,s,c);vec3 q=vec3(g*p.xy,p.z),m=vec3(g*n.xy,n.z);
L=q;NL=m;vec3 w=R*q;N=R*m;V=vec3(0,0,5.6)-w;M=int(k.x+.5);T=k.y;
float d=5.6-w.z;gl_Position=vec4(w.xy*esc*5.6,(d-4.)/4.*d*1.-.0*d,d);gl_Position.z=((d-5.6)/1.6)*d;}`;
const FS=`#version 300 es
precision highp float;in vec3 L,N,V,NL;flat in int M;in float T;out vec4 O;
uniform mat3 R;uniform float aH,aM,aS,pulso;uniform vec3 eg[5],el[8];
const vec3 KEY=normalize(vec3(-.42,.72,.86));
float h1(float x){return fract(sin(x*127.1)*43758.5);}
float ruido(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float sv(float a,float b,float w,float x){return smoothstep(a-w,b+w,x);}
/* estúdio: caixas de luz grandes sobre fundo cinza, com cartões pretos para dar contorno ao metal */
vec3 estudio(vec3 d,float r){float w=.05+r*.75;
 float g=mix(.17,.62,smoothstep(-.9,.95,d.y*.85+d.z*.25));
 float teto=sv(.52,.60,w,d.y)*sv(-.95,-.75,w,d.x)*(1.-sv(.75,.95,w,d.x));
 float esq=(1.-sv(-.70,-.62,w,d.x))*sv(-.55,-.40,w,d.y)*(1.-sv(.42,.50,w,d.y));
 float dir=sv(.80,.86,w,d.x)*(1.-sv(.25,.40,w,d.y))*sv(-.75,-.6,w,d.y);
 float frente=sv(.90,.96,w*.6,d.z)*.25;
 float preto=sv(.18,.26,w,d.x)*(1.-sv(.60,.68,w,d.x))*(1.-sv(.30,.42,w,abs(d.y)));
 float k=g+teto*1.75+esq*1.25+dir*1.05+frente;k*=1.-.55*preto*(1.-r);
 return k*mix(vec3(1.),vec3(.965,.98,1.03),.7);}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,e=b-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.));}
float sb(float d,float w,float b){return 1.-smoothstep(w-b,w+b,d);}
vec3 mapa(vec3 c){c=max(c,0.);vec3 a=min(c,vec3(.55)),b=max(c-.55,0.);c=a+.45*(1.-exp(-b/.45));return pow(clamp(c,0.,1.),vec3(1./2.2));}
void main(){vec3 n=normalize(N),v=normalize(V);float rr=length(L.xy),an=atan(L.y,L.x);
 vec3 alb=vec3(.8),f0=vec3(.04);float rg=.4,ao=1.,metal=0.;vec3 emi=vec3(0);
 if(M==8){if(!gl_FrontFacing)discard;vec3 r=reflect(-v,n);float c=clamp(dot(n,v),0.,1.),f=.05+.95*pow(1.-c,5.);
  vec3 e=estudio(r,.02);float borda=smoothstep(.90,.948,rr);
  float al=clamp(f*2.1*max(max(e.r,e.g),e.b)+borda*.10,0.,.85);vec3 k=mapa(e*1.1);
  /* reflexo de janela: duas faixas de luz que correm no vidro quando o relógio gira */
  float q=fract(dot(L.xy,vec2(.44,.28))+r.x*.55+.5),jan=smoothstep(.30,.33,q)*(1.-smoothstep(.44,.47,q))+.7*smoothstep(.495,.505,q)*(1.-smoothstep(.525,.535,q));
  float dentro=1.-smoothstep(.88,.93,rr);jan=min(jan,1.);
  /* o mostrador é branco: o vidro escurece de leve e a faixa de luz fica limpa */
  float tom=(.055+.03*(1.-smoothstep(-.8,.6,L.y)))*(1.-jan)*dentro,bri=.16*jan*dentro;
  float at=al+(tom+bri)*(1.-al);O=vec4(k*al+(vec3(.22,.25,.34)*tom+vec3(bri))*(1.-al),at);return;}
 if(M==0){metal=1.;rg=.26;f0=vec3(.165,.168,.182);float b=ruido(L.z*340.+ruido(an*9.)*1.2)-.5+.6*(ruido(L.z*130.+an*1.5)-.5);
  n=normalize(n+R*vec3(0,0,1)*b*.16);f0*=1.+b*.22;}
 else if(M==1){metal=1.;rg=.07;f0=vec3(.44,.445,.465);}
 else if(M==2){metal=1.;rg=.34;f0=vec3(.07,.071,.076);ao=mix(.55,1.,smoothstep(0.,.06,L.z));}
 else if(M==4){metal=1.;rg=.24;f0=vec3(.80,.43,.115);}
 else if(M==5){metal=1.;rg=.30;f0=vec3(.085,.087,.094);}
 else if(M==6){alb=vec3(1.0,.172,.0);f0=vec3(.022);rg=.22;float x=fract(pulso);float o=exp(-pow((T-x*1.25)*13.,2.));emi=pulso<0.?vec3(0):vec3(1.,.42,.10)*o*1.25;}
 else if(M==7){metal=1.;rg=.30;f0=vec3(.17,.173,.186);float b=ruido(rr*420.)-.5;n=normalize(n+R*vec3(L.xy/max(rr,.01),0)*b*.12);
  f0*=1.-.5*sb(abs(rr-.80),.004,.003);}
 vec3 c;
 if(M==3){ /* porcelana: sombras dos relevos calculadas no próprio mostrador */
  vec3 l=transpose(R)*KEY;float lz=max(l.z,.22);vec2 o=-l.xy/lz;vec2 p=L.xy;
  vec2 dm=vec2(sin(aM),cos(aM)),dh=vec2(sin(aH),cos(aH));float s=0.;
  vec2 q=p-o*.034;float tm=clamp(dot(q,dm)/.8,0.,1.);s=max(s,.42*sb(seg(q,vec2(0),dm*.8),mix(.036,.0125,tm),.020));
  q=p-o*.056;float th=clamp(dot(q,dh)/.575,0.,1.);s=max(s,.38*sb(seg(q,vec2(0),dh*.575),mix(.036,.0145,th),.030));
  s=max(s,.45*sb(length(p-o*.05),.05,.035));
  vec2 ds=vec2(sin(aS),cos(aS));q=p-o*.082;s=max(s,.24*sb(seg(q,-ds*.19,ds*.79),.008,.022));
  q=p-o*.010;float e=1e3;for(int i=1;i<5;i++)e=min(e,seg(q,eg[i-1].xy,eg[i].xy));for(int i=1;i<8;i++)e=min(e,seg(q,el[i-1].xy,el[i].xy));
  s=max(s,.36*sb(e,.0155,.013));
  float a=atan(q.x,q.y),st=6.2831853/12.,id=floor(a/st+.5),ca=id*st;vec2 dk=vec2(sin(ca),cos(ca));bool ou=mod(id,3.)==0.;
  s=max(s,.36*sb(seg(q,dk*(ou?.70:.755),dk*.845),ou?.0175:.009,.012));
  float aro=smoothstep(.83,.97,length(p-o*.075));s=max(s,.27*aro);
  ao=1.-.20*smoothstep(.80,.925,rr);
  float dif=clamp(dot(n,KEY),0.,1.);
  vec3 amb=vec3(.62,.625,.64)*(.72+.28*n.y*.5+.14*n.z);
  c=vec3(.985,.985,.99)*(amb*ao*(1.-.45*s)+vec3(1.02,1.,.975)*(.22+.78*dif)*.62*(1.-s));
  vec3 r=reflect(-v,n);c+=estudio(r,.6)*(.022+.12*pow(1.-clamp(dot(n,v),0.,1.),5.));
 }else{
  vec3 r=reflect(-v,n);float cv=clamp(dot(n,v),0.,1.);vec3 F=f0+(max(vec3(1.-rg),f0)-f0)*pow(1.-cv,5.);
  vec3 sp=estudio(r,rg)*F;float nl=clamp(dot(n,KEY),0.,1.);
  c=sp*ao*(metal>.5?1.32:1.)+emi;
  vec3 h=normalize(KEY+v);c+=F*pow(clamp(dot(n,h),0.,1.),mix(420.,26.,rg*2.))*(metal>.5?.9:.5);
  if(metal<.5)c+=alb*(.50+.18*n.y+.72*nl);
 }
 O=vec4(mapa(c),1.);}`;

let gl,tela,u={},partes={},ok=false,LADO=1400;
function inicia(){
  if(!tela){tela=document.createElement("canvas");tela.width=tela.height=LADO;
    tela.addEventListener("webglcontextlost",e=>{e.preventDefault();ok=false});
    tela.addEventListener("webglcontextrestored",()=>{if(inicia())dispatchEvent(new Event("relogio:voltou"))})}
  gl=tela.getContext("webgl2",{antialias:true,alpha:true,premultipliedAlpha:true,powerPreference:"high-performance"});
  if(!gl)return false;
  const pr=gl.createProgram();
  for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);
    if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(o));return false}gl.attachShader(pr,o)}
  gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.error(gl.getProgramInfoLog(pr));return false}gl.useProgram(pr);
  for(const n of["R","gz","esc","aH","aM","aS","pulso","eg","el"])u[n]=gl.getUniformLocation(pr,n);
  gl.uniform3fv(u.eg,ECG_G.flat());gl.uniform3fv(u.el,ECG_L.flat());
  for(const[n,m]of Object.entries({corpo:corpo(),min:pMin(),hora:pHora(),seg:pSeg(),vidro:vidro()})){const a=gl.createVertexArray();gl.bindVertexArray(a);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.v),gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(m.i),gl.STATIC_DRAW);
    [[0,3,0],[1,3,12],[2,2,24]].forEach(([l,s,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,32,o)});partes[n]=[a,m.i.length]}
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.SCISSOR_TEST);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  return ok=true}
function matriz(y,x,z){const a=Math.cos(y),b=Math.sin(y),c=Math.cos(x),d=Math.sin(x),e=Math.cos(z),f=Math.sin(z);
  // R = Ry*Rx*Rz, em colunas
  return[a*e+b*d*f,c*f,-b*e+a*d*f, -a*f+b*d*e,c*e,b*f+a*d*e, b*c,-d,a*c]}
/* e: {yaw,pitch,roll,hora,minuto,pulso} ângulos em radianos, hora fracionária */
function desenha(cv,e){
  if(gl&&gl.isContextLost())return null; // mantém a última imagem até o 3D voltar
  if(!ok&&!inicia())return false;
  const s=Math.min(LADO,cv.width);gl.viewport(0,0,s,s);gl.scissor(0,0,s,s);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const aM=e.minuto/60*TAU,aH=(e.hora%12)/12*TAU;
  gl.uniformMatrix3fv(u.R,false,matriz(e.yaw,e.pitch,e.roll||0));gl.uniform1f(u.esc,1/1.13);gl.uniform1f(u.aH,aH);gl.uniform1f(u.aM,aM);const aS=(e.segundo||0)/60*TAU;gl.uniform1f(u.aS,aS);gl.uniform1f(u.pulso,e.pulso==null?-1:e.pulso);
  const D=(n,g)=>{gl.uniform1f(u.gz,g);gl.bindVertexArray(partes[n][0]);gl.drawElements(gl.TRIANGLES,partes[n][1],gl.UNSIGNED_INT,0)};
  gl.disable(gl.BLEND);gl.depthMask(true);D("corpo",0);D("min",aM);D("hora",aH);D("seg",aS);gl.enable(gl.BLEND);gl.depthMask(false);D("vidro",0);gl.depthMask(true);
  const c=cv._c||(cv._c=cv.getContext("2d"));c.clearRect(0,0,cv.width,cv.height);c.drawImage(tela,0,LADO-s,s,s,0,0,cv.width,cv.height);return true}
window.Relogio={desenha};
})();

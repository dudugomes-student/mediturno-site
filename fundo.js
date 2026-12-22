/* Fundo MediTurno, versão cetim: pano claro em dobras lentas, luz quente de um lado e fria do outro.
   Código próprio. Desenha faixas da página em coordenadas da página, em baixa resolução porque é tudo macio. */
(function(){
"use strict";window.Fundo={erro:""};
const MAX=6;
const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FS=`#version 300 es
precision highp float;out vec4 O;
uniform vec2 res;uniform float dpr,y0,pagH,larg,tela,tempo;uniform vec4 Z[${MAX}];uniform int nz; // zonas calmas: x, y, raio, força
uniform vec4 SB[8];uniform float SA[8];uniform float SP[8]; // SP: brilho da batida
uniform int ns; // sombras dos relógios: x, y, raio, altura sobre o pano
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
/* pano: dobras largas que se torcem umas nas outras, com vinco macio */
vec2 torce(vec2 q){float t=tempo*.055;
 q+=.55*vec2(sin(q.y*1.10+t+.6),cos(q.x*.95-t*.8));
 q+=.34*vec2(sin(q.y*1.90-t*1.1+2.1),cos(q.x*1.70+t+.9));
 q+=.17*vec2(sin(q.y*3.10+t*.9+4.),cos(q.x*2.80-t*1.2+3.));return q;}
float alt(vec2 p){vec2 q=torce(p);float f=q.x*1.25+q.y*.95;float s=sin(f*1.55);
 return .62*(1.-sqrt(s*s+.006))+.20*sin(f*.8+q.y*1.3)+.10*sin(q.x*3.1-q.y*2.2);}
void main(){
 vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/dpr;p.y+=y0;float H=tela,W=larg,esc=max(H,W*.62);
 vec2 q=p/esc*2.05+vec2(.35,.1);float e=.004;
 float h=alt(q);vec2 g=vec2(alt(q+vec2(e,0))-h,alt(q+vec2(0,e))-h)/e;
 float x=p.x/W,ini=1.-smoothstep(H*.6,H*1.6,p.y),fim=smoothstep(H*1.6,H*.7,pagH-p.y),viva=max(ini,fim);
 float calmo=0.;for(int i=0;i<nz;i++){vec2 k=(p-Z[i].xy)/vec2(Z[i].z*1.25,Z[i].z*.95);calmo=max(calmo,Z[i].w*exp(-dot(k,k)*.95));}
 float forca=mix(.50,1.,viva)*(1.-.75*calmo);
 vec3 n=normalize(vec3(-g*.42*forca,1.));
 /* claridade de 0 a 1, depois uma escala fixa de tons: nunca estoura */
 float luz=.60+.52*dot(n.xy,normalize(vec2(-.50,-.62)))-.10*(1.-h)*forca;
 luz+=.16*pow(clamp(dot(n.xy,vec2(-.63,-.78)),0.,1.),3.);luz=clamp(luz,0.,1.);
 vec3 c=mix(vec3(.735,.745,.782),vec3(.868,.873,.895),smoothstep(0.,.55,luz));c=mix(c,vec3(.985,.985,.992),smoothstep(.50,.96,luz));
 float la=ini>=fim?x:1.-x;
 float q1=viva*exp(-pow((la+.05)*2.05,2.)),f1=viva*exp(-pow((la-1.05)*2.05,2.));
 vec3 quente=mix(vec3(.965,.655,.400),vec3(1.,.925,.845),smoothstep(.12,.85,luz)),fria=mix(vec3(.640,.700,.805),vec3(.925,.948,.988),smoothstep(.12,.85,luz));
 c=mix(c,quente,q1*.74);c=mix(c,fria,f1*.62);
 /* sombra de cada relógio no pano: a luz vem de cima à esquerda; quanto mais alto o relógio, mais longe, maior e mais macia a sombra */
 float sb=0.,sn=0.,bri=0.;for(int i=0;i<ns;i++){vec4 S=SB[i];float al=min(S.w,1.3);
  /* núcleo: perto do relógio, mais escuro e mais definido; halo: largo e macio, empurrado pela luz */
  vec2 o=S.z*vec2(.10+.16*al,.16+.26*al);
  float d=length((p-S.xy-o)/vec2(S.z*(1.+.08*al),S.z*(.92+.08*al)));
  float nuc=1.-smoothstep(.62-.12*al,1.02+.10*al,d);
  vec2 o2=o*1.55;float d2=length((p-S.xy-o2)/vec2(S.z*(1.25+.35*al),S.z*(1.15+.35*al)));
  float hal=1.-smoothstep(.2,1.25,d2);
  sb=max(sb,SA[i]*mix(.78,.52,al/1.3)*nuc);sn=max(sn,SA[i]*mix(.42,.30,al/1.3)*hal);
  bri=max(bri,SP[i]*(1.-smoothstep(.75,1.95,length(p-S.xy-o*.6)/S.z)));}
 c=mix(c,vec3(.982,.982,.988),calmo*.72);
 c=mix(c,c*vec3(.70,.72,.80),sn);c=mix(c,c*vec3(.50,.53,.62),sb);
 c=mix(c,c*vec3(1.05,.80,.60)+vec3(.03,.01,0.),bri*.62*(1.-calmo*.8));
 c+=(h2(gl_FragCoord.xy)-.5)/150.;O=vec4(clamp(c,0.,1.),1.);}`;
let gl,cv,u={},ok=false,nulo=false;
function inicia(){
 if(!cv){cv=document.createElement("canvas");cv.addEventListener("webglcontextlost",e=>{e.preventDefault();ok=false});
  cv.addEventListener("webglcontextrestored",()=>{if(inicia())dispatchEvent(new Event("relogio:voltou"))})}
 gl=cv.getContext("webgl2",{antialias:false,alpha:false,depth:false});if(!gl){nulo=true;Fundo.erro="sem webgl2";return false}
 const pr=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);
  if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){Fundo.erro="shader: "+gl.getShaderInfoLog(o);console.error(Fundo.erro);nulo=true;return false}gl.attachShader(pr,o)}
 gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){Fundo.erro="link: "+gl.getProgramInfoLog(pr);nulo=true;return false}gl.useProgram(pr);for(const n of["res","dpr","y0","pagH","larg","tela","tempo","Z","nz","SB","SA","SP","ns"])u[n]=gl.getUniformLocation(pr,n);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const l=gl.getAttribLocation(pr,"p");gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);return ok=true}
/* f: {y0,dpr,pagina,largura,tela,tempo,calmas:[{x,y,r,forca}]}: nas zonas calmas o pano alisa e clareia, para o texto ficar legível */
function desenha(alvo,f){
 if(nulo)return false;if(gl&&gl.isContextLost())return null;if(!ok&&!inicia())return false;
 const w=alvo.width,h=alvo.height;if(cv.width<w)cv.width=w;if(cv.height<h)cv.height=h;
 gl.viewport(0,0,w,h);gl.uniform2f(u.res,w,h);gl.uniform1f(u.dpr,f.dpr);gl.uniform1f(u.y0,f.y0);gl.uniform1f(u.pagH,f.pagina);gl.uniform1f(u.larg,f.largura);gl.uniform1f(u.tela,f.tela);gl.uniform1f(u.tempo,f.tempo||0);
 const z=f.calmas.slice(0,MAX);gl.uniform1i(u.nz,z.length);if(z.length)gl.uniform4fv(u.Z,z.flatMap(d=>[d.x,d.y,d.r,d.forca]));
 const sb=(f.sombras||[]).slice(0,8);gl.uniform1i(u.ns,sb.length);if(sb.length){gl.uniform4fv(u.SB,sb.flatMap(d=>[d.x,d.y,d.r,d.h]));gl.uniform1fv(u.SA,sb.map(d=>d.a));gl.uniform1fv(u.SP,sb.map(d=>d.b||0))}
 gl.drawArrays(gl.TRIANGLES,0,3);
 const c=alvo._c||(alvo._c=alvo.getContext("2d"));c.drawImage(cv,0,cv.height-h,w,h,0,0,w,h);return true}
Object.assign(window.Fundo,{desenha,pronto:()=>!(gl&&gl.isContextLost())});
})();

/* Fundo MediTurno, versão seda: uma dobra de seda clara girando devagar, com fio de luz laranja; o cursor puxa o pano.
   Código próprio. Desenha faixas da página em coordenadas da página, em baixa resolução porque é tudo macio. */
(function(){
"use strict";window.Fundo={erro:""};
const MAX=6;
const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FS=`#version 300 es
precision highp float;out vec4 O;
uniform vec2 res;uniform float dpr,y0,pagH,larg,tela,tempo;uniform vec4 Z[${MAX}];uniform int nz;uniform vec3 rato; // zonas calmas: x, y, raio, força
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
/* seda: uma dobra larga que gira devagar; o cursor puxa o pano */
float dobra(vec2 q,float t){
 q+=.45*vec2(sin(q.y*1.6+t),cos(q.x*1.25-t*1.2));
 q+=.22*vec2(sin(q.y*2.8-t*.8+1.),cos(q.x*2.2+t+2.));
 return sin(q.x*1.35+q.y*.85+t*.5);}
void main(){
 vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/dpr;p.y+=y0;float H=tela,W=larg,esc=max(H,W*.62);
 vec2 dm=(p-rato.xy)/esc;p-=dm*esc*.32*rato.z*exp(-dot(dm,dm)*6.);
 vec2 q=vec2(p.x-W*.5,-p.y)/esc*2.1+vec2(.2,0.);
 float v=dobra(q,tempo*.06);
 float ini=1.-smoothstep(H*.6,H*1.6,p.y),fim=smoothstep(H*1.6,H*.7,pagH-p.y),viva=max(ini,fim);
 float calmo=0.;for(int i=0;i<nz;i++){vec2 k=(p-Z[i].xy)/vec2(Z[i].z*1.25,Z[i].z*.95);calmo=max(calmo,Z[i].w*exp(-dot(k,k)*.95));}
 float forca=mix(.7,1.,viva)*(1.-.8*calmo);
 v=mix(.5,v,forca);
 /* tons da MediTurno: grafite na sombra, cinza claro no corpo, branco no brilho, laranja no fio de luz */
 float s=smoothstep(-.85,.95,v);
 vec3 c=mix(vec3(.742,.752,.785),vec3(.885,.890,.910),s);
 c=mix(c,vec3(.986,.986,.992),smoothstep(.5,1.,v)*.85);
 float fio=pow(max(1.-abs(v-.3),0.),6.);
 c=mix(c,mix(vec3(.976,.55,.2),vec3(1.,.83,.68),.45),fio*mix(.10,.42,viva));
 c*=1.-.16*pow(max(-v,0.),1.5);
 c=mix(c,vec3(.982,.982,.988),calmo*.72);
 c+=(h2(gl_FragCoord.xy)-.5)/150.;O=vec4(clamp(c,0.,1.),1.);}`;
let gl,cv,u={},ok=false,nulo=false;
function inicia(){
 if(!cv){cv=document.createElement("canvas");cv.addEventListener("webglcontextlost",e=>{e.preventDefault();ok=false});
  cv.addEventListener("webglcontextrestored",()=>{if(inicia())dispatchEvent(new Event("relogio:voltou"))})}
 gl=cv.getContext("webgl2",{antialias:false,alpha:false,depth:false});if(!gl){nulo=true;Fundo.erro="sem webgl2";return false}
 const pr=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);
  if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){Fundo.erro="shader: "+gl.getShaderInfoLog(o);console.error(Fundo.erro);nulo=true;return false}gl.attachShader(pr,o)}
 gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){Fundo.erro="link: "+gl.getProgramInfoLog(pr);nulo=true;return false}gl.useProgram(pr);for(const n of["res","dpr","y0","pagH","larg","tela","tempo","Z","nz","rato"])u[n]=gl.getUniformLocation(pr,n);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const l=gl.getAttribLocation(pr,"p");gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);return ok=true}
/* f: {y0,dpr,pagina,largura,tela,tempo,calmas:[{x,y,r,forca}]}: nas zonas calmas o pano alisa e clareia, para o texto ficar legível */
function desenha(alvo,f){
 if(nulo)return false;if(gl&&gl.isContextLost())return null;if(!ok&&!inicia())return false;
 const w=alvo.width,h=alvo.height;if(cv.width<w)cv.width=w;if(cv.height<h)cv.height=h;
 gl.viewport(0,0,w,h);gl.uniform2f(u.res,w,h);gl.uniform1f(u.dpr,f.dpr);gl.uniform1f(u.y0,f.y0);gl.uniform1f(u.pagH,f.pagina);gl.uniform1f(u.larg,f.largura);gl.uniform1f(u.tela,f.tela);gl.uniform1f(u.tempo,f.tempo||0);const r=f.rato||[0,0,0];gl.uniform3f(u.rato,r[0],r[1],r[2]);
 const z=f.calmas.slice(0,MAX);gl.uniform1i(u.nz,z.length);if(z.length)gl.uniform4fv(u.Z,z.flatMap(d=>[d.x,d.y,d.r,d.forca]));
 gl.drawArrays(gl.TRIANGLES,0,3);
 const c=alvo._c||(alvo._c=alvo.getContext("2d"));c.drawImage(cv,0,cv.height-h,w,h,0,0,w,h);return true}
Object.assign(window.Fundo,{desenha,pronto:()=>!(gl&&gl.isContextLost())});
})();

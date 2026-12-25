// My portrait, drawn as dots. Each dot carries a place in space, a direction and a tone, all measured from my own photo.
// Night: glowing dots on dark green. Day: emerald ink dots on light. A soft gold light follows the pointer.
(()=>{const box=document.getElementById('face'),card=document.querySelector('.tilt .shine'),fine=matchMedia('(hover:hover) and (pointer:fine)').matches,lite=!fine||innerWidth<701||(navigator.connection&&navigator.connection.saveData),still=SITE.still;
const fail=e=>{document.documentElement.classList.add('nodots');if(e)console.error(e)};
const s=document.createElement('script');s.src=lite?'assets/data/dots-small.js':'assets/data/dots.js';s.onerror=()=>fail();s.onload=()=>{try{start()}catch(e){fail(e)}};document.head.append(s);
function start(){
const T=THREE,raw=Uint8Array.from(atob(DOTS),c=>c.charCodeAt(0)),N=raw.length/11|0,v=new DataView(raw.buffer);window.DOTS=0;
const pos=new Float32Array(N*3),dir=new Float32Array(N*2),tone=new Float32Array(N*2),rnd=new Float32Array(N),room=new Float32Array(N);
for(let i=0;i<N;i++){const o=i*11;for(let k=0;k<3;k++)pos[i*3+k]=v.getInt16(o+k*2,true)/30;dir[i*2]=v.getInt8(o+6)/127;dir[i*2+1]=v.getInt8(o+7)/127;tone[i*2]=v.getUint8(o+8)/255;tone[i*2+1]=v.getUint8(o+9)/255;room[i]=v.getUint8(o+10)/25;rnd[i]=Math.random()}
const cv=document.createElement('canvas'),R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:false,premultipliedAlpha:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(20,1,10,9000);R.setClearColor(0,0);
const geo=new T.BufferGeometry(),A=(n,a,k)=>geo.setAttribute(n,new T.BufferAttribute(a,k));A('position',pos,3);A('dir',dir,2);A('tone',tone,2);A('rnd',rnd,1);A('room',room,1);
const U={time:{value:0},come:{value:still?1:0},burst:{value:0},px:{value:1},head:{value:new T.Vector2()},lamp:{value:new T.Vector3(-260,260,420)},lampOn:{value:1},day:{value:0},sweep:{value:9999}};
const PLACE=`attribute vec2 dir,tone;attribute float rnd,room;uniform float time,come,burst,px;uniform vec2 head;
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
float hash(float n){return fract(sin(n)*43758.5453);}vec3 nrm;float e;
vec3 place(){nrm=vec3(dir,sqrt(max(0.,1.-dot(dir,dir))));float w=smoothstep(-130.,30.,position.y);vec3 piv=vec3(-10.,-60.,-40.);
mat3 m=ry(head.x*(.22+.78*w))*rx(head.y*w);vec3 h=m*(position-piv)+piv;nrm=m*nrm;h+=nrm*sin(time*1.3+position.y*.011)*1.6;
float r2=hash(rnd*91.7),t=clamp((come-rnd*.45)/.55,0.,1.);e=t<.5?4.*t*t*t:1.-pow(-2.*t+2.,3.)/2.;
float a=rnd*6.2831853*7.+time*.4;vec3 from=vec3(cos(a)*(400.+r2*46.),60.+sin(a)*(150.+r2*20.),sin(a)*200.);
vec3 p=mix(from,h,e);p+=vec3(sin(rnd*40.),cos(rnd*31.),.9+r2*1.4)*sin(e*3.1415926)*70.;
p+=(nrm*(60.+r2*150.)+vec3(sin(rnd*90.),cos(rnd*70.),0.)*70.)*burst*(.35+rnd);return p;}`;
// a quiet body colour behind the dots, so the circling atoms pass behind me and not through me
const back=new T.Points(geo,new T.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
vertexShader:PLACE+`varying float a;void main(){vec4 m=modelViewMatrix*vec4(place(),1.);gl_Position=projectionMatrix*m;gl_PointSize=min(room,9.)*3.1*px/-m.z;a=smoothstep(.1,.75,tone.y)*smoothstep(.12,.7,nrm.z)*e*e*(1.-burst)*.62;}`,
fragmentShader:`uniform float day;varying float a;void main(){float r=length(gl_PointCoord-.5);if(r>.5)discard;float k=a*smoothstep(.5,.25,r);gl_FragColor=vec4(mix(vec3(.018,.082,.066),vec3(.875,.976,.938),day)*k,k);}`}));
const dots=new T.Points(geo,new T.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
vertexShader:PLACE+`uniform vec3 lamp;uniform float lampOn,day,sweep;varying vec3 c;varying float a;
void main(){vec3 p=place();vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float r2=hash(rnd*17.3),L=tone.x;
vec3 to=lamp-p;float d2=dot(to,to)/90000.,lit=max(dot(nrm,normalize(to)),0.)/(1.+d2*1.5)*lampOn;float rim=pow(1.-abs(nrm.z),3.);
float band=p.y-p.x*.5-sweep,sh=exp(-band*band/3600.);float s;
if(day<.5){float b=.09+L*L*1.38+L*.12+rim*.18;b*=.94+.12*r2;b+=lit*(.10+L*.62);
 c=mix(vec3(.075,.36,.29),vec3(.08,.78,.56),smoothstep(.05,.55,b));c=mix(c,vec3(.941,.992,.976),smoothstep(.45,1.1,b));c=mix(c,vec3(.98,.70,.22),clamp(lit*lit*1.1+sh*.6,0.,.5));
 b+=sh*.35;a=clamp(b*1.25,0.,1.);s=.50+.74*sqrt(clamp(b,0.,1.2))+.06*(r2-.5);}
else{float k=1.-smoothstep(.02,1.02,L);k=clamp(k+rim*.12-lit*.10,0.,1.);c=mix(vec3(.063,.68,.475),vec3(.024,.165,.133),smoothstep(.15,.85,k));
 c=mix(c,vec3(.063,.62,.50),clamp(lit*lit*1.1,0.,.5));c=mix(c,vec3(.96,.62,.043),sh*.65);a=.45+.55*smoothstep(.02,.5,k);s=.24+1.0*pow(k,.6)+.06*(r2-.5);}
a*=smoothstep(0.,.35,tone.y)*mix(.75,1.,e);s*=.55+.45*tone.y;gl_PointSize=max(1.,min(room,9.)*s*px/-m.z);}`,
fragmentShader:`varying vec3 c;varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;float k=a*smoothstep(1.,.62,r);if(k<.004)discard;gl_FragColor=vec4(c*k,k);}`}));
back.frustumCulled=dots.frustumCulled=false;dots.renderOrder=1;scene.add(back,dots);
box.append(cv);
// on the About tab the same portrait moves into the card
const slot=document.createElement('div');slot.className='me3d';slot.setAttribute('role','img');slot.setAttribute('aria-label',box.getAttribute('aria-label'));card.after(slot);const mono=document.querySelector('.mono');if(mono)mono.remove();
let home=box,w=0,h=0;
const fit=()=>{const H=home.offsetHeight,W=Math.round(home==box?H*1.36:home.offsetWidth);if(!H||(W==w&&H==h))return;w=W;h=H;const d=Math.min(2,Math.max(lite?1.5:1,devicePixelRatio||1));R.setPixelRatio(d);R.setSize(W,H,false);cv.style.width=W+'px';cv.style.height=H+'px';cv.style.marginLeft=-W/2+'px';
 cam.aspect=W/H;const D=500/Math.tan(Math.PI/18);cam.position.set(home==box?0:-14,0,D);cam.updateProjectionMatrix();U.px.value=H*d*D/1000;};
let mx=0,my=0,seen=-1e9,last=0,t0=0,kick=0,raf=0;
const put=()=>{const {view,tone}=SITE.get(),to=view=='about'?slot:box;U.day.value=tone=='day'?1:0;if(to!=home){home=to;to.append(cv);w=0}return view=='home'||view=='about'};
const want=new T.Vector3(),lim=x=>Math.max(-1,Math.min(1,x));
const frame=t=>{raf=requestAnimationFrame(frame);const on=put();if(document.hidden||!on||(home==box&&scrollY>innerHeight)){last=t;return}fit();const dt=Math.min(.05,(t-last)/1000);last=t;if(!t0)t0=t;const T0=(t-t0)/1000,ease=k=>1-Math.exp(-dt*k);
 U.time.value=T0;U.come.value=Math.min(1,T0/2.3);kick*=Math.exp(-dt*2.1);U.burst.value=kick;const q=(T0-2)/2;U.sweep.value=q<0||q>1?9999:620-q*1400;
 let hx,hy;if(t-seen>3500){want.set(330*Math.sin(.45*T0),150+170*Math.cos(.33*T0),380);hx=.26*Math.sin(.55*T0);hy=.07*Math.cos(.4*T0)}
 else{const r=home.getBoundingClientRect(),k=1000/r.height,x=(mx-r.left-r.width/2)*k,y=(r.top+r.height/2-my)*k;want.set(Math.max(-620,Math.min(620,x)),y,330);hx=.36*lim((mx-r.left-r.width/2)/(innerWidth*.46));hy=-.13*lim((r.top+r.height*.36-my)/(innerHeight*.5))}
 U.lamp.value.lerp(want,ease(6));U.head.value.x+=(hx-U.head.value.x)*ease(4);U.head.value.y+=(hy-U.head.value.y)*ease(4);R.render(scene,cam)};
const once=()=>{if(put()){fit();R.render(scene,cam)}};
if(still){const later=()=>requestAnimationFrame(once);once();addEventListener('resize',later);addEventListener('hashchange',later);matchMedia('(prefers-color-scheme:dark)').addEventListener('change',later);new MutationObserver(later).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})}
else{const look=e=>{mx=e.clientX;my=e.clientY;seen=performance.now()};addEventListener('pointermove',look,{passive:true});addEventListener('pointerdown',look,{passive:true});
 for(const e of[box,slot])e.addEventListener('click',()=>kick=1);raf=requestAnimationFrame(frame)}
cv.addEventListener('webglcontextlost',()=>fail());
SITE.portrait={cv,U,shot:()=>{R.render(scene,cam);return cv.toDataURL()}};
}})();

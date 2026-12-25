// One set of balls, one per protein atom, that rebuilds itself into a new object for each section.
// The 84 peptide atoms are always the gold ones, so they carry the story from shape to shape.
try{
if(!MOL.n)throw Error("atoms.js did not load");
const T=THREE,N=MOL.n,still=SITE.still,cv=document.getElementById('gl');
const raw=new Int16Array(Uint8Array.from(atob(MOL.data),c=>c.charCodeAt(0)).buffer);
const R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:false}),scene=new T.Scene(),cam=new T.PerspectiveCamera(28,1,1,900);

// ---------- shapes: each returns x, y, z, radius, colour, openness per ball ----------
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,mix=(a,b,t)=>a+(b-a)*t;
const TEAL=0,PALE=1,RED=2,DARK=3,GOLD=4,K=84; // balls 0..K-1 are the peptide
const RGB={night:[[.063,.725,.506],[.86,.97,.94],[.96,.62,.043],[.07,.40,.32],[.176,.831,.749]],day:[[.063,.70,.49],[.66,.92,.84],[.96,.62,.043],[.05,.31,.25],[.176,.80,.72]]}; // emerald, mist, amber, jade, cyan
const make=f=>{const o=new Float32Array(N*6);for(let i=0;i<N;i++)o.set(f(i),i*6);return o};
const inBall=r=>{const u=2*rnd()-1,a=rnd()*6.2832,q=r*Math.cbrt(rnd()),s=Math.sqrt(1-u*u);return[q*s*Math.cos(a),q*u,q*s*Math.sin(a)]};
const onBall=(r,i,n)=>{const u=1-2*(i+.5)/n,a=i*2.39996,s=Math.sqrt(1-u*u);return[r*s*Math.cos(a),r*u,r*s*Math.sin(a)]};
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const kind=i=>raw[i*5+4],atom=i=>[raw[i*5]/100,raw[i*5+1]/100,raw[i*5+2]/100];
const protein=make(i=>{const a=atom(i),k=kind(i);return[a[0]+2,a[1]+26,a[2]+4,k<10?2.05:1.8,k<10?RED:k==10?TEAL:PALE,k<10?1:raw[i*5+3]/100]});
const S2={};const S={protein,final:protein,
open:make(i=>{const a=atom(i);if(i<K)return[a[0]*2.7,a[1]*2.7,a[2]*2.7,2.5,RED,1];
 const c=[a[0]+4,a[1]+18,a[2]+4],l=Math.hypot(...c)||1,f=1+24/l;return[c[0]*f*.62,c[1]*f-3,-Math.abs(c[2]*f)-9,.62,kind(i)==10?PALE:DARK,1]}),
ring:make(i=>{const a=i/N*6.2832*7,b=rnd()*6.2832,q=i<K?3:4.5*Math.sqrt(rnd()),r=37+q*Math.cos(b)+(i%3-1)*3.6;
 return[r*Math.cos(a),r*Math.sin(a)*1.08,q*Math.sin(b)*1.6,i<K?1.5:.5+rnd()*.95,i<K?RED:i%3?TEAL:PALE,1]}),
retrieval:(()=>{const M=62,RANK=new Int8Array(N).fill(-1),C=[...Array(M)].map((_,i)=>onBall(23+11*rnd(),i,M)),near=C.map((c,i)=>[c[0]*.5+c[1]*.35+c[2]*.8,i]).sort((a,b)=>b[0]-a[0]).slice(0,3).map(v=>v[1]);
 const o=make(i=>{if(i<42)return[...inBall(4.6),1.9,RED,1];
  if(i<K){RANK[i]=i%3;const c=C[near[i%3]],t=(Math.floor((i-42)/3)+3.5)/18;return[c[0]*t,c[1]*t,c[2]*t,.7,RED,1]}
  const k=i%M,hit=near.indexOf(k),p=add(C[k],inBall(hit>=0?3.4:2.6));RANK[i]=hit;return[...p,hit>=0?1.45:1,hit>=0?GOLD:k%4?TEAL:PALE,1]});S2.rank=RANK;return o})(),
graph:(()=>{const M=17,H=[[0,0,0]].concat([...Array(M-1)].map((_,i)=>{const p=onBall(23+10*rnd(),i,M-1);if(Math.hypot(p[0],p[1])<15)p[0]+=p[0]<0?-17:17;p[2]*=.75;return p})),Z=H.map((_,i)=>i?2.6+2.6*rnd():6),E=[];
 for(let i=1;i<M;i++){if(i%2)E.push([0,i]);const d=H.map((h,j)=>[j&&j!=i?Math.hypot(h[0]-H[i][0],h[1]-H[i][1],h[2]-H[i][2]):1e9,j]).sort((a,b)=>a[0]-b[0]);E.push([i,d[0][1]],[i,d[1][1]])}
 return make(i=>{if(i<K)return[...onBall(5.6,i,K),1.75,RED,1];
  if(i%5<3){const h=1+i%(M-1),p=onBall(Z[h],rnd()*150|0,150);return[...add(H[h],p),1,[TEAL,PALE,DARK,TEAL,GOLD][h%5],1]}
  const e=E[((i/5|0)*2+i%5-3)%E.length],t=rnd(),a=H[e[0]],b=H[e[1]];return[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t),.42,PALE,1]})})(),
peptides:make(i=>{const c=i%7,mut=i<K,s0=Math.floor(i/7)%10,s=mut?5:s0<5?s0:s0+1,x=s*7.2-36,ph=x*.13+c*.9,q=inBall(mut?3.4:3);
 return[x+q[0],(c-3)*10.5+Math.sin(ph)*3.2+q[1],Math.cos(ph)*7+(c%2?6:-6)+q[2],mut?1.9:1.3,mut?RED:[TEAL,PALE,DARK][(s*5+c*3)%3],1]}),
membrane:make(i=>{if(i<K){const p=onBall(5.4,i,K);return[p[0]*1.25,p[1]*.8+29,p[2],1.8,RED,1]}
 const j=i-K;if(j<1100){const side=j%2?-1:1;return add(inBall(1.6),[Math.sin(j*2.39996)*17,0,0]).slice(0,0).concat((()=>{const L=j%2?1:-1,b=(j>>1)%275,h=(b/274-.5)*2,q=(j>>1)<275;const x=L*(q?6.5+2.6*Math.cos(b*.55):9),z=q?2.6*Math.sin(b*.55):0;
   if(q)return[x,h*15-9,z,1.5,GOLD,1];const d=b%2,p=inBall(6.6);return[L*(d?8:12.5)+p[0]*.8,(d?10:21)+p[1],p[2],1.7,TEAL,1]})())}
 const m=j-1100,n=N-K-1100,t=m%5,r=40*Math.sqrt((m+.5)/n),a=m*2.39996,up=m%2?1:-1;
 return[r*Math.cos(a),-9+up*(t<3?9.5:3+rnd()*4),r*Math.sin(a)*.8,t<3?1.65:.6,t<3?(m%7?PALE:TEAL):DARK,1]}),
slabs:make(i=>{if(i<K){const a=i/K*6.2832;return[Math.cos(a)*34,-31,Math.sin(a)*20,1.1,RED,1]}
 const j=i-K,b=j%5,k=(j-b)/5,x=k%22-10.5,y=(k/22|0)-13.5,a=(b-2)*.30;return[(b-2)*13+x*.95*Math.sin(.95+a),y*1.75,-x*1.25+Math.abs(b-2)*-3,1.05,[TEAL,PALE,TEAL,PALE,DARK][b],1]}),
desk:(()=>{const ID=new Int8Array(N).fill(-1),O=[[-23,-4,3],[-8,-13,10],[7,-3,-5],[22,-6,1],[11,-14,12]];
 const put=(id,p)=>{ID[CUR]=id;return p},box=(w,h,d)=>[(rnd()-.5)*w,(rnd()-.5)*h,(rnd()-.5)*d];
 let CUR=0;const o=make(i=>{CUR=i;
  if(i<K){const p=onBall(3.4,i,K);return put(0,[O[0][0]+p[0],O[0][1]+11+p[1],O[0][2]+p[2],1.3,RED,1])} // the peptide, floating above the model
  const j=i-K;
  if(j<1020){const k=j%34,l=(j/34|0),x=(k/33-.5)*70,z=(l/29-.5)*34;return[x,-16+Math.abs(z)*.02,z+1,1.15,(k+l)%5?PALE:TEAL,1]} // desk top
  if(j<1620){const a=atom(j%N),k=kind(j%N);return put(0,[O[0][0]+a[0]*.30+.6,O[0][1]+a[1]*.30+7.8,O[0][2]+a[2]*.30+1.2,1.05,k<10?RED:k==10?TEAL:PALE,1])} // protein model on its stand
  if(j<1700){const t=(j-1620)/80*6.2832;return put(0,[O[0][0]+Math.cos(t)*3.4,O[0][1]-.5+((j-1620)%2)*5,O[0][2]+Math.sin(t)*3.4,.85,DARK,1])} // the stand
  if(j<2060){const m=j-1700,sh=m%5,k=(m-sh)/5,x=(k%9/8-.5)*15,z=(((k/9|0)/7)-.5)*19,a=(sh-2)*.09;
   return put(1,[O[1][0]+x*Math.cos(a)-z*Math.sin(a),O[1][1]+1.2+sh*2.2,O[1][2]+x*Math.sin(a)+z*Math.cos(a),1,sh%2?PALE:GOLD,1])} // stack of papers
  if(j<2560){const m=j-2060;
   if(m<380){const k=m,x=(k%20/19-.5)*23,y=(((k/20|0)/18)-.5)*14,e=Math.abs(x)>10.4||Math.abs(y)>6.2;
    return put(2,[O[2][0]+x,O[2][1]+8+y,O[2][2]-1.1,1.05,e?PALE:k%7?TEAL:DARK,1])}
   const q=m-380;return put(2,[O[2][0]+(rnd()-.5)*(q<70?3:13),O[2][1]+(q<70?rnd()*3:0),O[2][2]+(rnd()-.5)*(q<70?3:7),.9,PALE,1])} // screen and its foot
  if(j<2860){const m=j-2560,t=m/300*6.2832,u=m%4,w=11-u*.9,h=13-u*.9,e=Math.abs(Math.cos(t))>Math.abs(Math.sin(t)),
    x=e?Math.sign(Math.cos(t))*w/2:Math.cos(t)/Math.abs(Math.sin(t)||1)*w/2,y=e?Math.sin(t)/Math.abs(Math.cos(t)||1)*h/2:Math.sign(Math.sin(t))*h/2;
   return put(3,[O[3][0]+x,O[3][1]+8+y,O[3][2]-.8+u*.25,.95,u?GOLD:PALE,1])} // picture frame
  const m=j-2860,u=m%3,k=(m-u)/3,x=(k%15/14-.5)*19,z=((k/15|0)/7-.5)*13;
  return put(4,[O[4][0]+x,O[4][1]+1.2+u*.7+(u==2?Math.max(0,4.4-Math.abs(x)*.46-Math.abs(z)*.34):0),O[4][2]+z,1,u==2?GOLD:PALE,1])}); // envelope with its flap
 S2.deskId=ID;S2.deskAt=O.map((c,i)=>[c[0],c[1]+(i==0?17:i==2?17:i==3?16:7),c[2]]);return o})(),
plates:make(i=>{if(i<K)return[0,0,0,1.5,RED,1];const j=i-K,p=j%4,k=j>>2,w=28,x=k%w,z=k/w|0;return[(x-13.5)*2.35,27-p*18,(z-13.2)*2.35,p==1?1+.75*Math.abs(Math.sin(x*1.7)*Math.cos(z*2.3)):1.12,[PALE,TEAL,TEAL,PALE][p],1]})};
// a tilted swirl of every atom that circles the character on the opening screen; the peptide floats beside the head
S.orbit=make(i=>{if(i<K){const a=atom(i);return[a[0]*.62-43,a[1]*.62+27,a[2]*.62+6,1.35,RED,1]}
 const b=i%4,a=rnd()*6.2832,q=(b==3?3.4:1.5)*Math.sqrt(-2*Math.log(rnd()*.999+1e-6))*.6,h=rnd()*6.2832,r=[37,41.5,46,42][b]+q*Math.cos(h),x=r*Math.cos(a),z=r*Math.sin(a),y=q*Math.sin(h),t=[.16,-.10,.05,.02][b],big=rnd()<.05;
 return[x*Math.cos(t)-y*Math.sin(t),x*Math.sin(t)+y*Math.cos(t),z,big?1.9+rnd()*.7:.4+rnd()*.75,big&&i%3==0?GOLD:i%3?TEAL:PALE,1]});
// yaw, pitch, where on screen (desktop x, share of half width), scale, idle spin
const VIEW={orbit:[0,.42,.42,1,.55],protein:[-.55,.16,.46,1.02,.16],final:[2.2,.2,.5,.98,.16],open:[0,.12,.5,.8,.05],ring:[-.35,-.25,.5,.84,.05],retrieval:[.3,.2,.49,.94,.3],graph:[0,.25,.49,.94,.3],peptides:[-.5,.22,.49,.74,.14],membrane:[.45,.2,.49,.9,.2],plates:[.72,.42,.49,.72,.1],desk:[-.3,.3,0,1.18,.03],slabs:[-.72,.2,.61,.58,.14]};

// ---------- balls drawn as lit spheres in the shader ----------
const pos=new Float32Array(N*3),col=new Float32Array(N*3),rad=new Float32Array(N),open=new Float32Array(N),vel=new Float32Array(N*3);
const geo=new T.BufferGeometry(),A=(n,a,k)=>geo.setAttribute(n,new T.BufferAttribute(a,k).setUsage(T.DynamicDrawUsage));
A('position',pos,3);A('tint',col,3);A('rad',rad,1);A('open',open,1);
const U={H:{value:1},bg:{value:new T.Vector3()},mid:{value:200},gain:{value:1}};
const mat=new T.ShaderMaterial({uniforms:U,extensions:{fragDepth:true},vertexShader:`
attribute vec3 tint;attribute float rad,open;uniform float H;varying vec3 c;varying float r,o,vz;
void main(){vec4 m=modelViewMatrix*vec4(position,1.);r=rad*length(modelMatrix[0].xyz);c=tint;o=open;vz=m.z;gl_Position=projectionMatrix*m;gl_PointSize=max(1.,r*projectionMatrix[1][1]*H/-m.z);}`,
fragmentShader:`uniform mat4 projectionMatrix;uniform vec3 bg;uniform float mid;varying vec3 c;varying float r,o,vz;
void main(){vec2 p=gl_PointCoord*2.-1.;p.y=-p.y;float d=dot(p,p);if(d>1.)discard;vec3 n=vec3(p,sqrt(1.-d));
float z=vz+r*n.z;gl_FragDepthEXT=.5*(projectionMatrix[2][2]*z+projectionMatrix[3][2])/-z+.5;
vec3 L=normalize(vec3(-.45,.75,.6));float key=clamp(dot(n,L)*.62+.38,0.,1.);
float spec=pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),60.)*.7*o;float kick=pow(max(dot(n,normalize(vec3(.85,-.35,.15))),0.),2.)*.42*o;float rim=pow(1.-n.z,3.)*.30;
vec3 k=c*(.20+.98*key)*mix(.30,1.,o)+vec3(.18,.80,.62)*kick*c.g;k+=spec+rim*mix(bg,vec3(1),.3)*o;
float fog=smoothstep(mid-8.,mid+58.,-z)*.62;gl_FragColor=vec4(mix(k,bg,fog),1.);}`});
const pts=new T.Points(geo,mat),g=new T.Group();pts.frustumCulled=false;g.add(pts);scene.add(g);
// out-of-focus specks that give the stage depth
const D=still?70:110,dp=new Float32Array(D*3),dr=new Float32Array(D);for(let i=0;i<D;i++){dp.set([(rnd()-.5)*230,(rnd()-.5)*130,(rnd()-.5)*150-10],i*3);dr[i]=.5+rnd()*rnd()*3.4}
const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));dg.setAttribute('rad',new T.BufferAttribute(dr,1));
const dust=new T.Points(dg,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,vertexShader:`attribute float rad;uniform float H;varying float a;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=rad*projectionMatrix[1][1]*H/-m.z;a=.34/(1.+rad);}`,
fragmentShader:`uniform vec3 bg;varying float a;void main(){float d=length(gl_PointCoord*2.-1.);gl_FragColor=vec4(bg.r>.4?vec3(.063,.65,.47):vec3(.35,.80,.70),a*smoothstep(1.,.55,d));}`}));dust.frustumCulled=false;scene.add(dust);

const BG={day:[.80,.945,.90],night:[.062,.18,.152]};
const st={yaw:-1.6,pitch:.1,ox:.42,s:1,dy:0,dp:0,bg:[1,1,1]};let cur=SITE.get(),spin=0,since=0,W=1,H=1,small=false,drag=null,last=0,raf=0;
let quality=1,slow=0; // drops the drawing resolution on devices that cannot keep up
st.bg=[...BG[cur.tone]];
const ptr={x:1e6,y:1e6,on:0};
// open with the protein slightly burst apart, already in colour, so it pulls itself together
for(let i=0;i<N;i++){const q=S.protein,b=i*6,p=inBall(9),f=still?1:1.55;for(let k=0;k<3;k++){pos[i*3+k]=q[b+k]*f+(still?0:p[k]);col[i*3+k]=RGB[cur.tone][q[b+4]][k]}rad[i]=q[b+3]*(still?1:.6);open[i]=q[b+5]}
// where the character stands, so the atoms can circle it
let fx=0,fy=0,tall=600,room=1e4; // room: pixels between the words and the character
const measure=()=>{const f=document.getElementById('face');if(f.offsetParent){fx=f.offsetLeft;fy=f.offsetTop+f.offsetHeight*.44;tall=f.offsetHeight;const t=document.querySelector('#hero .t').getBoundingClientRect();room=small?1e4:Math.max(tall*.4,fx-t.right-14)}};
const size=()=>{W=innerWidth;H=document.documentElement.clientHeight;small=matchMedia('(max-width:900px) and (orientation:portrait),(max-width:700px)').matches;measure();const d=Math.min(2,Math.max(1.5,devicePixelRatio||1))*quality;R.setPixelRatio(d);R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();U.H.value=H*d};

function frame(t){raf=0;
 const gap=t-last;if(!still&&gap<200){slow=slow*.97+(gap>26?.03:0);if(slow>.6&&quality>.5){quality-=.25;slow=0;size()}}
 const dt=still?1:Math.min(2.2,(t-last)/16.7||1);last=t;since+=dt;
 const {shape,tone,pick,plate}=cur,Q=S[shape],V=VIEW[shape],P=RGB[tone],e=still?1:1-Math.pow(.94,dt);
 // camera: fit a 42-unit radius into the free part of the screen
 const fh=small?.42:.92,fw=small?.98:.54,half=42/Math.min(fh,fw*W/H),dist=half/Math.tan(cam.fov*Math.PI/360);
 cam.position.z=dist;cam.near=Math.max(1,dist-120);cam.far=dist+260;cam.updateProjectionMatrix();U.mid.value=dist;
 spin+=still?0:dt*.016;if(!drag){st.dy*=Math.pow(.992,dt);st.dp*=Math.pow(.97,dt)}
 st.yaw+=(V[0]-st.yaw)*e;st.pitch+=(V[1]-st.pitch)*e;st.ox+=(V[2]-st.ox)*e;st.s+=(V[3]-st.s)*e;
 for(let k=0;k<3;k++)U.bg.value.setComponent(k,st.bg[k]+=(BG[tone][k]-st.bg[k])*e);
 const orbit=shape=='orbit',px=2*half/H; // px: world units per screen pixel
 g.position.set(orbit?(fx-W/2)*px:small?0:st.ox*half*W/H,orbit?(H/2-fy+scrollY)*px:small?(shape=='ring'||shape=='desk'?0:scrollY*px)+half*(shape=='ring'?1-(78+Math.min(W*.6,H*.35)/2-scrollY)*2/H:shape=='slabs'?.63:.52):shape=='ring'?scrollY*2*half/H:2.5,0);
 g.scale.setScalar(orbit?st.s*Math.min(tall*.62,room)*px/50:st.s*(small?shape=='ring'?.98:shape=='slabs'?1.15:shape=='desk'?1.06:.9:1));
 g.rotation.set(st.pitch+st.dp+(still?0:ptr.on*(ptr.y/H-.5)*.16),st.yaw+st.dy+Math.sin(spin*.5)*V[4]*1.6+(still?0:ptr.on*(ptr.x/W-.5)*.24),0);
 dust.rotation.y=spin*.03+st.yaw*.08;dust.rotation.x=(still?0:ptr.on*(ptr.y/H-.5)*.05);
 g.updateMatrixWorld();
 // pointer in group space, so balls near it can be pushed aside
 const m=g.matrixWorld.elements,mx=(ptr.x/W*2-1)*half*W/H-g.position.x,my=(1-ptr.y/H*2)*half-g.position.y,reach=11,sc=st.s*st.s;
 const stiff=.028*dt,damp=Math.pow(.84,dt);
 for(let i=0;i<N;i++){const a=i*3,b=i*6;let x=Q[b],y=Q[b+1],z=Q[b+2],r=Q[b+3],c=P[Q[b+4]],dim=1;
  if(orbit&&i<K&&H<500){y-=13;x-=4} // short screens: keep the peptide clear of the menu
  if(shape=='open'&&i<K&&pick>=0){if(kind(i)!=pick){c=P[PALE];r*=.8}else r*=1.25}
  if(shape=='plates'){if(i<K){const q=((i/K+spin*.05)%1);y=30-q*60;x=Math.sin(q*18.85)*9;z=Math.cos(q*18.85)*9}else{const p=(i-K)%4;if(plate>=0){if(p!=plate){dim=.45;r*=.7}else{r*=1.3;c=P[RED]}}}}
  if(shape=='retrieval'&&plate>=0&&i>=42){const g=S2.rank[i];if(g==plate){r*=1.5;c=P[RED]}else if(g>=0){r*=.85;dim=.55}else dim=.38}
  if(shape=='desk'&&plate>=0){const g=S2.deskId[i];if(g==plate){r*=1.3;c=P[RED]}else if(g>=0)dim=.62;else dim=.5}
  if(shape=='slabs'&&plate>=0&&i>=K){if((i-K)%5==plate){r*=1.3;y+=6;c=P[RED]}else dim=.5}
  if(still){pos[a]=x;pos[a+1]=y;pos[a+2]=z}
  else{const wait=Math.min(1,Math.max(0,(since-(i*7%97)*.35)/16)),k=stiff*wait*(i<K?1.25:1);
   let vx=vel[a]+(x-pos[a])*k,vy=vel[a+1]+(y-pos[a+1])*k,vz=vel[a+2]+(z-pos[a+2])*k;
   if(ptr.on){const X=pos[a],Y=pos[a+1],Z=pos[a+2],dx=m[0]*X+m[4]*Y+m[8]*Z-mx,dy=m[1]*X+m[5]*Y+m[9]*Z-my,d=dx*dx+dy*dy;
    if(d<reach*reach){const l=Math.sqrt(d)+.01,f=(1-l/reach)*.5*dt/l/sc,fx=dx*f,fy=dy*f;vx+=m[0]*fx+m[1]*fy;vy+=m[4]*fx+m[5]*fy;vz+=m[8]*fx+m[9]*fy}}
   vel[a]=vx*damp;vel[a+1]=vy*damp;vel[a+2]=vz*damp;pos[a]+=vel[a]*dt;pos[a+1]+=vel[a+1]*dt;pos[a+2]+=vel[a+2]*dt}
  rad[i]+=(r-rad[i])*e;open[i]+=(Q[b+5]-open[i])*e;
  for(let k=0;k<3;k++){const v=dim<1?mix(BG[tone][k],c[k],dim):c[k];col[a+k]+=(v-col[a+k])*e}}
 for(const n in geo.attributes)geo.attributes[n].needsUpdate=true;
 if(shape=='desk'&&SITE.place){const v=new T.Vector3();SITE.place(S2.deskAt.map(a=>{v.set(a[0],a[1],a[2]).applyMatrix4(g.matrixWorld).project(cam);return[(v.x*.5+.5)*W,(-v.y*.5+.5)*H,v.z<1]}))}
 R.render(scene,cam);
 if(!still&&!document.hidden)wake()}
const wake=()=>{if(!raf)raf=requestAnimationFrame(frame)};
SITE.on(()=>{const n=SITE.get();if(n.shape!=cur.shape){since=0;st.dy%=6.2832}cur=n;measure();wake()});
size();wake();document.fonts&&document.fonts.ready.then(()=>{measure();wake()});
let vw=innerWidth;addEventListener('resize',()=>{if(small&&innerWidth==vw&&Math.abs(document.documentElement.clientHeight-H)<130)return;vw=innerWidth;size();wake()});
if(still)addEventListener('scroll',()=>wake(),{passive:true});
document.addEventListener('visibilitychange',()=>{last=performance.now();wake()});

// ---------- hands on: push, spin, scatter ----------
const free=t=>t.closest&&!t.closest('a,button,p,h2,h3,li,h1,label,article,dialog,.sheet,footer,.wide,.spot,.card,.num,nav,.tools');
const scatter=(X,Y)=>{if(still)return;const half=cam.position.z*Math.tan(cam.fov*Math.PI/360),m=g.matrixWorld.elements,mx=(X/W*2-1)*half*W/H-g.position.x,my=(1-Y/H*2)*half-g.position.y;
 for(let i=0;i<N;i++){const a=i*3,x=pos[a],y=pos[a+1],z=pos[a+2],dx=m[0]*x+m[4]*y+m[8]*z-mx,dy=m[1]*x+m[5]*y+m[9]*z-my,dz=m[2]*x+m[6]*y+m[10]*z,l=Math.hypot(dx,dy,dz)+1,f=5*Math.exp(-l/22)/l;
  const fx=dx*f,fy=dy*f,fz=dz*f;vel[a]+=m[0]*fx+m[1]*fy+m[2]*fz;vel[a+1]+=m[4]*fx+m[5]*fy+m[6]*fz;vel[a+2]+=m[8]*fx+m[9]*fy+m[10]*fz}};
document.querySelector('main').style.touchAction='pan-y pinch-zoom';
addEventListener('pointerdown',e=>{if(e.button||!free(e.target))return;drag={x:e.clientX,y:e.clientY,far:0,touch:e.pointerType!='mouse'};if(!drag.touch)e.preventDefault()});
addEventListener('pointermove',e=>{if(e.pointerType=='mouse'||drag){ptr.x=e.clientX;ptr.y=e.clientY;ptr.on=1}
 if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.far+=Math.abs(dx)+Math.abs(dy);st.dy+=dx*.008;if(!drag.touch)st.dp+=dy*.006;drag.x=e.clientX;drag.y=e.clientY;wake()},{passive:true});
addEventListener('pointerup',e=>{if(drag&&drag.far<8)scatter(e.clientX,e.clientY);if(drag&&drag.touch)ptr.on=0;drag=null});
addEventListener('pointercancel',()=>{drag=null;ptr.on=0});
document.documentElement.addEventListener('pointerleave',()=>ptr.on=0);
cv.addEventListener('webglcontextlost',()=>document.documentElement.classList.add('nogl'));
}catch(e){document.documentElement.classList.add('nogl');console.error(e)}

import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const Q=new URLSearchParams(location.search), GW=+(Q.get('gw')||720), GH=GW*16/9, W=1080,H=1920;
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
R.setSize(GW,GH,false); R.shadowMap.enabled=true; R.shadowMap.type=T.PCFShadowMap;
const out=document.createElement('canvas'); out.width=W; out.height=H; const X=out.getContext('2d'); document.body.append(out);
const cam=new T.PerspectiveCamera(50,9/16,.1,120);
let seed=1; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}; const rr=(a,b)=>a+rnd()*(b-a);
const mats=new Map();
const M=(c,o={})=>{const k=c+JSON.stringify(o); if(!mats.has(k))mats.set(k,new T.MeshLambertMaterial({color:c,...o})); return mats.get(k)};
const E=(c,i=1)=>M(c,{emissive:c,emissiveIntensity:i});
const geos=new Map(); const G=(k,f)=>{if(!geos.has(k))geos.set(k,f());return geos.get(k)};
function box(w,h,d,m,x=0,y=0,z=0,r=0){const g=G(['b',w,h,d,r].join(),()=>r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d)); return put(new T.Mesh(g,typeof m==='number'?M(m):m),x,y,z)}
function cyl(a,b,h,m,x=0,y=0,z=0,s=12){return put(new T.Mesh(G(['c',a,b,h,s].join(),()=>new T.CylinderGeometry(a,b,h,s)),typeof m==='number'?M(m):m),x,y,z)}
function sph(r,m,x=0,y=0,z=0){return put(new T.Mesh(G('s'+r,()=>new T.SphereGeometry(r,14,10)),typeof m==='number'?M(m):m),x,y,z)}
function put(o,x,y,z){o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o}
const grp=(...c)=>{const g=new T.Group();c.length&&g.add(...c);return g};
const D=Math.PI/180, cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), ease=x=>{x=cl(x);return x*x*(3-2*x)}, mix=(a,b,k)=>a+(b-a)*k;
function tex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');f(g,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.userData={g,c};return t}
function txtPlane(txt,w,h,bg,fg,fs){const t=tex(Math.round(w*256),Math.round(h*256),(g,a,b)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,a,b)}g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';const L=txt.split('\n');let s=fs||b/(L.length*1.25);g.font=`${s}px Lilita`;const mw=Math.max(...L.map(l=>g.measureText(l).width));if(mw>a*.88){s*=a*.88/mw;g.font=`${s}px Lilita`}L.forEach((l,i)=>g.fillText(l,a/2,b/2+(i-(L.length-1)/2)*s*1.2))});
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.25,transparent:!bg}));return m}

/* ---------- personajes propios ---------- */
const C={
 nilo:{sk:0xc98a5e,co:0x1f9e93,pa:0xf2b632,pt:0x37415c,hair:0x33211c,h:'rizo',s:.92},
 vera:{sk:0xf0bd93,co:0xe2574c,pa:0x7fd0c7,pt:0x4b3a63,hair:0xd9702a,h:'trenza',s:.96},
 tito:{sk:0xc98a5e,co:0xf2b632,pa:0xe2574c,pt:0x3d6b4f,hair:0x33211c,h:'mechon',s:.7},
 anselmo:{sk:0xe8ae86,co:0x54407a,pa:0xe9c46a,pt:0x2b2b3a,hair:0xd8d4cc,h:'alcalde',s:1.12},
 pura:{sk:0xdba27a,co:0x8a4f7d,pa:0xf6c9d0,pt:0x5b4a42,hair:0xe9e6e2,h:'mono',s:.95},
 rita:{sk:0x8d5a3c,co:0x7bb662,pa:0xffffff,pt:0x394a6b,hair:0x1d1512,h:'mono',s:.85},
 beto:{sk:0xf3c9a5,co:0x4a7fc1,pa:0xf2b632,pt:0x5a3d2b,hair:0x8a5a2b,h:'rizo',s:.88},
 payaso:{sk:0xf5e6da,co:0xf08a4b,pa:0x43b0c9,pt:0x8a4f7d,hair:0x43b0c9,h:'payaso',s:1},
 mercader:{sk:0x9fb8a8,co:0x24202e,pa:0x6d4fa3,pt:0x17141f,hair:0x24202e,h:'ala',s:1.3},
 mercader2:{sk:0xe3b48f,co:0x2f6f73,pa:0xf2d9a0,pt:0x3b2f2a,hair:0xe9e6e2,h:'mono',s:1.05},
 fotografo:{sk:0xcfc9d6,co:0x34303d,pa:0x8d2f3b,pt:0x1c1a22,hair:0x34303d,h:'ala',s:1.35},
 fotonino:{sk:0xb9b4bd,co:0x807b88,pa:0xa8a3b0,pt:0x57535e,hair:0x57535e,h:'mechon',s:.85},
 piedra:{sk:0x9aa0a6,co:0x858b92,pa:0x9aa0a6,pt:0x757b82,hair:0x6f757c,h:'trenza',s:.9},
 sombra:{all:0x0b0a12,h:'trenza',s:.96},sombra2:{all:0x0b0a12,h:'alcalde',s:1.1},sombra3:{all:0x0b0a12,h:'rizo',s:.8},sombra4:{all:0x0b0a12,h:'mono',s:1}};
C.nilo2={...C.nilo,co:0x4f7571,pa:0x8c8464};
function drawFace(g,f,open,blink,sk){g.clearRect(0,0,256,256);const n='#241a22';
 if(f==='nada'){g.fillStyle='rgba(30,20,30,.35)';for(let i=0;i<5;i++){g.beginPath();g.ellipse(128,128+Math.sin(i)*20,70-i*12,9,.1*i,0,7);g.fill()}return}
 const L=74,Rr=182,y=112; const big=f==='shock'?1.25:f==='susto'?1.12:1;
 g.lineCap='round';g.strokeStyle=n;g.lineWidth=9;
 const closed=blink||f==='sueno'||f==='aguanta';
 if(f==='aguanta'){g.fillStyle='rgba(190,30,90,.45)';g.fillRect(0,0,256,256)}
 for(const x of[L,Rr]){
  if(closed||(f==='feliz'&&open===2)){g.beginPath();g.arc(x,f==='feliz'?y+10:y-8,20,f==='feliz'?Math.PI*1.1:.15*Math.PI,f==='feliz'?Math.PI*1.9:.85*Math.PI);g.stroke()}
  else{g.fillStyle='#fff';g.beginPath();g.ellipse(x,y,25*big,32*big,0,0,7);g.fill();g.fillStyle=f==='malo'?'#c22b3a':n;const p=f==='shock'?.62:1;g.beginPath();g.ellipse(x+(x<128?4:-4),y+3,15*p,21*p,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+8,y-6,6*p,0,7);g.fill()}
  const s=x<128?1:-1; let a=0,b=0; if(f==='enojo'||f==='malo'){a=-12;b=14}else if(f==='triste'||f==='susto'||f==='nervio'){a=8;b=-12}else if(f==='shock'){a=b=-14}else if(f==='serio'){a=b=5}
  g.beginPath();g.moveTo(x-24*s,y-48+a);g.lineTo(x+22*s,y-48+b);g.stroke();
 }
 g.fillStyle='rgba(230,90,90,.28)';if(f==='feliz'||f==='nervio'){g.beginPath();g.ellipse(42,162,20,13,0,0,7);g.ellipse(214,162,20,13,0,0,7);g.fill()}
 const my=190; g.fillStyle='#5b1f2b';
 if(open){g.beginPath();g.ellipse(128,my,open===2?38:25,open===2?26:19,0,0,7);g.fill();g.fillStyle='#e8788a';g.beginPath();g.ellipse(128,my+11,open===2?22:14,8,0,0,7);g.fill()}
 else if(f==='shock'){g.beginPath();g.ellipse(128,my,15,20,0,0,7);g.fill()}
 else if(f==='feliz'||f==='malo'){g.beginPath();g.arc(128,my-22,34,.18*Math.PI,.82*Math.PI);g.stroke()}
 else if(f==='triste'){g.beginPath();g.arc(128,my+26,28,1.2*Math.PI,1.8*Math.PI);g.stroke()}
 else if(f==='susto'||f==='nervio'||f==='aguanta'){g.beginPath();g.moveTo(96,my);for(let i=1;i<=6;i++)g.lineTo(96+i*11,my+(i%2?-8:6));g.stroke()}
 else{g.beginPath();g.moveTo(106,my);g.lineTo(150,my);g.stroke()}
}
function person(id){const c=C[id],k=c.all,own=[];const mm=x=>{const m=new T.MeshLambertMaterial({color:k??x});own.push(m);return m};
 const sk=mm(c.sk),co=mm(c.co),pa=mm(c.pa),pt=mm(c.pt),ha=mm(c.hair),bo=mm(0x4a3428);
 const root=grp(),body=grp(),legs=[],arms=[];root.add(body);
 for(const s of[-1,1]){const l=grp(box(.27,.36,.3,pt,0,-.18,0,.05),box(.31,.18,.42,bo,0,-.42,.05,.07));l.position.set(s*.19,.51,0);root.add(l);legs.push(l)}
 // poncho trapezoidal con retazos
 const po=put(new T.Mesh(G('poncho',()=>{const g=new T.CylinderGeometry(.36,.62,.82,4,1);g.rotateY(Math.PI/4);g.scale(1.05,1,.72);return g.toNonIndexed().computeVertexNormals()||g.toNonIndexed()}),co),0,.86,0);
 po.geometry.computeVertexNormals();body.add(po,box(.2,.2,.03,pa,-.16,.78,.345,0),box(.15,.15,.03,pa,.2,.98,.29,0),box(.9,.07,.64,pa,0,.5,0,.02));
 body.children[1].rotation.x=body.children[2].rotation.x=-.21;
 for(const s of[-1,1]){const a=grp(box(.2,.46,.24,co,0,-.2,0,.06),sph(.135,sk,0,-.48,0));a.position.set(s*.45,1.16,0);body.add(a);arms.push(a)}
 const head=grp();head.position.y=1.28;body.add(head);
 head.add(box(.98,.88,.86,sk,0,.42,0,.17));
 const ft=tex(256,256,()=>{});const face=new T.Mesh(G('face',()=>new T.PlaneGeometry(.84,.84)),new T.MeshLambertMaterial({map:ft,transparent:true,polygonOffset:true,polygonOffsetFactor:-2}));face.position.set(0,.4,.436);if(!k)head.add(face);own.push(face.material);
 const hb=(w,h,d,x,y,z,r=.08,m=ha)=>{const b=box(w,h,d,m,x,y,z,r);head.add(b);return b};
 if(c.h!=='ala'){hb(1.06,.26,.94,0,.84,-.02,.1);hb(1.04,.62,.24,0,.56,-.4,.08)}
 if(c.h==='rizo')for(const[x,y,z]of[[-.35,.98,.2],[0,1.04,.25],[.35,.97,.2],[-.3,1,-.2],[.25,1.03,-.2],[-.5,.75,.1],[.5,.75,.1]])hb(.34,.3,.34,x,y,z,.1);
 if(c.h==='trenza'){hb(.5,.16,.12,-.22,.76,.42,.05);for(let i=0;i<3;i++)hb(.25-.03*i,.25,.25-.03*i,.56,.45-.24*i,-.12,.08);hb(.12,.08,.2,.56,-.17,-.12,.03,pa)}
 if(c.h==='mechon'){hb(.2,.34,.2,.05,1.08,.05,.06).rotation.z=.4;hb(.16,.26,.16,-.12,1.05,.02,.05).rotation.z=-.3}
 if(c.h==='mono'){hb(.44,.38,.44,0,1.12,-.1,.14);hb(.2,.3,.2,-.5,.6,.1,.06);hb(.2,.3,.2,.5,.6,.1,.06)}
 if(c.h==='alcalde'){const hm=mm(0x54407a);hb(1.24,.09,1.1,0,.99,0,.04,hm);hb(.72,.52,.66,.02,1.26,0,.08,hm).rotation.z=-.06;hb(.76,.12,.7,.01,1.09,0,.03,pa);hb(.42,.13,.1,0,.27,.45,.04)}
 if(c.h==='ala'){hb(1.6,.08,1.4,0,.87,0,.03);hb(.95,.34,.85,0,1.03,0,.12);hb(1,.07,.9,0,.93,0,.03,pa)}
 if(c.h==='payaso'){for(const s of[-1,1])hb(.36,.42,.42,s*.58,.62,0,.13);const n=sph(.1,mm(0xe2574c),0,.36,.48);head.add(n)}
 if(k){for(const s of[-1,1])head.add(put(new T.Mesh(G('eye',()=>new T.PlaneGeometry(.13,.2)),new T.MeshBasicMaterial({color:0xcfd6ff})),s*.2,.45,.45))}
 root.scale.setScalar(c.s);const pre=[],PM=new T.MeshBasicMaterial({colorWrite:false,transparent:true});const ms=[];root.traverse(o=>o.isMesh&&o!==face&&ms.push(o));ms.forEach(o=>{const q=new T.Mesh(o.geometry,PM);q.renderOrder=1;q.visible=false;q.userData.pre=1;o.add(q);pre.push(q);o.renderOrder=2});face.renderOrder=3;
 let last='';return{id,root,body,legs,arms,head,own,setFace(f,o,b){const key=f+o+b;if(key!==last&&!k){last=key;drawFace(ft.userData.g,f,o,b);ft.needsUpdate=true}},setOp(v){pre.forEach(q=>q.visible=v<1);own.forEach(m=>{m.transparent=v<1||m===face.material;m.opacity=v});root.visible=v>.02}}}
const FEM={};
function animActor(A,a,lt,d,talkOpen){const[id,x,z,rot,act='idle',o={}]=a,P=A.root,i=A.phase;let px=x,pz=z,ry=rot*D,py=o.y||0;const walk=o.to&&['walk','run','bici','cargar'].includes(act);
 const L=A.legs,Rm=A.arms;L.forEach(l=>l.rotation.set(0,0,0));Rm.forEach((m,j)=>m.rotation.set(0,0,j?.12:-.12));A.head.rotation.set(0,0,0);A.body.rotation.set(0,0,0);A.body.position.set(0,0,0);
 const br=Math.sin(lt*2.6+i);A.body.scale.set(1,1+br*.012,1);A.head.rotation.z=Math.sin(lt*1.3+i)*.035;
 if(walk){const k=cl(lt/d);px=mix(x,o.to[0],k);pz=mix(z,o.to[1],k);ry=Math.atan2(o.to[0]-x,o.to[1]-z);const f=act==='run'?15:9;
  if(act!=='bici'){const s=Math.sin(lt*f);L[0].rotation.x=s*.75;L[1].rotation.x=-s*.75;Rm[0].rotation.x=-s*.7;Rm[1].rotation.x=s*.7;py+=Math.abs(Math.cos(lt*f))*.07;if(act==='run')A.body.rotation.x=.16}}
 switch(act){
  case'wave':Rm[1].rotation.z=2.5+Math.sin(lt*11+i)*.35;A.head.rotation.z+=.08;break;
  case'point':Rm[1].rotation.x=-1.5+Math.sin(lt*5)*.08;Rm[1].rotation.z=.25;break;
  case'pensar':Rm[1].rotation.x=-2.1;Rm[1].rotation.z=-.45;A.head.rotation.z=.13;A.head.rotation.x=-.08;break;
  case'look':A.head.rotation.y=Math.sin(lt*2.4)*.55;break;
  case'temblar':P.userData.j=1;px+=Math.sin(lt*47)*.018;Rm[0].rotation.x=Rm[1].rotation.x=-1.2;Rm[0].rotation.z=.35;Rm[1].rotation.z=-.35;A.head.rotation.x=.06;break;
  case'susto':Rm[0].rotation.z=-2.5+Math.sin(lt*20)*.1;Rm[1].rotation.z=2.5-Math.sin(lt*20)*.1;py+=Math.max(0,Math.sin(cl(lt*4,0,Math.PI)))*.3;break;
  case'saltar':{const h=Math.abs(Math.sin(lt*5+i));py+=h*.4;Rm[0].rotation.z=-2.4*h-.3;Rm[1].rotation.z=2.4*h+.3;break}
  case'reir':A.body.rotation.x=-.12+Math.sin(lt*16+i)*.07;py+=Math.abs(Math.sin(lt*8+i))*.06;Rm[0].rotation.x=Rm[1].rotation.x=-.8;Rm[0].rotation.z=.4;Rm[1].rotation.z=-.4;A.head.rotation.x=-.18;break;
  case'triste':A.head.rotation.x=.28;A.body.rotation.x=.07;break;
  case'talk':Rm[0].rotation.x=-.8+Math.sin(lt*4)*.4;Rm[1].rotation.x=-.8-Math.sin(lt*5)*.4;break;
  case'cargar':Rm[0].rotation.x=Rm[1].rotation.x=-1.25;Rm[0].rotation.z=.25;Rm[1].rotation.z=-.25;break;
  case'cuerda':Rm[0].rotation.x=-1.5+Math.sin(lt*6)*.25;Rm[1].rotation.x=-1.5-Math.sin(lt*6)*.25;Rm[0].rotation.z=.3;Rm[1].rotation.z=-.3;break;
  case'sit':L[0].rotation.x=L[1].rotation.x=-1.5;py-=.12;Rm[0].rotation.x=Rm[1].rotation.x=-.6;break;
  case'bici':{py+=.42;L[0].rotation.x=-.8+Math.sin(lt*10)*.4;L[1].rotation.x=-.8-Math.sin(lt*10)*.4;Rm[0].rotation.x=Rm[1].rotation.x=-1.15;px+=Math.sin(lt*2.5)*.35;break}
 }
 if(talkOpen){A.head.rotation.x-=.05;py+=.015}
 P.position.set(px,py,pz);P.rotation.y=ry;
 let f=o.f||'neutro';const bl=((lt+i*1.7)%3.1)<.12;A.setFace(f,act==='reir'?2:talkOpen?1:0,bl);
 A.setOp(o.fade!==undefined?mix(1,o.fade,ease(lt/(d*.75))):o.op??1);
}

/* ---------- escenarios ---------- */
const SKY={dia:[0x3f9be0,0xcdeeff,0xfff3da,2.3,0xbfe3ff,0x8fae72,1.5],tarde:[0x5a4a9c,0xff9d62,0xffc08a,2.1,0xc79ad0,0x7a5a50,1.25],amanecer:[0x6d8fd0,0xffd2b0,0xffe2c0,2,0xcfd4ff,0x8a8070,1.35],noche:[0x080d2b,0x33407c,0x9db4ff,1.35,0x5566b8,0x2a2c48,1.25],oscuro:[0x020310,0x0c1230,0x6076c0,.6,0x2a3570,0x101222,.8]};
function sky(g,t){const s=SKY[t],m=new T.MeshBasicMaterial({side:T.BackSide,fog:false,depthWrite:false,map:tex(8,256,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(.12,'#'+new T.Color(s[0]).getHexString());q.addColorStop(.54,'#'+new T.Color(s[1]).getHexString());c.fillStyle=q;c.fillRect(0,0,w,h)})});
 g.add(new T.Mesh(new T.SphereGeometry(70,16,16),m));const nt=t==='noche'||t==='oscuro';
 if(nt){const v=[];for(let i=0;i<260;i++){const a=rr(0,6.28),e=rr(.08,1.3);v.push(Math.cos(a)*Math.cos(e)*64,Math.sin(e)*64,Math.sin(a)*Math.cos(e)*64)}const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(v,3));g.add(new T.Points(b,new T.PointsMaterial({color:0xffffff,size:.38,fog:false})));
  const mo=new T.Mesh(new T.BoxGeometry(5,5,5),new T.MeshBasicMaterial({color:0xfff2c4,fog:false}));mo.position.set(-9,26,-55);mo.rotation.set(.5,.6,.2);g.add(mo)}
 else for(let i=0;i<7;i++){const c=grp();for(let j=0;j<3;j++){const b=box(rr(4,8),rr(1.5,2.6),2,new T.MeshBasicMaterial({color:t==='dia'?0xffffff:0xffdcc8,fog:false}),j*3.4-3,rr(-.5,.6),0,.4);b.castShadow=false;c.add(b)}c.position.set(rr(-34,34),rr(16,30),-52);g.add(c)}
 g.fog=new T.Fog(s[1],nt?14:22,nt?60:75);
 const sun=new T.DirectionalLight(s[2],s[3]);sun.position.set(-6,12,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const q=sun.shadow.camera;q.left=q.bottom=-10;q.right=q.top=10;q.far=40;sun.shadow.bias=-.002;sun.shadow.normalBias=.03;g.add(sun,sun.target,new T.HemisphereLight(s[4],s[5],s[6]))}
const WALL=[0xe8c9a0,0xd98e73,0x9fc2b0,0xb9a3cf,0xe6d58c,0x8fb2cc],ROOF=[0x7b3f45,0x3f5673,0x5b4a7a,0x3e6b5a];
function house(nt,i=Math.floor(rnd()*6),o={}){const g=grp(),w=3.4,h=rr(2.5,3.6),d=3.2,wa=M(WALL[i%6]),ro=M(ROOF[(i*3+1)%4]),tr=M(0x5b4032),li=nt?E(0xffc861,1):M(0x6b8ea8);
 g.add(box(w,h,d,wa,0,h/2,0,.06));for(let k=0;k<4;k++)g.add(box(rr(.35,.7),rr(.3,.6),.04,WALL[(i+k+1)%6],rr(-1.3,1.3),rr(.5,h-.4),d/2));
 const sh=G('roof',()=>{const s=new T.Shape();s.moveTo(-2.15,0);s.lineTo(.25,1.75);s.lineTo(2.15,0);const e=new T.ExtrudeGeometry(s,{depth:3.9,bevelEnabled:false});e.translate(0,0,-1.95);return e});const rf=put(new T.Mesh(sh,ro),0,h-.03,0);g.add(rf,box(.45,1.2,.45,tr,-1,h+.95,-.6));
 const dr=grp(box(.92,1.6,.1,tr,.46,.8,0,.03),sph(.06,0xf2b632,.78,.8,.08));dr.position.set(-.46,0,d/2+.05);g.add(box(.9,1.55,.02,E(0xffdf90,1),0,.78,d/2+.02),dr);
 for(const x of[-1.15,1.15])g.add(box(.72,.8,.08,tr,x,1.75,d/2+.02),box(.56,.64,.1,li,x,1.75,d/2+.03),box(.05,.64,.12,tr,x,1.75,d/2+.03));
 g.userData={door:dr,h};return g}
function tree(k=rr(.8,1.3)){const g=grp(cyl(.13,.2,1.3,0x6b4630,0,.65,0,6)),c=[0x4f9a5b,0x3f8553,0x67a94f][Math.floor(rnd()*3)];g.add(box(1.5,1.1,1.5,c,0,1.7,0,.22),box(1.05,.85,1.05,c,.1,2.5,0,.2));g.children[1].rotation.y=rr(0,1);g.scale.setScalar(k);return g}
function lamp(nt,light){const g=grp(cyl(.06,.09,2.7,0x2d2a38,0,1.35,0,6),box(.36,.42,.36,nt?E(0xffd27a,1.2):M(0xe8e2cc),0,2.85,0,.05),box(.5,.09,.5,0x2d2a38,0,3.1,0));if(nt&&light){const l=new T.PointLight(0xffb45e,14,9,1.8);l.position.set(0,2.7,.3);g.add(l)}return g}
const at=(g,x,y,z,r=0)=>{g.position.set(x,y,z);g.rotation.y=r*D;return g};
const SETS={
 calle(g,t){const nt=t==='noche';sky(g,t);g.add(box(80,.2,80,0x7fb069,0,-.1,0),box(4.4,.06,60,0xb9a58c,0,.01,0));
  for(let i=0;i<46;i++)g.add(box(rr(.4,.9),.05,rr(.4,.8),[0xa8937a,0xc8b69c,0x9d8a74][i%3],rr(-1.9,1.9),.025,rr(-26,7),.02));
  let n=0;for(const s of[-1,1])for(let z=-1;z>-26;z-=4.6)g.add(at(house(nt,n++),s*4.7,0,z,-s*68));
  g.add(at(house(nt,2),0,0,-28));for(const s of[-1,1])for(let z=2.5;z>-20;z-=6)g.add(at(lamp(nt,z>-5),s*2.45,0,z));for(let i=0;i<9;i++)g.add(at(tree(),(i%2?1:-1)*rr(8,14),0,rr(-24,0)));
  for(let i=0;i<5;i++)g.add(put(new T.Mesh(G('mt',()=>new T.ConeGeometry(9,13,4)),M(nt?0x2c3560:0x7f9cb0)),(i-2)*13,2,-48))},
 campo(g,t){sky(g,t);const nt=t==='noche';g.add(box(80,.2,80,0x7fb069,0,-.1,0));for(let i=0;i<60;i++)g.add(box(.1,rr(.15,.35),.1,0x5d9150,rr(-7,7),.1,rr(-12,5)));for(let i=0;i<14;i++)g.add(at(tree(),(i%2?1:-1)*rr(4.5,12),0,rr(-20,1)));for(let i=0;i<14;i++)g.add(box(.16,.16,.16,[0xf6c9d0,0xf2b632,0xffffff][i%3],rr(-4,4),.2,rr(-6,4)));for(let i=0;i<5;i++)g.add(put(new T.Mesh(G('mt',()=>new T.ConeGeometry(9,13,4)),M(nt?0x2c3560:0x7f9cb0)),(i-2)*13,2,-48))},
 bosque(g,t){sky(g,t);g.add(box(80,.2,80,0x55804f,0,-.1,0),box(2,.05,14,0x9d8a6a,0,.01,-1));for(let i=0;i<44;i++){const s=i%2?1:-1;g.add(at(tree(rr(1.1,2)),s*rr(3,11),0,rr(-16,2)))}for(let i=0;i<9;i++)g.add(at(tree(1.8),rr(-6,6),0,rr(-17,-8)));for(let i=0;i<10;i++){const s=i%2?1:-1;g.add(cyl(.07,.09,.22,0xf3e6d0,s*rr(1.4,2.6),.1,rr(-4,3),8),)}const l=new T.PointLight(0xffc27a,10,9,1.8);l.position.set(1.5,3,2.5);g.add(l)},
 cuarto(g,t){sky(g,t==='tarde'?'tarde':t==='dia'?'dia':'noche');const w=M(0xb88f86),tr=0x6b4a3a;g.add(box(9,.2,7,0x8a5f45,0,-.1,0));for(let i=-4;i<5;i++)g.add(box(.03,.02,6.6,0x6f4a36,i*.9,.01,0));
  g.add(box(3.7,5,.2,w,-2.75,2.5,-3),box(3.7,5,.2,w,2.75,2.5,-3),box(1.8,1.1,.2,w,0,.55,-3),box(1.8,2.1,.2,w,0,3.95,-3),box(.2,5,7,w,-3.4,2.5,0),box(.2,5,7,w,3.4,2.5,0));
  g.add(box(2,.12,.4,tr,0,1.1,-2.9),box(2,.12,.3,tr,0,2.95,-2.9),box(.08,1.8,.1,tr,0,2,-2.98),box(.12,1.9,.3,tr,-.95,2,-2.9),box(.12,1.9,.3,tr,.95,2,-2.9));
  g.add(cyl(1.7,1.7,.03,0x3f7f84,0,.02,.4,8),cyl(1.2,1.2,.04,0xe9c46a,0,.025,.4,8));
  g.add(box(1.4,.5,2.3,tr,-2.5,.25,-1.6,.05),box(1.3,.3,2.1,0x4a7fc1,-2.5,.6,-1.5,.1),box(1,.22,.5,0xffffff,-2.5,.8,-2.4,.1),box(1,2.2,.6,tr,2.7,1.1,-2.5,.05));for(let i=0;i<9;i++)g.add(box(.09,.4,.3,WALL[i%6],2.33+(i%5)*.17,i<5?1.75:1.05,-2.18));
  g.add(cyl(.04,.04,.4,tr,2.7,2.4,-2.5,6),cyl(.16,.28,.32,E(0xffd98a,1),2.7,2.72,-2.5,8));const l=new T.PointLight(0xffc27a,22,12,1.6);l.position.set(1.3,3.6,1.5);g.add(l);if(t==='noche')g.dim=1},
 aula(g){sky(g,'dia');const w=M(0xd9cfae);g.add(box(9,.2,9,0xa9825c,0,-.1,0),box(9,5,.2,w,0,2.5,-3.4),box(.2,5,8,w,-3.8,2.5,0),box(.2,5,8,w,3.8,2.5,0),box(4.4,1.9,.1,0x5b4032,0,2.5,-3.28));const p=txtPlane('hoy: foto escolar\n¡sonrían!',4.1,1.6,'#2f5d4c','#eef5e6');p.position.set(0,2.5,-3.2);g.add(p);for(const s of[-1,1])for(let z=-2;z<1;z+=1.4)g.add(at(desk(),s*2.5,0,z));const l=new T.PointLight(0xfff0d0,16,12,1.5);l.position.set(0,4,2);g.add(l)},
 sotano(g){sky(g,'oscuro');const w=M(0x5a4d5e);g.add(box(9,.2,9,0x473c46,0,-.1,0),box(9,5,.2,w,0,2.5,-3.4),box(.2,5,8,w,-3.8,2.5,0),box(.2,5,8,w,3.8,2.5,0));for(let i=0;i<30;i++)g.add(box(rr(.4,.8),.28,.06,0x6b5c6e,rr(-3.5,3.5),rr(.3,4.6),-3.28,.02));for(let i=0;i<6;i++)g.add(box(.42,.5,.03,0xe8dfcc,-2.4+i*.95,3.4+.08*(i%2),-2.6));g.add(box(6,.02,.02,0x222222,0,3.68,-2.6));const l=new T.PointLight(0xff5a4a,26,12,1.5);l.position.set(0,3.6,1.5);g.add(l)},
 tienda(g){sky(g,'noche');const w=M(0x4d6a6e),tr=0x6b4a3a;g.add(box(9,.2,9,0x7a5540,0,-.1,0),box(9,5.4,.2,w,0,2.7,-3.6),box(.2,5.4,8,w,-3.6,2.7,0),box(.2,5.4,8,w,3.6,2.7,0));const J=[0x7be0d0,0xffc861,0xf28fb0,0xa9e06a,0xb59cff];
  for(let y=0;y<4;y++){g.add(box(5.6,.1,.6,tr,0,1.5+y*.85,-3.2));for(let i=0;i<8;i++)g.add(cyl(.17,.17,.42,E(J[(i*3+y*2)%5],.75),-2.45+i*.7,1.77+y*.85,-3.15,8),cyl(.12,.12,.1,0x9a6b44,-2.45+i*.7,2.03+y*.85,-3.15,8))}
  g.add(box(3.6,1,.7,tr,0,.5,-.75,.05),box(3.9,.1,.9,0x8f6246,0,1.03,-.75,.03));const l=new T.PointLight(0xffc27a,24,12,1.5);l.position.set(0,4.2,1.8);g.add(l)},
 pozoin(g){sky(g,'oscuro');for(let y=0;y<9;y++)for(let i=0;i<12;i++){const a=(i+y*.5)/12*6.283;const b=box(.98,.46,.3,[0x5d6570,0x4d5560,0x69717c][Math.floor(rnd()*3)],Math.sin(a)*1.9,y*.5+.2,Math.cos(a)*1.9,.05);b.rotation.y=a;g.add(b)}g.add(cyl(2,2,.1,0x3a5a6c,0,-.05,0,16));const l=new T.PointLight(0xbfe0ff,45,14,1.4);l.position.set(.4,7,.4);g.add(l)},
};
function desk(){return grp(box(1.1,.09,.7,0xc08a55,0,.86,0,.02),...[-1,1].flatMap(a=>[-1,1].map(b=>box(.07,.85,.07,0x4b5563,a*.48,.42,b*.28))),box(.6,.07,.5,0xc08a55,0,.5,-.75),box(.6,.6,.07,0xc08a55,0,.85,-1),box(.07,.5,.07,0x4b5563,-.25,.25,-.75),box(.07,.5,.07,0x4b5563,.25,.25,-.75))}

/* ---------- objetos: devuelven [grupo, animación(lt,d)] ---------- */
const PR={
 cartel(o){const p=txtPlane(o.txt,2,1.45,'#f3e2bd','#5b2b2b');p.position.set(0,2.1,.08);return[grp(box(.16,2.6,.16,0x5b4032,-.75,1.3,-.06),box(.16,2.6,.16,0x5b4032,.75,1.3,-.06),box(2.2,1.65,.12,0x7a5540,0,2.1,0,.04),p)]},
 cortina(o){const a=grp(),b=grp();for(let i=0;i<5;i++){a.add(box(.24,2.1,.1,i%2?0x8d2f3b:0xa63c48,i*.21,0,i%2*.04,.04));b.add(box(.24,2.1,.1,i%2?0x8d2f3b:0xa63c48,-i*.21,0,i%2*.04,.04))}a.position.set(-1.05,2,.2);b.position.set(1.05,2,.2);return[grp(a,b,cyl(.04,.04,2.6,0xe9c46a,0,3.1,.2,6)),(t,d)=>{const k=o.anim?ease((t-d*.3)/.7):o.open;a.scale.x=b.scale.x=mix(1.12,.28,k)}].map((g,i)=>{if(!i)g.children[2].rotation.z=Math.PI/2;return g})},
 lluvia(){const g=grp(),m=new T.MeshBasicMaterial({color:0xa9c4ff,transparent:true,opacity:.5}),L=[];for(let i=0;i<70;i++){const b=new T.Mesh(G('dr',()=>new T.BoxGeometry(.018,.4,.018)),m);b.position.set(rr(-2,2),rr(0,5),rr(-1.5,1.4));L.push([b,b.position.y]);g.add(b)}return[g,t=>L.forEach(([b,y])=>b.position.y=((y-t*9)%5+5)%5)]},
 puesto(o){const g=grp(box(3,1,.8,0x6b4a3a,0,.5,0,.04),box(.12,3,.12,0x3b2f2a,-1.45,1.5,0),box(.12,3,.12,0x3b2f2a,1.45,1.5,0));for(let i=0;i<7;i++)g.add(box(.48,.1,1.5,i%2?0x24202e:0x6d4fa3,-1.44+i*.48,3.05,.2));const p=txtPlane(o.txt,2,.8,'#24202e','#f2d9a0');p.position.set(0,.5,.42);g.add(p);return[g]},
 bici(){const g=grp(),fr=M(0xe2574c);for(const z of[-.55,.55]){const w=put(new T.Mesh(G('wh',()=>new T.TorusGeometry(.36,.06,6,18)),M(0x24202e)),0,.4,z);w.rotation.y=Math.PI/2;g.add(w)}g.add(box(.08,.08,1.05,fr,0,.72,0),box(.08,.5,.08,fr,0,.62,-.3),box(.08,.7,.08,fr,0,.75,.5),box(.6,.07,.07,0x24202e,0,1.1,.5),box(.24,.09,.36,0x24202e,0,.92,-.3,.03),box(.4,.28,.28,0xc99a5b,0,.93,.75,.04));return[g]},
 mesa(o){const L=o.food?3.2:2.2;const g=grp(box(L,.1,1.1,0x9a6b44,0,.95,0,.03));for(const a of[-1,1])for(const b of[-1,1])g.add(box(.12,.95,.12,0x6b4a3a,a*(L/2-.15),.47,b*.42));for(let i=0;i<(o.food?7:3);i++){const x=(i-(o.food?3:1))*(o.food?.45:.7);g.add(cyl(.17,.15,.04,0xffffff,x,1.02,.28,10),cyl(.17,.15,.04,0xffffff,x,1.02,-.28,10));if(o.food)g.add(i%2?sph(.12,[0xe2574c,0x7bb662,0xf2b632][i%3],x,1.13,0):box(.26,.2,.2,0xc99a5b,x,1.1,0,.06),cyl(.03,.03,.25,E(0xffe6a8,.9),x+.2,1.12,0,6))}return[g]},
 torre(o){const g=grp(box(2.2,4,2.2,0xcdb898,0,2,0,.05),box(2.6,.25,2.6,0x7a5540,0,4.1,0));for(const a of[-1,1])for(const b of[-1,1])g.add(box(.25,1.9,.25,0x7a5540,a*1.05,5.1,b*1.05));const r=put(new T.Mesh(new T.ConeGeometry(2.1,1.7,4),M(0x5b4a7a)),0,6.9,0);r.rotation.y=Math.PI/4;g.add(r,box(.8,1.5,.1,0x5b4032,0,.75,1.1));const b=grp(cyl(.25,.6,.85,0xe9b84a,0,-.5,0,10),sph(.14,0x7a5540,0,-1,0));b.position.y=5.9;g.add(b);return[g,t=>b.rotation.z=o.ring?Math.sin(t*4.2)*.6:0]},
 cuerda(){return[grp(cyl(.045,.045,6,0xd9b77e,0,3.6,0,6))]},
 rayas(){const p=txtPlane('IIII IIII IIII II\nIIII IIII IIII IIII\nIIII IIII III IIII\nIIII IIII IIII IIII\nIIII II IIII IIII',1.9,1.7,null,'#fff4e0');p.position.set(-.1,3.35,-.1);return[grp(p)]},
 puerta(o){const d=grp(box(1.3,2.5,.12,0x3f7f84,.65,1.25,0,.03),sph(.08,0xf2b632,1.12,1.2,.1));d.position.x=-.65;const p=txtPlane(o.txt,1.15,.4,'#f3e2bd','#5b2b2b');p.position.set(.65,1.9,.075);d.add(p);const l=new T.PointLight(0xffe0a0,o.open?20:7,7,1.6);l.position.set(0,1.5,1);const w=new T.Mesh(new T.PlaneGeometry(1.3,2.5),new T.MeshBasicMaterial({color:0xfff0c0}));w.position.set(0,1.25,-.03);return[grp(d,w,l,box(.2,2.8,.3,0x5b4032,-.77,1.4,0),box(.2,2.8,.3,0x5b4032,.77,1.4,0),box(1.8,.2,.34,0x5b4032,0,2.75,0)),(t,D2)=>d.rotation.y=o.open?-1.7*ease((t-.4)/(D2*.6)):0]},
 ola(){const g=grp();const W=[];for(let i=0;i<13;i++){const b=box(1.9,rr(5,7),2.4,i%2?0x3d86c6:0x4f9ad6,(i-6)*1.6,2.4,0,.3),f=box(1.8,.7,2.6,0xeaf7ff,(i-6)*1.6,5.4,.3,.3);g.add(b,f);W.push([b,f,i])}return[g,(t,d)=>{g.scale.y=1.35;g.position.z=mix(-20,-7,ease(t/d));W.forEach(([b,f,i])=>{const y=Math.sin(t*4+i)*.5;b.position.y=2+y;f.position.y=5.2+y})}]},
 buzon(o){const b=grp(box(.95,.8,1.05,0x3b6ea5,0,0,0,.16),box(.98,.12,1.08,0xf2b632,0,-.2,0,.04),box(.08,.4,.08,0xe2574c,.53,.25,-.1),box(.08,.18,.3,0xe2574c,.53,.42,.02));b.position.y=1.45;const d=grp(box(.8,.62,.07,0x2c5480,0,.31,0,.03));d.position.set(0,-.31,.54);const m=new T.Mesh(new T.PlaneGeometry(.72,.52),o.glow?new T.MeshBasicMaterial({color:0x8cffe0}):new T.MeshBasicMaterial({color:0x0b0a12}));m.position.set(0,0,.535);b.add(d,m);const g=grp(box(.2,1.1,.2,0x6b4a3a,0,.55,0),b);if(o.glow){const l=new T.PointLight(0x6affd8,12,6,1.7);l.position.set(0,1.6,1.3);g.add(l)}return[g,(t)=>{d.rotation.x=o.open?1.9*ease(t/.8):0;b.rotation.z=o.shake?Math.sin(t*38)*.07*(Math.sin(t*5)>0?1:0):0}]},
 perro(o){const c=0xb8763f,h=grp(box(.44,.4,.42,c,0,0,0,.09),box(.24,.18,.2,0xf0d9b8,0,-.08,.27,.05),box(.09,.07,.05,0x241a22,0,-.02,.38),box(.06,.09,.02,0x241a22,-.11,.07,.215),box(.06,.09,.02,0x241a22,.11,.07,.215),box(.12,.3,.1,0x7d4b25,-.25,.02,0,.04),box(.12,.3,.1,0x7d4b25,.25,.02,0,.04));h.position.set(0,.82,.45);const tl=box(.09,.36,.09,0x7d4b25,0,.8,-.45,.03),L=[];const g=grp(box(.44,.4,.88,c,0,.54,0,.09),h,tl,box(.46,.07,.12,0xe2574c,0,.62,.36));for(const a of[-1,1])for(const b of[-1,1]){const l=box(.13,.36,.13,0x7d4b25,a*.14,.18,b*.3,.03);g.add(l);L.push(l)}return[g,(t,d,q)=>{tl.rotation.z=Math.sin(t*16)*.6;h.position.y=.82+Math.abs(Math.sin(t*7))*.04;if(o.to){q.position.x=mix(q.userData.x,o.to[0],t/d);q.position.z=mix(q.userData.z,o.to[1],t/d);L.forEach((l,i)=>l.rotation.x=Math.sin(t*10+(i%3?0:3.1))*.5)}}]},
 nota(o){const p=txtPlane(o.txt,1.75,2.1,'#f7ecd2','#4a2b2b',50);p.position.set(0,1.75,0);const b=box(1.85,2.2,.04,0xd9c08f,0,1.75,-.03);const g=grp(b,p);return[g,t=>{g.rotation.z=Math.sin(t*1.5)*.03}]},
 foto(o){const F=[],n=6,t=tex(640,480,(g,w,h)=>{});const K=['nilo','rita','tito','beto','vera','pura'];const dr=q=>{const g=t.userData.g;g.fillStyle='#b9cdb4';g.fillRect(0,0,640,480);g.fillStyle='#8a6f55';g.fillRect(0,400,640,80);K.forEach((id,i)=>{const x=125+(i%3)*195,y=(i<3?58:262)+(o.move?Math.sin(q*5+i)*9:0),c=C[id],hx=v=>'#'+new T.Color(v).getHexString();g.filter=i===o.blur?'blur(15px)':'none';g.fillStyle=hx(c.co);g.fillRect(x-48,y+58,96,95);g.fillStyle=hx(c.sk);g.fillRect(x-46,y-30,92,90);g.fillStyle=hx(c.hair);g.fillRect(x-50,y-45,100,32);g.fillStyle='#241a22';if(i!==o.blur){g.fillRect(x-24,y+2,11,18);g.fillRect(x+13,y+2,11,18);g.fillRect(x-16,y+36,32,6)}else{g.fillRect(x-40,y-8,80,28);g.fillRect(x-30,y+30,60,20)}g.filter='none'});t.needsUpdate=true};dr(0);const p=new T.Mesh(new T.PlaneGeometry(2,1.5),new T.MeshBasicMaterial({map:t}));p.position.set(0,1.85,.07);const g=grp(box(2.25,1.75,.1,0x6b4a3a,0,1.85,0,.04),p);return[g,q=>{if(o.move)dr(q)}]},
 pupitre(){const g=desk();g.rotation.y=Math.PI;const w=grp(g);const l=new T.SpotLight(0xffffff,40,9,.4,.6,1.4);l.position.set(0,5,1);l.target=g;w.add(l);return[w]},
 camara(){const g=grp(box(.6,.5,.7,0x3b2f2a,0,1.45,0,.05),cyl(.17,.2,.3,0x15131b,0,1.45,.45,12),box(.4,.2,.12,0xf5f0dd,0,1.85,.1,.03));g.children[1].rotation.x=Math.PI/2;for(let i=0;i<3;i++){const l=cyl(.03,.03,1.35,0x8a5f45,Math.sin(i*2.1)*.25,.62,Math.cos(i*2.1)*.25,5);l.rotation.set(-Math.cos(i*2.1)*.3,0,Math.sin(i*2.1)*.3);g.add(l)}return[g]},
 pozo(o){const g=grp();for(let y=0;y<3;y++)for(let i=0;i<12;i++){const a=(i+y*.5)/12*6.283,b=box(.55,.3,.26,[0x8b929c,0x767d87,0x9da4ad][Math.floor(rnd()*3)],Math.sin(a)*.95,.16+y*.31,Math.cos(a)*.95,.05);b.rotation.y=a;g.add(b)}g.add(cyl(.85,.85,.02,new T.MeshBasicMaterial({color:o.glow?0x3fd0c0:0x05060c}),0,.72,0,16),box(.14,2.4,.14,0x6b4a3a,-1,1.2,0),box(.14,2.4,.14,0x6b4a3a,1,1.2,0));const r=put(new T.Mesh(G('pr',()=>new T.ConeGeometry(1.75,.9,4)),M(0x7b3f45)),0,2.8,0);r.rotation.y=Math.PI/4;if(!o.sinTecho)g.add(r);if(o.glow){const l=new T.PointLight(0x4affe0,18,6,1.5);l.position.set(0,1.5,.3);g.add(l)}return[g]},
 pato(o){const y=M(0xffd23f),b=grp(box(.36,.24,.42,y,0,.14,0,.09),box(.26,.24,.25,y,0,.36,.1,.08),box(.15,.06,.13,0xf08a4b,0,.34,.27,.02),box(.04,.06,.02,0x241a22,-.07,.41,.225),box(.04,.06,.02,0x241a22,.07,.41,.225));b.position.y=o.y||0;return[b,t=>{b.scale.y=1-.35*Math.max(0,Math.sin(t*6))*(t<1.1?1:0)}]},
 gigante(o){const m=M(0x6fa35c),g=grp(box(9,5,5,m,0,1.6,0,1.6),box(6.4,3.8,4,m,.2,4.2,-.2,1.4));for(let i=0;i<5;i++)g.add(at(tree(.7),-2.2+i*1.1,5.9+(i%2)*.1,-.4));const ey=[];for(const s of[-1,1]){const e=grp(sph(.75,0xfff7df),sph(.37,0x241a22,0,0,.62));e.children[1].scale.z=.55;e.position.set(s*1.3,4.5,1.75);const l=box(1.7,1.7,1.1,m,s*1.3,4.5,1.9,.4);g.add(e,l,box(1.5,.28,.4,0x42703c,s*1.3,5.55,2.2,.1));ey.push([e,l])}const mo=box(2.2,.9,.3,0x3a2130,0,2.6,2.45,.2);g.add(mo,box(1,.8,.8,0x5f9050,0,3.6,2.3,.25));return[g,(t,d,q)=>{const k=o.awake?(o.awake===1&&t<9?ease((t-.2)/.9):1):0;ey.forEach(([e,l])=>{l.position.y=4.5+k*1.25;l.scale.y=1-.75*k;e.visible=k>.02});mo.scale.y=o.awake===2?.5+Math.abs(Math.sin(t*9))*.9:.16+.5*k*Math.abs(Math.sin(t*5));q.position.y=o.awake?.4*k+(o.awake===2?Math.abs(Math.sin(t*6))*.4:0):Math.sin(t*1.5)*.08}]},
 tiendita(o){const g=grp(at(house(true,2),0,0,0));const p=txtPlane(o.txt,2.6,.5,'#24202e','#8cffe0');p.position.set(0,2.55,1.8);g.add(box(2.8,.65,.1,0x24202e,0,2.55,1.72,.03),p);const l=new T.PointLight(0x6affd8,16,8,1.6);l.position.set(0,2.4,3);g.add(l);return[g,t=>{l.intensity=Math.sin(t*23)>.85?5:16}]},
 frasco(o){const g=grp(cyl(.15,.15,.34,o.empty?M(0xd6f0f5,{transparent:true,opacity:.55}):E(0xffc861,.9),0,0,0,10),cyl(.11,.11,.09,0x9a6b44,0,.21,0,8));g.position.y=o.y||1;return[grp(g),t=>g.rotation.y=t]},
 valla(){const g=grp();for(let i=-5;i<6;i++)g.add(box(.2,1.1,.12,0xe8dcc0,i*.5,.55,0,.03));g.add(box(5.6,.12,.08,0xe8dcc0,0,.75,-.08));for(let i=0;i<7;i++)g.add(box(rr(.4,.7),rr(.3,.5),.5,0x8b929c,rr(-2.4,2.4),.2,rr(.4,1),.1));return[g]},
 casapatas(o){const h=house(true,o.c??3),L=[],g=grp(h);h.position.y=.95;for(const a of[-1,1])for(const b of[-1,1]){const l=grp(box(.42,1,.42,0xc99a5b,0,-.45,0,.1),box(.6,.25,.75,0x7b3f45,0,-.95,.12,.1));l.position.set(a*1.1,1.08,b*1);g.add(l);L.push(l)}const y=[];for(const s of[-1,1]){const e=box(.18,.26,.04,0x241a22,s*1.15,1.75,1.72,.02);h.add(e);y.push(e)}return[g,(t,d,q)=>{const mv=o.to||o.dance;if(o.to){q.position.x=mix(q.userData.x,o.to[0],t/d);q.position.z=mix(q.userData.z,o.to[1],t/d)}L.forEach((l,i)=>l.rotation.x=mv?Math.sin(t*8+(i%3?0:Math.PI))*.55:0);h.rotation.z=mv?Math.sin(t*8)*(o.dance?.09:.04):0;h.position.y=.95+(mv?Math.abs(Math.cos(t*8))*.12:0);if(o.hop)q.position.y=2.1*Math.max(0,Math.sin(Math.PI*cl((t/d-.35)/.4)));h.userData.door.rotation.y=o.open?-1.8*ease((t-.3)/1):0;y.forEach(e=>e.position.x=(e.position.x>0?1.15:-1.15)+Math.sin(t*1.5)*.12)}]},
};
/* ---------- montaje ---------- */
let story,TL,cur=-1,sc,acts,props,musicSeed;const pool={};
function build(i){const c=story.scenes[i];if(sc)sc.traverse(o=>{if(o.isMesh&&o.material.map&&!o.userData.keep){o.material.map.dispose();o.material.dispose()}if(o.isLight&&o.shadow&&o.shadow.map)o.shadow.dispose()});
 seed=1000+c.set.length*77+SK.indexOf(c.set)*131;sc=new T.Scene();SETS[c.set](sc,c.t);if(ROOM[c.set])extend(sc,c.set);
 acts=c.a.map((a,j)=>{const A=person(a[0]);A.phase=j*1.9+.4;sc.add(A.root);A.root.traverse(o=>{o.castShadow=o.isMesh&&!o.userData.pre&&!(a[5]&&a[5].ns)});return[A,a]});
 for(const[A,a]of acts)if(a[4]==='bici'){const b=PR.bici()[0];b.scale.setScalar(1.1);b.position.y=-.45;A.root.add(b)}
 props=c.p.map(p=>{const o=p[4]||{},[g,f]=PR[p[0]](o);const w=grp(g);w.position.set(p[1],0,p[2]);w.rotation.y=(p[3]||0)*D;w.userData={x:p[1],z:p[2]};sc.add(w);return[w,f]});cur=i}
const SK=Object.keys(SETS);
const ROOM={cuarto:[0xb88f86,0x8a5f45,-3,3.4,5],aula:[0xd9cfae,0xa9825c,-3.4,3.8,5],sotano:[0x5a4d5e,0x473c46,-3.4,3.8,5],tienda:[0x4d6a6e,0x7a5540,-3.6,3.6,5.4]};
function extend(g,k){const[w,f,z,x,h]=ROOM[k];const L=[box(x*2+.4,6,.2,w,0,h+3,z),box(x*2+.4,.2,9,f,0,-.1,z+11)];for(const s of[-1,1])L.push(box(.2,6,14,w,s*x,h+3,z+7),box(.2,h,8,w,s*x,h/2,z+11));L.forEach(b=>{b.castShadow=false;g.add(b)})}
function camera(c,lt,d,i){const[k,F]=c.cam||['med'];const p=cl(lt/d),V=(x,y,z)=>new T.Vector3(x,y,z);let pos,look,fov=50;
 const ind=['cuarto','aula','sotano','tienda'].includes(c.set);
 const act=typeof F==='string'?acts.find(q=>q[1][0]===F):null;let f;
 if(act){const r=act[0].root;f=r.position.clone()}else if(Array.isArray(F))f=V(...F);else{f=V(0,1.3,0);if(acts.length){f.set(0,0,0);acts.forEach(q=>f.add(q[0].root.position));f.divideScalar(acts.length);f.y=1.3}}
 const s=i%2?1:-1;
 if(k==='wide'){const dz=ind?7.6:mix(10.5,9.3,p);pos=V(f.x*.5+s*mix(.8,.2,p),ind?2.9:3.1,f.z+dz);look=V(f.x,f.y+.25,f.z);fov=ind?56:50}
 else if(k==='med'){pos=V(f.x+s*mix(1.2,.5,p),f.y+.75,f.z+mix(7.4,6.6,p));look=V(f.x,f.y-.05,f.z);fov=ind?52:48}
 else if(k==='low'){pos=V(f.x+s*.9,.45,f.z+mix(6.4,5.7,p));look=V(f.x,f.y+.35,f.z);fov=54}
 else if(k==='top'){pos=V(f.x+s*.4,c.set==='pozoin'?5.6:mix(7.4,6.4,p),f.z+(c.set==='pozoin'?1.1:3.9));look=f}
 else if(k==='push'){const h=f.y;pos=V(f.x+s*.35*(1-p),h+.15,f.z+mix(h>3?12.5:6,h>3?10.5:4.6,ease(p)));look=V(f.x,h-.12,f.z);if(i===0){pos.z+=2.6;look.y+=.75}}
 else{const A=act||acts[0],S=C[A[0].id].s,r=A[0].root.rotation.y;const base=V(A[1][1],0,A[1][2]);if(A[1][5]?.to)base.copy(A[0].root.position).setY(0);const hy=(A[1][5]?.y||0)+1.62*S;
  if(k==='close'){const fr=r+s*.24,dd=mix(3.7,3.15,p)*Math.max(.85,S);pos=base.clone().add(V(Math.sin(fr)*dd,hy+.12,Math.cos(fr)*dd));look=base.clone().add(V(0,hy-.28,0));fov=46}
  else{pos=base.clone().add(V(-Math.sin(r)*4.3+.55,2.75,-Math.cos(r)*4.3));look=base.clone().add(V(Math.sin(r)*3,1.35,Math.cos(r)*3));fov=54}}
 if(c.fx==='zoom')fov*=mix(1,.8,ease(lt/.5));fov*=1+.05*Math.exp(-lt*12);
 if(c.fx==='shake'){pos.x+=Math.sin(lt*41)*.05;pos.y+=Math.sin(lt*53)*.05}pos.y+=Math.sin(lt*1.1)*.02;
 cam.fov=fov;cam.position.copy(pos);cam.lookAt(look);cam.updateProjectionMatrix()}
const U=s=>s.toUpperCase();
function stroke(t,x,y,fs,fill,lw=.2){X.font=`${fs}px Lilita`;X.lineJoin='round';X.lineWidth=fs*lw;X.strokeStyle='#120d18';X.strokeText(t,x,y);X.fillStyle=fill;X.fillText(t,x,y)}
function captions(w,lt){if(!w.length)return;let g=[],G2=[];for(const q of w){const len=g.reduce((a,b)=>a+b[2].length+1,0);if(g.length&&(g.length>=3||len+q[2].length>15||/[.,!?:]$/.test(g.at(-1)[2]))){G2.push(g);g=[]}g.push(q)}G2.push(g);
 let k=0;for(let i=0;i<G2.length;i++)if(lt>=G2[i][0][0]-.06)k=i;const u=G2[k];if(lt<u[0][0]-.06)return;let a=0;u.forEach((q,i)=>{if(lt>=q[0]-.03)a=i});
 const pop=1+.14*Math.exp(-(lt-u[0][0]+.06)*18);let fs=104;X.font=`${fs}px Lilita`;const sp=fs*.24;let tw=u.reduce((s,q)=>s+X.measureText(U(q[2])).width,0)+sp*(u.length-1);if(tw>940){fs*=940/tw;tw=940}X.save();X.translate(W/2,1395);X.scale(pop,pop);X.textAlign='left';X.textBaseline='middle';X.font=`${fs}px Lilita`;let x=-tw/2;const xs=u.map(q=>{const r=x;x+=X.measureText(U(q[2])).width+fs*.24;return r});u.forEach((q,i)=>stroke(U(q[2]),xs[i],0,fs,i===a?'#ffd23f':'#fff'));X.restore()}
function title(t){if(t>3)return;const k=ease(t/.18)*(1-ease((t-2.7)/.3));X.save();X.globalAlpha=k;X.textAlign='center';X.textBaseline='middle';X.translate(W/2,330);X.scale(.85+.15*k,.85+.15*k);X.rotate(-.02);
 const ws=story.hook.split(' ');const L=[];let l='';X.font='112px Lilita';for(const w of ws){if(l&&X.measureText(l+' '+w).width>880){L.push(l);l=w}else l=l?l+' '+w:w}L.push(l);stroke('EN ESTE PUEBLO...',0,0,76,'#fff');L.forEach((q,i)=>stroke(q,0,112+i*118,112,'#ffd23f'));X.restore()}
const vg=X.createRadialGradient(W/2,H*.45,H*.28,W/2,H*.5,H*.68);vg.addColorStop(0,'rgba(8,4,20,0)');vg.addColorStop(1,'rgba(8,4,20,.62)');
window.load=async(id,tl)=>{const f=new FontFace('Lilita','url(/node_modules/@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2)');document.fonts.add(await f.load());story=window.STORIES.find(s=>s.id===id);TL=tl;cur=-1};
window.frame=(t,q=.93)=>{let i=TL.scenes.findIndex(s=>t<s.start+s.dur-1e-4);if(i<0)i=TL.scenes.length-1;const c=story.scenes[i],m=TL.scenes[i],lt=t-m.start,d=m.dur;if(i!==cur)build(i);
 const wl=lt-m.lead,sp=m.words.some(w=>wl>=w[0]&&wl<w[0]+w[1]);let spk=null;if(c.v!=='n')spk=acts.find(a=>a[0].id===c.v)||acts.find(a=>a[0].id.startsWith(c.v))||(acts.length===1?acts[0]:null);
 for(const q2 of acts)animActor(q2[0],q2[1],lt,d,q2===spk&&sp&&Math.sin(lt*26)>-.3);
 for(const[g,f]of props)f&&f(lt,d,g);camera(c,lt,d,i);R.render(sc,cam);
 X.imageSmoothingQuality='high';X.drawImage(R.domElement,0,0,W,H);
 if(c.fx==='rojo'){X.globalCompositeOperation='multiply';X.fillStyle='rgba(255,70,80,.42)';X.fillRect(0,0,W,H);X.globalCompositeOperation='source-over'}
 X.fillStyle=vg;X.fillRect(0,0,W,H);
 if(c.fx==='flash'){const a=lt<d*.45?0:Math.exp(-(lt-d*.45)*4);X.fillStyle=`rgba(255,255,240,${a})`;X.fillRect(0,0,W,H)}
 title(t);captions(m.words,wl);const e=TL.total-t;if(e<.35){X.fillStyle=`rgba(0,0,0,${1-e/.35})`;X.fillRect(0,0,W,H)}
 return q?out.toDataURL('image/jpeg',q):0};
window.ready=1;

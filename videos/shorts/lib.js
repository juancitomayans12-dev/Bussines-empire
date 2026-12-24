// Utilidades y tableros ilustrados compartidos (extraídos de color-de-piel/render.html).
/* ---------- utilidades ---------- */
const C=p=>p<0?0:p>1?1:p, ease=p=>1-(1-C(p))**3, inout=p=>{p=C(p);return p<.5?4*p*p*p:1-(-2*p+2)**3/2};
const pop=p=>{p=C(p);if(p===0)return 0;const c1=1.70158,c3=c1+1;return 1+c3*(p-1)**3+c1*(p-1)**2};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const T=(x,y,s,o={})=>`<text x="${x}" y="${y}" font-size="${o.size||16}" fill="${o.fill||'#1d2433'}" text-anchor="${o.a||'middle'}" font-weight="${o.w||800}" ${o.h?'class="h"':''} opacity="${o.op??1}" ${o.extra||''}>${esc(s)}</text>`;
const R=(x,y,w,h,r,f,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${o}/>`;
const G=(tr,inner,op=1)=>`<g transform="${tr}" opacity="${op}">${inner}</g>`;
const lerp=(a,b,p)=>a+(b-a)*p;
const TONES=['#f6dcc8','#f1c7a6','#e8b48f','#d9a27a','#c68b62','#b07650','#9a6342','#844f33','#6e4029','#5a3220','#46261a','#341c13'];
const rnd=(i)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};

/* ---------- figuras para los tableros ---------- */
function person(x,y,h,skin,o={}){
  const s=h/100,hair=o.hair||'#2b1b12';
  return `<g transform="translate(${x} ${y}) scale(${s})">
   ${o.fur?`<ellipse cx="0" cy="-45" rx="30" ry="42" fill="${o.fur}"/><circle cx="0" cy="-82" r="22" fill="${o.fur}"/>`:''}
   ${R(-14,-36,10,36,5,o.legs||'#334')}${R(4,-36,10,36,5,o.legs||'#334')}
   ${R(-18,-70,36,40,14,o.shirt||'#4361ee')}
   <circle cx="0" cy="-82" r="16" fill="${skin}"/>
   ${o.fur?'':`<path d="M-16 -86 Q-14 -102 0 -100 Q14 -102 16 -86 Q8 -94 0 -92 Q-8 -94 -16 -86Z" fill="${hair}"/>`}
   <circle cx="-5" cy="-82" r="2" fill="#111"/><circle cx="5" cy="-82" r="2" fill="#111"/>
   <path d="M-5 -75 Q0 -71 5 -75" stroke="#3a1a10" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  </g>`;
}
function sunIcon(x,y,r,t){let s='';for(let k=0;k<10;k++)s+=`<path d="M${-r*.18} ${-r*1.05} L0 ${-r*1.5} L${r*.18} ${-r*1.05}Z" fill="#ffb703" transform="rotate(${k*36+t*20})"/>`;return G(`translate(${x} ${y})`,s+`<circle r="${r}" fill="url(#gSun)"/>`)}
function chip(x,y,txt,col='#1d2433',bg='#fff',op=1,size=14){const w=txt.length*size*.56+24;return G(`translate(${x} ${y})`,R(-w/2,-15,w,30,15,bg,`stroke="${col}" stroke-width="2"`)+T(0,5,txt,{size,fill:col}),op)}
function wrap(txt,max){const out=[];let cur='';txt.split(' ').forEach(w=>{if((cur+' '+w).trim().length>max){out.push(cur);cur=w}else cur=(cur+' '+w).trim()});if(cur)out.push(cur);return out}
function para(x,y,txt,max,o={}){return wrap(txt,max).map((l,i)=>T(x,y+i*(o.lh||(o.size||16)*1.25),l,o)).join('')}
function hex(x,y,r,f){let d='';for(let k=0;k<6;k++){const a=Math.PI/3*k;d+=(k?'L':'M')+(x+r*Math.cos(a)).toFixed(1)+' '+(y+r*Math.sin(a)).toFixed(1)}return `<path d="${d}Z" fill="${f}"/>`}
function fish(x,y,s,c='#4ea8de'){return G(`translate(${x} ${y}) scale(${s})`,`<path d="M-26 0 Q-6 -18 18 0 Q-6 18 -26 0Z" fill="${c}"/><path d="M16 0 L32 -12 L32 12Z" fill="${c}"/><circle cx="-14" cy="-3" r="3" fill="#fff"/><circle cx="-14" cy="-3" r="1.5" fill="#111"/>`)}
function wheat(x,y,s){let g='';for(let k=0;k<5;k++)g+=`<ellipse cx="${k%2?5:-5}" cy="${-14-k*9}" rx="5" ry="8" fill="#e9c46a" transform="rotate(${k%2?25:-25} ${k%2?5:-5} ${-14-k*9})"/>`;return G(`translate(${x} ${y}) scale(${s})`,`<path d="M0 0 L0 -60" stroke="#c9a227" stroke-width="3"/>${g}`)}

/* ---------- tableros (panel 550×330) ---------- */
const PW=550,PH=330;
function stampSVG(kind,p){
  const col=kind==='VERDADERO'?'#2a9d8f':kind==='MITO'?'#e63946':'#e63946';
  const sc=lerp(2.2,1,ease(p/.35)),op=C(p/.15);
  const w=kind.length*30+40;
  return G(`translate(${PW-150} ${PH-70}) rotate(-12) scale(${sc})`,R(-w/2,-34,w,68,12,'#fff','fill-opacity=".85" stroke="'+col+'" stroke-width="6"')+T(0,15,kind,{size:42,fill:col,h:1}),op);
}
const BOARD={
tones(s,ts,t){
  let g='';const n=TONES.length;
  if(s<2){TONES.forEach((c,k)=>{const a=Math.PI*(1.1+k/(n-1)*.8),x=275+Math.cos(a)*200,y=250+Math.sin(a)*170;const p=pop((ts-k*.12)/.5);
      const jx=s===1?Math.sin(t*2+k)*8:0;g+=G(`translate(${x+jx} ${y}) scale(${p})`,`<circle r="26" fill="${c}" stroke="#fff" stroke-width="4"/>`)});
    g+=s===1?G(`translate(275 210) scale(${pop(ts/.6)})`,T(0,30,'?',{size:110,fill:'#e63946',h:1})):T(275,215,'¿De qué color es la piel humana?',{size:22,h:1,op:ease((ts-1)/.6)});
  }else{
    TONES.forEach((c,k)=>{const p=ease((ts-k*.06)/.5);g+=R(40+k*39.2,120,39.2,90,0,c,`opacity="${p}"`)});
    g+=R(40,120,470,90,14,'none','stroke="#fff" stroke-width="4"');
    g+=T(275,80,'Todos los tonos humanos',{size:24,h:1,op:ease(ts/.5)})+T(275,255,'Un solo pigmento: la melanina',{size:20,fill:'#8a5a3b',op:ease((ts-1)/.6)});
  }
  return g;
},
cheddar(s,ts,t){
  let g=`<path d="M40 330 L40 150 Q275 -30 510 150 L510 330Z" fill="#3a3f4a"/><path d="M70 330 L70 165 Q275 10 480 165 L480 330Z" fill="#20242c"/>`;
  const rev=s>=1?ease(ts/1.4):0;
  const skin=rev?`rgb(${lerp(110,92,rev)|0},${lerp(110,58,rev)|0},${lerp(118,38,rev)|0})`:'#6e6e76';
  g+=`<g transform="translate(275 ${215+Math.sin(t*1.5)*3})">
   ${R(-60,70,120,60,30,'#4a3b2c')}
   <ellipse cx="0" cy="0" rx="58" ry="70" fill="${skin}"/>
   <path d="M-58 -14 Q-60 -78 0 -78 Q60 -78 58 -14 Q44 -50 0 -52 Q-44 -50 -58 -14Z" fill="#1a1410"/>
   <path d="M-50 20 Q-40 80 0 78 Q40 80 50 20 Q36 46 0 50 Q-36 46 -50 20Z" fill="#1a1410" opacity=".9"/>
   <ellipse cx="-22" cy="-4" rx="11" ry="7" fill="#fff" opacity="${.15+rev*.85}"/><ellipse cx="22" cy="-4" rx="11" ry="7" fill="#fff" opacity="${.15+rev*.85}"/>
   <circle cx="-22" cy="-4" r="5.5" fill="${rev?'#4aa3df':'#333'}"/><circle cx="22" cy="-4" r="5.5" fill="${rev?'#4aa3df':'#333'}"/>
   <circle cx="-22" cy="-4" r="2.4" fill="#111"/><circle cx="22" cy="-4" r="2.4" fill="#111"/>
   <path d="M0 0 Q-6 18 0 22" stroke="#00000055" stroke-width="3" fill="none"/>
   <path d="M-14 36 Q0 42 14 36" stroke="#2a1a10" stroke-width="3" fill="none" stroke-linecap="round"/>
  </g>`;
  if(!rev)g+=G(`translate(275 210) scale(${pop((ts-.4)/.6)})`,T(0,40,'?',{size:120,fill:'#fca311',h:1}),.9);
  g+=chip(275,36,'Hace ~10.000 años · Cheddar, Inglaterra','#fca311','#20242c',ease(ts/.5));
  if(rev){g+=chip(110,150,'Ojos claros','#4aa3df','#fff',ease((ts-1)/.5))+chip(440,250,'Piel oscura','#8d5524','#fff',ease((ts-1.6)/.5))+T(275,320,'Probable, según su ADN (estudio de 2018)',{size:13,fill:'#cfd3da',op:ease((ts-2.2)/.5)})}
  return g;
},
skin(s,ts,t){
  const one=(ox,w,dens,label,tint)=>{
    let g=R(ox,40,w,26,8,'#f6d7c3')+R(ox,66,w,150,0,tint)+R(ox,216,w,90,0,'#f4a6a6');
    for(let r=0;r<4;r++)for(let c=0;c<Math.floor(w/42);c++)g+=R(ox+6+c*42+(r%2)*12,74+r*34,34,26,10,'#ffffff','opacity=".28"');
    g+=`<path d="M${ox} 270 Q${ox+w*.3} 240 ${ox+w*.55} 268 T${ox+w} 262" stroke="#d62828" stroke-width="6" fill="none" opacity=".7"/>`;
    const m=3;for(let k=0;k<m;k++){const x=ox+w*(k+.5)/m,y=212;
      g+=`<g transform="translate(${x} ${y})"><path d="M0 0 L-24 -30 M0 0 L22 -34 M0 0 L-6 -44 M0 0 L14 -20" stroke="#5a3220" stroke-width="4" stroke-linecap="round"/><ellipse rx="13" ry="9" fill="#5a3220"/><circle r="4" fill="#2b170d"/></g>`;
      const nd=Math.round(dens);for(let d=0;d<nd;d++){const ph=((t*.25+d/nd+k*.31)%1);const dx=Math.sin(d*12.9+k)*30,dy=-ph*120;g+=`<circle cx="${x+dx*ph}" cy="${y-20+dy}" r="2.6" fill="#3d2314" opacity="${.9-.3*ph}"/>`}}
    if(label)g+=T(ox+w/2,325,label,{size:15});
    return g;};
  let g='';
  if(s<2){g+=one(30,490,s===1?7:3,'',`#f0c8a8`);
    const L=[['Capa córnea',53],['Epidermis',140],['Dermis',262]];
    L.forEach(([n,y],k)=>g+=chip(470,y,n,'#1d2433','#fff',ease((ts-k*.4)/.5),13));
    if(s===1)g+=chip(150,170,'Melanocitos','#5a3220','#fff',ease(ts/.5))+`<circle cx="${30+490/6}" cy="212" r="${26+Math.sin(t*5)*4}" fill="none" stroke="#fca311" stroke-width="4"/>`;
  }else{const p=ease(ts/.8);g+=G(`translate(0 ${(1-p)*20})`,one(20,245,2,'Piel más clara · 3 melanocitos','#f3d2b8')+one(285,245,12,'Piel más oscura · 3 melanocitos','#9a6342'),p);
    g+=chip(275,22,'Mismos melanocitos, distinta producción','#e63946','#fff',ease((ts-1)/.5),14)}
  return g;
},
melanins(s,ts,t){
  const flask=(x,col,name,sub)=>{let bub='';for(let k=0;k<6;k++){const ph=(t*.6+k/6)%1;bub+=`<circle cx="${x-20+((k*17)%40)}" cy="${215-ph*80}" r="${3+k%3}" fill="#fff" opacity="${.6*(1-ph)}"/>`}
    return `<path d="M${x-22} 70 L${x-22} 130 L${x-62} 235 Q${x-66} 250 ${x-50} 250 L${x+50} 250 Q${x+66} 250 ${x+62} 235 L${x+22} 130 L${x+22} 70Z" fill="#eef6fb" stroke="#9fb3c8" stroke-width="3"/>
    <path d="M${x-44} 180 L${x-60} 236 Q${x-64} 248 ${x-50} 248 L${x+50} 248 Q${x+64} 248 ${x+60} 236 L${x+44} 180Z" fill="${col}"/>${bub}${R(x-28,60,56,14,6,'#9fb3c8')}
    ${T(x,284,name,{size:19,h:1})}${T(x,304,sub,{size:13,fill:'#55606e'})}`};
  let g='';
  if(s===0){g+=G(`translate(0 ${(1-ease(ts/.6))*30})`,flask(150,'#3b2416','Eumelanina','marrón oscura, casi negra'),ease(ts/.6));
    g+=G(`translate(0 ${(1-ease((ts-1.2)/.6))*30})`,flask(400,'#c8642c','Feomelanina','rojiza y amarillenta'),ease((ts-1.2)/.6))}
  else{const mixes=[['#f1c7a6','Pecas'],['#b5562a','Pelo colorado'],['#c68b62','Tono medio'],['#46261a','Tono oscuro']];
    g+=flask(90,'#3b2416','Eu','')+flask(460,'#c8642c','Feo','');
    mixes.forEach(([c,n],k)=>{const p=pop((ts-k*.5)/.6);g+=G(`translate(${163+k*75} 160) scale(${p})`,`<circle r="24" fill="${c}" stroke="#fff" stroke-width="4"/>`+(n==='Pecas'?[[-8,-6],[6,-2],[-2,8],[9,9]].map(([a,b2])=>`<circle cx="${a}" cy="${b2}" r="2.5" fill="#a0522d"/>`).join(''):'')+T(0,48,n,{size:11.5}))});
    g+=T(275,80,'La mezcla arma la paleta',{size:20,h:1,op:ease(ts/.5)})}
  return g;
},
hair(s,ts,t){
  let g=`<path d="M30 300 L520 300" stroke="#8d6e4a" stroke-width="4" stroke-linecap="round"/><path d="M510 292 L524 300 L510 308" fill="#8d6e4a"/>`;
  const st=[[90,'#e8c9a8',{fur:'#6b4a2b'},'Chimpancé','piel clara bajo el pelo'],[210,'#d9a27a',{fur:'#8a6a4a55'},'~2 millones de años','menos pelo, más sudor'],[330,'#4a2a1a',{},'Más de 1 millón','piel oscura (MC1R)'],[450,null,{},'Hoy','todos venimos de ahí']];
  if(s>=2)g+=sunIcon(275,40+Math.sin(t)*3,24,t);
  st.forEach(([x,sk,o,n,sub],k)=>{
    if(k>s)return;const p=ease((k===s?ts:9)/.6),hl=k===s;
    if(sk)g+=G(`translate(0 ${(1-p)*20})`,person(x,280,130,sk,{...o,shirt:k>=2?'#c1121f':'#6b4a2b',legs:'#3d2b1f'}),p);
    else{TONES.filter((_,i)=>i%2).forEach((c,i)=>g+=G(`translate(0 ${(1-p)*20})`,person(x-50+i*20,280-(i%2)*8,78,c,{shirt:['#4361ee','#2a9d8f','#e76f51','#8338ec','#ffb703','#06d6a0'][i]}),p))}
    g+=T(x,322,n,{size:14,h:1,op:p,fill:hl?'#c1121f':'#1d2433'})+para(x,100,sub,15,{size:12.5,fill:'#55606e',op:p,lh:15});
  });
  if(s>=2)for(let k=0;k<5;k++){const ph=(t*.8+k/5)%1;g+=`<path d="M${200+k*35} ${70+ph*150}l-6 14" stroke="#ff9f1c" stroke-width="3" opacity="${1-ph}" stroke-linecap="round"/>`}
  return g;
},
uv(s,ts,t){
  let g=R(0,250,PW,80,0,'#f0c8a8')+R(0,250,PW,10,0,'#e3b08c')+T(40,316,'Piel',{size:14,a:'start',fill:'#8a5a3b'});
  g+=sunIcon(70,60,30,t);
  for(let k=0;k<6;k++){const x0=120+k*70,ph=(t*.9+k*.17)%1;const y=40+ph*200,blocked=s===2&&x0<330&&y>140;
    if(!blocked)g+=`<path d="M${x0-40+ph*40} ${y-26} q6 -6 0 -12 q-6 -6 0 -12" stroke="#9d4edd" stroke-width="4" fill="none" opacity="${.9-.4*ph}" transform="rotate(-20 ${x0} ${y})"/>`}
  g+=T(140,26,'Radiación ultravioleta',{size:15,fill:'#7b2cbf',a:'start',op:ease(ts/.5)});
  if(s>=1){for(let k=0;k<3;k++){const x=150+k*80,y=220,brk=s===1?C(((ts+5.2-k*.6)%2.6-1)/.7):0;
      if(brk<1)g+=hex(x,y,16,'#2a9d8f')+T(x,y+5,'F',{size:13,fill:'#fff'}).replace('opacity="1"',`opacity="${1-brk}"`);
      if(brk>0)for(let f=0;f<4;f++)g+=hex(x+Math.cos(f*1.6)*brk*30,y+Math.sin(f*1.6)*brk*24-brk*10,6,'#2a9d8f').replace('<path',`<path opacity="${1-brk}"`)}
    g+=chip(230,180,s===1?'El folato se destruye':'Folato a salvo',s===1?'#e63946':'#2a9d8f','#fff',ease(ts/.5),13);
    if(s===1)g+=T(275,300,'Lo malo',{size:18,h:1,fill:'#e63946'});
  }
  if(s===2)g+=G(`translate(230 ${150+Math.sin(t*2)*3})`,`<path d="M-90 0 Q0 -70 90 0 Q67 -12 45 0 Q22 -12 0 0 Q-22 -12 -45 0 Q-67 -12 -90 0Z" fill="#3d2314"/><path d="M0 0 L0 40 q0 8 -8 8" stroke="#2a170c" stroke-width="4" fill="none"/>`)+chip(230,104,'Melanina = sombrilla','#3d2314','#fff',ease(ts/.5),13);
  if(s>=3){for(let k=0;k<3;k++){const p=pop((ts-.6-k*.5)/.6);g+=G(`translate(${400+k*45} ${215-(k%2)*16}) scale(${p})`,R(-17,-9,34,18,9,'#ffd60a','stroke="#e08600" stroke-width="2"')+T(0,5,'D',{size:12,fill:'#9c4a00'}))}
    g+=chip(445,170,'UVB → vitamina D','#e08600','#fff',ease(ts/.5),13)+T(445,300,'Lo bueno',{size:18,h:1,fill:'#2a9d8f'})}
  return g;
},
balance(s,ts,t){
  const mel=s===1?.5+.45*Math.sin(ts*1.3):.5;const ang=(mel-.5)*-28;
  const fol=lerp(.55,1.35,mel),vd=lerp(1.35,.55,mel);
  let g=`<path d="M275 245 L245 290 L305 290Z" fill="#6c757d"/>`;
  g+=G(`rotate(${ang} 275 245)`,R(95,238,360,12,6,'#495057')+
    G(`translate(115 238)`,`<path d="M-40 -2 L40 -2 L28 -34 L-28 -34Z" fill="#adb5bd"/>`+G(`translate(0 -58) scale(${fol})`,hex(0,0,20,'#2a9d8f')+T(0,5,'F',{size:14,fill:'#fff'})))+
    G(`translate(435 238)`,`<path d="M-40 -2 L40 -2 L28 -34 L-28 -34Z" fill="#adb5bd"/>`+G(`translate(0 -58) scale(${vd})`,R(-24,-12,48,24,12,'#ffd60a','stroke="#e08600" stroke-width="2"')+T(0,6,'D',{size:15,fill:'#9c4a00'}))));
  g+=T(115,40,'Folato protegido',{size:16,fill:'#2a9d8f',h:1})+T(435,40,'Vitamina D',{size:16,fill:'#e08600',h:1});
  g+=R(125,310,300,10,5,'#dee2e6')+`<defs><linearGradient id="gMel" x1="0" x2="1"><stop offset="0" stop-color="${TONES[0]}"/><stop offset="1" stop-color="${TONES[11]}"/></linearGradient></defs>`+R(125,310,300,10,5,'url(#gMel)')+`<circle cx="${125+mel*300}" cy="315" r="11" fill="#fff" stroke="#1d2433" stroke-width="3"/>`+T(275,300,'Melanina',{size:13});
  if(s===2)g+=chip(275,100,'La piel: un equilibrio entre dos necesidades','#1d2433','#fff',ease(ts/.6),14);
  return g;
},
map(s,ts,t){
  const M=window.MAP;let g=`<path d="${M.sphere}" fill="#d6ecfa"/>`;
  g+=`<clipPath id="cl"><path d="${M.world}"/></clipPath><path d="${M.world}" fill="#f3e9d2" stroke="#c9b48a" stroke-width=".8"/>`;
  if(s===0){const L=M.lat;const bands=[[0,L.n66,'#5aa9e6'],[L.n66,L.n45,'#8ecae6'],[L.n45,L.t23,'#ffd166'],[L.t23,L.tm23,'#f77f00'],[L.tm23,L.s45,'#ffd166'],[L.s45,330,'#8ecae6']];
    g+=`<g clip-path="url(#cl)" opacity="${ease(ts/.8)*.85}">${bands.map(([a,b2,c])=>R(0,a,PW,b2-a,0,c)).join('')}</g>`;
    g+=`<path d="M10 ${L.eq} L540 ${L.eq}" stroke="#d62828" stroke-dasharray="6 6" stroke-width="1.5"/>`+T(520,L.eq-6,'Ecuador',{size:11,fill:'#d62828',a:'end'});
    g+=R(20,262,150,52,10,'#fff','opacity=".9"')+R(30,272,16,12,3,'#f77f00')+T(52,283,'UV muy alto',{size:12,a:'start'})+R(30,292,16,12,3,'#5aa9e6')+T(52,303,'UV bajo',{size:12,a:'start'})}
  const P=M.pts,pt=(k)=>P[k];
  if(s>=1){const [x,y]=pt('eaf');g+=`<circle cx="${x}" cy="${y}" r="${8+((t*1.4)%1)*22}" fill="none" stroke="#e63946" stroke-width="3" opacity="${1-((t*1.4)%1)}"/><circle cx="${x}" cy="${y}" r="7" fill="#e63946"/>`;
    if(s===1)g+=chip(x+10,y+40,'Origen: África','#e63946','#fff',ease(ts/.5),13)}
  if(s>=2&&s<=3){const routes=[['eaf','sinai','levant','eur','brit'],['levant','sasia','seasia','aus'],['sasia','eas','nasia','beringE'],['beringW','nam','sam']],dl=[0,1.4,3,5];
    routes.forEach((r,k)=>{const d='M'+r.map(pt).map(p=>p.join(' ')).join(' L');const p=s===2?ease((ts-dl[k])/2.8):1;
      g+=`<path d="${d}" fill="none" stroke="#e63946" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="${p*100} 100" opacity=".9"/>`});
    const labs=[['sasia','~60.000 años',1.5],['eur','~45.000 años',2],['sam','~15.000+ años',6.5]];
    if(s===2)labs.forEach(([k,txt,d])=>{const [x,y]=pt(k);g+=chip(x,y-22,txt,'#1d2433','#fff',ease((ts-d)/.5),11)})}
  if(s===3){const y=M.lat.n45;g+=R(0,0,PW,y,0,'#1d3557','opacity="'+ease(ts/.6)*.28+'"')+T(275,y-8,'Lejos del ecuador: poco UVB en invierno',{size:14,fill:'#1d3557',op:ease(ts/.6)})}
  if(s===4){const a=pt('ssudan'),m=pt('mel');g+=`<path d="M${a[0]} ${a[1]} Q${(a[0]+m[0])/2} ${a[1]-120} ${m[0]} ${m[1]}" fill="none" stroke="#6a4c93" stroke-width="3" stroke-dasharray="6 5" pathLength="100" stroke-dashoffset="${100-ease(ts/1.5)*100}"/>`;
    g+=`<circle cx="${a[0]}" cy="${a[1]}" r="10" fill="#341c13" stroke="#fff" stroke-width="3"/><circle cx="${m[0]}" cy="${m[1]}" r="10" fill="#341c13" stroke="#fff" stroke-width="3"/>`+chip(m[0]-40,m[1]+34,'Melanesia','#6a4c93','#fff',ease(ts/.5),12)+chip(a[0],a[1]+34,'África','#6a4c93','#fff',ease(ts/.5),12)+chip(275,28,'Mismo tono, historias genéticas lejanas','#6a4c93','#fff',ease((ts-1.5)/.5),13)}
  return g;
},
genes(s,ts,t){
  let g='';const y0=90;
  for(let k=0;k<=40;k++){const x=40+k*11.75,a=k*.45+t*2;const y1=y0+Math.sin(a)*28,y2=y0-Math.sin(a)*28;
    if(k%2===0)g+=`<path d="M${x} ${y1} L${x} ${y2}" stroke="#adb5bd" stroke-width="2"/>`;
    g+=`<circle cx="${x}" cy="${y1}" r="${4+Math.cos(a)*1.5}" fill="#4361ee"/><circle cx="${x}" cy="${y2}" r="${4-Math.cos(a)*1.5}" fill="#f72585"/>`}
  if(s===0)g+=T(275,190,'Piel clara: ¿un solo camino?',{size:24,h:1,op:ease(ts/.5)})+T(275,225,'?',{size:50,fill:'#e63946',h:1,op:ease((ts-.8)/.5)});
  if(s>=1){const p=ease(ts/.6);
    g+=G(`translate(0 0)`,T(130,168,'Europa',{size:18,h:1})+chip(130,200,'SLC24A5','#4361ee')+chip(130,240,'SLC45A2','#4361ee'),p);
    g+=G(`translate(0 0)`,T(420,168,'Este de Asia',{size:18,h:1})+chip(420,220,'OCA2 (otra variante)','#f72585'),s===2?1:ease((ts-2.5)/.6));
    const q=s===2?ease(ts/1.2):0;
    g+=`<path d="M130 262 Q130 300 ${lerp(130,275,q)} ${lerp(262,300,q)}" stroke="#4361ee" stroke-width="4" fill="none" opacity="${q}"/><path d="M420 242 Q420 300 ${lerp(420,275,q)} ${lerp(242,300,q)}" stroke="#f72585" stroke-width="4" fill="none" opacity="${q}"/>`;
    if(s===2)g+=G(`translate(275 300) scale(${pop((ts-1)/.6)})`,`<circle r="20" fill="${TONES[1]}" stroke="#fff" stroke-width="4"/>`)+T(275,262,'Evolución convergente',{size:17,fill:'#6a4c93',h:1,op:ease((ts-1.4)/.5)})}
  return g;
},
timeline(s,ts,t){
  let g=`<path d="M40 150 L510 150" stroke="#1d2433" stroke-width="4" stroke-linecap="round"/>`+T(40,180,'hace 10.000 años',{size:12,a:'start'})+T(510,180,'hoy',{size:12,a:'end'});
  g+=`<circle cx="60" cy="150" r="9" fill="#fca311"/>`+chip(80,110,'Hombre de Cheddar','#fca311','#fff',1,12);
  if(s>=1){const p=pop(ts/.6);g+=G(`translate(110 ${250}) scale(${s===1?p:1})`,fish(-40,0,1.1)+`<ellipse cx="25" cy="0" rx="22" ry="14" fill="#9d0208"/><path d="M8 0 L-4 10" stroke="#fff" stroke-width="3"/>`)+T(110,300,'Pescado, carne, hígado',{size:13})+T(110,318,'vitamina D en la dieta',{size:12,fill:'#e08600'})}
  if(s>=2){const p=pop(ts/.6);g+=`<circle cx="${40+470*.2}" cy="150" r="7" fill="#e9c46a"/>`+G(`translate(310 280) scale(${s===2?p:1})`,wheat(-30,0,1)+wheat(0,6,1.1)+wheat(30,0,1))+T(310,310,'Agricultura: más cereal,',{size:13})+T(310,326,'menos vitamina D',{size:12,fill:'#e63946'})+T(134,140,'~8.000 años',{size:11,fill:'#8a6d1d'})}
  if(s>=3){const p=ease(ts/1.2);g+=`<defs><linearGradient id="gTl"><stop offset="0" stop-color="${TONES[9]}"/><stop offset=".55" stop-color="${TONES[7]}"/><stop offset="1" stop-color="${TONES[2]}"/></linearGradient></defs>`+R(40,58,470*p,22,11,'url(#gTl)')+T(275,40,'Piel clara mayoritaria en Europa: recién en los últimos miles de años',{size:13,op:p})}
  return g;
},
inuit(s,ts,t){
  let g=`<defs><linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9d6f5"/><stop offset="1" stop-color="#e8f4fb"/></linearGradient></defs>`+R(0,0,PW,PH,0,'url(#gSky)');
  g+=sunIcon(460,190+Math.sin(t*.5)*2,22,t)+R(0,200,PW,130,0,'#f8fbfd')+`<path d="M0 200 L120 160 L190 200 L300 150 L380 200Z" fill="#e3f0f8"/>`+R(0,280,PW,50,0,'#4d96c9','opacity=".8"');
  g+=chip(275,30,'Ártico: muy poco sol','#1d3557','#fff',ease(ts/.5),14);
  if(s>=1){g+=G(`translate(150 300) scale(${s===1?pop(ts/.6):1})`,fish(0,0,1.2,'#1d6fa5'))+G(`translate(240 245) scale(${s===1?pop((ts-.4)/.6):1})`,`<ellipse rx="34" ry="15" fill="#6c757d"/><circle cx="-30" cy="-8" r="12" fill="#6c757d"/><circle cx="-34" cy="-10" r="2" fill="#111"/>`)+chip(200,110,'Dieta rica en vitamina D','#e08600','#fff',ease(ts/.5),13)}
  if(s>=2){for(let k=0;k<3;k++){const ph=(t*.7+k/3)%1,x=380-k*70;g+=`<path d="M${x+40} 120 L${x} 205 L${x-30} ${205-ph*80}" stroke="#9d4edd" stroke-width="3" fill="none" stroke-dasharray="5 4" opacity=".8"/>`}g+=chip(380,80,'La nieve refleja la radiación','#9d4edd','#fff',ease(ts/.5),13)}
  return g;
},
africa(s,ts,t){
  const M=window.MAP;let g=`<path d="${M.africa}" fill="#f3e9d2" stroke="#c9b48a" stroke-width="1"/>`;
  if(s>=1)g+=chip(275,22,'La mayor diversidad de tonos y de genes','#e76f51','#fff',ease(ts/.5),14);
  if(s>=2){const sw=[['ssudan',TONES[11],'Sudán del Sur'],['san',TONES[5],'Pueblos san'],['ethi',TONES[8],''],['west',TONES[10],''],['bantu',TONES[9],''],['horn',TONES[7],''],['north',TONES[3],'']];
    sw.forEach(([k,c,n],i)=>{const [x,y]=M.ap[k];const p=s===2?pop((ts-i*.3)/.6):1;g+=G(`translate(${x} ${y}) scale(${p})`,`<circle r="15" fill="${c}" stroke="#fff" stroke-width="3.5"/>`)+(n?chip(x+(k==='san'?-70:80),y,n,'#1d2433','#fff',p,12):'')})}
  if(s>=3)g+=chip(470,250,'MFSD12','#6a4c93','#fff',ease(ts/.5),13)+chip(470,290,'OCA2','#6a4c93','#fff',ease((ts-.3)/.5),13)+T(470,222,'Variantes antiguas',{size:12,fill:'#6a4c93',op:ease(ts/.5)})+T(80,300,'Tishkoff y otros, 2017',{size:11,fill:'#55606e',op:ease(ts/.5)});
  return g;
},
quiz(s,ts,t,l){
  const Q=['','Las personas de piel oscura no se queman ni pueden tener cáncer de piel.','Dos hermanos, con los mismos padres, pueden tener tonos de piel bastante distintos.','Los seres humanos se dividen en razas biológicas bien separadas por el color.','Algunos aparatos médicos funcionan peor en las pieles oscuras.'];
  let g='';
  if(s===0){['V','F'].forEach((c,k)=>g+=G(`translate(${190+k*170} 165) scale(${pop((ts-k*.3)/.6)}) rotate(${Math.sin(t*2+k)*6})`,R(-60,-60,120,120,26,k?'#e63946':'#2a9d8f')+T(0,26,c,{size:72,fill:'#fff',h:1})));return g+T(275,290,'Verdadero o falso',{size:26,h:1})}
  g+=T(275,50,`Pregunta ${s} de 4`,{size:15,fill:'#55606e'});
  g+=G(`translate(0 ${(1-ease(ts/.5))*20})`,R(40,75,470,170,22,'#f1f5f9','stroke="#cbd5e1" stroke-width="2"')+para(275,130,'"'+Q[s]+'"',36,{size:23,h:1,lh:32}),ease(ts/.5));
  return g;
},
pie(s,ts,t){
  let g='';
  if(s===0){g+=T(275,170,(lerp(0,99.9,ease(ts/1.5))).toFixed(1).replace('.',',')+' %',{size:84,h:1,fill:'#2a9d8f'})+T(275,215,'del ADN es compartido por todos los humanos',{size:17});
    TONES.filter((_,i)=>i%2===0).forEach((c,i)=>g+=person(90+i*74,320,70,c,{shirt:['#4361ee','#2a9d8f','#e76f51','#8338ec','#ffb703','#06d6a0'][i]}))}
  else{const p=ease(ts/1.5)*.85,a=p*Math.PI*2,r=95,cx=175,cy=170;
    g+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#f4a261"/><path d="M${cx} ${cy} L${cx} ${cy-r} A${r} ${r} 0 ${a>Math.PI?1:0} 1 ${cx+r*Math.sin(a)} ${cy-r*Math.cos(a)}Z" fill="#2a9d8f"/><circle cx="${cx}" cy="${cy}" r="45" fill="#fff"/>`;
    g+=R(300,115,18,18,4,'#2a9d8f')+T(326,130,'~85 % dentro de',{size:15,a:'start'})+T(326,149,'cada población',{size:15,a:'start'})+R(300,180,18,18,4,'#f4a261')+T(326,195,'~15 % entre',{size:15,a:'start'})+T(326,214,'poblaciones',{size:15,a:'start'})+T(275,310,'De la poca variación humana, ¿dónde está?',{size:15,fill:'#55606e'})}
  return g;
},
oxi(s,ts,t){
  const finger=(x,c,lab)=>`<g transform="translate(${x} 0)"><path d="M-30 330 L-30 140 Q-30 100 0 100 Q30 100 30 140 L30 330Z" fill="${c}"/>${R(-48,135,96,70,18,'#3a86ff')}${R(-34,148,68,30,6,'#0b132b')}${T(0,170,'96 %',{size:18,fill:'#80ffdb'})}
    <path d="M0 210 L0 228" stroke="#ff595e" stroke-width="6" opacity="${.5+.5*Math.sin(t*6)}"/>${T(0,320,lab,{size:14,fill:'#fff'})}</g>`;
  return R(0,0,PW,PH,0,'#1d2433','opacity=".05"')+finger(170,TONES[1],'')+finger(380,TONES[10],'')+chip(380,60,'Puede marcar más de lo real','#e63946','#fff',ease(ts/.6),13)+chip(170,60,'Oxímetro de pulso','#3a86ff','#fff',ease(ts/.6),13)+T(275,316,'Ilustrativo',{size:11,fill:'#55606e'});
},
history(s,ts,t){
  let g=R(70,20,410,290,10,'#f1e3c6','stroke="#b08d57" stroke-width="3"')+`<path d="M70 20 Q60 165 70 310" stroke="#b08d57" stroke-width="6" fill="none"/>`;
  g+=T(275,62,'Systema Naturae · 1758',{size:22,h:1,fill:'#5e4521'});
  if(s>=1)['Americanus','Europaeus','Asiaticus','Afer'].forEach((n,k)=>g+=T(275,110+k*34,n,{size:20,fill:'#5e4521',op:s===1?ease((ts-k*.35)/.5):1,extra:'font-style="italic"'}));
  if(s>=2)g+=chip(275,262,'Blumenbach: inventa "caucásico"','#9d0208','#fff8ee',s===2?ease(ts/.5):1,13);
  if(s>=3)g+=G('',`<path d="M110 80 L440 280 M440 80 L110 280" stroke="#e63946" stroke-width="10" stroke-linecap="round" opacity=".85"/>`,ease(ts/.4));
  if(s>=4)g+=G(`translate(275 300) scale(${pop(ts/.6)})`,R(-230,-26,460,52,14,'#1d2433')+T(0,7,'La raza no es biológica: es una construcción social',{size:15,fill:'#fff'}));
  return g;
},
recap(s,ts,t){
  const tiles=[['Sol, folato y vitamina D','sun'],['Melanina','mela'],['Dieta, sol y tiempo','food'],['El Sol, claro','sol2']];
  let g=T(275,36,'Lo que tu piel sí cuenta',{size:24,h:1});
  tiles.forEach(([n,ic],k)=>{if(k+1>s)return;const p=pop((k+1===s?ts:9)/.6),x=80+k*130,y=170;
    let icon='';if(ic==='sun')icon=sunIcon(0,-10,22,t)+hex(-26,26,10,'#2a9d8f')+R(14,18,26,14,7,'#ffd60a');
    else if(ic==='mela')icon=`<circle r="26" fill="#5a3220"/><circle cx="-8" cy="-4" r="6" fill="#fff"/><circle cx="8" cy="-4" r="6" fill="#fff"/><circle cx="-8" cy="-3" r="3" fill="#111"/><circle cx="8" cy="-3" r="3" fill="#111"/>`;
    else if(ic==='food')icon=fish(-12,0,.9)+wheat(24,24,.7);else icon=sunIcon(0,0,24,t);
    g+=G(`translate(${x} ${y}) scale(${p})`,R(-58,-70,116,150,22,'#fff','stroke="#e2e8f0" stroke-width="2"')+G('translate(0 -14)',icon)+para(0,52,n,14,{size:13}))});
  return g;
},
end(s,ts,t){
  let g='';const n=30;
  for(let k=0;k<n;k++){const c=TONES[k%12],gx=60+(k%10)*48,gy=70+Math.floor(k/10)*80;
    const a=k/n*Math.PI*2,hx=275+16*Math.sin(a)**3*7.2,hy=150-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*7.2;
    const p=s>=1?inout((s===1?ts:9)/2.2):0;const x=lerp(gx,hx,p),y=lerp(gy,hy,p)+Math.sin(t*2+k)*2;
    g+=G(`translate(${x} ${y}) scale(${s===0?pop((ts-k*.04)/.5):1})`,`<circle r="17" fill="${c}" stroke="#fff" stroke-width="2.5"/><circle cx="-5" cy="-2" r="2" fill="#111"/><circle cx="5" cy="-2" r="2" fill="#111"/><path d="M-5 5 Q0 9 5 5" stroke="#111" stroke-width="1.6" fill="none"/>`)}
  if(s===0)g+=T(275,315,'Tu piel no define quién sos',{size:22,h:1,op:ease((ts-1)/.5)});
  if(s>=1)g+=T(275,318,'Una sola familia humana',{size:24,h:1,fill:'#e63946',op:ease((ts-1.5)/.5)});
  return g;
}};


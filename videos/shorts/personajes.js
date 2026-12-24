// Personajes y escenarios (extraídos de los-hijos-de-ika/render.html, con boca que habla, cejas y rulos).
const hexRGB=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const TONE_EX=[...TONES,'#2a160e'];
function toneCol(v){v=Math.max(0,Math.min(TONE_EX.length-1,v));const i=Math.floor(v),f=v-i;const a=hexRGB(TONE_EX[i]),b=hexRGB(TONE_EX[Math.min(i+1,TONE_EX.length-1)]);return `rgb(${a.map((x,k)=>Math.round(lerp(x,b[k],f))).join(',')})`}
function shade(col,k){const m=col.match(/\d+/g).map(Number);return `rgb(${m.map(x=>Math.round(x*k)).join(',')})`}
const fmt=n=>Math.round(n).toLocaleString('es-AR');

const HAIRS=['#1f1410','#3b2416','#6b4423','#b08447','#1f1410','#8a5a2b'];
function human(o){
  const c=o.col,c2=shade(c,.86),c3=shade(c,.72),hair=o.hair||'#1f1410',f=o.fur||0,t=o.t,mod=o.modern;
  const walk=o.act==='walk',sw=walk?22*Math.sin(o.ph):0,bob=walk?-Math.abs(Math.sin(o.ph))*5:Math.sin(t*1.8+o.seed)*1.5;
  const fem=o.sex==='f';
  const lum=c.match(/\d+/g).map(Number).reduce((a,b)=>a+b,0)/3,dark=lum<110,mc=dark?'#e3a08f':'#3a1a10';
  let g='';
  g+=`<ellipse cx="0" cy="2" rx="${46}" ry="8" fill="#000" opacity=".2"/>`;
  const legC=mod?'#2b2d42':c2;
  const leg=(x,a)=>`<g transform="rotate(${a} ${x} -118)">${R(x-10,-124,20,118,9,legC)}${mod?`<ellipse cx="${x}" cy="-4" rx="15" ry="7" fill="#222"/>`:`<ellipse cx="${x}" cy="-4" rx="15" ry="7" fill="${c3}"/>`}${f>0?R(x-13,-128,26,96,12,'#5b3a24',`opacity="${f}"`):''}</g>`;
  g+=leg(-16,sw)+leg(16,-sw);
  g+=`<g transform="translate(0 ${bob})">`;
  // brazos (detrás del torso cuando se balancean)
  const arm=(side,a,len=100,item='')=>`<g transform="rotate(${a} ${side*38} -206)">${R(side*38-10,-212,20,len,10,mod?c:c2)}${mod?R(side*38-12,-214,24,34,10,o.shirt):''}${f>0?R(side*38-13,-214,26,len-8,12,'#5b3a24',`opacity="${f}"`):''}<circle cx="${side*38}" cy="${-206+len}" r="11" fill="${c}"/>${item}</g>`;
  let aL=8+Math.sin(t*1.5+o.seed)*3,aR=-8-Math.sin(t*1.5+o.seed)*3,lenR=100,itemR='',itemL='';
  if(walk){aL=-24*Math.sin(o.ph);aR=-aL}
  if(o.act==='look'){aR=155;lenR=80}
  if(o.act==='fish'){aL=25;aR=-35;itemR=`<path d="M${38} -106 L${38} -300" stroke="#7a5230" stroke-width="5" stroke-linecap="round"/><path d="M32 -298 L38 -322 L44 -298Z" fill="#8d99ae"/>`+G(`translate(38 ${-150+Math.sin(t*3)*4})`,fish(0,0,1.1,'#4f8fb8'))}
  if(o.act==='farm'){aL=20;aR=-25;itemL=G(`translate(-38 -106) rotate(-10)`,wheat(-4,8,1)+wheat(6,10,1.05));itemR=`<path d="M38 -106 L38 -140" stroke="#7a5230" stroke-width="5"/><path d="M38 -140 Q70 -160 60 -120" stroke="#adb5bd" stroke-width="5" fill="none"/>`}
  if(o.spear&&o.act!=='fish'&&o.act!=='look')itemR+=`<path d="M38 -100 L38 -330" stroke="#7a5230" stroke-width="5" stroke-linecap="round"/><path d="M32 -328 L38 -352 L44 -328Z" fill="#8d99ae"/>`;
  g+=arm(-1,aL,100,itemL);
  if(fem&&f<.5)g+=`<path d="M-38 -272 Q-52 -212 -44 -178 L44 -178 Q52 -212 38 -272Z" fill="${hair}"/>`;
  // torso
  g+=`<path d="M-38 -215 Q-46 -160 -33 -112 L33 -112 Q46 -160 38 -215 Q0 -230 -38 -215Z" fill="${c}"/>`;
  if(mod)g+=`<path d="M-40 -214 Q-46 -160 -34 -108 L34 -108 Q46 -160 40 -214 Q0 -228 -40 -214Z" fill="${o.shirt}"/>`+R(-34,-122,68,20,6,'#2b2d42');
  else if(f<.5){
    const tun=fem?'M-41 -214 Q0 -200 41 -214 L46 -100 L32 -86 L20 -98 L8 -84 L-4 -98 L-16 -84 L-28 -98 L-44 -88Z':'M-42 -196 L12 -224 L40 -206 L45 -108 L32 -94 L20 -106 L8 -92 L-4 -106 L-16 -93 L-28 -106 L-44 -98Z';
    g+=`<path d="${tun}" fill="#8b5a2b" opacity="${1-f*2}"/>`+[[-22,-170],[10,-150],[-8,-128],[24,-180],[28,-130]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#6a4320" opacity="${(1-f*2)*.8}"/>`).join('');
    if(fem)g+=[...Array(7)].map((_,k)=>`<circle cx="${-18+k*6}" cy="${-214+Math.abs(k-3)*-1.6+6}" r="3" fill="${['#e63946','#fca311','#2a9d8f'][k%3]}"/>`).join('');
  }
  if(f>0)g+=`<path d="M-44 -218 Q-54 -160 -40 -104 L40 -104 Q54 -160 44 -218 Q0 -236 -44 -218Z" fill="#5b3a24" opacity="${f}"/>`;
  g+=arm(1,aR,lenR,itemR);
  // cabeza
  g+=R(-10,-232,20,22,6,c2);
  const hy=-262;
  if(f>0)g+=`<ellipse cx="0" cy="${hy-2}" rx="44" ry="48" fill="#5b3a24" opacity="${f}"/>`;
  g+=`<circle cx="-33" cy="${hy+4}" r="8" fill="${c2}"/><circle cx="33" cy="${hy+4}" r="8" fill="${c2}"/>`;
  g+=`<ellipse cx="0" cy="${hy}" rx="${33-f*4}" ry="${38-f*4}" fill="${c}"/>`;
  if(f>.3)g+=`<ellipse cx="0" cy="${hy+18}" rx="22" ry="16" fill="${shade(c,1.04)}" opacity="${f}"/>`;
  // pelo
  if(f<.7){
    if(mod&&!fem)g+=`<path d="M-33 ${hy-6} Q-34 ${hy-42} 0 ${hy-42} Q34 ${hy-42} 33 ${hy-6} Q24 ${hy-26} 0 ${hy-28} Q-24 ${hy-26} -33 ${hy-6}Z" fill="${hair}"/>`;
    else if(fem)g+=`<path d="M-35 ${hy-2} Q-38 ${hy-46} 0 ${hy-44} Q38 ${hy-46} 35 ${hy-2} Q26 ${hy-24} 6 ${hy-30} Q-20 ${hy-22} -35 ${hy-2}Z" fill="${hair}"/>`;
    else if(o.curly)g+=[...Array(22)].map((_,k)=>{const an=Math.PI*(1+(k%11)/10),r=k<11?36:26;return `<circle cx="${Math.cos(an)*r}" cy="${hy-10+Math.sin(an)*r*.95}" r="${11-(k%3)}" fill="${hair}"/>`}).join('');
    else g+=`<path d="M-37 ${hy+8} L-42 ${hy-14} L-34 ${hy-20} L-38 ${hy-36} L-24 ${hy-34} L-20 ${hy-50} L-6 ${hy-40} L4 ${hy-54} L12 ${hy-40} L26 ${hy-48} L26 ${hy-32} L40 ${hy-30} L34 ${hy-14} L42 ${hy-2} L36 ${hy+6} Q30 ${hy-20} 0 ${hy-26} Q-30 ${hy-20} -37 ${hy+8}Z" fill="${hair}" opacity="${1-f}"/>`;
  }
  // cara
  const br=f*4;
  if(f>.15)g+=`<path d="M-26 ${hy-14} Q0 ${hy-24-br} 26 ${hy-14} L26 ${hy-8} Q0 ${hy-16} -26 ${hy-8}Z" fill="${shade(c,.7)}" opacity="${f}"/>`;
  const iris=o.eyes==='blue'?'#4aa3df':'#3b2314';
  [-13,13].forEach(x=>{g+=o.blink?`<path d="M${x-7} ${hy-4} Q${x} ${hy} ${x+7} ${hy-4}" stroke="#1b1b1b" stroke-width="2.5" fill="none" stroke-linecap="round"/>`:`<ellipse cx="${x}" cy="${hy-4}" rx="7.5" ry="5.5" fill="#fff"/><circle cx="${x+o.look*2}" cy="${hy-4}" r="4.3" fill="${iris}"/><circle cx="${x+o.look*2}" cy="${hy-4}" r="2" fill="#111"/><circle cx="${x+o.look*2+1.4}" cy="${hy-5.5}" r="1.1" fill="#fff"/>`});
  g+=`<path transform="translate(0 ${-(o.br||0)})" d="M-21 ${hy-14} Q-13 ${hy-18} -5 ${hy-14} M5 ${hy-14} Q13 ${hy-18} 21 ${hy-14}" stroke="${f>.3?'#2a1a10':hair}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  g+=`<path d="M-6 ${hy+4} Q-9 ${hy+14} -4 ${hy+15} Q0 ${hy+18} 4 ${hy+15} Q9 ${hy+14} 6 ${hy+4}" fill="${dark?shade(c,1.6):c3}" opacity=".55"/>`;
  const boca=(o.talk||0)>.08?`<ellipse cx="0" cy="${hy+25}" rx="${10-o.talk*2}" ry="${2+8*o.talk}" fill="#5a1414" stroke="${mc}" stroke-width="2"/><ellipse cx="0" cy="${hy+27+4*o.talk}" rx="5" ry="${3*o.talk}" fill="#e76f6f"/>`:`<path d="M-11 ${hy+24} Q0 ${hy+31} 11 ${hy+24}" stroke="${mc}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  g+=boca;
  if(!fem&&!o.kid&&f<.5&&!mod)g+=`<path d="M-28 ${hy+12} Q-26 ${hy+46} -10 ${hy+52} L-4 ${hy+60} L2 ${hy+52} L8 ${hy+60} L12 ${hy+50} Q26 ${hy+46} 28 ${hy+12} Q16 ${hy+36} 0 ${hy+36} Q-16 ${hy+36} -28 ${hy+12}Z" fill="${hair}" opacity="${1-f*2}"/>`+boca;
  g+=`</g>`;
  return g;
}

/* ---------- escenarios (horizonte y=360) ---------- */
const HZ=360;
function sky(a,b){return `<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="960" height="540" fill="url(#sk)"/>`}
const loop=(x,w)=>((x%w)+w)%w;
function acacia(x,y,s,col='#4b3b2a',leaf='#6b7f3a'){return G(`translate(${x} ${y}) scale(${s})`,`<path d="M-4 0 L-2 -60 L-20 -80 M-2 -60 L16 -84" stroke="${col}" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="-2" cy="-88" rx="58" ry="13" fill="${leaf}"/><ellipse cx="18" cy="-96" rx="34" ry="10" fill="${leaf}"/>`)}
function baobab(x,y,s){return G(`translate(${x} ${y}) scale(${s})`,`<path d="M-18 0 Q-14 -50 -10 -70 L10 -70 Q14 -50 18 0Z" fill="#7d6450"/><path d="M-10 -70 L-30 -90 M0 -70 L0 -96 M10 -70 L30 -92" stroke="#7d6450" stroke-width="6" stroke-linecap="round"/><circle cx="-30" cy="-94" r="12" fill="#7a8f3a"/><circle cx="0" cy="-100" r="14" fill="#7a8f3a"/><circle cx="30" cy="-96" r="12" fill="#7a8f3a"/>`)}
function pine(x,y,s,snow){return G(`translate(${x} ${y}) scale(${s})`,R(-4,-14,8,16,2,'#5b4636')+`<path d="M0 -90 L-26 -40 L-14 -40 L-32 -12 L32 -12 L14 -40 L26 -40Z" fill="#2f4f4f"/>`+(snow?`<path d="M0 -90 L-12 -66 L0 -70 L12 -66Z" fill="#fff"/><path d="M-20 -40 L20 -40 L14 -36 L-14 -36Z" fill="#fff" opacity=".85"/>`:''))}
function palm(x,y,s){return G(`translate(${x} ${y}) scale(${s})`,`<path d="M0 0 Q6 -60 -6 -120" stroke="#8d6e4a" stroke-width="9" fill="none" stroke-linecap="round"/>`+[[-60,-110],[-40,-140],[30,-140],[56,-108],[0,-150]].map(([a,b2])=>`<path d="M-6 -120 Q${a/2} ${b2-14} ${a} ${b2}" stroke="#2d6a4f" stroke-width="9" fill="none" stroke-linecap="round"/>`).join(''))}
function hut(x,y,s){return G(`translate(${x} ${y}) scale(${s})`,R(-40,-46,80,46,6,'#c8a27a')+`<path d="M-52 -40 L0 -92 L52 -40Z" fill="#b08a3e"/>`+R(-10,-30,20,30,8,'#5b4636'))}
function tree(x,y,s){return G(`translate(${x} ${y}) scale(${s})`,R(-8,-90,16,90,6,'#5b4636')+`<circle cx="0" cy="-110" r="46" fill="#2d6a4f"/><circle cx="-30" cy="-90" r="32" fill="#40916c"/><circle cx="30" cy="-92" r="34" fill="#357a5b"/>`)}
function building(x,w,h,c,s){let win='';for(let r=0;r<Math.floor(h/34);r++)for(let k=0;k<Math.floor(w/26);k++)win+=R(x+8+k*26,HZ-h+12+r*34,14,18,2,'#fff8d6',`opacity="${.45+.4*rnd(s+r*7+k)}"`);return R(x,HZ-h,w,h,4,c)+win}
const SCENE={
savanna(t,o){return sky('#ffc766','#fff1c9')+`<circle cx="760" cy="120" r="90" fill="#fff3b0" opacity=".45"/><circle cx="760" cy="120" r="52" fill="#ffd166"/>`+`<path d="M0 ${HZ} Q160 ${HZ-50} 320 ${HZ-10} T640 ${HZ-30} T960 ${HZ-10} L960 ${HZ} Z" fill="#e8b86a"/>`+[0,1,2,3].map(k=>acacia(loop(120+k*300-o*.3,1200)-120,HZ+4,1.1-k%2*.25)).join('')+R(0,HZ,960,180,0,'#d9a648')+[...Array(26)].map((_,k)=>{const x=loop(k*47-o,1240)-140;return `<path d="M${x} 520 l6 -26 l4 22 l6 -30 l4 32" stroke="#b5832e" stroke-width="3" fill="none"/>`}).join('')},
sunset(t,o){return sky('#ff8c5a','#ffd3a1')+`<circle cx="700" cy="${HZ-30}" r="120" fill="#ffe3a3" opacity=".4"/><circle cx="700" cy="${HZ-30}" r="70" fill="#ffb347"/>`+`<path d="M0 ${HZ} Q200 ${HZ-60} 420 ${HZ-14} T960 ${HZ-20} L960 ${HZ}Z" fill="#a0525e" opacity=".6"/>`+acacia(150,HZ+4,1.2,'#3b2a2a','#4a3434')+acacia(830,HZ+4,.9,'#3b2a2a','#4a3434')+R(0,HZ,960,180,0,'#c97b45')},
forest(t,o){return sky('#9fd3a0','#e2f3d8')+[...Array(6)].map((_,k)=>`<path d="M${120+k*170} 0 L${80+k*170} 540" stroke="#fffbe0" stroke-width="40" opacity=".12"/>`).join('')+[0,1,2,3,4].map(k=>tree(loop(60+k*240-o*.4,1200)-120,HZ+10,1.3)).join('')+R(0,HZ,960,180,0,'#5c8d3e')+[0,1,2].map(k=>tree(loop(200+k*420-o,1260)-150,560,1.8)).join('')},
desert(t,o){return sky('#ffd98e','#fff6e0')+`<circle cx="200" cy="110" r="46" fill="#ffd166"/>`+`<path d="M${-loop(o*.3,480)} ${HZ} q120 -70 240 0 t240 0 t240 0 t240 0 t240 0 t240 0 L1440 ${HZ+20} L0 ${HZ+20}Z" fill="#f2c27b"/>`+R(0,HZ,960,180,0,'#e8ad5f')+`<path d="M${-loop(o,600)} 470 q150 -40 300 0 t300 0 t300 0 t300 0 L1500 540 L0 540Z" fill="#f2c27b" opacity=".7"/>`},
coast(t,o){let w='';for(let k=0;k<8;k++)w+=`<path d="M${loop(k*140-t*20,1120)-140} ${HZ+20+k%3*14} q20 -8 40 0" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/>`;return sky('#8fd3f4','#e6f7ff')+`<circle cx="790" cy="100" r="42" fill="#ffe066"/>`+R(0,HZ-30,960,90,0,'#2a9dbd')+w+`<path d="M0 ${HZ+60} Q480 ${HZ+20} 960 ${HZ+60} L960 540 L0 540Z" fill="#f3d9a4"/>`+[0,1,2].map(k=>palm(loop(100+k*380-o*.8,1140)-90,HZ+70,1.4)).join('')},
iceage(t,o){let sn='';for(let k=0;k<40;k++){const x=loop(rnd(k)*960+Math.sin(t+k)*20-o*.2,960),y=loop(rnd(k+40)*540+t*40,540);sn+=`<circle cx="${x}" cy="${y}" r="${1.5+rnd(k)*2}" fill="#fff" opacity=".8"/>`}
  return sky('#9fb3c8','#e3eaf0')+`<circle cx="230" cy="${HZ-40}" r="30" fill="#fff6d5" opacity=".8"/>`+`<path d="M0 ${HZ} L140 ${HZ-120} L260 ${HZ-40} L400 ${HZ-160} L560 ${HZ-30} L700 ${HZ-140} L960 ${HZ} Z" fill="#c5d2dd"/><path d="M400 ${HZ-160} L370 ${HZ-120} L430 ${HZ-120}Z M140 ${HZ-120} L118 ${HZ-90} L162 ${HZ-90}Z M700 ${HZ-140} L676 ${HZ-106} L724 ${HZ-106}Z" fill="#fff"/>`+[0,1,2,3,4,5].map(k=>pine(loop(40+k*190-o*.5,1140)-90,HZ+6,1.2,1)).join('')+R(0,HZ,960,180,0,'#eef3f7')+R(0,HZ+70,960,26,0,'#7fa7c4','opacity=".7"')+sn},
village(t,o){return sky('#bfe3ff','#f1fbff')+`<circle cx="160" cy="90" r="40" fill="#ffe066"/>`+`<path d="M0 ${HZ} Q300 ${HZ-50} 600 ${HZ-20} T960 ${HZ-10} L960 ${HZ}Z" fill="#9cc46b"/>`+[0,1,2].map(k=>hut(loop(150+k*320-o*.5,1100)-70,HZ+4,1.1)).join('')+[...Array(6)].map((_,k)=>R(0,HZ+k*30,960,30,0,k%2?'#e9c46a':'#d4a537')).join('')+[...Array(18)].map((_,k)=>wheat(loop(k*60-o,1080)-60,540,1.3)).join('')},
asia(t,o){return sky('#cde7d8','#f2f8f4')+[0,1,2].map(k=>`<path d="M${-loop(o*(.1+k*.1),400)} ${HZ-120+k*40} q100 -${80-k*15} 200 0 t200 0 t200 0 t200 0 t200 0 t200 0 L1400 540 L0 540Z" fill="${['#9cc5a1','#6fa67a','#4f8a5b'][k]}" opacity="${.6+k*.15}"/>`).join('')+R(0,HZ+20,960,160,0,'#5e9a5f')+[...Array(5)].map((_,k)=>`<path d="M0 ${HZ+40+k*28} Q480 ${HZ+30+k*28} 960 ${HZ+40+k*28}" stroke="#7fb77e" stroke-width="3" fill="none"/>`).join('')+[0,1].map(k=>pine(loop(120+k*560-o*.8,1120)-80,HZ+40,1.5,0)).join('')},
arctic(t,o){return sky('#a9d6f5','#e8f4fb')+`<circle cx="760" cy="${HZ-8}" r="34" fill="#ffd27d"/>`+`<path d="M${-loop(o*.3,600)} ${HZ} l120 -50 l60 50 l140 -80 l90 80 l120 -40 l70 40 l120 -50 l60 50 l140 -80 l90 80 l120 -40 l70 40Z" fill="#dbeaf4"/>`+R(0,HZ,960,180,0,'#f8fbfd')+R(0,HZ+90,960,30,0,'#4d96c9','opacity=".7"')},
africa2(t,o){return sky('#ffd27a','#fff4d6')+`<circle cx="180" cy="110" r="48" fill="#ffd166"/>`+`<path d="M0 ${HZ} Q260 ${HZ-60} 520 ${HZ-20} T960 ${HZ-30} L960 ${HZ}Z" fill="#c9a659"/>`+[0,1,2].map(k=>baobab(loop(120+k*380-o*.3,1140)-90,HZ+4,1.3)).join('')+R(0,HZ,960,180,0,'#b9a24a')},
city(t,o){const B=[[0,90,190,'#8ecae6'],[95,120,250,'#219ebc'],[220,80,170,'#ffb703'],[305,140,280,'#023047'],[450,90,200,'#fb8500'],[545,120,240,'#8338ec'],[670,100,180,'#06d6a0'],[775,90,260,'#ef476f'],[870,120,210,'#118ab2']];
  return sky('#cfe8ff','#f7fbff')+G(`translate(${-loop(o*.3,990)} 0)`,B.map(([x,w,h,c],k)=>building(x,w,h,c,k)).join('')+G('translate(990 0)',B.map(([x,w,h,c],k)=>building(x,w,h,c,k)).join('')))+R(0,HZ,960,40,0,'#c9ccd1')+R(0,HZ+40,960,140,0,'#adb5bd')+[...Array(8)].map((_,k)=>R(loop(k*140-o,1120)-140,HZ+100,70,8,4,'#fff','opacity=".7"')).join('')}
};

/* ---------- grupos de personajes ---------- */
function crowd(list,x0,x1,t,act,ph,mod,ageT){let g='';const n=list.length;
  list.forEach((p,k)=>{const back=k%2===1,x=lerp(x0,x1,n>1?k/(n-1):.5),y=back?450:500,s=back?.56:.66;const pp=ageT==null?1:pop((ageT-k*.35)/.6);
    g+=G(`translate(${x} ${y}) scale(${s*pp})`,human({col:toneCol(p.tone),sex:p.sex,hair:p.hair,eyes:p.eyes||'brown',modern:mod&&!p.old,shirt:p.shirt,act,ph:ph+k,t,seed:k*1.7,look:0,blink:((t+k*.9)%4.1)<.13,spear:p.old&&p.sex==='m'}))});
  return g}
const CROWD=[{tone:1.5,sex:'f',hair:'#b08447',shirt:'#e63946'},{tone:10.5,sex:'m',shirt:'#2a9d8f'},{tone:4,sex:'m',shirt:'#ffb703'},{tone:7,sex:'f',shirt:'#8338ec'},{tone:11.5,sex:'f',shirt:'#06d6a0'},{tone:2.5,sex:'m',hair:'#6b4423',eyes:'blue',shirt:'#3a86ff'},{tone:6,sex:'m',shirt:'#fb8500'},{tone:9,sex:'f',shirt:'#ef476f'},{tone:3.5,sex:'f',shirt:'#118ab2'}];
const AFR=[{tone:11.8,sex:'m',shirt:'#e63946'},{tone:5.5,sex:'f',shirt:'#ffb703'},{tone:9,sex:'m',shirt:'#2a9d8f'},{tone:10.8,sex:'f',shirt:'#8338ec'},{tone:7,sex:'m',shirt:'#fb8500'},{tone:11,sex:'f',shirt:'#06d6a0'},{tone:8.2,sex:'m',shirt:'#3a86ff'}];
const FINAL=[{tone:11,sex:'f',shirt:'#06d6a0'},{tone:2.5,sex:'m',hair:'#b08447',eyes:'blue',shirt:'#3a86ff'},{tone:4,sex:'f',shirt:'#e63946'},{tone:7,sex:'m',shirt:'#8338ec',old:1},{tone:5.5,sex:'f',shirt:'#ffb703'},{tone:9.5,sex:'m',eyes:'blue',old:1},{tone:1.5,sex:'f',hair:'#6b4423',shirt:'#2a9d8f'},{tone:11.8,sex:'m',shirt:'#fb8500'}];

/* ---------- escena completa ---------- */

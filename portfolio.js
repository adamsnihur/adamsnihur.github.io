const language = document.querySelector('#language');
const theme = document.querySelector('#theme');
const system = matchMedia('(prefers-color-scheme: dark)');
function save(key,value){try{localStorage.setItem(key,value)}catch{}}
if(root.lang==='en'){
  document.title='Adam Snihur | AI agents and products';
  document.querySelector('meta[name=description]').content='How I build AI agents for restaurant operations, SEO and video editing.';
  document.querySelectorAll('[data-en]').forEach(el=>el.textContent=el.dataset.en);
  document.querySelectorAll('[data-url]').forEach(el=>el.href=el.dataset.url);
  document.querySelector('nav')?.setAttribute('aria-label','Primary');
  language.lang='pl';
  language.setAttribute('aria-label','Przełącz na język polski');
}
language.onclick=()=>{
  const url=new URL(location.href);
  url.searchParams.set('lang',language.lang);
  if(url.hash==='#en')url.hash='';
  save('lang',language.lang);
  location.assign(url);
};

const {cos,sin,PI}=Math;
const tau=2*PI;
function context(id,w,h){
  const canvas=document.querySelector('#'+id);
  const dpr=Math.min(window.devicePixelRatio||1,2);
  canvas.width=w*dpr;
  canvas.height=h*dpr;
  const c=canvas.getContext('2d');
  c.setTransform(dpr,0,0,dpr,0,0);
  c.clearRect(0,0,w,h);
  return c;
}
// Project a 3D trefoil knot in real time, drawing cross-sections and signal nodes back-to-front.
const knotCanvas=document.querySelector('#knot');
const knotToggle=document.querySelector('#knot-toggle');
const heroSection=document.querySelector('#about');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const knotCtx=knotCanvas.getContext('2d');
const KNOT_W=1200,KNOT_H=1000,RINGS=226,BASE_SCALE=0.84,FOCAL=1650;
let bgColor='#fafaf7',blueRgb='38,63,234',knotDpr=1;
let playing=!reducedMotion.matches,inView=true,rafId=0,lastTs=0,simTime=0,reveal=reducedMotion.matches?1:0;
const pointer={x:0,y:0,tx:0,ty:0};

function syncKnotResolution(){
  const dpr=Math.min(window.devicePixelRatio||1,2);
  if(dpr!==knotDpr||knotCanvas.width!==KNOT_W*dpr){
    knotDpr=dpr;
    knotCanvas.width=KNOT_W*dpr;
    knotCanvas.height=KNOT_H*dpr;
  }
}
function syncKnotColors(){
  const styles=getComputedStyle(root);
  bgColor=styles.getPropertyValue('--bg').trim()||'#fafaf7';
  const hex=styles.getPropertyValue('--blue').trim().replace('#','');
  if(hex.length===6){
    const n=parseInt(hex,16);
    blueRgb=`${(n>>16)&255},${(n>>8)&255},${n&255}`;
  }
}
function rotate3D(x,y,z,rx,ry,rz){
  const cz=cos(rz),sz=sin(rz);
  const x1=x*cz-y*sz,y1=x*sz+y*cz;
  const cy=cos(ry),sy=sin(ry);
  const x2=x1*cy+z*sy,z2=-x1*sy+z*cy;
  const cx=cos(rx),sx=sin(rx);
  return[x2,y1*cx-z2*sx,y1*sx+z2*cx];
}
function evalTrefoil(u,rx,ry,rz){
  const p=2*u-.44,q=3*u;
  const r=290+122*cos(q),dr=-366*sin(q);
  const x0=r*cos(p),y0=r*sin(p),z0=152*sin(q);
  const dx0=dr*cos(p)-2*r*sin(p),dy0=dr*sin(p)+2*r*cos(p),dz0=456*cos(q);
  const P=rotate3D(x0,y0,z0,rx,ry,rz);
  const T=rotate3D(dx0,dy0,dz0,rx,ry,rz);
  return{P,T};
}
function drawKnot(t){
  syncKnotResolution();
  knotCtx.setTransform(knotDpr,0,0,knotDpr,0,0);
  knotCtx.clearRect(0,0,KNOT_W,KNOT_H);
  const rx=.14+.24*sin(t*.24)+pointer.y*.28;
  const ry=-.18+.26*cos(t*.19)+pointer.x*.32;
  const rz=t*.065;
  const flow=(t*.028)%1;
  const waveAngle=t*.62;
  const easeReveal=1-Math.pow(1-reveal,3);
  const count=Math.max(1,Math.round(RINGS*easeReveal));
  const introScale=.94+.06*easeReveal;
  const items=[];
  for(let i=0;i<count;i++){
    const u=tau*((i/RINGS+flow)%1);
    const w=Math.pow(.5+.5*cos(2*(u-waveAngle)),6);
    const{P,T}=evalTrefoil(u,rx,ry,rz);
    const persp=FOCAL/(FOCAL-P[2]);
    const sx=600+P[0]*BASE_SCALE*introScale*persp;
    const sy=500+P[1]*BASE_SCALE*introScale*persp;
    const tMag=Math.hypot(T[0],T[1],T[2])||1;
    const ntz=T[2]/tMag;
    const tube=114*BASE_SCALE*introScale*persp*(1+.085*w);
    items.push({
      kind:'ring',z:P[2],sx,sy,
      rxE:tube*(.42+.42*Math.abs(ntz)),ryE:tube,
      angle:Math.atan2(T[1],T[0]),w
    });
  }
  if(easeReveal>.85){
    for(const offset of[0,PI]){
      const u=(waveAngle+offset)%tau;
      const{P}=evalTrefoil(u,rx,ry,rz);
      const persp=FOCAL/(FOCAL-P[2]);
      items.push({
        kind:'node',z:P[2]+18,
        sx:600+P[0]*BASE_SCALE*introScale*persp,
        sy:500+P[1]*BASE_SCALE*introScale*persp,
        r:9*persp*easeReveal
      });
    }
  }
  items.sort((a,b)=>a.z-b.z);
  knotCtx.fillStyle=bgColor;
  for(const item of items){
    const d=Math.max(0,Math.min(1,(item.z+420)/840));
    if(item.kind==='ring'){
      const alpha=.36+.56*d+.08*item.w;
      knotCtx.strokeStyle=`rgba(${blueRgb},${alpha.toFixed(3)})`;
      knotCtx.lineWidth=1.45+.85*d+1.35*item.w;
      knotCtx.beginPath();
      knotCtx.ellipse(item.sx,item.sy,item.rxE,item.ryE,item.angle,0,tau);
      knotCtx.fill();knotCtx.stroke();
    }else{
      knotCtx.strokeStyle=`rgb(${blueRgb})`;
      knotCtx.lineWidth=2.2;
      knotCtx.beginPath();
      knotCtx.arc(item.sx,item.sy,item.r,0,tau);
      knotCtx.fill();knotCtx.stroke();
      knotCtx.fillStyle=`rgb(${blueRgb})`;
      knotCtx.beginPath();
      knotCtx.arc(item.sx,item.sy,item.r*.42,0,tau);
      knotCtx.fill();
      knotCtx.fillStyle=bgColor;
    }
  }
}
function syncToggleUI(){
  const en=root.lang==='en';
  const label=playing
    ?(en?'Pause animation':'Wstrzymaj animację')
    :(en?'Resume animation':'Wznów animację');
  knotToggle.setAttribute('aria-label',label);
  knotToggle.title=label;
  knotToggle.innerHTML=playing
    ?'<svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><rect x="2.5" y="2" width="3" height="10" rx="0.8"/><rect x="8.5" y="2" width="3" height="10" rx="0.8"/></svg>'
    :'<svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><path d="M3.5 2.2v9.6l8-4.8z"/></svg>';
}
function tick(ts){
  if(!playing||!inView||document.hidden){rafId=0;return;}
  if(!lastTs)lastTs=ts;
  const dt=Math.min((ts-lastTs)/1000,.05);
  lastTs=ts;
  simTime+=dt;
  if(reveal<1)reveal=Math.min(1,reveal+dt/1.15);
  pointer.x+=(pointer.tx-pointer.x)*Math.min(1,dt*4.5);
  pointer.y+=(pointer.ty-pointer.y)*Math.min(1,dt*4.5);
  drawKnot(simTime);
  rafId=requestAnimationFrame(tick);
}
function syncLoop(){
  if(playing&&inView&&!document.hidden){
    if(!rafId){lastTs=0;rafId=requestAnimationFrame(tick);}
  }else if(rafId){
    cancelAnimationFrame(rafId);rafId=0;
  }
}
knotToggle.onclick=()=>{
  playing=!playing;
  if(!playing)reveal=1;
  syncToggleUI();
  drawKnot(simTime);
  syncLoop();
};
if(heroSection){
  heroSection.addEventListener('pointermove',e=>{
    if(!playing||reducedMotion.matches)return;
    const rect=knotCanvas.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    const nx=(e.clientX-(rect.left+rect.width/2))/(rect.width/2);
    const ny=(e.clientY-(rect.top+rect.height/2))/(rect.height/2);
    pointer.tx=Math.max(-1,Math.min(1,nx));
    pointer.ty=Math.max(-1,Math.min(1,ny));
  },{passive:true});
  heroSection.addEventListener('pointerleave',()=>{pointer.tx=0;pointer.ty=0;});
}
if('IntersectionObserver' in window){
  new IntersectionObserver(entries=>{
    inView=entries[0].isIntersecting;
    syncLoop();
  },{threshold:0.05}).observe(knotCanvas);
}
document.addEventListener('visibilitychange',syncLoop);
reducedMotion.addEventListener('change',e=>{
  playing=!e.matches;
  if(!playing)reveal=1;
  syncToggleUI();
  drawKnot(simTime);
  syncLoop();
});
window.addEventListener('resize',()=>{if(!rafId)drawKnot(simTime);},{passive:true});
function appearance(){
  const mode=root.dataset.theme;
  root.toggleAttribute('data-dark',mode==='dark'||(mode==='system'&&system.matches));
  theme.textContent={system:'◐',light:'☼',dark:'☾'}[mode];
  theme.title=root.lang==='en'?'Theme: '+mode:'Motyw: '+({light:'jasny',dark:'ciemny',system:'systemowy'})[mode];
  theme.setAttribute('aria-label',theme.title);
  syncKnotColors();
  syncToggleUI();
  drawKnot(simTime);
  syncLoop();
}
theme.onclick=()=>{
  root.dataset.theme=({system:'light',light:'dark',dark:'system'})[root.dataset.theme];
  save('theme',root.dataset.theme);
  appearance();
};
system.onchange=appearance;
appearance();

function drawArt(){
  const graph=context('chart',820,430), audio=context('wave',820,430);
  graph.strokeStyle='#c9ddff';
  graph.lineWidth=2;
  audio.strokeStyle='#ff9063';
  audio.lineWidth=4;
  for(let i=0;i<56;i++){
    graph.beginPath();
    graph.moveTo(-20,335+i*3);
    graph.bezierCurveTo(340,320-i*6,290,95+i*7,520,185+i*2);
    graph.bezierCurveTo(690,245+i,700,34+i*3,850,42+i*2);
    graph.stroke();
  }
  for(let i=0;i<118;i++){
    const h=7+Math.pow(sin(PI*i/118),2)*(55+95*Math.abs(cos(i*.09)))*(1+.23*sin(i*1.6));
    audio.beginPath();audio.moveTo(i*7,225-h);audio.lineTo(i*7,225+h);audio.stroke();
  }
}
drawArt();

const cost=document.querySelector('#cost');
const english=root.lang==='en';
const money=new Intl.NumberFormat(english?'en-GB':'pl-PL',{style:'currency',currency:'PLN'});
function calculate(){
  const price=cost.valueAsNumber;
  const amount=money.format(price);
  const target=money.format(Math.ceil(price*100/0.3)/100);
  cost.setAttribute('aria-valuetext',amount);
  document.querySelector('#amount').textContent=amount;
  document.querySelector('#ratio').textContent=(price/40).toLocaleString(root.lang,{style:'percent',maximumFractionDigits:2});
  document.querySelector('#target').textContent=english
    ? 'Minimum net menu price for a food cost of 30% or less is '+target+'.'
    : 'Aby utrzymać food cost do 30%, cena netto musi wynosić co najmniej '+target+'.';
}
cost.addEventListener('input',calculate);
calculate();

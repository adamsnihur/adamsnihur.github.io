const language = document.querySelector('#language');
const theme = document.querySelector('#theme');
const system = matchMedia('(prefers-color-scheme: dark)');
function save(key,value){try{localStorage.setItem(key,value)}catch{}}
if(root.lang==='en'){
  document.title='Adam Snihur | AI agents and products';
  document.querySelector('meta[name=description]').content='How I build AI agents for SEO, video editing and portfolio reports.';
  document.querySelectorAll('[data-en]').forEach(el=>el.textContent=el.dataset.en);
  document.querySelectorAll('[data-url]').forEach(el=>el.href=el.dataset.url);
  language.lang='pl';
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
function context(id){
  const c=document.querySelector('#'+id).getContext('2d');
  c.clearRect(0,0,c.canvas.width,c.canvas.height);
  return c;
}
// Project a trefoil, drawing each cross-section from back to front.
function sculpture(){
  const c=context('knot');
  const rings=[];
  for(let i=0;i<226;i++){
    const t=tau*i/226;
    const r=300+128*cos(3*t);
    const x=600+1.12*r*cos(2*t-.44);
    const y=520+.92*r*sin(2*t-.44);
    const z=150*sin(3*t);
    const angle=Math.atan2(.92*(2*r*cos(2*t-.44)-384*sin(3*t)*sin(2*t-.44)),
      1.12*(-2*r*sin(2*t-.44)-384*sin(3*t)*cos(2*t-.44)));
    rings.push({x,y,z,angle,t});
  }
  c.save();
  const xs=rings.map(r=>r.x), ys=rings.map(r=>r.y);
  const mid=a=>(Math.min(...a)+Math.max(...a))/2;
  const span=a=>Math.max(...a)-Math.min(...a)+256;
  const scale=Math.min(1130/span(xs),940/span(ys));
  c.translate(600,500);
  c.scale(scale,scale);
  c.translate(-mid(xs),-mid(ys));
  const styles=getComputedStyle(root);
  c.fillStyle=styles.getPropertyValue('--bg');
  c.strokeStyle=styles.getPropertyValue('--blue');
  c.lineWidth=2.3;
  for(const {x,y,z,angle,t} of rings.sort((a,b)=>a.z-b.z)){
    c.beginPath();
    c.ellipse(x,y,54+43*Math.abs(cos(3*t)),124,angle,0,tau);
    c.fill();c.stroke();
  }
  c.restore();
}
function appearance(){
  const mode=root.dataset.theme;
  root.toggleAttribute('data-dark',mode==='dark'||(mode==='system'&&system.matches));
  theme.textContent={system:'◐',light:'☼',dark:'☾'}[mode];
  theme.title=root.lang==='en'?'Theme: '+mode:'Motyw: '+({light:'jasny',dark:'ciemny',system:'systemowy'})[mode];
  theme.setAttribute('aria-label',theme.title);
  sculpture();
}
theme.onclick=()=>{
  root.dataset.theme=({system:'light',light:'dark',dark:'system'})[root.dataset.theme];
  save('theme',root.dataset.theme);
  appearance();
};
system.onchange=appearance;
appearance();

const graph=context('chart'), audio=context('wave'), layers=context('layers');
graph.strokeStyle='#c9ddff';
graph.lineWidth=2;
audio.strokeStyle='#ff9063';
audio.lineWidth=4;
layers.strokeStyle='#126348';
layers.lineWidth=2;
for(let i=0;i<56;i++){
  graph.beginPath();
  graph.moveTo(-20,335+i*3);
  graph.bezierCurveTo(340,320-i*6,290,95+i*7,520,185+i*2);
  graph.bezierCurveTo(690,245+i,700,34+i*3,850,42+i*2);
  graph.stroke();
  layers.beginPath();
  const y=54+i*4;
  layers.moveTo(407,y);layers.lineTo(670,y+80);layers.lineTo(407,y+160);layers.lineTo(144,y+80);layers.closePath();layers.stroke();
}
for(let i=0;i<118;i++){
  const h=7+Math.pow(sin(PI*i/118),2)*(55+95*Math.abs(cos(i*.09)))*(1+.23*sin(i*1.6));
  audio.beginPath();audio.moveTo(i*7,225-h);audio.lineTo(i*7,225+h);audio.stroke();
}

// Page controls: planner form, photo ring, pause button. scene.js reads window.HH.
{
const $=i=>document.getElementById(i);
const RUGS={Maroon:'#6d1524',Navy:'#1b3563',Cream:'#dccfa9',Black:'#1d1814'},CURT={Gold:'#c9a04a',Navy:'#24407a',Maroon:'#7d1c2c',Cream:'#e6dcc4'};
const SHAPES={'U shape':'U','L shape':'L','One wall':'I'};
const HH=window.HH={shape:'U shape',w:13,l:13,rug:'Black',cur:'Gold',RUGS,CURT,SHAPES,ver:0,
  run:!matchMedia('(prefers-reduced-motion:reduce)').matches};
try{const s=JSON.parse(localStorage.getItem('hayat-plan')||'{}');
  if(s.shape in SHAPES)HH.shape=s.shape;if(s.rug in RUGS)HH.rug=s.rug;if(s.cur in CURT)HH.cur=s.cur;
  for(const k of['w','l'])if(s[k]>=9&&s[k]<=20)HH[k]=Math.round(s[k])}catch{}
const radios=(id,key,o,sw)=>{$(id).innerHTML=Object.keys(o).map((n,i)=>`<label><input type="radio" name="${key}" id="${key}${i}" value="${n}" ${HH[key]===n?'checked':''}><span>${sw?`<i style="background:${o[n]}"></i>`:''}${n}</span></label>`).join('')};
radios('o-shape','shape',SHAPES);radios('o-rug','rug',RUGS,1);radios('o-cur','cur',CURT,1);
$('wid').value=HH.w;$('len').value=HH.l;
const D=2.3; // seat depth in feet
const plan=()=>{const s=SHAPES[HH.shape],side=HH.l-D;return Math.round(HH.w+(s==='U'?2*side:s==='L'?side:0))};
const show=()=>{$('wv').textContent=HH.w+' ft';$('lv').textContent=HH.l+' ft';
  $('sum').innerHTML=`<strong>About ${plan()} ft of seating</strong>${HH.shape} in a ${HH.w} by ${HH.l} ft room, seats ${D} ft deep`;
  HH.ver++;try{localStorage.setItem('hayat-plan',JSON.stringify({shape:HH.shape,w:HH.w,l:HH.l,rug:HH.rug,cur:HH.cur}))}catch{}};
$('f').addEventListener('input',e=>{const t=e.target;if(t.id==='wid')HH.w=+t.value;else if(t.id==='len')HH.l=+t.value;else HH[t.name]=t.value;show()});
$('f').addEventListener('submit',e=>e.preventDefault());show();
$('copy').addEventListener('click',async()=>{const b=$('copy');
  try{await navigator.clipboard.writeText(`Majles plan for Hayat Home (416-479-9444)\nShape: ${HH.shape}\nRoom: ${HH.w} x ${HH.l} ft\nSeating: about ${plan()} ft\nCarpet and seating: ${HH.rug}\nCurtains: ${HH.cur}`);b.textContent='Copied'}catch{b.textContent='Copy not allowed here'}
  setTimeout(()=>b.textContent='Copy plan',2200)});

const pb=$('still'),lab=()=>pb.textContent=HH.run?'Pause motion':'Play motion';lab();
pb.addEventListener('click',()=>{HH.run=!HH.run;lab()});

// Horizontal drag helper, shared with the 3D views
HH.drag=(el,fn)=>{let x=null;el.addEventListener('pointerdown',e=>{x=e.clientX;el.setPointerCapture(e.pointerId)});
  el.addEventListener('pointermove',e=>{if(x!==null){fn(e.clientX-x);x=e.clientX}});
  for(const n of['pointerup','pointercancel'])el.addEventListener(n,()=>{x=null;fn(0,1)})};
let a=0,go=null,held=0,last=0;
HH.drag($('stage'),(d,end)=>{a+=d*.25;go=null;held=end?performance.now()+1500:Infinity});
const step=s=>{go=Math.round((go??a)/60)*60+s*60;held=performance.now()+5000};
$('prev').addEventListener('click',()=>step(1));$('next').addEventListener('click',()=>step(-1));
const spin=t=>{const dt=Math.min(50,t-last);last=t;
  if(go!==null){a+=(go-a)*(HH.run?.09:1);if(Math.abs(go-a)<.1){a=go;go=null}}else if(HH.run&&t>held)a-=dt*.011;
  $('ring').style.transform=`translateZ(calc(var(--w)*-.93)) rotateY(${a}deg)`;requestAnimationFrame(spin)};
requestAnimationFrame(spin);
document.querySelectorAll('#feat li').forEach(l=>l.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" fill="none" stroke="#a87f25" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M8 12h8m-3.5-3.5L16 12l-3.5 3.5"/></svg>'));
}

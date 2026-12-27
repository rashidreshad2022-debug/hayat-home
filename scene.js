// All 3D views share one WebGL renderer; each visible view is drawn, then copied to its own canvas.
// If WebGL2 is missing, the canvases keep their photo backgrounds.
(()=>{
if(!window.E3)return;
const T=E3,HH=window.HH,PI=Math.PI,TAU=PI*2;let R;
try{R=new T.WebGLRenderer()}catch(e){console.error(e.message);return}
R.setScissorTest(true);
const C=h=>new T.Color(h).convertSRGBToLinear();
const mat=(c,o={})=>new T.MeshStandardMaterial({color:C(c),...o});
const brass=mat('#a8844a',{metalness:.85,roughness:.38}),white=mat('#e9e4da',{roughness:.5});
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;

// ---------- carpet designs, after the ones in the shop photos ----------
// [field, dark, ivory, tan, second colour, rug field]
const PAL={Black:['#1a1115','#100b0d','#c8b991','#8b6b3f','#7a2a2c','#14213f'],Maroon:['#3f0f19','#1a0b0f','#cdbd99','#a06f3a','#22304d','#431019'],Navy:['#14203c','#0c1322','#cbbf9f','#8d6d3e','#75262a','#14203c'],Cream:['#c6b88f','#362c1f','#ded3b5','#7f6a43','#25365a','#c9bc95']};
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};
const flower=(g,x,y,r,n,a,b,c,t=0)=>{for(const[k,col]of[[1,a],[.72,b]]){g.fillStyle=col;for(let i=0;i<n;i++){const q=t+i/n*TAU;g.beginPath();g.ellipse(x+Math.cos(q)*r*.56,y+Math.sin(q)*r*.56,r*.46*k,r*1.9/n*k,q,0,TAU);g.fill()}}g.fillStyle=c;g.beginPath();g.arc(x,y,r*.27,0,TAU);g.fill();g.fillStyle=a;g.beginPath();g.arc(x,y,r*.12,0,TAU);g.fill()};
const leaf=(g,x,y,l,q,col)=>{g.save();g.translate(x,y);g.rotate(q);g.fillStyle=col;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.5,-l*.36,l,0);g.quadraticCurveTo(l*.5,l*.36,0,0);g.fill();g.restore()};
// Curling stem that ends in a flower
const scroll=(g,x,y,r,q,dir,p,cols)=>{g.strokeStyle=cols[0];g.lineWidth=Math.max(1.6,r*.07);g.beginPath();for(let i=0;i<=44;i++){const t=i/44,k=r*(1-.78*t),a=q+dir*t*PI*2.3;g.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k)}g.stroke();
  for(let i=1;i<9;i++){const t=i/10,k=r*(1-.78*t),a=q+dir*t*PI*2.3;leaf(g,x+Math.cos(a)*k,y+Math.sin(a)*k,r*.34*(1-.4*t),a+(i%2?.5:-.9)*dir,cols[1+i%2])}flower(g,x,y,r*.3,6,cols[0],cols[3],cols[2],q)};
// Lace medallion: rings of pointed petals, each with its own small flower
const lace=(g,x,y,r,p,fl)=>{const[f,d,c,o,e]=p;
  const ring=(R,w,l,n,off,line,fill,dot)=>{for(let i=0;i<n;i++){g.save();g.translate(x,y);g.rotate((i+off)/n*TAU);g.translate(R*r,0);for(const[k,col]of[[1,line],[.78,fill]]){g.fillStyle=col;g.beginPath();g.moveTo(l*r*k,0);g.bezierCurveTo(l*r*.35*k,w*r*1.15*k,-l*r*.7*k,w*r*1.15*k,-l*r*k,0);g.bezierCurveTo(-l*r*.7*k,-w*r*1.15*k,l*r*.35*k,-w*r*1.15*k,l*r*k,0);g.fill()}
    flower(g,-l*r*.18,0,w*r*.55,5,dot,line,fill);g.restore()}},disc=(k,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r*k,0,TAU);g.fill()};
  ring(.83,.135,.17,20,0,c,d,o);ring(.72,.13,.16,20,.5,c,fl||f,e);disc(.63,c);disc(.6,d);ring(.5,.12,.14,16,0,c,e,c);ring(.42,.1,.12,16,.5,o,d,c);disc(.34,c);ring(.25,.07,.13,14,0,d,e,c);disc(.13,d);flower(g,x,y,r*.11,8,c,o,e)};
// Turn a drawing into something woven: uneven knots, faded bands, soft edges
const weave=(c,g,al)=>{const w=c.width,h=c.height,I=g.getImageData(0,0,w,h),s=new Uint32Array(I.data.buffer.slice(0)),D=new Uint32Array(I.data.buffer),B=I.data;let band=1;
  for(let y=0;y<h;y++){if(y%9===0)band+=((.95+rnd()*.12)-band)*.3;for(let x=0;x<w;x++){const X=Math.min(w-1,Math.max(0,x+(rnd()*3|0)-1)),Y=Math.min(h-1,Math.max(0,y+(rnd()*3|0)-1)),i=y*w+x;if(!al)D[i]=s[Y*w+X];const k=band*(.86+rnd()*.25),j=i*4;B[j]*=k;B[j+1]*=k*.995;B[j+2]*=k*.98}}g.putImageData(I,0,0)};
const tex=(c,rep)=>{const t=new T.CanvasTexture(c);if(rep)t.wrapS=1;if(rep>1)t.wrapT=1;return t};
const mirror=(w,h,draw)=>{const[q,g]=canvas(w/2,h/2);draw(g,w/2,h/2);const[c,k]=canvas(w,h);for(const a of[1,-1])for(const b of[1,-1]){k.setTransform(a,0,0,b,a>0?0:w,b>0?0:h);k.drawImage(q,0,0)}k.setTransform(1,0,0,1,0,0);return[c,k]};
const field=(g,x0,y0,x1,y1,st,cols)=>{let n=0;for(let y=y0;y<y1;y+=st*.86,n++)for(let x=x0+(n%2)*st/2;x<x1;x+=st)scroll(g,x,y,st*.47,n*1.3+x*.02,(n+Math.round(x/st))%2?1:-1,0,cols)};
const rugTex=n=>{sd=11;const p=PAL[n],[f0,d,c,o,e,f]=p,W=1024,H=1448,cr=n==='Cream';
  const[k,g]=mirror(W,H,(g,w,h)=>{const box=(m,col)=>{g.fillStyle=col;g.fillRect(m,m,w-m,h-m)};
    box(0,d);box(12,o);box(16,d);
    for(let i=0;i<60;i++)for(const v of[0,1]){const t=24+i*17;g.fillStyle=i%2?c:e;g.beginPath();v?g.arc(27,t,5.5,0,TAU):g.arc(t,27,5.5,0,TAU);g.fill()}
    box(38,c);box(42,cr?e:d);
    // main border: winding stem with palmettes
    const band=(len,at)=>{g.strokeStyle=o;g.lineWidth=3.5;g.beginPath();for(let t=46;t<len;t+=4)g.lineTo(...at(t,86+Math.sin(t/29)*17));g.stroke();
      for(let i=0;i*45.5<len-60;i++){const t=60+i*91.1/2,s=i%2?1:-1,[x,y]=at(t,86+s*8);flower(g,x,y,i%2?21:17,i%2?8:6,c,i%4<2?e:f0,o,i);for(const u of[-1,1]){const[a,b]=at(t+u*23,86-s*15);leaf(g,a,b,15,at(1,0)[0]?(u>0?0:PI):(u>0?PI/2:-PI/2),i%2?c:o)}}};
    band(w,(t,q)=>[t,q]);band(h,(t,q)=>[q,t]);
    g.fillStyle=cr?e:d;g.fillRect(42,42,86,86);flower(g,86,86,34,10,c,e,o);
    box(130,c);box(134,d);for(let i=0;i<60;i++)for(const v of[0,1]){const t=146+i*20;leaf(g,v?142:t,v?t:142,15,v?PI/2:0,i%2?o:c)}box(150,c);box(154,f);
    g.save();g.beginPath();g.rect(154,154,w,h);g.clip();
    // the field: small quiet scrollwork
    g.globalAlpha=cr?.8:.5;field(g,176,176,w+30,h+30,62,cr?[o,d,o,c]:[o,o,e,d]);g.globalAlpha=1;
    // lace corners
    g.fillStyle=c;const cor=(r)=>{g.beginPath();g.moveTo(154,154);for(let i=0;i<=80;i++){const a=i/80*PI/2,q=r*(1+.05*Math.abs(Math.sin(a*14)))*(1-.17*Math.sin(2*a));g.lineTo(154+Math.cos(a)*q,154+Math.sin(a)*q*1.18)}g.fill()};
    cor(232);g.fillStyle=cr?e:d;cor(224);g.save();g.clip();field(g,166,166,420,440,48,[c,o,e,c]);g.restore();g.restore()});
  const x=W/2,y=H/2;for(const s of[-1,1]){lace(g,x,y+s*352,58,p,f);leaf(g,x,y+s*292,34,s*PI/2,c)}
  g.fillStyle=c;g.beginPath();for(let i=0;i<=320;i++){const a=i/320*TAU,q=1+.035*Math.abs(Math.sin(a*12));g.lineTo(x+Math.cos(a)*262*q,y+Math.sin(a)*296*q)}g.fill();
  g.save();g.beginPath();for(let i=0;i<=320;i++){const a=i/320*TAU,q=1+.035*Math.abs(Math.sin(a*12));g.lineTo(x+Math.cos(a)*255*q,y+Math.sin(a)*289*q)}g.fillStyle=cr?e:d;g.fill();g.clip();field(g,x-280,y-300,x+290,y+310,46,[o,c,e,o]);g.restore();
  lace(g,x,y,232,p,f);weave(k,g);return tex(k)};
const seatTex=n=>{sd=5;const p=PAL[n],[f,d,c,o,e]=p;const[k,g]=mirror(768,768,(g,w,h)=>{g.fillStyle=f;g.fillRect(0,0,w,h);
    g.fillStyle=c;const hill=r=>{g.beginPath();g.moveTo(0,0);for(let i=0;i<=90;i++){const a=i/90*PI/2,q=r*(1+.045*Math.abs(Math.sin(a*16)))*(1-.2*Math.sin(2*a));g.lineTo(Math.cos(a)*q,60+Math.sin(a)*q*.9)}g.lineTo(0,60);g.fill()};hill(238);g.fillStyle=d;hill(231);g.save();g.clip();field(g,10,70,250,300,46,[c,o,e,c]);g.restore();
    g.fillStyle=d;g.fillRect(0,0,w,64);g.fillStyle=c;g.fillRect(0,60,w,3.5);g.fillRect(0,8,w,3);for(let x=24;x<w+20;x+=48){flower(g,x,35,17,7,c,(x/48|0)%2?e:o,d);leaf(g,x+17,35,14,.5,o)}});
  lace(g,384,384,158,p);for(const s of[-1,1]){g.save();g.translate(384+s*196,384);g.rotate(PI/4);g.fillStyle=c;g.fillRect(-13,-13,26,26);g.fillStyle=d;g.fillRect(-7,-7,14,14);g.restore()}weave(k,g);return tex(k,1)};
const bandTex=n=>{const[f,d,c,o,e]=PAL[n];const[k,g]=canvas(512,192);g.fillStyle=d;g.fillRect(0,0,512,192);for(const y of[9,28,164,183]){g.fillStyle=y%2?c:o;g.fillRect(0,y-1.5,512,3)}for(let x=0;x<512;x+=16)for(const y of[18,174]){g.fillStyle=x%32?e:c;g.fillRect(x+3,y-4,9,8)}
  for(let x=-64;x<580;x+=64)scroll(g,x+32,96,40,x,x%128?1:-1,0,[c,o,e,c]);weave(k,g);return tex(k,1)};
const cushTex=n=>{sd=9;const p=PAL[n],[f,d,c,o,e]=p;const[k,g]=mirror(768,512,(g,w,h)=>{g.fillStyle=d;g.fillRect(0,0,w,h);for(let i=0;i<50;i++)for(const v of[0,1]){g.save();g.translate(v?15:i*16,v?i*16:15);g.rotate(.75);g.fillStyle=i%2?c:e;g.fillRect(-7,-4.5,14,9);g.restore()}
    g.fillStyle=o;g.fillRect(28,28,w,h);g.fillStyle=d;g.fillRect(32,32,w,h);field(g,50,50,w,h,42,[c,o,e,c]);
    g.fillStyle=c;const ov=q=>{g.beginPath();for(let i=0;i<=200;i++){const a=i/200*TAU,m=1+.02*Math.abs(Math.sin(a*18));g.lineTo(w+Math.cos(a)*(w-52)*q*m,h+Math.sin(a)*(h-40)*q*m)}g.fill()};ov(1);g.fillStyle=f;ov(.982)});
  lace(g,384,256,128,p);for(const s of[-1,1]){g.save();g.translate(384+s*178,256);g.rotate(PI/4);g.fillStyle=c;g.fillRect(-11,-11,22,22);g.fillStyle=d;g.fillRect(-6,-6,12,12);g.restore()}weave(k,g);return tex(k)};
const fringe=(()=>{const[c,g]=canvas(1024,64);for(let i=0;i<230;i++){const x=i*4.5;g.strokeStyle=`hsl(40 ${22+rnd()*10}% ${62+rnd()*18}%)`;g.lineWidth=2+rnd()*1.6;g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x+rnd()*6-3,30,x+rnd()*12-6,40+rnd()*24);g.stroke()}const m=mat('#ffffff',{map:tex(c),side:2,kind:0});return m})();
const wood=(()=>{sd=3;const[c,g]=canvas(1024,1024);g.fillStyle='#4b2f1c';g.fillRect(0,0,1024,1024);for(let r=0;r<8;r++){const off=rnd()*1024;for(let s=0;s<4;s++){const x=[off-1024,off-480,off,off+544][s],w=s%2?480:544,l=[25,28,25,28][s]+(r*7%5)*1.3;g.save();g.beginPath();g.rect(x,r*128,w,128);g.clip();g.fillStyle=`hsl(${25+r%3} ${30+r%4*2}% ${l}%)`;g.fillRect(x,r*128,w,128);
    for(let i=0;i<70;i++){const y=r*128+rnd()*128,a=rnd()*5;g.strokeStyle=`hsla(24,40%,${rnd()<.6?l-13:l+9}%,${.1+rnd()*.24})`;g.lineWidth=.6+rnd()*2.2;g.beginPath();for(let t=0;t<=w;t+=40)g.lineTo(x+t,y+Math.sin(t/190+a)*5+Math.sin(t/61+a*3)*1.6);g.stroke()}
    g.restore();g.fillStyle='#1d120a';g.fillRect(x,r*128,2.5,128)}g.fillStyle='#1d120acc';g.fillRect(0,r*128,1024,2.5)}return tex(c,2)})();
const cache={};const kit=n=>cache[n]??=(()=>{const m=(t,ts)=>mat('#ffffff',{map:t,side:2,kind:1,ts,roughness:1,shell:.009});const s=seatTex(n);
  return{n,get rug(){return this.r??=m(rugTex(n),[1.6,2.3])},seat:m(s,[.75,.7]),band:m(bandTex(n),[.62,.24]),cush:m(cushTex(n),[.72,.46])}})();

// ---------- shapes ----------
const mesh=(g,m,x=0,y=0,z=0,cast=1)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=!!cast;return o};
// Rounded box; unit = metres per pattern repeat; soft = hand-filled unevenness
const rbox=(w,h,d,r,puff=0,unit=0,soft=0)=>{const n=puff?18:14,g=new T.BoxGeometry(1,1,1,n,n,n),P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,H=[w/2,h/2,d/2],ph=rnd()*9;
  const warp=(t,H)=>{const i=Math.round((t+.5)*n);return i<=4?-H+r*i/4:i>=n-4?H-r*(n-i)/4:-H+r+(2*H-2*r)*(i-4)/(n-8)};
  for(let i=0;i<P.count;i++){const v=[P.getX(i),P.getY(i),P.getZ(i)].map((t,k)=>warp(t,H[k])),nx=Math.abs(N.getX(i))>.5,ny=Math.abs(N.getY(i))>.5,a=nx?2:0,b=ny?2:1;
    U.setXY(i,(v[a]+H[a])/(unit||2*H[a]),(ny?H[b]-v[b]:v[b]+H[b])/(2*H[b]));
    const q=v.map((t,k)=>Math.max(-H[k]+r,Math.min(H[k]-r,t))),e=v.map((t,k)=>t-q[k]),L=Math.hypot(...e)||1,o=q.map((t,k)=>t+e[k]/L*r);
    if(puff){const cx=Math.cos(o[0]/w*PI*.94),cy=Math.cos(o[1]/h*PI*.94),s=Math.pow(Math.max(0,cx*cy),.42);o[2]=o[2]*.24+Math.sign(o[2])*puff*d*.4*s;o[0]*=1-.05*cy;o[1]*=1-.08*cx;o[2]+=Math.sin(o[0]*13+ph)*Math.sin(o[1]*11+ph)*.007}
    else if(soft&&o[1]>0){o[1]+=soft*(Math.sin(o[0]*4.2+ph)*.5+Math.sin(o[0]*9.7+ph*2+o[2]*6)*.35)-soft*1.2*Math.cos(o[2]/d*PI)*.5}
    P.setXYZ(i,...o);N.setXYZ(i,...e.map(t=>t/L))}
  // smooth across the box edges so cloth has no hard seams
  g.computeVertexNormals();const M=new Map(),key=i=>[P.getX(i),P.getY(i),P.getZ(i)].map(t=>Math.round(t*2e3)).join();for(let i=0;i<P.count;i++){const k=key(i),s=M.get(k)||[0,0,0];s[0]+=N.getX(i);s[1]+=N.getY(i);s[2]+=N.getZ(i);M.set(k,s)}
  for(let i=0;i<P.count;i++){const s=M.get(key(i)),l=Math.hypot(...s)||1;N.setXYZ(i,...s.map(t=>t/l))}return g};
const SD=.7,SH=.21;
const seat=(len,k,endL,endR)=>{const G=new T.Group(),mats=[k.band,k.band,k.seat,k.seat,k.band,k.band];
  const m=mesh(rbox(len-.015,SH,SD,.045,0,.75,.012),mats,0,SH/2,0);G.add(m);
  const a=-len/2+(endL||.06),b=len/2-(endR||.06),n=Math.max(1,Math.round((b-a)/.8)),w=(b-a)/n;
  for(let i=0;i<n;i++){const c=mesh(rbox(Math.min(w-.03,.76),.47,.24,.035,1),k.cush,a+w*(i+.5)+(rnd()-.5)*.03,SH+.2,-SD/2+.15);c.rotation.set(-.23-rnd()*.08,(rnd()-.5)*.12,(rnd()-.5)*.05);G.add(c)}return G};
const cloth=(w,h,m,folds)=>{const g=new T.PlaneGeometry(w,h,folds*12,18);g.translate(0,-h/2,0);const o=mesh(g,m),b=g.attributes.position.array.slice();o.ts=[w,h];const ph=rnd()*6;
  o.userData.wave=(t,amp,sq=1)=>{const P=g.attributes.position;for(let i=0;i<P.count;i++){const x=b[i*3],y=b[i*3+1],u=x/w+.5,v=-y/h,f=u*folds+Math.sin(u*7+ph)*.16*v,a=f*TAU,dp=.034*(1/Math.sqrt(sq))*(.75+.35*v);
    P.setXYZ(i,x*sq+Math.sin(a*2)*.006+Math.sin(t*.7+v*1.6)*amp*v*v*.6,y+(v>.95?Math.sin(f*2.1+ph)*.006:0),(Math.sin(a)+.28*Math.sin(a*2+.8)+.2*Math.sin(f*2.3+v*3+ph))*dp+Math.sin(t*1.05+u*2.2+v*1.7)*amp*v*v)}
    P.needsUpdate=true;g.computeVertexNormals()};return o};
// Carpet that rolls and unrolls along +z, with fringe at both ends
const rugMesh=(w,l,m,shells)=>{const S=170,g=new T.PlaneGeometry(w,l,10,S),G=new T.Group(),o=mesh(g,m);o.ts=[w,l];o.shells=shells;G.add(o);let was=-1;
  const under=mesh(new T.PlaneGeometry(1,1),mat('#5a4a3c'),0,.004,0,0);
  const fr=[0,1].map(()=>{const f=mesh(new T.PlaneGeometry(w,.075),fringe,0,.006,0,0);f.rotation.x=-PI/2;G.add(f);return f});fr[0].rotation.x=PI/2;fr[0].position.z=-.035;fr[1].position.z=l+.035;
  G.userData.roll=q=>{if(Math.abs(q-was)<1e-4)return;was=q;const P=g.attributes.position,p=l*q,r0=.055,th=.03;let ang=0;const cy=Math.sqrt(r0*r0+(l-p)*th/PI);fr[1].visible=q>.995;fr[1].position.y=q>.995?.006:-1;
    for(let j=0;j<=S;j++){const s=l*j/S;let z=s,y=.012;if(s>p){const rr=Math.sqrt(r0*r0+(l-s)*th/PI);ang+=Math.min(s-p,l/S)/rr;z=p+Math.sin(ang)*rr;y=.012+cy-Math.cos(ang)*rr}
      for(let i=0;i<=10;i++){const x=(i/10-.5)*w,e=Math.max(0,1-(p-s)*2.2);P.setXYZ(j*11+i,x,y+(s<=p?(Math.sin(s*5.1+i)*.0025+.0025)*(1+e*2):0),z)}}
    P.needsUpdate=true;g.computeVertexNormals()};G.userData.roll(1);return G};
const lights=(s,x,y,z,ext,key=1.5)=>{s.add(new T.HemisphereLight(C('#f2f3f6'),C('#8d7a68'),.62));const d=new T.DirectionalLight(C('#ffe9cd'),key);d.position.set(x,y,z);d.shadow.camera.top=ext;s.add(d)};
const plaster=mat('#cfc5b5',{kind:4,ts:[4,3],roughness:.95});
const flr=(w,l,z=0)=>{const g=new T.PlaneGeometry(w,l),U=g.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,U.array[i*2]*w/1.7,U.array[i*2+1]*l/1.15);const f=mesh(g,mat('#ffffff',{map:wood,kind:3,roughness:.42}),0,0,z,0);f.rotation.x=-PI/2;return f};
const wallAt=(G,w,h,x,z,ry,m=plaster)=>{const q=mesh(new T.PlaneGeometry(w,h),m,x,h/2,z,0);q.rotation.y=ry;q.ts=[w,h];G.add(q);const b=mesh(new T.BoxGeometry(w,.11,.016),white,x+Math.sin(ry)*.008,.055,z+Math.cos(ry)*.008,0);b.rotation.y=ry;G.add(b)};
const view_=(()=>{sd=21;const[c,g]=canvas(256,256),q=g.createLinearGradient(0,0,0,256);q.addColorStop(0,'#dfeaf5');q.addColorStop(.55,'#f6f3ea');q.addColorStop(1,'#d9d8c4');g.fillStyle=q;g.fillRect(0,0,256,256);g.filter='blur(9px)';for(let i=0;i<40;i++){g.fillStyle=`hsla(${70+rnd()*40},${14+rnd()*16}%,${52+rnd()*26}%,.5)`;g.beginPath();g.arc(rnd()*256,190+rnd()*80-40*Math.sin(i),12+rnd()*24,0,TAU);g.fill()}return tex(c)})();
const windowSet=(w,h,col)=>{const G=new T.Group();G.add(mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:view_}),0,0,.006,0));
  for(const x of[-w/2,w/2])G.add(mesh(new T.BoxGeometry(.08,h+.16,.05),white,x,0,.025,0));for(const y of[-h/2,h/2])G.add(mesh(new T.BoxGeometry(w+.16,.08,.05),white,0,y,.025,0));
  G.add(mesh(new T.BoxGeometry(.05,h,.035),white,0,0,.02,0),mesh(new T.BoxGeometry(w,.035,.03),white,0,h*.17,.02,0),mesh(new T.BoxGeometry(w+.2,.03,.06),white,0,-h/2-.05,.03));
  const top=h/2+.24,rail=mesh(new T.CylinderGeometry(.014,.014,w+1.3,16),brass,0,top,.16);rail.rotation.z=PI/2;G.add(rail);for(const s of[-1,1])G.add(mesh(new T.SphereGeometry(.028,20,14),brass,s*(w/2+.66),top,.16));
  const m=mat(col,{side:2,kind:2,roughness:.72}),pw=w*.4+.42,L=cloth(pw,h+.72,m,9),Q=cloth(pw,h+.72,m,9),sh=cloth(w+.3,h+.46,mat('#fbf8f1',{transparent:true,opacity:.5,side:2,kind:2,roughness:.9}),17);
  sh.castShadow=false;sh.position.set(0,top-.02,.085);L.position.set(-w/2-.6+pw/2,top-.012,.16);Q.position.set(w/2+.6-pw/2,top-.012,.16);G.add(L,Q,sh);
  const ringG=new T.TorusGeometry(.021,.0035,8,18);for(const s of[-1,1])for(let i=0;i<9;i++){const r=mesh(ringG,brass,s*(w/2+.6-pw*(i+.5)/9),top-.004,.16,0);r.rotation.y=PI/2;G.add(r)}
  G.userData={L,Q,sheer:sh,w,pw};return G};
const daylight=(s,x,y,z,k=1.7)=>{const l=new T.PointLight(C('#eef4ff'),k,7);l.position.set(x,y,z);s.add(l);return l};

// ---------- the room (hero and planner look at the same one) ----------
const CUR={Gold:'#94703a',Navy:'#2a3a5c',Maroon:'#682530',Cream:'#d3c6ab'};
const room=new T.Scene();lights(room,2.4,5.2,4.4,4.6,1.25);const sunIn=daylight(room,0,1.7,-1.3);let parts=null,RW=4,RL=4;
const lamp=new T.Group();lamp.add(mesh(new T.CylinderGeometry(.006,.006,1.6,8),brass,0,-.5,0,0));{const sh=mat('#d8c8a6',{side:2,kind:2,ts:[1.2,.3],emissive:C('#f0b968'),emissiveIntensity:.42});const pts=[[.15,.12],[.17,.05],[.19,-.03],[.205,-.12]].map(p=>new T.Vector2(...p));lamp.add(mesh(new T.LatheGeometry(pts,48),sh,0,-1.35,0));
  for(const[r,y]of[[.15,-1.23],[.205,-1.47]]){const q=mesh(new T.TorusGeometry(r,.004,8,48),brass,0,y,0,0);q.rotation.x=PI/2;lamp.add(q)}lamp.add(mesh(new T.SphereGeometry(.045,20,14),new T.MeshBasicMaterial({color:C('#ffe2ae')}),0,-1.4,0,0))}lamp.position.y=3.85;room.add(lamp);
const build=()=>{if(parts){room.remove(parts.G);parts.G.traverse(o=>o.geometry&&o.geometry.dispose())}sd=17;
  const G=new T.Group(),k=kit(HH.rug),W=RW=HH.w*.3048,L=RL=HH.l*.3048,s=HH.SHAPES[HH.shape],H=4.2,F=1.6;
  G.add(flr(W,L+F,F/2));wallAt(G,W,H,0,-L/2,0);wallAt(G,L+F,H,-W/2,F/2,PI/2);wallAt(G,L+F,H,W/2,F/2,-PI/2);
  const back=seat(W-.04,k,s!=='I'?SD:0,s==='U'?SD:0);back.position.z=-L/2+SD/2+.03;G.add(back);
  const sl=L-SD-.12;if(s!=='I'){const a=seat(sl,k);a.rotation.y=PI/2;a.position.set(-W/2+SD/2+.03,0,-L/2+SD+sl/2+.04);G.add(a)}
  if(s==='U'){const a=seat(sl,k);a.rotation.y=-PI/2;a.position.set(W/2-SD/2-.03,0,-L/2+SD+sl/2+.04);G.add(a)}
  const l0=s==='I'?.2:SD+.14,r0=s==='U'?SD+.14:.2,rug=rugMesh(W-l0-r0,L-SD-.36,k.rug,0);rug.position.set((l0-r0)/2,0,-L/2+SD+.16);G.add(rug);
  const win=windowSet(Math.min(1.9,W*.42),1.3,CUR[HH.cur]);win.position.set(0,1.78,-L/2+.01);G.add(win);sunIn.position.set(0,1.75,-L/2+.75);
  const hh=Math.min(1.35,L*.4);for(const x of[-1,1]){const q=mesh(new T.PlaneGeometry(hh*.7,hh),k.rug,x*(W/2-.02),1.8,.2,0);q.rotation.y=-x*PI/2;q.ts=[1.2,1.7];G.add(q);const b=mesh(new T.CylinderGeometry(.011,.011,hh*.7+.14,12),brass,x*(W/2-.03),1.81+hh/2,.2,0);b.rotation.x=PI/2;G.add(b)}
  room.add(G);parts={G,rug,win}};
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x),cyc=t=>{const c=t%20;return .05+.95*(c<5?ease(c/5):c>16?1-ease((c-16)/4):1)};
const roomTick=t=>{parts.rug.userData.roll(cyc(t));const u=parts.win.userData;u.L.userData.wave(t,.022);u.Q.userData.wave(t+1.4,.022);u.sheer.userData.wave(t+.6,.03);lamp.rotation.z=Math.sin(t*.8)*.012;lamp.rotation.x=Math.cos(t*.63)*.01};

// ---------- product scenes ----------
const spiral=(()=>{const[c,g]=canvas(256,256);g.fillStyle='#8d8068';g.fillRect(0,0,256,256);g.strokeStyle='#2c231b';g.lineWidth=5;g.beginPath();for(let a=0;a<TAU*9;a+=.08)g.lineTo(128+Math.cos(a)*(10+a*2.05),128+Math.sin(a)*(10+a*2.05));g.stroke();weave(c,g);return mat('#ffffff',{map:tex(c)})})();
const sway=(a,b,s)=>t=>a+(HH.run?Math.sin(t*s)*b:0);
const items=[
  ()=>{const s=new T.Scene();lights(s,-2.6,2.7,1.3,2.3,2);s.add(flr(12,12));const r=rugMesh(1.6,2.25,kit('Maroon').rug,12);r.position.z=-1.1;s.add(r);const a=sway(.62,.3,.2);
    return{s,bg:'#4a382a',r:2.75,el:.5,at:[0,.02,.08],yaw:a,tick:t=>r.userData.roll(cyc(t+7))}},
  ()=>{const s=new T.Scene();sd=31;lights(s,-1.8,3.2,3.4,2.4,1.7);s.add(flr(12,7,1.6));wallAt(s,12,4,0,-.42,0);const ns=['Cream','Maroon','Black','Navy','Cream','Black','Maroon','Navy','Cream','Maroon'];
    ns.forEach((n,i)=>{const h=1.45+rnd()*.55,r=.105+rnd()*.035,o=mesh(new T.CylinderGeometry(r,r*1.03,h,48),[kit(n).rug,spiral,spiral]);o.ts=[1.6,2.3];o.rotation.set(-.1-rnd()*.03,0,(rnd()-.5)*.05);const g=new T.Group();o.position.y=h/2;g.add(o);g.position.set((i-4.5)*.268,0,-.12+rnd()*.06);o.rotation.y=rnd()*6;s.add(g)});
    const lay=(n,x,y,z,q)=>{const o=mesh(new T.CylinderGeometry(.12,.12,1.5,48),[kit(n).rug,spiral,spiral],x,y,z);o.ts=[1.6,2.3];o.rotation.set(0,q,PI/2);s.add(o)};lay('Black',.1,.12,.55,.06);lay('Cream',.02,.12,.81,-.04);lay('Navy',.05,.325,.68,.02);
    return{s,bg:'#a79c8c',r:3.95,el:.17,at:[0,.88,0],yaw:sway(.1,.38,.21),tick(){}}},
  ()=>{const s=new T.Scene();sd=41;lights(s,2.4,3.6,3,2.8,1.65);s.add(flr(7,7,2));wallAt(s,7,4,1.9,-1.3,0);wallAt(s,7,4,-1.6,2.2,PI/2);const k=kit('Black'),a=seat(2.9,k,SD),b=seat(1.75,k);a.position.set(-.1,0,-.91);b.rotation.y=PI/2;b.position.set(-1.2,0,.35);
    s.add(a,b);const r=rugMesh(1.7,1.75,k.rug,0);r.position.set(.1,0,-.45);s.add(r);
    return{s,bg:'#a79c8c',r:3.7,el:.36,at:[-.12,.3,-.1],yaw:sway(.38,.27,.2),tick(){}}},
  ()=>{const s=new T.Scene();sd=51;lights(s,1.6,2.8,3.6,2.4,1.05);wallAt(s,8,5,0,-.02,0);const w=windowSet(1.5,1.45,'#94703a');w.position.y=1.5;s.add(w);daylight(s,0,1.5,.75,1.2);const u=w.userData;
    return{s,bg:'#a79c8c',r:3.55,el:.03,at:[0,1.5,.1],yaw:sway(.18,.3,.22),tick:t=>{const o=.5+.5*Math.sin(t*.4),q=.62+.36*o;u.L.position.x=-1.35+u.pw*q/2;u.Q.position.x=1.35-u.pw*q/2;u.L.userData.wave(t,.03,q);u.Q.userData.wave(t+1,.03,q);u.sheer.userData.wave(t+.5,.035)}}}];

// ---------- views and loop ----------
const views=[];let cap=2;
const view=(id,o)=>{const el=document.getElementById(id),v={el,g:el.getContext('2d'),cam:new T.PerspectiveCamera(36,1,.1,40),yaw:0,on:false,dirty:true,...o};
  HH.drag(el,d=>{v.yaw=Math.max(-.7,Math.min(.7,v.yaw-d*.006));v.dirty=true});new IntersectionObserver(e=>{v.on=e[e.length-1].isIntersecting;v.dirty=true},{rootMargin:'40px'}).observe(el);
  new ResizeObserver(()=>v.dirty=true).observe(el);views.push(v)};
const orbit=(v,y,r,el,at)=>{v.cam.position.set(at[0]+Math.sin(y)*r*Math.cos(el),at[1]+Math.sin(el)*r,at[2]+Math.cos(y)*r*Math.cos(el));v.cam.lookAt(...at)};
const roomView=(id,hero)=>view(id,{s:room,bg:'#a79c8c',frame:(v,t,w,h)=>{const a=w/h,wide=hero&&innerWidth>760,sz=Math.max(RW,RL*.85)/4;
  const y=Math.max(-.42,Math.min(.42,v.yaw*.6+(HH.run?Math.sin(t*.2)*.17:.12)));orbit(v,y,(wide?5.7:5.5)*sz*Math.max(1,(wide?1.6:1.2)/a),.31,[0,.85,-.1]);
  if(wide)v.cam.setViewOffset(w,h,-w*.2);else v.cam.clearViewOffset()}});
roomView('room',1);roomView('planner',0);
items.forEach((f,i)=>{let o;view('p'+i,{lazy:v=>{if(!o){o=f();v.s=o.s;v.bg=o.bg}},frame:(v,t,w,h)=>{o.tick(t);orbit(v,o.yaw(t)+v.yaw,o.r*Math.max(1,1.2/(w/h)),o.el,o.at)}})});
let BW=0,BH=0,clock=HH.run?0:8,last=0,ver=-1,slow=0,prev=null;
const loop=now=>{requestAnimationFrame(loop);const gap=now-last,dt=Math.min(.05,gap/1000);last=now;if(HH.run)clock+=dt;
  if(HH.run!==prev){prev=HH.run;views.forEach(v=>v.dirty=true)}
  if(gap<500&&HH.run){slow=slow*.95+gap*.05;if(slow>34&&cap>.8){cap=Math.max(.8,Math.min(cap,devicePixelRatio||1)-.3);slow=0}}
  if(ver!==HH.ver){ver=HH.ver;build();views.forEach(v=>v.dirty=true)}
  let ticked=0;
  for(const v of views){if(!v.on||!(HH.run||v.dirty))continue;v.dirty=false;const r=Math.min(devicePixelRatio||1,cap),w=Math.round(v.el.clientWidth*r),h=Math.round(v.el.clientHeight*r);if(!w||!h)continue;
    if(v.el.width!==w||v.el.height!==h){v.el.width=w;v.el.height=h}
    if(w>BW||h>BH){BW=Math.max(BW,w);BH=Math.max(BH,h);R.setSize(BW,BH)}
    v.lazy&&v.lazy(v);if(v.s===room&&!ticked){roomTick(clock);ticked=1}
    v.cam.aspect=w/h;v.frame(v,clock,w,h);v.cam.updateProjectionMatrix();
    R.setViewport(0,0,w,h);R.setClearColor(v.bg);R.render(v.s,v.cam);v.g.drawImage(R.domElement,0,BH-h,w,h,0,0,w,h)}};
HH.seek=t=>{clock=t;views.forEach(v=>v.dirty=true)};
requestAnimationFrame(loop);
})();

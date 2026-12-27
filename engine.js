// Small WebGL2 engine with the few three.js-style classes scene.js needs. No outside library.
(()=>{
const V=(x=0,y=0,z=0)=>({x,y,z,set(a,b,c){this.x=a;this.y=b;this.z=c}});
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const norm=v=>{const l=Math.hypot(...v)||1;return v.map(t=>t/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const look=(e,t)=>{const z=norm(e.map((v,i)=>v-t[i])),x=norm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])};
class Group{constructor(){this.position=V();this.rotation=V();this.children=[];this.userData={};this.receiveShadow=true}
  add(...o){this.children.push(...o)}remove(o){this.children=this.children.filter(c=>c!==o)}
  traverse(f){f(this);this.children.forEach(c=>c.traverse(f))}
  local(){const{x,y,z}=this.rotation,a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y),e=Math.cos(z),f=Math.sin(z),p=this.position;
    return new Float32Array([c*e,a*f+b*e*d,b*f-a*e*d,0,-c*f,a*e-b*f*d,b*e+a*f*d,0,d,-b*c,a*c,0,p.x,p.y,p.z,1])}}
class Mesh extends Group{constructor(g,m){super();this.geometry=g;this.material=m}}
class Points extends Mesh{}
class Color{constructor(h){const n=parseInt(h.slice(1),16);this.v=[n>>16&255,n>>8&255,n&255].map(t=>t/255)}convertSRGBToLinear(){this.v=this.v.map(t=>t<.04045?t/12.92:((t+.055)/1.055)**2.4);return this}}
const FrontSide=0,DoubleSide=2,RepeatWrapping=1;
class Mat{constructor(o){Object.assign(this,{roughness:.9,metalness:0,opacity:1,emissiveIntensity:1,kind:0,ts:[1,1],shell:0,side:FrontSide},o)}}
class MeshBasicMaterial extends Mat{constructor(o){super(o);this.basic=1}}
class PointsMaterial extends MeshBasicMaterial{}
class CanvasTexture{constructor(c){this.image=c}}
class Attr{constructor(a,n){this.array=a instanceof Float32Array?a:new Float32Array(a);this.n=n;this.count=this.array.length/n}
  getX(i){return this.array[i*this.n]}getY(i){return this.array[i*this.n+1]}getZ(i){return this.array[i*this.n+2]}
  setXYZ(i,x,y,z){const a=this.array;i*=3;a[i]=x;a[i+1]=y;a[i+2]=z}setY(i,y){this.array[i*3+1]=y}setXY(i,x,y){this.array[i*2]=x;this.array[i*2+1]=y}}
class BufferGeometry{constructor(){this.attributes={};this.groups=null;this.index=null}setAttribute(n,a){this.attributes[n]=a}
  translate(x,y,z){const P=this.attributes.position;for(let i=0;i<P.count;i++)P.setXYZ(i,P.getX(i)+x,P.getY(i)+y,P.getZ(i)+z)}
  rotateX(t){const c=Math.cos(t),s=Math.sin(t);for(const k of['position','normal']){const P=this.attributes[k];for(let i=0;i<P.count;i++){const y=P.getY(i),z=P.getZ(i);P.setXYZ(i,P.getX(i),y*c-z*s,y*s+z*c)}}}
  computeVertexNormals(){const p=this.attributes.position.array,N=this.attributes.normal,n=N.array,I=this.index;n.fill(0);
    for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
      for(const q of[a,b,c]){n[q]+=x;n[q+1]+=y;n[q+2]+=z}}
    for(let i=0;i<n.length;i+=3){const l=Math.hypot(n[i],n[i+1],n[i+2])||1;n[i]/=l;n[i+1]/=l;n[i+2]/=l}N.needsUpdate=true}
  dispose(){this.free&&this.free()}}
// Build a geometry from patches; each patch is a grid fn(u,v)->[x,y,z], v running down
const patches=(list,close)=>{const g=new BufferGeometry(),P=[],U=[],I=[];g.groups=[];
  for(const[nu,nv,f]of list){const b=P.length/3,s=I.length;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){P.push(...f(i/nu,j/nv));U.push(i/nu,1-j/nv)}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+i+(nu+1)*j,c=a+nu+1;I.push(a,c,a+1,c,c+1,a+1)}g.groups.push([s,I.length-s])}
  g.index=new Uint32Array(I);g.setAttribute('position',new Attr(P,3));g.setAttribute('normal',new Attr(new Float32Array(P.length),3));g.setAttribute('uv',new Attr(U,2));g.computeVertexNormals();
  if(close){const[nu,nv]=list[0],N=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu,q=norm([N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)]);N.setXYZ(a,...q);N.setXYZ(b,...q)}}return g};
const mk=f=>function(...a){return f(...a)},TAU=Math.PI*2;
const PlaneGeometry=mk((w,h,a=1,b=1)=>patches([[a,b,(u,v)=>[(u-.5)*w,(.5-v)*h,0]]]));
const BoxGeometry=mk((w,h,d,a=1,b=1,c=1)=>{const X=w/2,Y=h/2,Z=d/2,s=t=>2*t-1;return patches([[c,b,(u,v)=>[X,-s(v)*Y,-s(u)*Z]],[c,b,(u,v)=>[-X,-s(v)*Y,s(u)*Z]],[a,c,(u,v)=>[s(u)*X,Y,s(v)*Z]],[a,c,(u,v)=>[s(u)*X,-Y,-s(v)*Z]],[a,b,(u,v)=>[s(u)*X,-s(v)*Y,Z]],[a,b,(u,v)=>[-s(u)*X,-s(v)*Y,-Z]]])});
const CylinderGeometry=mk((r,R,h,n)=>{const c=(u,k)=>[Math.sin(u*TAU)*k,Math.cos(u*TAU)*k],cap=(q,y,s)=>[n,1,(u,v)=>{const[x,z]=c(u*s,q*v);return[x,y,z]}];
  const g=patches([[n,1,(u,v)=>{const[x,z]=c(u,r+(R-r)*v);return[x,h/2-v*h,z]}],cap(r,h/2,1),cap(R,-h/2,-1)],1),U=g.attributes.uv,P=g.attributes.position;
  for(let i=2*(n+1);i<P.count;i++)U.setXY(i,.5+P.getX(i)/r/2,.5+P.getZ(i)/r/2);return g});
const CircleGeometry=mk((r,n)=>patches([[n,1,(u,v)=>[Math.cos(u*TAU)*r*v,Math.sin(u*TAU)*r*v,0]]]));
const LatheGeometry=mk((p,n)=>patches([[n,p.length-1,(u,v)=>{const q=p[Math.round(v*(p.length-1))];return[Math.sin(u*TAU)*q.x,q.y,Math.cos(u*TAU)*q.x]}]],1));
const SphereGeometry=mk((r,a,b)=>patches([[a,b,(u,v)=>[Math.sin(u*TAU)*Math.sin(v*Math.PI)*r,Math.cos(v*Math.PI)*r,Math.cos(u*TAU)*Math.sin(v*Math.PI)*r]]],1));
const TorusGeometry=mk((r,t,b,a)=>patches([[a,b,(u,v)=>{const k=r+t*Math.cos(-v*TAU);return[k*Math.cos(u*TAU),k*Math.sin(u*TAU),t*Math.sin(-v*TAU)]}]],1));
class HemisphereLight extends Group{constructor(a,b,i){super();this.hemi=[a.v.map(t=>t*i),b.v.map(t=>t*i)]}}
class DirectionalLight extends Group{constructor(c,i){super();this.dir=c.v.map(t=>t*i);this.shadow={mapSize:{set(){}},camera:{}}}}
class PointLight extends Group{constructor(c,i,d){super();this.pt=[c.v.map(t=>t*i),d]}}
class PerspectiveCamera{constructor(f,a,n,r){Object.assign(this,{fov:f,aspect:a,n,r,position:V(),off:0})}lookAt(x,y,z){this.t=[x,y,z]}setViewOffset(W,H,x){this.off=2*x/W}clearViewOffset(){this.off=0}
  updateProjectionMatrix(){const f=1/Math.tan(this.fov*Math.PI/360),{n,r}=this,p=this.position;this.eye=[p.x,p.y,p.z];this.vp=mul(new Float32Array([f/this.aspect,0,0,0,0,f,0,0,this.off,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0]),look(this.eye,this.t))}}
const VS=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec2 t;uniform mat4 M,VP,S,A;uniform float ps,sh,sl;out vec3 P,N;out vec2 T;out vec4 Q,B;
void main(){vec4 w=M*vec4(p+n*sh*sl,1.);P=w.xyz;N=mat3(M)*n;T=t;Q=S*w;B=A*vec4(P+normalize(N)*.05,1.);gl_Position=VP*w;gl_PointSize=ps/gl_Position.w;}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 P,N;in vec2 T;in vec4 Q;in vec4 B;out vec4 o;
uniform vec3 col,emi,eye,hs,hg,dc,dd,pc,pp;uniform vec2 ts;uniform float rough,metal,op,pd,sh,ext;uniform int kind;uniform bool tx,basic,dot_;uniform sampler2D map;uniform sampler2DShadow sm,am;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
void main(){vec2 W=T*ts;vec3 a=col;vec4 tt=vec4(1);if(tx){tt=texture(map,T);if(tt.a<.35)discard;a*=tt.rgb;}vec3 c=a;
if(dot_){float r=length(gl_PointCoord-.5);if(r>.5)discard;o=vec4(a,op*(1.-2.*r));return;}
if(basic){o=vec4(pow(c,vec3(1./2.2)),op);return;}
vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;vec3 n0=n,v=normalize(eye-P);float nv=max(dot(n,v),0.);
// fade fine detail once it is smaller than a pixel
float px=max(length(dFdx(W)),length(dFdy(W)));vec3 tu=dFdx(P),tv=dFdy(P);
#define FADE(s) clamp(1.4-px*(s),0.,1.)
float hgt=0.,occ=1.,sheen=0.;
if(kind==1){ // wool pile
 if(sh>0.){vec2 g=W*330.+vec2(vn(W*21.),vn(W*21.+9.))*3.*sh;vec2 ce=floor(g);float k=h2(ce),d=length(fract(g)-.5);if(k*.75+.35<sh+d*.55)discard;occ=.5+.62*sh;a*=.86+.28*h2(ce+7.);}
 else a*=1.-.3*FADE(260.)*h2(floor(W*330.));
 float lay=vn(W*5.)*.6+vn(W*17.)*.4;a*=.8+.4*lay;hgt=(vn(W*150.)*.0022*FADE(130.)+vn(W*38.)*.0024*FADE(34.)+dot(tt.rgb,vec3(.33))*.0016);sheen=.42;}
else if(kind==2){ // woven curtain or linen
 float w=sin(W.x*2600.)*sin(W.y*2600.);a*=1.+.12*w*FADE(700.);a*=.93+.14*vn(vec2(W.x*160.,W.y*9.));hgt=vn(vec2(W.x*120.,W.y*14.))*.0009*FADE(90.);sheen=.22;}
else if(kind==3){hgt=dot(tt.rgb,vec3(.33))*.0012;}
else if(kind==4){a*=.95+.08*vn(W*3.)+.03*vn(W*60.);hgt=vn(W*70.)*.0007*FADE(60.);}
{vec3 R1=cross(tv,n),R2=cross(n,tu);float det=dot(tu,R1);if(abs(det)>1e-12){vec3 gr=sign(det)*(dFdx(hgt)*R1+dFdy(hgt)*R2);n=normalize(abs(det)*n-gr*.8);}}
float ign=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;
vec3 q=Q.xyz/Q.w*.5+.5;float nl0=dot(n0,dd),nl=max(dot(n,dd),0.),s=0.;
if(kind==1||kind==2)nl=max((dot(n,dd)+.25)/1.25,0.);
if(all(greaterThan(q,vec3(0.)))&&all(lessThan(q,vec3(1.)))){for(int i=0;i<12;i++){float r=sqrt((float(i)+.5)/12.)*.045/ext,t=float(i)*2.39996+ign;s+=texture(sm,vec3(q.xy+vec2(cos(t),sin(t))*r,q.z-.0012-.003*(1.-max(nl0,0.))));}s/=12.;}else s=1.;
// soft sky light: how much of the area above this point is open
vec3 b=B.xyz*.5+.5;float ao=0.;for(int i=0;i<14;i++){float r=(float(i)+.5)/14.*.42/ext,t=float(i)*2.39996+ign;ao+=texture(am,vec3(b.xy+vec2(cos(t),sin(t))*r,b.z-.0016));}ao=mix(.3,1.,ao/14.)*occ;
vec3 L=pp-P;float d=length(L);L/=d;vec3 pl=pc*max(1.-d/pd,0.)/(.6+d*d*.35)*max((dot(n,L)+.2)/1.2,0.);
vec3 dif=mix(hg,hs,.5+.5*n.y)*ao+dc*nl*s+pl*(.45+.55*ao);c=a*(1.-metal)*dif;
if(kind==2)c+=a*op*.12*pc*max(1.-d/pd,0.)*max(-dot(n,L)+.3,0.);
c+=sheen*pow(1.-nv,3.)*mix(vec3(dot(a,vec3(.33))),a,.5)*dif;
float g=mix(160.,5.,rough),k=(g+8.)/25.*(1.-rough);vec3 f=mix(vec3(.04),a,metal);f+=(1.-f)*pow(1.-nv,5.)*(1.-rough)*.8;
c+=f*k*(dc*s*nl*pow(max(dot(n,normalize(v+dd)),0.),g)+pl*pow(max(dot(n,normalize(v+L)),0.),g)*2.);
vec3 r=reflect(-v,n);c+=(metal*a*.8+f*(1.-metal)*(1.-rough)*1.2)*mix(vec3(.1),vec3(1.05,1.,.92),smoothstep(-.25,.8,r.y))*ao;c+=emi;
float lu=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(lu),c,.84)*.92;c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);
o=vec4(mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c))+(h2(gl_FragCoord.xy)-.5)*.008,op);}`;
const FD=`#version 300 es
void main(){}`;
class WebGLRenderer{constructor(){const c=this.domElement=document.createElement('canvas'),g=this.g=c.getContext('webgl2',{antialias:true,alpha:false});if(!g)throw Error('no WebGL2');this.shadowMap={};
    const prog=(a,b)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,a],[g.FRAGMENT_SHADER,b]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(p,h)}
      g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));const u={};for(let i=0;i<g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i++){const n=g.getActiveUniform(p,i).name;u[n]=g.getUniformLocation(p,n)}return{p,u}};
    this.main=prog(VS,FS);this.deep=prog(VS,FD);this.an=g.getExtension('EXT_texture_filter_anisotropic');
    const depth=z=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,z,z);
    for(const[k,v]of[[g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);
    const fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,t,0);g.drawBuffers([g.NONE]);return{t,fb,z}};this.sun=depth(2048);this.sky=depth(1024);g.bindTexture(g.TEXTURE_2D,null);g.bindFramebuffer(g.FRAMEBUFFER,null);g.enable(g.DEPTH_TEST);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA)}
  setScissorTest(){this.g.enable(this.g.SCISSOR_TEST)}setSize(w,h){this.domElement.width=w;this.domElement.height=h}setViewport(...a){this.vp=a}setScissor(){}setClearColor(h){this.cc=new Color(h).v}
  bind(G){const g=this.g;if(!G.vao){G.vao=g.createVertexArray();g.bindVertexArray(G.vao);G.buf={};['position','normal','uv'].forEach((k,i)=>{const a=G.attributes[k];if(!a)return;const b=G.buf[k]=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,a.array,g.DYNAMIC_DRAW);g.enableVertexAttribArray(i);g.vertexAttribPointer(i,a.n,g.FLOAT,false,0,0);a.needsUpdate=false});
      if(G.index){G.ib=g.createBuffer();g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,G.ib);g.bufferData(g.ELEMENT_ARRAY_BUFFER,G.index,g.STATIC_DRAW)}
      G.free=()=>{g.deleteVertexArray(G.vao);Object.values(G.buf).forEach(b=>g.deleteBuffer(b));G.ib&&g.deleteBuffer(G.ib);G.vao=null}}
    else{g.bindVertexArray(G.vao);for(const k in G.buf){const a=G.attributes[k];if(a.needsUpdate){g.bindBuffer(g.ARRAY_BUFFER,G.buf[k]);g.bufferSubData(g.ARRAY_BUFFER,0,a.array);a.needsUpdate=false}}}}
  tex(t){const g=this.g;if(!t.gl){t.gl=g.createTexture();g.bindTexture(g.TEXTURE_2D,t.gl);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.SRGB8_ALPHA8,g.RGBA,g.UNSIGNED_BYTE,t.image);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
      const w=t.wrapS?g.REPEAT:g.CLAMP_TO_EDGE;g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,w);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,t.wrapT?g.REPEAT:g.CLAMP_TO_EDGE);this.an&&g.texParameteri(g.TEXTURE_2D,this.an.TEXTURE_MAX_ANISOTROPY_EXT,8)}else g.bindTexture(g.TEXTURE_2D,t.gl)}
  render(sc,cam){const g=this.g,I=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),list=[];let H=[[1,1,1],[1,1,1]],D=null,pt=null;
    const walk=(o,m)=>{o.w=mul(m,o.local());if(o.geometry)list.push(o);if(o.hemi)H=o.hemi;if(o.dir)D=o;if(o.pt)pt=o;o.children.forEach(c=>walk(c,o.w))};walk(sc,I);
    const e=D.shadow.camera.top,f=18,dp=[D.position.x,D.position.y,D.position.z],S=mul(new Float32Array([1/e,0,0,0,0,1/e,0,0,0,0,-2/f,0,0,0,-1,1]),look(dp,[0,0,0]));
    const Z=new Float32Array([1/e,0,0,0,0,0,-2/8,0,0,-1/e,0,0,0,0,.5,1]); // straight down, y from 6 to -2
    g.depthMask(true);g.useProgram(this.deep.p);g.disable(g.CULL_FACE);g.disable(g.BLEND);g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(1.5,3);
    for(const[m,X]of[[this.sun,S],[this.sky,Z]]){g.bindFramebuffer(g.FRAMEBUFFER,m.fb);g.viewport(0,0,m.z,m.z);g.scissor(0,0,m.z,m.z);g.clear(g.DEPTH_BUFFER_BIT);g.uniformMatrix4fv(this.deep.u.VP,false,X);
      for(const o of list)if(o.castShadow){this.bind(o.geometry);g.uniformMatrix4fv(this.deep.u.M,false,o.w);g.drawElements(g.TRIANGLES,o.geometry.index.length,g.UNSIGNED_INT,0)}}
    g.disable(g.POLYGON_OFFSET_FILL);g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(...this.vp);g.scissor(...this.vp);g.clearColor(...this.cc,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
    const u=this.main.u;g.useProgram(this.main.p);g.uniformMatrix4fv(u.VP,false,cam.vp);g.uniformMatrix4fv(u.S,false,S);g.uniform3fv(u.eye,cam.eye);g.uniform3fv(u.hs,H[0]);g.uniform3fv(u.hg,H[1]);g.uniform3fv(u.dc,D.dir);g.uniform3fv(u.dd,norm(dp));
    g.uniform3fv(u.pc,pt?pt.pt[0]:[0,0,0]);g.uniform1f(u.pd,pt?pt.pt[1]:1);g.uniform3fv(u.pp,pt?pt.w.slice(12,15):[0,99,0]);g.uniform1f(u.ps,this.vp[3]*.045);g.uniformMatrix4fv(u.A,false,Z);g.uniform1f(u.ext,2*e);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,this.sun.t);g.uniform1i(u.sm,1);g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,this.sky.t);g.uniform1i(u.am,2);g.activeTexture(g.TEXTURE0);g.uniform1i(u.map,0);
    const tr=o=>!!o.material.transparent;for(const pass of[false,true]){pass?g.enable(g.BLEND):g.disable(g.BLEND);g.depthMask(!pass);
      for(const o of list){if(tr(o)!==pass)continue;const G=o.geometry,A=Array.isArray(o.material),pts=o instanceof Points;this.bind(G);g.uniformMatrix4fv(u.M,false,o.w);
        (A?o.material:[o.material]).forEach((m,i)=>{g.uniform3fv(u.col,m.color?m.color.v:[1,1,1]);g.uniform3fv(u.emi,m.emissive?m.emissive.v.map(t=>t*m.emissiveIntensity):[0,0,0]);g.uniform1f(u.rough,m.roughness);g.uniform1f(u.metal,m.metalness);g.uniform1f(u.op,m.opacity);g.uniform1i(u.tx,m.map?1:0);g.uniform1i(u.basic,m.basic?1:0);g.uniform1i(u.kind,m.kind);g.uniform2fv(u.ts,o.ts||m.ts);g.uniform1f(u.sh,0);g.uniform1f(u.sl,m.shell);g.uniform1i(u.dot_,pts?1:0);
          if(m.map)this.tex(m.map);m.side===DoubleSide?g.disable(g.CULL_FACE):g.enable(g.CULL_FACE);
          if(pts)g.drawArrays(g.POINTS,0,G.attributes.position.count);else{const[s,n]=A?G.groups[i]:[0,G.index.length];for(let q=0,z=o.shells||0;q<=z;q++){if(q)g.uniform1f(u.sh,q/z);g.drawElements(g.TRIANGLES,n,g.UNSIGNED_INT,s*4)}}})}}
    g.depthMask(true)}}
class Vector2{constructor(x,y){this.x=x;this.y=y}}
window.E3={Scene:Group,Group,Mesh,Points,Color,MeshStandardMaterial:Mat,MeshBasicMaterial,PointsMaterial,CanvasTexture,BufferAttribute:Attr,BufferGeometry,PlaneGeometry,BoxGeometry,CylinderGeometry,CircleGeometry,LatheGeometry,SphereGeometry,TorusGeometry,HemisphereLight,DirectionalLight,PointLight,PerspectiveCamera,WebGLRenderer,Vector2,DoubleSide,RepeatWrapping};
})();

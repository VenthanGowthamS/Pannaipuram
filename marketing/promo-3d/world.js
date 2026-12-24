import * as THREE from 'three';
// ---------- helpers
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const _c=new THREE.Color(), cc=h=>{_c.set(h);return[_c.r,_c.g,_c.b]};
export class B{constructor(){this.p=[];this.n=[];this.c=[];}
 tri(a,b,c,col){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;this.p.push(...a,...b,...c);for(let i=0;i<3;i++){this.n.push(x,y,z);this.c.push(...col)}}
 quad(a,b,c,d,col){col=Array.isArray(col)?col:cc(col);this.tri(a,b,c,col);this.tri(a,c,d,col)}
 // frustum box: base y0, height h, top scale t
 box(x,y0,z,w,h,d,r=0,col='#fff',t=1,top){col=cc(col);const T=top?cc(top):col;const C=Math.cos(r),S=Math.sin(r);const P=(a,b,yy,s)=>[x+(a*w/2*s)*C+(b*d/2*s)*S,yy,z-(a*w/2*s)*S+(b*d/2*s)*C];
  const l=[[-1,1],[1,1],[1,-1],[-1,-1]];const lo=l.map(q=>P(q[0],q[1],y0,1)),hi=l.map(q=>P(q[0],q[1],y0+h,t));
  for(let i=0;i<4;i++){const j=(i+1)%4;this.quad(lo[i],lo[j],hi[j],hi[i],col)}this.quad(hi[0],hi[1],hi[2],hi[3],T)}
 gable(x,y0,z,w,h,d,r,col,wall){col=cc(col);wall=cc(wall);const C=Math.cos(r),S=Math.sin(r);const P=(a,y,b)=>[x+a*C+b*S,y,z-a*S+b*C];const W=w/2,D=d/2,e=.6;
  const a=P(-W-e,y0-.3,D+e),b=P(W+e,y0-.3,D+e),c=P(W+e,y0+h,0),dd=P(-W-e,y0+h,0),f=P(W+e,y0-.3,-D-e),g=P(-W-e,y0-.3,-D-e);
  this.quad(a,b,c,dd,col);this.quad(f,g,dd,c,col);this.tri(P(W,y0,D),P(W,y0,-D),P(W,y0+h,0),wall);this.tri(P(-W,y0,-D),P(-W,y0,D),P(-W,y0+h,0),wall)}
 cyl(x,y0,z,r0,r1,h,n,col,top=true){col=cc(col);for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832;const p=(t,r,y)=>[x+Math.sin(t)*r,y,z+Math.cos(t)*r];
   this.quad(p(a,r0,y0),p(b,r0,y0),p(b,r1,y0+h),p(a,r1,y0+h),col);if(top&&r1>0)this.tri([x,y0+h,z],p(a,r1,y0+h),p(b,r1,y0+h),col)}}
 // side silhouette [z,y] pulled across x
 prof(pts,w,col,x=0,cap){col=cc(col);cap=cap?cc(cap):col;const v=pts.map(p=>new THREE.Vector2(p[0],p[1]));if(THREE.ShapeUtils.area(v)<0)v.reverse();const n=v.length,a=x-w/2,b=x+w/2;for(let i=0;i<n;i++){const p=v[i],q=v[(i+1)%n];this.quad([a,p.y,p.x],[a,q.y,q.x],[b,q.y,q.x],[b,p.y,p.x],col)}for(const[i,j,k]of THREE.ShapeUtils.triangulateShape(v,[])){const P=(m,X)=>[X,v[m].y,v[m].x];this.tri(P(i,a),P(j,a),P(k,a),cap);this.tri(P(i,b),P(k,b),P(j,b),cap)}}
 ball(x,y,z,rx,ry,rz,col,n=8){col=cc(col);const P=(i,j)=>{const u=i/n*Math.PI,v=j/(n*1.5|0)*6.2832;return[x+rx*Math.sin(u)*Math.sin(v),y+ry*Math.cos(u),z+rz*Math.sin(u)*Math.cos(v)]},m=n*1.5|0;for(let i=0;i<n;i++)for(let j=0;j<m;j++){if(i<n-1||1)this.tri(P(i,j),P(i+1,j),P(i+1,j+1),col);if(i)this.tri(P(i,j),P(i+1,j+1),P(i,j+1),col)}}
 geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));return g}}
const lam=(o={})=>new THREE.MeshLambertMaterial({vertexColors:true,...o});
export const PX=(px,py)=>[(px-856)*1.24,(py-514)*1.24];
const curve=(pts)=>new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal');
// ---------- real layout, read off the map (metres from the bus stop, x east, z south)
export const ROAD={
 sh100:curve([[-60,-3200],[-30,-1500],[-22,-637],[-22,-340],[-14,-141],[0,0],[17,107],[42,206],[117,330],[179,417],[240,520],[420,830],[700,1250],[900,2000]]),
 sh965:curve([[0,8],[61,29],[179,63],[365,94],[557,193],[900,330],[1500,300],[2600,500]]),
 west:curve([[14,94],[-32,94],[-140,120],[-268,156],[-454,138],[-650,70],[-937,45],[-1300,20],[-1700,-60]]),
 bank:curve([[-1,-20],[-120,-40],[-225,-60],[-290,-90],[-290,-200],[-300,-300]]),
 hosp:curve([[123,338],[150,336]]),
 canal:curve([[-1500,-1700],[-1180,-900],[-1000,-400],[-978,-178],[-937,-17],[-943,231],[-850,392],[-764,507],[-600,800],[-450,1200],[-430,2200]])};
const polys=[[[515,470],[590,330],[640,320],[700,400],[760,460],[845,470],[850,600],[880,680],[890,760],[760,780],[640,740],[640,660],[490,640]].map(p=>PX(...p)),
 [[530,690],[640,700],[640,860],[500,880],[490,800]].map(p=>PX(...p)),
 [[690,170],[720,180],[835,300],[835,345],[800,300]].map(p=>PX(...p)),
 [[850,280],[930,320],[920,350],[850,345]].map(p=>PX(...p)),[[872,470],[935,470],[950,520],[935,570],[880,570]].map(p=>PX(...p)),[[930,430],[1000,410],[1010,450],[950,470]].map(p=>PX(...p))];
const inP=(x,z,P)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,d]=P[j];if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)r=!r}return r};
const inV=(x,z)=>polys.some(P=>inP(x,z,P));
const S={};for(const k in ROAD){const n=k=='sh100'?900:400;S[k]=ROAD[k].getSpacedPoints(n)}
const dR=(x,z,ks)=>{let m=1e9;for(const k of ks)for(const p of S[k]){const d=(p.x-x)**2+(p.z-z)**2;if(d<m)m=d}return Math.sqrt(m)};
export const SPOT={stop:[-13,-4],nandha:[-332,-129],bommai:[-239,-126],school:[-206,41],hosp:[172,338],mand:[128,268],pond:[-85,452],cricket:[-905,135]};
const groves=[[760,400,840,455],[985,480,1160,560],[905,600,1140,900],[1080,330,1300,480],[220,210,300,280],[440,190,530,260],[190,610,262,750],[340,740,480,900],[930,0,1000,120],[1160,120,1300,300],[560,60,680,160],[640,860,725,1000],[1060,900,1300,1100],[300,80,420,190],[860,360,925,400]].map(([a,b,c,d])=>[...PX(a,b),...PX(c,d)]);
// value noise
const H=(i,j)=>{let n=Math.sin(i*127.1+j*311.7)*43758.5453;return n-Math.floor(n)};
const noi=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return(H(i,j)*(1-u)+H(i+1,j)*u)*(1-v)+(H(i,j+1)*(1-u)+H(i+1,j+1)*u)*v};
const fbm=(x,y,o=5)=>{let a=.5,s=0;for(let k=0;k<o;k++){s+=a*noi(x,y);x*=2.03;y*=2.03;a*=.5}return s};
const ridg=(x,y,o=5)=>{let a=.5,s=0;for(let k=0;k<o;k++){s+=a*(1-Math.abs(2*noi(x,y)-1));x*=2.1;y*=2.1;a*=.48}return s};

export function build(scene,im){
 const R=rng(7), out={im};
 // ----- ground paint
 const SOIL=['#a8623c','#b5734a','#96573a','#bd8358','#a46a48'],GRN=['#4c7a35','#5f8f3d','#3f6b33','#79a045','#8aa850','#55853a'];
 function paint(size,X0,Z0,L,minc,detail,seed){const r=rng(seed),cv=document.createElement('canvas');cv.width=cv.height=size;const g=cv.getContext('2d'),k=size/L;g.fillStyle='#6d8440';g.fillRect(0,0,size,size);
  const rec=(x,z,w,h,d)=>{if((w>minc*1.9||h>minc*1.9||r()<.35)&&Math.max(w,h)>minc){const f=.35+r()*.3;if(w>h){rec(x,z,w*f,h,d+1);rec(x+w*f,z,w*(1-f),h,d+1)}else{rec(x,z,w,h*f,d+1);rec(x,z+h*f,w,h*(1-f),d+1)}return}
   const s=r()<.42,c=(s?SOIL:GRN)[Math.floor(r()*5)];g.fillStyle=c;const m=1.6;g.fillRect((x-X0+m)*k,(z-Z0+m)*k,(w-2*m)*k,(h-2*m)*k);
   if(detail){g.save();g.beginPath();g.rect((x-X0+m)*k,(z-Z0+m)*k,(w-2*m)*k,(h-2*m)*k);g.clip();g.globalAlpha=.16;g.strokeStyle=r()<.5?'#2b3d18':'#e9d2a0';g.lineWidth=1.3*k;const v=r()<.5,st=4+r()*3;for(let q=0;q<(v?w:h);q+=st){g.beginPath();if(v){g.moveTo((x-X0+q)*k,(z-Z0)*k);g.lineTo((x-X0+q)*k,(z-Z0+h)*k)}else{g.moveTo((x-X0)*k,(z-Z0+q)*k);g.lineTo((x-X0+w)*k,(z-Z0+q)*k)}g.stroke()}g.restore()}};
  rec(X0,Z0,L,L,0);
  const line=(c,w,col)=>{g.strokeStyle=col;g.lineWidth=w*k;g.lineCap='round';g.lineJoin='round';g.beginPath();c.getSpacedPoints(300).forEach((p,i)=>g[i?'lineTo':'moveTo']((p.x-X0)*k,(p.z-Z0)*k));g.stroke()};
  const poly=(P,col,gr)=>{g.fillStyle=col;g.strokeStyle=col;g.lineWidth=gr*k;g.lineJoin='round';g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo']((p[0]-X0)*k,(p[1]-Z0)*k));g.closePath();g.fill();g.stroke()};
  polys.forEach(P=>poly(P,'#c39a6b',16));
  groves.forEach(q=>{g.fillStyle='#45632f';g.fillRect((q[0]-X0)*k,(q[1]-Z0)*k,(q[2]-q[0])*k,(q[3]-q[1])*k)});
  g.fillStyle='#c8a070';g.beginPath();g.ellipse((SPOT.cricket[0]-X0)*k,(SPOT.cricket[1]-Z0)*k,62*k,75*k,0,0,7);g.fill();g.fillStyle='#e2c79a';g.fillRect((SPOT.cricket[0]-2-X0)*k,(SPOT.cricket[1]-11-Z0)*k,4*k,22*k);
  g.fillStyle='#b98d5e';g.beginPath();g.ellipse((SPOT.pond[0]-X0)*k,(SPOT.pond[1]-Z0)*k,80*k,66*k,0,0,7);g.fill();
  line(ROAD.canal,44,'#a9825a');line(ROAD.sh100,20,'#b58c60');line(ROAD.sh965,16,'#b58c60');line(ROAD.west,14,'#b8895c');line(ROAD.bank,11,'#b99768');
  // mottling
  for(let i=0;i<9000;i++){g.globalAlpha=.05+.05*r();g.fillStyle=r()<.5?'#20300f':'#f0dcae';const s=(2+r()*12)*k;g.beginPath();g.arc(r()*size,r()*size,s,0,7);g.fill()}g.globalAlpha=1;
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
 const gp=(x0,z0,L,tex,y)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(L,L).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({map:tex}));m.position.set(x0+L/2,y,z0+L/2);m.receiveShadow=true;scene.add(m)};
 gp(-1150,-850,1900,paint(4096,-1150,-850,1900,55,true,3),0);
 gp(-6000,-6000,12000,paint(4096,-6000,-6000,12000,95,false,5),-1.2);
 // ----- roads
 const rb=new B();const strip=(k,w,y,col,t0=0,t1=1,off=0,n=500)=>{const c=ROAD[k],q=[];for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n,p=c.getPointAt(t),d=c.getTangentAt(t);q.push([p.x-d.z*(off-w/2),p.z+d.x*(off-w/2),p.x-d.z*(off+w/2),p.z+d.x*(off+w/2)])}
  col=cc(col);for(let i=0;i<n;i++){const a=q[i],b=q[i+1];rb.quad([a[2],y,a[3]],[b[2],y,b[3]],[b[0],y,b[1]],[a[0],y,a[1]],col)}};
 strip('canal',22,.25,'#cbbfa6');strip('west',7,.3,'#6b625b');strip('bank',6,.32,'#8d8378');strip('sh965',9,.34,'#565458');strip('sh100',11,.4,'#4a494f');strip('sh100',.35,.46,'#e9e4d5',0,1,5,900);strip('sh100',.35,.46,'#e9e4d5',0,1,-5,900);
 const L=ROAD.sh100.getLength();for(let s=1700;s<L-900;s+=11)strip('sh100',.4,.47,'#f3eee0',s/L,(s+5)/L,0,1);
 const rm=new THREE.Mesh(rb.geo(),lam());rm.receiveShadow=true;scene.add(rm);
 const wb=rb;const w2=new B();{const c=ROAD.canal,n=300,q=[];for(let i=0;i<=n;i++){const p=c.getPointAt(i/n),d=c.getTangentAt(i/n);q.push([p.x+d.z*8,p.z-d.x*8,p.x-d.z*8,p.z+d.x*8])}for(let i=0;i<n;i++){const a=q[i],b=q[i+1];w2.quad([a[2],.5,a[3]],[b[2],.5,b[3]],[b[0],.5,b[1]],[a[0],.5,a[1]],'#fff')}}
 out.water=new THREE.MeshPhongMaterial({color:'#4f8c96',specular:'#ffffff',shininess:60});scene.add(new THREE.Mesh(w2.geo(),out.water));
 const pd=new THREE.Mesh(new THREE.CircleGeometry(1,40).rotateX(-Math.PI/2).scale(66,1,54),new THREE.MeshPhongMaterial({color:'#a5764c',specular:'#ffd9a0',shininess:40}));pd.position.set(SPOT.pond[0],.4,SPOT.pond[1]);scene.add(pd);
 // ----- houses
 const hb=new B(),win=[new B(),new B(),new B()];out.houses=[];
 const WALL=['#f3dfb8','#f7ecd8','#eab58f','#8fc7c4','#f2c14e','#d99ac0','#a9cf94','#9db8e0','#f0a58a','#ffffff','#e8d3a4','#c7b1dc'],ROOF=['#d9d2c5','#cbbfae','#e4ddcf','#c4866a','#bfb6a8'],TILE=['#b4502f','#a3452b','#c0623b'];
 const keep=[[-17,15,17],[34,2,21],[...SPOT.nandha,26],[...SPOT.bommai,26],[SPOT.school[0],SPOT.school[1]+4,46],[...SPOT.hosp,48],[...SPOT.mand,24],[-10,-2,20]];
 const street=(i,j)=>i%5==0||j%3==0;
 for(let P=0;P<polys.length;P++){const pol=polys[P],xs=pol.map(p=>p[0]),zs=pol.map(p=>p[1]);const c=11.6,rot=P==2?.75:-.04;const cx=(Math.min(...xs)+Math.max(...xs))/2,cz=(Math.min(...zs)+Math.max(...zs))/2;
  for(let i=-40;i<40;i++)for(let j=-40;j<40;j++){if(P<2&&(((i%6)+6)%6==0||((j%4)+4)%4==0)&&R()<.93)continue;let u=i*c+(R()-.5)*2.4,v=j*c+(R()-.5)*2.4;const x=cx+u*Math.cos(rot)+v*Math.sin(rot),z=cz-u*Math.sin(rot)+v*Math.cos(rot);
   if(!inP(x,z,pol)||R()<.05)continue;if(keep.some(k=>Math.hypot(x-k[0],z-k[1])<k[2]))continue;const d=dR(x,z,['sh100','sh965','west','bank']);if(d<13)continue;
   const w=7.5+R()*3.6,dd=7.5+R()*3.6,fl=R()<.3?2:1,h=fl*3.5+R()*.7+.6,r=rot+(R()-.5)*.07,wall=WALL[Math.floor(R()*WALL.length)];
   if(R()<.27){hb.box(x,0,z,w,3.2,dd,r,wall);hb.gable(x,3.2,z,w,2.5,dd,r,TILE[Math.floor(R()*3)],wall)}
   else{const rf=ROOF[Math.floor(R()*5)];hb.box(x,0,z,w,h,dd,r,wall,1,rf);const C=Math.cos(r),Sn=Math.sin(r);for(const[a,b,ww,ddd]of[[0,dd/2,w,.3],[0,-dd/2,w,.3],[w/2,0,.3,dd],[-w/2,0,.3,dd]])hb.box(x+a*C+b*Sn,h,z-a*Sn+b*C,ww,.8,ddd,r,wall);
    if(R()<.45)hb.cyl(x+(R()-.5)*w*.5,h,z+(R()-.5)*dd*.5,.95,.85,1.7,8,R()<.7?'#23262b':'#2f6fb0');if(R()<.35)hb.box(x+w*.2,h,z-dd*.2,3,2.5,3,r,wall,1,rf)}
   out.houses.push([x,z,h]);
   const C=Math.cos(r),Sn=Math.sin(r);const W=win[Math.floor(R()*3)];const face=(a,b,nx,nz,y,ww,hh)=>{const px=x+a*C+b*Sn,pz=z-a*Sn+b*C,tx=nz*C-nx*Sn,tz=-nz*Sn-nx*C;/*tangent*/const e=.06,ox=(nx*C+nz*Sn)*e,oz=(-nx*Sn+nz*C)*e;W.quad([px-tx*ww/2+ox,y,pz-tz*ww/2+oz],[px+tx*ww/2+ox,y,pz+tz*ww/2+oz],[px+tx*ww/2+ox,y+hh,pz+tz*ww/2+oz],[px-tx*ww/2+ox,y+hh,pz-tz*ww/2+oz],'#fff')};
   for(let f=0;f<fl;f++){const y=1.3+f*3.4;face(-w*.25,dd/2,0,1,y,1.4,1.3);face(w*.25,dd/2,0,1,f?y:.1,1.4,f?1.3:2.3);face(w/2,0,1,0,y,1.5,1.3);face(-w/2,0,-1,0,y,1.5,1.3);if(R()<.5)face(0,-dd/2,0,-1,y,1.6,1.3)}}}
 // temples
 const temple=(x,z,H,seed)=>{const r=rng(seed),P=['#e8b23a','#3aa39a','#d95f4b','#5a7fc4','#e88fae','#7db55a','#f3e3bd'];
  for(let i=0;i<24;i++){const a=i%2?'#f6efe2':'#c23b2e';const q=36/12;if(i<12){hb.box(x-18+q*(i+.5),0,z+17,q,2.6,.7,0,a);hb.box(x-18+q*(i+.5),0,z-17,q,2.6,.7,0,a)}else{hb.box(x+18,0,z-17+34/12*(i-12+.5),.7,2.6,34/12,0,a);hb.box(x-18,0,z-17+34/12*(i-12+.5),.7,2.6,34/12,0,a)}}
  const gx=x+18;hb.box(gx,0,z,8,5,12,0,'#efe0be');hb.box(gx+4.05,0,z,.2,4,3.4,0,'#4a2c1a');let y=5,w=7.4,d=11.2;const n=6;for(let i=0;i<n;i++){const h=H/n*.95;hb.box(gx,y,z,w,h*.72,d,0,P[(i*3+seed)%7],.96);hb.box(gx,y+h*.72,z,w*1.08,h*.28,d*1.08,0,'#f7e6b5',.92);for(let k=-3;k<=3;k++){hb.box(gx+w/2,y+.2,z+k*d/7.4,.7,h*.62,.8,0,P[(i+k+9)%7]);hb.box(gx-w/2,y+.2,z+k*d/7.4,.7,h*.62,.8,0,P[(i+k+10)%7])}y+=h;w*=.85;d*=.85}
  hb.box(gx,y,z,w*1.1,1.6,d*1.15,0,'#d95f4b',.7);for(let k=-2;k<=2;k++)hb.cyl(gx,y+1.4,z+k*d*.2,.35,0,1.9,6,'#ffcf3f');
  hb.box(x-3,0,z,20,4.4,15,0,'#f3e3bd',1,'#d9c79c');hb.box(x-8,4.4,z,8,3,8,0,'#e8b23a',.85);hb.box(x-8,7.4,z,6,2.6,6,0,'#3aa39a',.8);hb.cyl(x-8,10,z,2.6,.6,2.6,8,'#d95f4b');hb.cyl(x-8,12.6,z,.35,0,1.8,6,'#ffcf3f');return[gx,y+3,z]};
 out.gop=[temple(...SPOT.nandha,20,2),temple(...SPOT.bommai,15,5)];
 // school, hospital, mandapam, shelter, tea stall
 {const[x,z]=SPOT.school,cr='#f8e6ae',br='#b5532f';hb.box(x,0,z-15,50,8.6,9,0,cr,1,'#c4b08a');hb.box(x,4,z-10,50.6,.4,2.4,0,br);hb.box(x,8.6,z-15,51,.7,10,0,br,1,'#c4b08a');for(let i=0;i<11;i++)hb.box(x-24+i*4.8,.2,z-9.2,.5,8.4,.5,0,br);for(let f=0;f<2;f++)for(let i=0;i<10;i++){hb.box(x-21.6+i*4.8,(f?4.9:.2),z-10.4,1.9,f?2:3,.1,0,i%2?'#2c6f88':'#5c3a22')}
  hb.box(x-23,0,z+6,8,4.4,26,0,cr,1,'#c4b08a');hb.box(x-18.9,3.2,z+6,1.6,.3,26,0,br);for(let i=0;i<5;i++)hb.box(x-18.95,.2,z-3+i*4.6,.1,2.6,1.6,0,i%2?'#2c6f88':'#5c3a22');
  hb.box(x+12,0,z+8,1.6,.8,1.6,0,'#e9e2d2');hb.cyl(x+12,.8,z+8,.13,.1,12,6,'#e8e8e8');hb.box(x+13.9,11.6,z+8,3.6,.8,.08,0,'#ff9a30');hb.box(x+13.9,10.8,z+8,3.6,.8,.08,0,'#ffffff');hb.box(x+13.9,10,z+8,3.6,.8,.08,0,'#1f8a3a');
  hb.box(x+3,.05,z+6,40,.08,26,0,'#d7ad77')}
 {const[x,z]=SPOT.hosp;hb.box(x,0,z,26,8,18,-.6,'#f7fbfb',1,'#cfdcdc');hb.box(x,3.7,z,26.5,.5,18.5,-.6,'#1a9c8c');hb.box(x,8,z,26.5,.9,18.5,-.6,'#1a9c8c',1,'#cfdcdc');const C=Math.cos(-.6),Sn=Math.sin(-.6);const W=win[0];
  for(let f=0;f<2;f++)for(let i=0;i<6;i++){if(!f&&(i==2||i==3))continue;const a=-10.5+i*4.2,b=9.1;hb.box(x+a*C+b*Sn,1.2+f*4,z-a*Sn+b*C,2.6,1.7,.15,-.6,'#3b6f8a')}hb.box(x+9.2*Sn,0,z+9.2*C,6,3.2,.4,-.6,'#2b5566');hb.box(x+11*Sn,3.2,z+11*C,8,.4,4,-.6,'#1a9c8c');
  hb.box(x+6*Sn,8.9,z+6*C,1.6,5,.8,-.6,'#1a9c5c');hb.box(x+6*Sn,10.6,z+6*C,5,1.6,.8,-.6,'#1a9c5c')}
 {const[x,z]=SPOT.mand;hb.box(x,0,z,22,7.5,16,.3,'#f4cfe0',1,'#d8b6c4');hb.box(x,7.5,z,23,1,17,.3,'#c04a78')}
 {const x=-13,z=-4;for(const[a,b]of[[-1.6,-7],[-1.6,0],[-1.6,7],[1.8,-7],[1.8,0],[1.8,7]])hb.box(x+a,0,z+b,.35,4,.35,0,'#2b3a99');hb.box(x,4,z,5.6,.5,17,0,'#1e2a78');hb.box(x-1.7,0,z,.25,2.6,15,0,'#e9ecf8');hb.box(x-.9,.9,z,1,.2,13,0,'#8a5a34');
  hb.box(x-1,0,z+35,5,3,6,0,'#f7ecd8');hb.box(x+1,3,z+35,8,.35,7.4,0,'#c33b2c');hb.box(x+1.8,0,z+35,.8,1.2,5,0,'#7a4a28')}
 // Karuppasamy kovil beside the shelter: raised platform, open pillared shrine, dark guardian with aruval, two white horses
 {const x=-15,z=15;const o=out.kovil=[x,z];hb.box(x,0,z,11,.9,12,0,'#d9cbb4');for(let i=0;i<12;i++){hb.box(x+5.53,0,z-5.5+i,.08,.9,1,0,i%2?'#f7f1e6':'#c23b2e');}for(let i=0;i<3;i++)hb.box(x+6+i*.5,0,z,.5,.9-.3*(i),3,0,'#c9b89c');
  hb.box(x-3.4,.9,z,.5,4.6,8,0,'#f2dca6');for(const a of[-1,1]){hb.box(x-1.6,.9,z+a*3.9,3.2,4.6,.35,0,'#f2dca6');hb.box(x+1.9,.9,z+a*3.8,.5,4.6,.5,0,'#c23b2e');hb.box(x+1.9,5,z+a*3.8,.8,.5,.8,0,'#ffcf3f')}
  hb.box(x-.7,5.5,z,6.6,.45,9,0,'#c23b2e');hb.box(x-.7,5.95,z,5.6,.7,7.8,0,'#f7e6b5',.9);hb.box(x-.9,6.65,z,3.6,1.5,4.2,0,'#3aa39a',.72);hb.box(x-.9,8.15,z,2.7,.9,3.1,0,'#e8b23a',.72);hb.ball(x-.9,9.5,z,1.05,.95,1.05,'#d95f4b',8);hb.cyl(x-.9,10.2,z,.24,0,1.5,6,'#ffcf3f');
  // the deity
  const D='#1b1a1f',k=1.15,X=x-1.5;hb.box(X,.9,z,2.4,.6,3,0,'#5c5148');const y=1.5;for(const a of[-1,1]){hb.box(X,y,z+a*.42*k,.5*k,1.1*k,.42*k,0,D);hb.box(X+.1,y,z+a*.42*k,.75*k,.16,.42*k,0,D)}hb.box(X,y+.72*k,z,.72*k,.62*k,1.3*k,0,'#c8202a',.92);hb.box(X,y+1.3*k,z,.62*k,.85*k,1.15*k,0,D,1.12);hb.ball(X,y+2.55*k,z,.38*k,.44*k,.38*k,D,9);hb.ball(X-.02,y+2.86*k,z,.44*k,.26*k,.46*k,'#c8202a',8);
  hb.box(X+.37*k,y+2.42*k,z,.06,.08*k,.52*k,0,'#050506');hb.box(X+.36*k,y+2.42*k,z+.27*k,.05,.17*k,.08*k,0,'#050506');hb.box(X+.36*k,y+2.42*k,z-.27*k,.05,.17*k,.08*k,0,'#050506');for(const a of[-1,1])hb.ball(X+.35*k,y+2.6*k,z+a*.15*k,.05,.07*k,.08*k,'#ffffff',5);for(let i=0;i<3;i++)hb.box(X+.37*k,y+(2.7+i*.05)*k,z,.05,.025*k,.3*k,0,'#f4f1ea');
  for(let i=0;i<14;i++){const a=i/13*Math.PI;hb.ball(X+.42*k,y+(2.05-.62*Math.sin(a))*k,z+Math.cos(a)*.42*k,.09,.09,.09,i%2?'#ffb400':'#ff7a1a',4)}
  // raised arm and aruval on the north side, other arm on hip
  hb.box(X+.05,y+1.95*k,z-.78*k,.3*k,.28*k,.42*k,0,D);hb.box(X+.05,y+1.98*k,z-.98*k,.28*k,.95*k,.28*k,0,D);hb.box(X+.05,y+2.85*k,z-.98*k,.14,.5,.14,0,'#6b4426');hb.prof([[z-1.05*k,y+3.25*k],[z-1.0*k,y+4.0*k],[z-.8*k,y+4.35*k],[z-.42*k,y+4.4*k],[z-.62*k,y+4.15*k],[z-.8*k,y+3.85*k],[z-.86*k,y+3.25*k]],.07,'#dfe6ec',X+.05);hb.box(X,y+1.35*k,z+.78*k,.28*k,.75*k,.28*k,0,D);
  // white horses facing the road
  for(const a of[-1,1]){const hz=z+a*4.3,hx=x+3.5,Wt='#f8f6f0';hb.box(hx,.9,hz,3,.35,1.3,0,'#8a5a3a');for(const c of[-.8,.75])for(const e of[-.25,.25])hb.box(hx+c,1.25,hz+e,.24,1.15,.22,0,Wt);hb.ball(hx,2.75,hz,1.25,.6,.5,Wt,8);hb.box(hx+1.05,2.75,hz,.5,1.35,.42,0,Wt,.8);hb.ball(hx+1.45,4.1,hz,.55,.3,.24,Wt,7);for(let i=0;i<5;i++)hb.box(hx+.8-.03*i,3+.26*i,hz,.16,.28,.14,0,'#c8202a');hb.box(hx-1.25,2.0,hz,.18,.95,.2,0,'#c8202a');hb.box(hx,3.05,hz,.85,.35,1.02,0,'#ffb400');hb.box(hx,2.6,hz,.7,.6,1.06,0,'#c8202a');for(const e of[-1,1])hb.cyl(hx+1.3,4.3,hz+e*.13,.07,0,.25,4,Wt)}
  // row of offered aruvals and a bell
  for(let i=0;i<5;i++){const q=z-1.8+i*.9;hb.prof([[q-.05,.9],[q-.05,2.0],[q+.02,2.3],[q+.28,2.45],[q+.14,2.2],[q+.05,2.0],[q+.05,.9]],.05,'#cfd8df',x+4.6)}hb.cyl(x+2,3.9,z,.32,.12,.42,8,'#d9a520');hb.box(x+2,4.3,z,.05,1.2,.05,0,'#6b4426')}
 const hm=new THREE.Mesh(hb.geo(),lam());hm.castShadow=hm.receiveShadow=true;scene.add(hm);
 out.win=win.map(b=>{const m=new THREE.MeshBasicMaterial({color:'#31424d',fog:true});scene.add(new THREE.Mesh(b.geo(),m));return m});
 // signs
 const sign=(txt,w,h,bg,fg,x,y,z,ry,fs=.62)=>{const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,1024,c.height);g.fillStyle=fg;let f=c.height*fs;g.textAlign='center';g.textBaseline='middle';do{g.font=`700 ${f}px BT`;f*=.95}while(g.measureText(txt).width>960);g.fillText(txt,512,c.height*.54);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t,emissive:'#fff',emissiveMap:t,emissiveIntensity:.12}));m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);return m};
 out.sign=sign;
 sign('பண்ணைப்புரம் பேருந்து நிறுத்தம்',17,2.2,'#1e2a78','#ffcf3f',-10.1,5.4,-4,Math.PI/2);
 sign('டீ கடை',6,1.3,'#fff3d6','#b3261e',-7.8,3.9,31,Math.PI/2);sign('ஸ்ரீ கருப்பசாமி துணை',8.4,1.05,'#8d1420','#ffd23f',-12.35,5.95,15,Math.PI/2);
 {const[x,z]=SPOT.hosp,C=Math.cos(-.6),Sn=Math.sin(-.6);sign('PTV பத்மாவதி மருத்துவமனை',22,2.2,'#0f7f72','#ffffff',x+9.6*Sn,6.95,z+9.6*C,-.6)}
 sign('இந்து நடுநிலைப் பள்ளி',20,2.2,'#8a2f1d','#fff3d6',SPOT.school[0],10.3,SPOT.school[1]-9.6,0);
 // people
 const pb=new B();const pers=(x,z,c1,c2,hr=true,s=1.35)=>{pb.cyl(x,0,z,.42*s,.3*s,.95*s,7,c2);pb.cyl(x,.95*s,z,.33*s,.24*s,.6*s,7,c1);pb.cyl(x,1.55*s,z,.12*s,.2*s,.1*s,6,'#7a4a30',false);pb.cyl(x,1.6*s,z,.19*s,.17*s,.26*s,7,'#8a563a');pb.cyl(x,1.8*s,z,.2*s,.08*s,.14*s,7,hr?'#1a1412':'#d8d4cc')};
 const CL=['#c23b6e','#f2a900','#2a8f86','#3f5fc0','#e2572b','#ffffff','#7a3fa0'];
 pers(-10,-9,'#fff','#fff');pers(-9.4,-5.5,'#c23b6e','#a82a5a');pers(-10.4,-2,'#3f5fc0','#3a3f4c');pers(-9.2,1,'#2a8f86','#1f7a72',false);pers(-10,3.4,'#f2a900','#d9e2ee',true,.95);pers(-7.6,33,'#fff','#4a5a7a');pers(-7.9,36,'#e2572b','#fff');pers(-7.2,13.6,'#7a3fa0','#7a3fa0');pers(-7.0,16.6,'#fff','#fff');
 for(let i=0;i<150;i++){const k=['west','bank','sh100'][i%3],t=k=='sh100'?.47+R()*.13:R()*(k=='west'?.35:1),p=ROAD[k].getPointAt(t),d=ROAD[k].getTangentAt(t),o=(R()<.5?-1:1)*(k=='sh100'?8+R()*2:4.4+R()*2);pers(p.x-d.z*o,p.z+d.x*o,CL[Math.floor(R()*7)],CL[Math.floor(R()*7)])}
 {const[x,z]=SPOT.school;for(let i=0;i<6;i++)for(let j=0;j<4;j++)pers(x-4+i*2.7+(j%2)*.3,z+1+j*3,'#ffffff','#1e2f78',true,1.15);pers(x+12.5,z+5,'#c23b6e','#c23b6e',true,1.6);pers(x+8.5,z+14,'#fff','#3a3f4c',true,1.6)}
 {const[x,z]=SPOT.hosp;pers(x-14,z+10,'#c23b6e','#c23b6e');pers(x-12.5,z+11.5,'#fff','#fff',false);pers(x-9,z+9.5,'#7fc4b8','#fff')}
 const pm=new THREE.Mesh(pb.geo(),lam());pm.castShadow=true;scene.add(pm);
 // ----- palms + trees
 const tb=new B();tb.cyl(0,0,0,.32,.24,4,5,'#8a6a4a',false);tb.cyl(.0,4,0,.24,.18,4.5,5,'#94745a',false);
 for(let i=0;i<9;i++){const a=i/9*6.283,C=Math.cos(a),Sn=Math.sin(a),q=[[0,8.5],[1.9,9.5],[3.6,8.9],[4.7,7.3]],wd=[.15,.62,.6,.05],g=['#5f8f35','#4c7d2c','#3e6b28'];for(let s=0;s<3;s++){const p=(k,e)=>[C*q[k][0]-Sn*wd[k]*e,q[k][1]-Math.abs(e)*.22,Sn*q[k][0]+C*wd[k]*e];const m0=[C*q[s][0],q[s][1]+.1,Sn*q[s][0]],m1=[C*q[s+1][0],q[s+1][1]+.1,Sn*q[s+1][0]];tb.quad(p(s,1),p(s+1,1),m1,m0,g[s]);tb.quad(m0,m1,p(s+1,-1),p(s,-1),g[s])}}
 for(let i=0;i<4;i++)tb.cyl(Math.cos(i*1.6)*.4,7.9,Math.sin(i*1.6)*.4,.28,.2,.5,5,i%2?'#b98a2e':'#7f9a35');
 const spots=[];for(const q of groves)for(let x=q[0]+3;x<q[2];x+=9)for(let z=q[1]+3;z<q[3];z+=9)if(R()<.9)spots.push([x+(R()-.5)*3,z+(R()-.5)*3,.85+R()*.45]);
 for(let i=0;i<420;i++){const x=-1100+R()*1800,z=-800+R()*1500;if(!inV(x,z)&&Math.hypot(x-SPOT.cricket[0],z-SPOT.cricket[1])>85&&Math.hypot(x-SPOT.pond[0],z-SPOT.pond[1])>85)spots.push([x,z,.8+R()*.5])}
 for(const[t,o]of[[-7,-24],[-26,-14],[20,-26],[12,46]])spots.push([t,o,1.25]);
 const sp=spots.filter(s=>!(s[0]>5&&s[1]>60&&s[1]<270&&dR(s[0],s[1],['sh100'])<48)&&dR(s[0],s[1],['sh100','sh965','west','bank'])>10&&dR(s[0],s[1],['canal'])>16&&!keep.some(k=>Math.hypot(s[0]-k[0],s[1]-k[1])<k[2]-8));
 out.time={value:0};const sway=m=>{m.onBeforeCompile=s=>{s.uniforms.tt=out.time;s.vertexShader='uniform float tt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat sw=sin(tt*1.3+instanceMatrix[3].x*.05+instanceMatrix[3].z*.03);transformed.x+=sw*position.y*position.y*.0045;transformed.z+=cos(tt*1.7+instanceMatrix[3].x)*position.y*position.y*.002;')}};
 const mat=lam({side:THREE.DoubleSide});sway(mat);const inst=(geo,arr,mt)=>{const m=new THREE.InstancedMesh(geo,mt,arr.length),o=new THREE.Object3D(),c=new THREE.Color();arr.forEach((s,i)=>{o.position.set(s[0],0,s[1]);o.rotation.set(0,R()*6.28,0);o.scale.setScalar(s[2]);o.updateMatrix();m.setMatrixAt(i,o.matrix);const v=.82+R()*.36;m.setColorAt(i,c.setRGB(v,v,v*.92))});m.castShadow=true;m.frustumCulled=false;scene.add(m)};
 inst(tb.geo(),sp,mat);
 const nb=new B();nb.cyl(0,0,0,.45,.3,2.6,5,'#6b4a30',false);const ico=new THREE.IcosahedronGeometry(1,1).toNonIndexed().attributes.position.array;for(const[x,y,z,s,c]of[[0,4.6,0,2.7,'#3f7030'],[1.7,3.9,.8,1.9,'#4c8038'],[-1.5,4.1,-.9,2,'#376528'],[.2,6.2,-.3,1.8,'#5a9040']]){for(let i=0;i<ico.length;i+=9){const v=k=>[x+ico[i+k]*s,y+ico[i+k+1]*s*.85,z+ico[i+k+2]*s];nb.tri(v(0),v(3),v(6),cc(c))}}
 const nt=[];for(let i=0;i<900;i++){const v=i<330;let x,z;if(v){const h=out.houses[Math.floor(R()*out.houses.length)];x=h[0]+(R()<.5?-1:1)*(5.8);z=h[1]+(R()<.5?-1:1)*5.8}else{const k=['sh100','sh965','canal','west'][i%4],p=S[k][Math.floor(R()*S[k].length)];x=p.x+(R()<.5?-1:1)*(k=='canal'?18:11+R()*3);z=p.z+(R()-.5)*10}
  if((x>4&&z>8&&z<260&&dR(x,z,['sh100'])<42)||dR(x,z,['sh100','sh965','west','bank'])<9.5||keep.some(k=>Math.hypot(x-k[0],z-k[1])<k[2]-6))continue;nt.push([x,z,v?.55+R()*.4:.9+R()*.6])}
 const m2=lam();sway(m2);inst(nb.geo(),nt,m2);
 {const bt=new THREE.Mesh(nb.geo(),lam());bt.position.set(-24.5,0,17);bt.scale.set(3.1,2.7,3.1);bt.castShadow=true;scene.add(bt)}
 // far trees
 const ft=[];for(let i=0;i<2600;i++){const a=R()*6.28,d=900+R()*2600;const x=-200+Math.cos(a)*d,z=Math.sin(a)*d;if(x>-2000&&!(x>-1150&&x<750&&z>-850&&z<1050))ft.push([x,z,1.4+R()*1.2])}inst(nb.geo(),ft,m2);
 // ----- hills
 const hill=(x0,x1,z0,z1,nx,nz,f,colf)=>{const g=new THREE.PlaneGeometry(1,1,nx,nz),p=g.attributes.position,col=new Float32Array(p.count*3),nm=[];for(let i=0;i<p.count;i++){const x=x0+(p.getX(i)+.5)*(x1-x0),z=z1-(p.getY(i)+.5)*(z1-z0),h=f(x,z);p.setXYZ(i,x,h,z)}
  g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<p.count;i++){const c=colf(p.getX(i),p.getY(i),p.getZ(i),n.getY(i));col.set(c,i*3)}g.setAttribute('color',new THREE.BufferAttribute(col,3));const m=new THREE.Mesh(g,lam());m.receiveShadow=false;scene.add(m)};
 const mix=(a,b,t)=>{t=Math.max(0,Math.min(1,t));a=cc(a);b=cc(b);return a.map((v,i)=>v+(b[i]-v)*t)};
 const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
 hill(-6000,-2150,-5600,5600,150,300,(x,z)=>-4+sm(-2200,-4100,x)*(180+980*Math.pow(ridg(x/1500+3,z/1500+7),1.5)*1.25)+sm(-2200,-2600,x)*70*fbm(x/260,z/260),(x,y,z,n)=>{const k=fbm(x/180,z/180);const g=mix('#5d8a3c','#2f5a34',k*1.6-.2+y/1500);return n<.72?mix('#7c6d58','#4a6040',k):g});
 const bump=(cx,cz,r,h,sd)=>hill(cx-r*1.3,cx+r*1.3,cz-r*1.3,cz+r*1.3,64,64,(x,z)=>{const d=Math.hypot(x-cx,z-cz)/r+(fbm(x/140+sd,z/140,4)-.45)*.5;return -5+h*Math.pow(Math.max(0,1-d*d),.9)*(.62+.6*ridg(x/170+sd,z/170))},(x,y,z,n)=>{const k=fbm(x/60,z/60);return n<.74?mix('#a08064','#7d6a55',k*1.4):mix('#6d8c40','#3f6a34',k*1.5)});
 bump(-1850,820,460,250,1);bump(-1560,180,170,75,4);bump(-1600,1500,300,130,8);
 hill(3600,6500,-5600,5600,40,140,(x,z)=>-4+sm(3600,4900,x)*420*Math.pow(ridg(x/1300+11,z/1300),1.4),()=>cc('#5b7a55'));
 // ----- vehicles
 const V=(b,extra=[])=>{const g=new THREE.Group(),m=new THREE.Mesh(b.geo(),lam());g.add(m);extra.forEach(e=>g.add(e));const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,8,32,32,32);gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);const s=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));s.position.y=.12;g.add(s);g.sh=s;scene.add(g);return g};
 const wheel=(b,x,z,r,w=.35)=>{const n=12,col=cc('#17181b'),hub=cc('#83878d');for(let i=0;i<n;i++){const a=i/n*6.283,c=(i+1)/n*6.283,p=(t,o,q=r)=>[x+o,r+Math.cos(t)*q,z+Math.sin(t)*q];for(const o of[-w/2,w/2]){b.tri([x+o,r,z],p(a,o),p(c,o),col);b.tri([x+o,r,z],p(c,o),p(a,o),col);const e=o+Math.sign(o)*.02;b.tri([x+e,r,z],p(a,e,r*.5),p(c,e,r*.5),hub);b.tri([x+e,r,z],p(c,e,r*.5),p(a,e,r*.5),hub)}b.quad(p(a,-w/2),p(c,-w/2),p(c,w/2),p(a,w/2),col);b.quad(p(a,w/2),p(c,w/2),p(c,-w/2),p(a,-w/2),col)}};
 // front = +z
 {const b=new B(),W_='#eef0ee',BL='#1f66b4',GR='#b9bdbf';
  // body shell: cross-section with rounded roof, run along the length
  const cs=[[-1.29,.62],[-1.3,2.72],[-1.24,2.98],[-1.05,3.16],[-.6,3.27],[0,3.3],[.6,3.27],[1.05,3.16],[1.24,2.98],[1.3,2.72],[1.29,.62]];for(let i=0;i<cs.length-1;i++){const[p,q]=[cs[i],cs[i+1]],roof=i>0&&i<9;b.quad([p[0],p[1],-5.45],[p[0],p[1],5.4],[q[0],q[1],5.4],[q[0],q[1],-5.45],roof?GR:W_)}
  for(const[z,s]of[[5.38,1],[-5.45,-1]])for(let i=1;i<cs.length-1;i++){const A=[cs[0][0],cs[0][1],z],P=[cs[i][0],cs[i][1],z],Q=[cs[i+1][0],cs[i+1][1],z];s>0?b.tri(A,Q,P,cc(W_)):b.tri(A,P,Q,cc(W_))}
  b.box(0,.45,-.1,2.5,.2,10.6,0,'#20242a');b.box(0,.62,-5.47,2.58,.62,.06,0,BL);b.box(0,1.62,-5.47,2.58,.42,.06,0,'#2a86d6');b.box(0,2.05,-5.47,2.1,.72,.07,0,'#26343c');for(const s of[-1,1]){b.box(s*1.05,1.3,-5.5,.24,.26,.06,0,'#d1281f');b.box(s*1.05,1.02,-5.5,.24,.2,.06,0,'#ff8a1f')}b.box(0,.42,-5.5,2.5,.16,.14,0,'#8d9296');
  // roof carrier, ladder, mirrors
  for(const s of[-1,1])b.box(s*.8,3.5,-1.2,.05,.05,7,0,'#8d9296');for(let i=0;i<9;i++)b.box(0,3.42,-4.6+i*.85,1.65,.05,.05,0,'#8d9296');for(let i=0;i<5;i++)for(const s of[-1,1])b.box(s*.8,3.2,-4.6+i*1.7,.05,.32,.05,0,'#8d9296');
  for(const s of[-1,1]){b.box(s*1.5,2.6,5.45,.42,.05,.05,0,'#17181b');b.box(s*1.68,2.05,5.45,.2,.56,.1,0,'#17181b');wheel(b,s*1.16,3.68,.5,.34);wheel(b,s*1.16,-2.55,.5,.34)}
  const T=(u,al)=>{const t=new THREE.Texture(out.im[u]);t.needsUpdate=true;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=16;return new THREE.MeshLambertMaterial({map:t,alphaTest:al?.5:0,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.16})};
  const fg=new THREE.PlaneGeometry(2.66,2.98,24,1),fp=fg.attributes.position;for(let i=0;i<fp.count;i++){const k=Math.abs(fp.getX(i))/1.33;fp.setZ(i,-.16*k*k*k*k)}fg.computeVertexNormals();const F=new THREE.Mesh(fg,T('front',1));F.position.set(0,1.86,5.58);
  const sg=()=>new THREE.PlaneGeometry(10.86,2.36),SR=new THREE.Mesh(sg(),T('side')),SL=new THREE.Mesh(sg(),T('side'));SR.geometry.attributes.uv.array.forEach((_,i,a)=>{if(i%2==0)a[i]=1-a[i]});SR.position.set(1.315,1.72,-.02);SR.rotation.y=Math.PI/2;SL.position.set(-1.315,1.72,-.02);SL.rotation.y=-Math.PI/2;
  out.bus=V(b,[F,SR,SL]);out.bus.sh.scale.set(5,1,14)}
 const auto=()=>{const b=new B(),Y='#f4b400',K='#17181b';const arc=(cz,cy,r,a0,a1,n=6)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return[cz+Math.cos(a)*r,cy+Math.sin(a)*r]});
  // rear body, floor, front cowl
  b.prof([[-1.28,.34],...arc(-1.14,.86,.2,Math.PI,Math.PI/2),[-.42,1.06],[-.36,.9],[-.34,.42],[.62,.38],[.62,.3],[-1.2,.3]],1.3,Y);
  b.prof([[.5,.3],[.52,1.02],[.66,1.12],...arc(.72,.72,.4,1.35,-.35,7),[1.08,.42],[.9,.3]],1.02,Y);b.prof([[.52,1.02],[.66,1.12],[.72,1.13],[.6,1.0]],1.06,K);
  // wheel arches
  for(const q of[-1,1])b.prof([...arc(-.86,.28,.4,0,Math.PI,8)],.06,K,q*.66);b.prof([...arc(1.08,.28,.36,-.1,Math.PI+.1,9),...arc(1.08,.28,.3,Math.PI+.1,-.1,9)],.26,Y);
  // canvas hood: black sides and back, yellow roof
  b.prof([[-1.34,1.02],[-1.36,1.5],...arc(-1.16,1.52,.2,Math.PI,Math.PI/2,4),[.36,1.76],...arc(.38,1.66,.1,Math.PI/2,-.2,3),[.4,1.6],[-1.2,1.6],[-1.24,1.02]],1.36,Y);
  for(const q of[-1,1]){b.prof([[-1.3,1.02],[-1.3,1.6],[-.72,1.6],[-.86,1.3],[-.8,1.02]],.04,K,q*.65);b.box(q*.64,1.02,-.4,.05,.6,.05,0,K);b.box(q*.52,1.05,.56,.06,.62,.06,.0,K);b.cyl(q*.66,1.2,.6,.02,.02,.2,4,K);b.ball(q*.72,1.42,.6,.09,.06,.03,K,5);b.ball(q*.42,.92,1.02,.07,.07,.05,'#ff8a1f',5)}
  b.box(0,1.08,-1.31,.9,.42,.03,0,'#9fb7c0');b.box(0,1.6,.52,1.12,.09,.08,0,K);b.box(0,1.12,.6,1.0,.5,.03,0,'#b9d9e2');b.box(.15,1.12,.63,.03,.4,.02,.0,K);
  // lamp, bumper, plate, tail lamps
  b.cyl(0,.6,1.0,0,0,.01,3,K);b.ball(0,.82,1.1,.15,.15,.1,'#e8ecf0',7);b.ball(0,.82,1.15,.12,.12,.09,'#fff8d8',7);b.box(0,.62,1.14,.44,.11,.03,0,'#f6f1d2');b.box(0,.36,-1.3,1.2,.07,.07,0,'#c9ccd2');b.box(0,.62,-1.3,.5,.12,.03,0,'#f6f1d2');for(const q of[-1,1])b.box(q*.5,.72,-1.3,.12,.18,.03,0,'#d1281f');
  // seats, driver
  b.box(0,.42,-.75,1.16,.34,.5,0,'#6d1f1a');b.box(0,.76,-1.0,1.16,.5,.12,.0,'#7a2620');b.box(0,.42,.0,.7,.36,.34,0,'#2a2a2e');
  b.box(0,.78,.02,.42,.52,.26,0,'#b08a55',.85);b.ball(0,1.46,.04,.12,.15,.13,'#8a563a',7);b.ball(0,1.53,.01,.13,.11,.14,'#16110f',7);for(const q of[-1,1]){b.box(q*.24,1.0,.2,.1,.1,.42,q*.2,'#b08a55');b.box(q*.12,.5,.3,.14,.14,.5,0,'#3a3a42')}b.box(0,1.06,.46,.7,.04,.04,0,K);
  wheel(b,.6,-.86,.27,.13);wheel(b,-.6,-.86,.27,.13);wheel(b,0,1.08,.27,.12);const g=V(b);g.children[0].material.side=THREE.DoubleSide;g.sh.scale.set(2.5,1,4);return g};
 out.auto=auto();out.auto2=auto();out.auto3=auto();
 {const b=new B();b.box(0,.45,-.6,2,1.9,3.8,0,'#ffffff');b.box(0,.45,1.85,1.95,.95,1.3,0,'#ffffff',.94);b.box(0,1.35,1.5,1.85,.9,1.1,0,'#28404f',.82);b.box(0,2.35,-.6,1.95,.15,3.7,0,'#f1f4f7');b.box(0,.95,-.6,2.04,.32,3.84,0,'#d9281e');for(const s of[-1,1]){wheel(b,s*.88,1.6,.38);wheel(b,s*.88,-1.5,.38);b.box(s*.7,.75,2.52,.35,.25,.06,0,'#fff6c8')}
  const t=(r,x)=>{const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,256,128);g.fillStyle='#d9281e';g.font='900 110px RB';g.textAlign='center';g.textBaseline='middle';g.fillText('108',128,70);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.85),new THREE.MeshBasicMaterial({map:tx,color:'#dfe4ee'}));m.position.set(x,1.83,-.7);m.rotation.y=r;return m};
  const L1=new THREE.Mesh(new THREE.BoxGeometry(.7,.3,.4),new THREE.MeshBasicMaterial({color:'#f33'})),L2=new THREE.Mesh(new THREE.BoxGeometry(.7,.3,.4),new THREE.MeshBasicMaterial({color:'#36f'}));L1.position.set(-.45,2.62,.7);L2.position.set(.45,2.62,.7);out.amb=V(b,[t(Math.PI/2,1.03),t(-Math.PI/2,-1.03),L1,L2]);out.amb.L1=L1;out.amb.L2=L2;out.amb.sh.scale.set(3.6,1,6.5)}
 // glow sprites
 const gc=document.createElement('canvas');gc.width=gc.height=128;{const x=gc.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}
 out.glow=new THREE.CanvasTexture(gc);
 // street lamps + festival bulbs as points
 {const p=[];for(let s=0;s<60;s++){const t=.43+s/60*.2,q=ROAD.sh100.getPointAt(t),d=ROAD.sh100.getTangentAt(t),o=s%2?8:-8;p.push(q.x-d.z*o,7,q.z+d.x*o)}for(let i=0;i<32;i++){const q=ROAD.west.getPointAt(i/32*.4);p.push(q.x,6,q.z+5)}for(let i=0;i<24;i++){const q=ROAD.bank.getPointAt(i/24);p.push(q.x+3,6,q.z+3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));out.lamps=new THREE.PointsMaterial({map:out.glow,color:'#ffc36b',size:16,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0});scene.add(new THREE.Points(g,out.lamps));
  const f=[],col=[];const cs=['#ffcf3f','#ff5a5a','#6affa0','#6ab8ff'];for(const[gx,gy,gz]of out.gop)for(let i=0;i<7;i++)for(let k=0;k<11;k++){const u=k/10,sx=[-1,1][i%2]*(4.4-2.4*u),sz=(i/6-.5)*2*(6-2.6*u);f.push(gx+sx,2+u*(gy-4),gz+sz);col.push(...cc(cs[(i+k)%4]))}
  const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(f,3));h.setAttribute('color',new THREE.Float32BufferAttribute(col,3));out.fest=new THREE.PointsMaterial({map:out.glow,vertexColors:true,size:3.2,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0});scene.add(new THREE.Points(h,out.fest))}
 // birds
 {out.birds=[];const m=new THREE.MeshBasicMaterial({color:'#2a2430',side:THREE.DoubleSide});for(let i=0;i<13;i++){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(18),3));const b=new THREE.Mesh(g,m);b.frustumCulled=false;b.off=[(i%2?-1:1)*Math.ceil(i/2)*7+R()*3,R()*5,Math.ceil(i/2)*7+R()*3,R()*6];scene.add(b);out.birds.push(b)}}
 return out}

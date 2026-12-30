import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {material,GLASS as GL,world,pipeline} from './pamja.js';
const $=i=>document.getElementById(i),PRJ=new URL('durres/',import.meta.url).href;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
/* ---------- tekstet ---------- */
const TX={al:{tabs:['Ecuria','Punimet','Vonesat','Brenda','Para / pas'],cams:['Ballore','Pas','Anash','Lart'],load:'Po ngarkohet shtëpia',prep:'Para rifillimit',week:'Java',done:'E bërë',plan:'Sipas planit',nothing:'Ditë pa punë',end:'Shtëpia gati',
 of:(a,b)=>`${a} nga ${b} procese të mbaruara`,resume:d=>`Punimet rifillojnë më ${d}`,at:'Tani në punë',late:n=>`${n} procese me vonesë`,ok:'Asgjë nuk është me vonesë.',fin:'Mbarimi sipas planit',dl:'Afati',res:'Rezerva',left:'Kanë mbetur',days:n=>`${n} ditë`,proc:n=>`${n} procese`,upd:'Përditësuar më',
 f:['Të gjitha','Të bëra','Në punë','Të mbetura'],wd:n=>n==1?'1 ditë pune':`${n} ditë pune`,st:{done:'E mbaruar',act:'Në punë',late:'Me vonesë',todo:'Pa filluar'},pd:'E mbaruar para 4 janarit',none:'Asnjë proces këtu.',
 sim:'Ndiz një vonesë dhe shiko si lëviz data e fundit.',ho:'Mbarimi',wdl:'Ditë pune',overD:'Kalon afatin e 31 majit.',inD:'Mbetet brenda afatit të 31 majit.',red:'Me të kuqe: punimet që shtyhen.',
 roof:'Çatia',fl:['Kati 0','Kati 1','Kati 2'],xr:'Shiko brenda mureve',fu:'Mobiliet',sts:'Ngjyrat sipas statusit',inst:'Instalimet',ex:'Skelat',key:['Tubat e shkarkimit','Uji i ftohtë','Uji i ngrohtë','Elektrika','Kondicionimi'],sk:['E bërë','Në punë','Me vonesë','E mbetur'],before:'Para',after:'Pas',baT:'Shtëpia para dhe pas punimeve',baS:'Tërhiq vijën mbi pamje. Rrotullo shtëpinë për ta krahasuar nga çdo anë.',ref:'Modeli është ndërtuar nga vizatimet. Rrugët e tubave dhe kabllove janë skematike, për pozicionin e saktë vlejnë fotot me metër.'},
en:{tabs:['Progress','Works','Delays','Inside','Before / after'],cams:['Front','Rear','Side','Top'],load:'Loading the house',prep:'Before the restart',week:'Week',done:'Done',plan:'As planned',nothing:'No work these days',end:'House ready',
 of:(a,b)=>`${a} of ${b} steps finished`,resume:d=>`Works restart on ${d}`,at:'In progress now',late:n=>`${n} steps are late`,ok:'Nothing is late.',fin:'Planned finish',dl:'Deadline',res:'Margin',left:'Remaining',days:n=>`${n} days`,proc:n=>`${n} steps`,upd:'Updated',
 f:['All','Done','In progress','Remaining'],wd:n=>n==1?'1 working day':`${n} working days`,st:{done:'Finished',act:'In progress',late:'Late',todo:'Not started'},pd:'Finished before 4 January',none:'No steps here.',
 sim:'Switch on a delay and watch the finish date move.',ho:'Finish',wdl:'Working days',overD:'Past the 31 May deadline.',inD:'Still within the 31 May deadline.',red:'In red: works that get pushed back.',
 roof:'Roof',fl:['Floor 0','Floor 1','Floor 2'],xr:'Look inside the walls',fu:'Furniture',sts:'Colours by status',inst:'Services',ex:'Scaffolding',key:['Drains','Cold water','Hot water','Electrical','Air conditioning'],sk:['Done','In progress','Late','Remaining'],before:'Before',after:'After',baT:'The house before and after the works',baS:'Drag the line across the view. Rotate the house to compare every side.',ref:'The model is built from the drawings. Pipe and cable routes are schematic; the measured site photos give exact positions.'}};
let L='al';try{L=localStorage.getItem('gjuha')||'al'}catch{}
/* ---------- datat dhe grafiku ---------- */
const DAY=864e5,num=s=>Date.UTC(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10))/DAY;
const MO={al:['janar','shkurt','mars','prill','maj','qershor','korrik','gusht','shtator','tetor','nëntor','dhjetor'],en:['January','February','March','April','May','June','July','August','September','October','November','December']};
const fd=(n,y)=>{const d=new Date(n*DAY);return`${d.getUTCDate()} ${MO[L][d.getUTCMonth()]}${y?' '+d.getUTCFullYear():''}`};
let P,T,ID={},H,D0,F0,DL;
const work=n=>new Date(n*DAY).getUTCDay()!==0&&!H.has(n);
function wd(d,n){const s=n>0?1:-1;while(n){d+=s;if(work(d))n-=s}return d}
function sim(extra={},useFact=true){const st={},en={};
 const go=i=>{if(i in st)return;const t=ID[i],fk=useFact&&P.fakt[i]||{},ds=t.d+(extra[i]||0);let c=[];
  for(const x of t.dep){if(x==='@S')c.push(wd(D0-1,1));else if(x==='@F')c.push(wd(F0-1,1+(extra['@F']||0)));
   else if(typeof x==='string'){go(x);c.push(wd(en[x],1))}
   else if(x.l){go(x.l);c.push(wd(st[x.l],x.n))}
   else{go(x.k);const k=ID[x.k].d+(extra[x.k]||0);c.push(wd(st[x.k],Math.ceil(k/3)));c.push(wd(en[x.k],1-(ds-Math.ceil(ds/3))))}}
  st[i]=fk.nis?num(fk.nis):Math.max(...c);en[i]=fk.mbaron?num(fk.mbaron):wd(st[i]-1,ds)};
 T.forEach(t=>go(t.id));return{st,en,end:Math.max(...Object.values(en))}}
const today=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY};
/* ---------- gjendja ---------- */
const S={tab:0,t:0,play:false,filter:0,fl:[1,1,1,1],x:false,fu:true,sc:true,col:false,del:{},focus:null,cut:.5};
let base,cur,PRE,END,NOW,idx={};
const isPre=i=>i[0]==='z';
function status(id){if(isPre(id))return'done';const k=P.fakt[id]||{};if(k.mbaron||k.pct>=100)return'done';const n=today();if(base.en[id]<n)return'late';if(k.nis||k.pct>0)return'act';return base.st[id]<=n?'act':'todo'}
/* ---------- skena ---------- */
const cv=$('cv'),MOB=matchMedia('(pointer:coarse)').matches,R=new THREE.WebGLRenderer({canvas:cv,antialias:false,alpha:true,powerPreference:'high-performance'}),PR=Math.min(devicePixelRatio,MOB?1.75:2);R.autoClear=false;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,1,220),oc=new OrbitControls(cam,cv);oc.enableDamping=true;oc.dampingFactor=.08;oc.maxPolarAngle=1.52;oc.minDistance=4;oc.maxDistance=75;
const W3=world(R,scene,MOB),PL=pipeline(R,scene,cam,W3,MOB);
const N=90,U={uT:{value:0},uA:{value:new Float32Array(N)},uD:{value:new Float32Array(N).fill(1)},uC:{value:Array.from({length:N},()=>new THREE.Vector4())},uCol:{value:0},uFoc:{value:-9}};
const VH=`attribute vec4 aK;uniform float uT,uA[${N}],uD[${N}],uFoc;uniform vec4 uC[${N}];varying vec4 vC;varying float vF;
float ta(float i){return i<0.?-1e6:uA[int(i)]+uD[int(i)]*aK.z*.94;}`;
const VB=(ghost)=>`#include <begin_vertex>
{float a=ta(aK.x),r=aK.y<0.?1e6:ta(aK.y);float w=aK.x<0.?1.:max(.25,min(1.2,uD[int(aK.x)]*.08));
float k=${ghost?'(uT<a&&aK.y<0.)?1.:0.':'(uT>=a&&uT<r)?smoothstep(a-.001,a+w,uT):0.'};
if(k<=0.)transformed=vec3(0.);else transformed.y=mix(aK.w,transformed.y,max(k,.02));
vC=aK.x<0.?vec4(0.):uC[int(aK.x)];vF=abs(aK.x-uFoc)<.5?1.:0.;}`;
function patch(m,ghost){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=VH+'\n'+s.vertexShader.replace('#include <begin_vertex>',VB(ghost));
 if(!m.isMeshDepthMaterial&&!ghost)s.fragmentShader='varying vec4 vC;varying float vF;uniform float uCol;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vC.rgb,vC.a*uCol);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.91,.55,0.),vF*.75);')};m.customProgramCacheKey=()=>(ghost?'g':'n')+m.type;return m}
const XR=new Set(['gips','finish','screed','ceil','ext','lesh','shell','furn','win']),mats={};
function mat(m,l){const k=m+'|'+l;if(mats[k])return mats[k];const q=material(m);q.userData={op:q.opacity,l};return mats[k]=patch(q)}
const gm=patch(new THREE.MeshBasicMaterial({color:'#8d99a3',transparent:true,opacity:.07,depthWrite:false}),true),dm=patch(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}));
const groups=[];/* {mesh,ghost,f,l} */
function build(M){const bk=new Map();
 for(const it of M){const[m,a,r,f,o,l,ty]=it,k=[m,f,l].join('|');let b=bk.get(k);if(!b)bk.set(k,b={m,f,l,p:[],n:[],k:[],i:[],u:[]});
  const fr=(Math.max(0,Math.min(2,f))+o)/3,ai=a?idx[a]:-1,ri=r?idx[r]:-1,s=.01;
  const quad=(v,n,y0)=>{const c=b.p.length/3;const ny=Math.abs(n[1])>.95,h=ny?1:Math.hypot(n[0],n[2]),tx=ny?1:n[2]/h,tz=ny?0:-n[0]/h;for(const q of v){b.p.push(...q);b.n.push(...n);b.k.push(ai,ri,fr,y0);const wd=b.m==='dru'||b.m==='dru2'||b.m==='dera',U0=q[0]*tx+q[2]*tz,V0=ny?q[2]:q[0]*(n[1]*tz)+q[1]*(n[2]*tx-n[0]*tz)-q[2]*(n[1]*tx);b.u.push(wd&&ny?V0:U0,wd&&ny?U0:V0)}for(let i=1;i<v.length-1;i++)b.i.push(c,c+i,c+i+1)};
  if(ty==='b'){const[x0,y0,z0,x1,y1,z1]=it.slice(7).map(v=>v*s),X=[x0-6.55,x1-6.55],Y=[z0,z1],Z=[-(y1)+3.6,-(y0)+3.6],[A,B]=X,[C,D]=Y,[E,F]=Z;
   quad([[A,C,F],[B,C,F],[B,D,F],[A,D,F]],[0,0,1],C);quad([[B,C,E],[A,C,E],[A,D,E],[B,D,E]],[0,0,-1],C);quad([[B,C,F],[B,C,E],[B,D,E],[B,D,F]],[1,0,0],C);quad([[A,C,E],[A,C,F],[A,D,F],[A,D,E]],[-1,0,0],C);quad([[A,D,F],[B,D,F],[B,D,E],[A,D,E]],[0,1,0],C);quad([[A,C,E],[B,C,E],[B,C,F],[A,C,F]],[0,-1,0],C)}
  else if(ty==='t'){const q=it[7];for(let i=0;i<q.length;i+=9){let v=[0,3,6].map(o=>[q[i+o]*s-6.55,q[i+o+2]*s,-q[i+o+1]*s+3.6]);const u=new THREE.Vector3(...v[1]).sub(new THREE.Vector3(...v[0])),z=new THREE.Vector3(...v[2]).sub(new THREE.Vector3(...v[0]));let n=u.cross(z).normalize();if(n.y<0){v.reverse();n.negate()}quad(v,n.toArray(),v[0][1])}}
  else{const c0=it[7]*s,c1=it[8]*s,pt=[];for(let i=0;i<it[9].length;i+=2)pt.push(new THREE.Vector2(it[9][i]*s,it[9][i+1]*s));if(THREE.ShapeUtils.area(pt)<0)pt.reverse();
   const w=(q,c)=>ty==='x'?[c-6.55,q.y,-q.x+3.6]:[q.x-6.55,q.y,-c+3.6],y0=Math.min(...pt.map(q=>q.y)),nx=ty==='x'?[1,0,0]:[0,0,-1],tri=THREE.ShapeUtils.triangulateShape(pt,[]);
   for(const t of tri){const a=t.map(i=>w(pt[i],c1)),d=t.map(i=>w(pt[i],c0));const out=ty==='x';quad(out?a:a.slice().reverse(),nx,y0);quad(out?d.slice().reverse():d,nx.map(v=>-v),y0)}
   pt.forEach((q,i)=>{const e=pt[(i+1)%pt.length],dx=e.x-q.x,dy=e.y-q.y,ln=Math.hypot(dx,dy)||1,n=ty==='x'?[0,-dx/ln,-dy/ln]:[dy/ln,-dx/ln,0];let v=[w(q,c0),w(e,c0),w(e,c1),w(q,c1)];
    const u=new THREE.Vector3(...v[1]).sub(new THREE.Vector3(...v[0])),z=new THREE.Vector3(...v[2]).sub(new THREE.Vector3(...v[0]));if(u.cross(z).dot(new THREE.Vector3(...n))<0)v.reverse();quad(v,n,y0)})}}
 for(const b of bk.values()){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));g.setAttribute('aK',new THREE.Float32BufferAttribute(b.k,4));g.setIndex(b.i);
  const me=new THREE.Mesh(g,mat(b.m,b.l));const tr=!!GL[b.m]&&b.m!=='pasqyre';me.castShadow=!tr&&b.m!=='toka'&&!['pipes','cables','finish','ac'].includes(b.l);me.receiveShadow=!tr;me.customDepthMaterial=dm;me.renderOrder=tr?2:0;me.frustumCulled=false;scene.add(me);
  let gh=null;if(['ext','furn','win','gips','finish'].includes(b.l)){gh=new THREE.Mesh(g,gm);gh.visible=false;gh.frustumCulled=false;gh.renderOrder=3;scene.add(gh)}groups.push({me,gh,f:b.f,l:b.l,cs:me.castShadow})}}
function apply(){const top=S.fl.slice(0,4),xr=S.x,delay=S.tab===2,stat=S.col||delay;
 for(const g of groups){let v=true;if(g.f>=0)v=!!top[g.f];else if(g.l==='xham')v=top[1]&&top[2];
  if(g.l==='ceil')v=v&&!!top[g.f+1]&&!xr;if(g.l==='furn')v=v&&S.fu&&!xr;if(g.l==='scaf')v=v&&S.sc&&!xr;if((g.l==='roof'||g.l==='site')&&xr)v=false;
  g.me.visible=v;g.me.castShadow=g.cs&&!(xr&&XR.has(g.l));if(g.gh)g.gh.visible=v&&S.col&&!xr&&S.tab!==4}
 for(const m of Object.values(mats)){const x=xr&&XR.has(m.userData.l);m.transparent=x||m.userData.op<1;m.opacity=x?(m.userData.l==='shell'?.12:.04):m.userData.op;m.depthWrite=m.opacity===1;m.needsUpdate=true}
 W3.green.visible=W3.lawn.visible=!xr;U.uCol.value=stat?.8:0;const C={done:[.32,.58,.45],act:[.95,.68,.05],late:[.86,.24,.14],todo:[.8,.8,.78]};
 for(const i in idx){const c=U.uC.value[idx[i]];if(delay){const m=!isPre(i)&&cur.st[i]>base.st[i];c.set(...C.late,m?1:0)}else c.set(...C[S.t>NOW+.5?(cur.en[i]+1<=S.t||isPre(i)?'done':cur.st[i]<=S.t?'act':'todo'):status(i)],1)}
 U.uFoc.value=S.focus&&idx[S.focus]!==undefined?idx[S.focus]:-9;sh=true;dirty=true}
function times(){for(const i in idx){const k=idx[i];if(isPre(i)){U.uA.value[k]=PRE+(+i[1]-1)*7;U.uD.value[k]=6.5}else{U.uA.value[k]=cur.st[i];U.uD.value[k]=cur.en[i]-cur.st[i]+1}}}
let dirty=true,sh=true,W=0,Hh=0,fly=null;
function size(){const r=$('stage').getBoundingClientRect();if(r.width===W&&r.height===Hh)return;W=r.width;Hh=r.height;R.setPixelRatio(PR);R.setSize(W,Hh,false);PL.size(Math.round(W*PR),Math.round(Hh*PR));cam.aspect=W/Hh;cam.updateProjectionMatrix();dirty=true;place()}
const view={front:[[-.42,.3,1],[0,4.6,0]],back:[[.45,.3,-1],[0,4.6,0]],side:[[-1,.22,.18],[0,4.6,0]],top:[[-.25,1.5,.55],[0,3.5,-.5]]};
function go(v,ms=900,dist){const[d,t]=view[v],a=new THREE.Vector3(...d).normalize(),k=(dist||35)*Math.max(1,1.2/cam.aspect);const p=a.multiplyScalar(k).add(new THREE.Vector3(...t)),q=new THREE.Vector3(...t);if(matchMedia('(prefers-reduced-motion:reduce)').matches)ms=0;if(!ms){cam.position.copy(p);oc.target.copy(q);oc.update();dirty=true;return}fly={p0:cam.position.clone(),q0:oc.target.clone(),p,q,s:performance.now(),ms}}
let last=0;
const draw=(t,w,h)=>{if(S.tab===4){const x=Math.round(w*S.cut);t.scissorTest=true;for(const[s,e,d]of[[0,x,PRE-1],[x,w-x,END+5]]){U.uT.value=d;R.shadowMap.needsUpdate=true;W3.amb.shadow.needsUpdate=W3.amb.intensity>0;t.scissor.set(s,0,e,h);R.setRenderTarget(t);R.render(scene,cam)}t.scissorTest=false}else{U.uT.value=S.t;R.render(scene,cam)}};
function loop(n){requestAnimationFrame(loop);const dt=Math.min(.1,(n-last)/1000);last=n;size();
 if(fly){let k=Math.min(1,(n-fly.s)/fly.ms);k=k*k*(3-2*k);cam.position.lerpVectors(fly.p0,fly.p,k);oc.target.lerpVectors(fly.q0,fly.q,k);if(k>=1)fly=null;dirty=true}
 if(S.play){S.t+=dt*(S.t<D0?5:4.2);if(S.t>=END){S.t=END;S.play=false}clock();sh=true;dirty=true}
 if(oc.update())dirty=true;
 if(dirty){dirty=false;PL.live(draw,true);sh=false}else if(!PL.done()&&!document.hidden)PL.step(draw)}
oc.addEventListener('start',()=>fly=null);
/* ---------- prekja e nje pjese ---------- */
let dn=null;cv.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);
cv.addEventListener('pointerup',e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>6||S.tab===4)return;const r=cv.getBoundingClientRect(),rc=new THREE.Raycaster();rc.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);
 const ta=(i,z)=>i<0?-1e6:U.uA.value[i]+U.uD.value[i]*z*.94;let hit=null;
 for(const h of rc.intersectObjects(groups.filter(g=>g.me.visible&&g.me.material.opacity>.3).map(g=>g.me),false)){const k=h.object.geometry.attributes.aK,v=h.face.a,a=k.getX(v),b=k.getY(v),z=k.getZ(v);if(S.t>=ta(a,z)&&S.t<(b<0?1e6:ta(b,z))){hit=a;break}}
 const id=hit===null||hit<0?null:Object.keys(idx).find(i=>idx[i]===hit);focus(id)});
function focus(id){S.focus=id;const t=id&&(ID[id]||P.pre.find(p=>p.id===id));$('tip').hidden=!t;if(t){$('tipn').textContent=t[L];$('tipd').textContent=line(t)}apply()}
$('tipx').onclick=()=>{focus(null);if(S.tab===1)body()};
/* ---------- paneli ---------- */
const X=()=>TX[L],line=t=>isPre(t.id)?`${t.who?t.who[L==='al'?0:1]+' · ':''}${X().pd}`:`${t.who[L==='al'?0:1]} · ${fd(cur.st[t.id])}${cur.en[t.id]!==cur.st[t.id]?' – '+fd(cur.en[t.id]):''} · ${X().wd(t.d+(cur.x?.[t.id]||0))}`;
const all=()=>[...P.pre.slice(1),...T];
const sw=(id,label,on)=>`<button class="sw" role="switch" id="${id}" aria-checked="${!!on}"><span>${esc(label)}</span><i></i></button>`;
function body(){const x=X(),b=$('body');let h='';
 if(S.tab===0){const A=all(),d=A.filter(t=>status(t.id)==='done').length,ac=T.filter(t=>status(t.id)==='act'),lt=T.filter(t=>status(t.id)==='late');
  h=`<p class="big">${x.of(d,A.length)}</p><p class="sub">${NOW<D0?x.resume(fd(D0,1))+'.':ac.length?x.at+': '+ac.map(t=>esc(t[L])).join(', ')+'.':''} ${lt.length?x.late(lt.length)+'.':x.ok}</p>
  <dl><div><dt>${x.fin}</dt><dd>${fd(cur.end)}</dd></div><div><dt>${x.dl}</dt><dd>${fd(DL)}</dd></div><div><dt>${x.res}</dt><dd>${x.days(DL-cur.end)}</dd></div><div><dt>${x.left}</dt><dd>${x.proc(A.length-d)}</dd></div></dl>`+
  [{al:'E bërë para rifillimit',en:'Done before the restart',ids:P.pre.slice(1).map(p=>p.id),pre:1},...P.groups.map((g,i)=>({...g,ids:T.filter(t=>t.g===i).map(t=>t.id)}))].map((g,i)=>{const n=g.ids.length,q=g.ids.filter(i=>status(i)==='done').length,a=g.ids.filter(i=>status(i)==='act').length,s=g.pre?'':fd(Math.min(...g.ids.map(i=>cur.st[i])))+' – '+fd(Math.max(...g.ids.map(i=>cur.en[i])));return`<button class="g" data-g="${i}"><span>${esc(g[L])}</span><span>${s||x.done}</span><i><b style="width:${q/n*100}%"></b><b style="width:${a/n*100}%"></b></i></button>`}).join('')+sw('col',x.sts,S.col)+(S.col?key():'')+`<p class="note">${x.upd} ${fd(num(P.perditesuar),1)}.</p>`}
 if(S.tab===1){const f=S.filter,ok=t=>{const s=status(t.id);return f===0||f===1&&s==='done'||f===2&&(s==='act'||s==='late')||f===3&&s==='todo'};
  h=`<div class="chips">${x.f.map((n,i)=>`<button data-f="${i}" aria-pressed="${f===i}">${n} ${[all().length,all().filter(t=>status(t.id)==='done').length,all().filter(t=>['act','late'].includes(status(t.id))).length,all().filter(t=>status(t.id)==='todo').length][i]}</button>`).join('')}</div>`;let any=0;
  for(const g of[{al:'E bërë para rifillimit',en:'Done before the restart',l:P.pre.slice(1)},...P.groups.map((g,i)=>({...g,l:T.filter(t=>t.g===i)}))]){const l=g.l.filter(ok);if(!l.length)continue;any=1;h+=`<h2>${esc(g[L])}</h2>`+l.map(t=>`<button class="t ${status(t.id)}" data-t="${t.id}" aria-current="${S.focus===t.id}"><span>${esc(t[L])}</span><small>${esc(line(t))}</small></button>`).join('')}
  if(!any)h+=`<p class="sub">${x.none}</p>`}
 if(S.tab===2){let n=0,d=base.end;while(d<cur.end){d++;if(work(d))n++}h=`<div class="res ${n?'bad':''}"><div><small>${x.ho}</small><strong>${fd(cur.end,1)}</strong></div><div><small>${x.wdl}</small><strong>${n?'+'+n:0}</strong></div></div><p class="sub">${n||Object.keys(S.del).length?(cur.end>DL?x.overD:x.inD)+' '+x.red:x.sim}</p>`+P.delays.map((q,i)=>sw('d'+i,q[L],S.del[i])).join('')}
 if(S.tab===3){h=[[3,x.roof],[2,x.fl[2]],[1,x.fl[1]],[0,x.fl[0]]].map(([i,n])=>sw('l'+i,n,S.fl[i])).join('')+sw('fu',x.fu,S.fu)+sw('sc',x.ex,S.sc)+sw('xr',x.xr,S.x)+(S.x?`<div class="key">${x.key.map((k,i)=>`<span style="--c:${['#7d8489','#2f79d1','#d8432f','#f07b1d','#b3622c'][i]}">${k}</span>`).join('')}</div><p class="note">${x.ref}</p>`:'')}
 if(S.tab===4)h=`<p class="big">${x.baT}</p><p class="sub">${x.baS}</p>`;
 b.innerHTML=h}
const key=()=>`<div class="key">${X().sk.map((k,i)=>`<span style="--c:${['#52947a','#f2ad0d','#db3d24','#cfd3d5'][i]}">${k}</span>`).join('')}</div>`;
function clock(){const x=X(),t=S.t,d=Math.floor(t+1e-6);$('rng').value=t;$('rng').style.setProperty('--p',(t-PRE+7)/(END-PRE+7)*100+'%');let w,n,dd,s;
 if(t<D0){const k=Math.max(0,Math.min(4,Math.floor((t-PRE)/7)+1));w=x.prep;n=t>=NOWT&&NOW<D0?x.resume(fd(D0,1)):P.pre[k][L];dd='';s=x.done}
 else{const a=T.filter(q=>cur.st[q.id]<=d&&cur.en[q.id]>=d&&q.g>0);w=t>=cur.end+1?x.end:`${x.week} ${Math.floor((d-D0)/7)+1}`;n=t>=cur.end+1?'':a.length?a.map(q=>q[L]).slice(0,3).join(' · '):x.nothing;dd=fd(Math.min(d,cur.end));s=d<=NOW?x.done:x.plan}
 $('wk').textContent=w;$('now').textContent=n;$('dt').innerHTML=dd+`<small>${s}</small>`;const p=S.play?'<svg width="18" height="18" fill="currentColor"><path d="M3 2h4v14H3zM11 2h4v14h-4z"/></svg>':'<svg width="18" height="18" fill="currentColor"><path d="M4 1.5v15l12-7.5z"/></svg>';if($('play').dataset.p!==''+S.play){$('play').dataset.p=S.play;$('play').innerHTML=p;$('play').setAttribute('aria-label',S.play?'Pauzë':'Luaj')}}
function chrome(){const x=X();document.documentElement.lang=L==='al'?'sq':'en';$('lang').textContent=L==='al'?'EN':'AL';$('ttl').textContent=P[L];$('tabs').innerHTML=x.tabs.map((n,i)=>`<button role="tab" data-i="${i}" aria-selected="${S.tab===i}">${n}</button>`).join('');[...$('cams').children].forEach((b,i)=>b.textContent=x.cams[i]);$('c0').textContent=x.before;$('c1').textContent=x.after;
 const M=[D0,...[2,3,4,5].map(m=>num(`2027-0${m}-01`))];$('ph').innerHTML=M.map(m=>`<button data-m="${m}" style="left:${(m-PRE+7)/(END-PRE+7)*100}%">${MO[L][new Date(m*DAY).getUTCMonth()]}</button>`).join('')}
const redo=()=>{chrome();body();clock();place()};
function place(){const o=S.tab===4;for(const i of['split','c0','c1'])$(i).hidden=!o;$('time').hidden=o||S.tab===2;$('split').style.left=S.cut*100+'%';$('split').setAttribute('aria-valuenow',Math.round(S.cut*100))}
function setT(t){S.t=Math.max(PRE-7,Math.min(END,t));clock();if(S.col)apply();sh=true;dirty=true}
function resim(){const ex={};for(const i in S.del){const q=P.delays[i];ex[q.id]=q.n}cur=sim(ex);cur.x=ex;END=cur.end+3;$('rng').max=END;times()}
$('tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;const o=S.tab;S.tab=+b.dataset.i;S.play=false;if(o===2&&S.tab!==2){S.del={};resim()}focus(null);
 if(S.tab===2)setT(END);if(o===2&&S.tab!==2)setT(NOWT);if(S.tab===4||S.tab===2||S.tab===0){if(!S.fl.every(Boolean)||S.x||S.tab===4)go('front');S.fl=[1,1,1,1];S.x=false}else if(S.tab===3&&S.fl[3]){S.fl[3]=0;go('top',900,32)}$('body').scrollTop=0;redo();apply()};
$('lang').onclick=()=>{L=L==='al'?'en':'al';try{localStorage.setItem('gjuha',L)}catch{}redo();if(S.focus)focus(S.focus)};
$('cams').onclick=e=>{const b=e.target.closest('button');if(b)go(b.dataset.c)};
$('play').onclick=()=>{S.play=!S.play;if(S.play&&S.t>=END-.5)S.t=PRE-7;clock();if(!S.play&&S.col)apply()};
$('rng').oninput=e=>{S.play=false;setT(+e.target.value)};
$('ph').onclick=e=>{const b=e.target.closest('button');if(b){S.play=false;setT(+b.dataset.m)}};
$('body').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.g!==undefined){const i=+d.g;S.play=false;setT(i?Math.max(...T.filter(t=>t.g===i-1).map(t=>cur.en[t.id]))+1:D0-.1);return}
 if(d.f!==undefined){S.filter=+d.f;body();return}
 if(d.t){S.play=false;const i=d.t;setT(isPre(i)?PRE+(+i[1])*7-.1:cur.en[i]+1);const inn=/^[cdef]|^b2|^z[124]/.test(i);S.fl=[1,1,1,inn?0:1];S.x=/^(c[2-6]|z[23])$/.test(i);go(inn?'top':i==='z3'||i==='g5'?'back':'front',900,inn?32:0);focus(i);body();return}
 const i=b.id;if(i==='col'){S.col=!S.col}else if(i[0]==='d'){const k=i.slice(1);S.del[k]?delete S.del[k]:S.del[k]=1;resim();S.t=END;clock()}else if(i==='fu')S.fu=!S.fu;else if(i==='sc')S.sc=!S.sc;else if(i==='xr'){S.x=!S.x}
 else if(i[0]==='l'){const k=+i[1],v=S.fl[k]?0:1;S.fl[k]=v;if(!v)for(let j=k+1;j<4;j++)S.fl[j]=0;else for(let j=0;j<k;j++)S.fl[j]=1;if(!v&&k)go('top',900,k===3?32:30)}
 body();$(i)?.focus({preventScroll:true});apply()};
{const sp=$('split'),mv=x=>{const r=$('stage').getBoundingClientRect();S.cut=Math.max(.04,Math.min(.96,(x-r.left)/r.width));place();dirty=true};sp.onpointerdown=e=>{sp.setPointerCapture(e.pointerId);sp.onpointermove=q=>mv(q.clientX)};sp.onpointerup=()=>sp.onpointermove=null;sp.onkeydown=e=>{const d={ArrowLeft:-.04,ArrowRight:.04}[e.key];if(d){S.cut=Math.max(.04,Math.min(.96,S.cut+d));place();dirty=true}}}
/* ---------- nisja ---------- */
let NOWT;
async function get(u,cb){const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);const rd=r.body.getReader(),c=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;c.push(value);n+=value.length;cb&&cb(n)}return JSON.parse(await new Blob(c).text())}
async function zip(l,cb){let n=0;const b=await Promise.all(l.map(async f=>{const r=await fetch(PRJ+f);if(!r.ok)throw Error(f);const q=await r.blob();cb(100*++n/l.length);return q}));return JSON.parse(await new Response(new Blob(b).stream().pipeThrough(new DecompressionStream('gzip'))).text())}
try{P=await get(PRJ+'projekt.json');T=P.tasks;T.forEach(t=>ID[t.id]=t);H=new Set(P.holidays.map(num));D0=num(P.start);F0=num(P.facade);DL=num(P.deadline);all().forEach((t,i)=>idx[t.id]=i);PRE=D0-28;
 base=sim({},false);resim();$('rng').min=PRE-7;$('rng').max=END;NOW=today();NOWT=NOW<D0?D0-.1:Math.min(NOW,END);
 const bar=n=>$('lb').style.width=Math.min(100,n)+'%',M=P.model?await zip(P.model,bar):await get(PRJ+'model.json',n=>bar(n/5300));build(M);times();S.t=NOWT;size();go('front',0);redo();apply();requestAnimationFrame(loop);window.__app={S,setT,go,apply,groups,R,PL};$('load').style.opacity=0;setTimeout(()=>$('load').hidden=true,500)}
catch(e){$('lt').textContent=L==='al'?'Modeli nuk u ngarkua. Rifresko faqen.':'The model did not load. Refresh the page.';console.error(e)}

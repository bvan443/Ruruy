const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const LINES=[
'حينما تتقطع أوتار الراحة، ويزداد إيقاع الضغط، ويرتفع ضجيج الألم،',
'تأتين أنتِ على هيئة كمان هادئ، لتعزفي وسط قلبي، وتلتحم أوتار راحتي عندما أستمع إلى صوتكِ.',
'وتضبطين إيقاع الضغط بدقة بيتهوفن، ليتحول الألم من مجرد ضجيج إلى سيمفونية أمل تعج بالراحة والطمأنينة.',
'فكيف لقلبٍ اعتاد ضجيج الحياة أن يطلب الصمت، وقد وجد في صوتكِ موسيقاه؟ وكيف لأوتارٍ أنهكها العزف أن تتوقف، وهي لم تجد نغمتها الصحيحة إلا بقربكِ؟'];
const MSG={
calm:['خذي وقتكِ. لا استعجال ولا شيء مطلوب الآن؛ فقط نفس عميق ومساحة هادئة. 🌙'],
smile:['استراحة قصيرة من الجدية: ابتسامة صغيرة قد تغيّر إيقاع اليوم. ✨'],
mis:['بعد مراجعة القضية رقم 007، تبيّن أن سبب الفوضى هو موقفٌ طريف لم يُكشف عنه بعد! 😂','الحكم: ابتسامة واحدة على الأقل']};
const F=[196,293.66,440,659.25],STEP=28;
let A,bus,mus,rev,soundOn=true,bw=null;
/* ---------- audio ---------- */
function audio(){
 if(A){A.resume&&A.resume();return}
 A=new(window.AudioContext||window.webkitAudioContext)();
 bus=A.createGain();mus=A.createGain();mus.gain.value=.11;
 const n=A.sampleRate*2.6,b=A.createBuffer(2,n,A.sampleRate);
 for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.5)}
 rev=A.createConvolver();rev.buffer=b;const w=A.createGain();w.gain.value=.28;
 mus.connect(bus);bus.connect(A.destination);bus.connect(rev);rev.connect(w);w.connect(A.destination);loop();
}
function voice(f,t,d,v,dest){
 const o=A.createOscillator(),o2=A.createOscillator(),l=A.createOscillator(),lg=A.createGain(),fl=A.createBiquadFilter(),g=A.createGain(),at=Math.min(.32,d*.4);
 o.type='triangle';o2.type='sine';o.frequency.value=f;o2.frequency.value=f;o2.detune.value=3;
 l.frequency.value=3.2;lg.gain.value=f*.005;l.connect(lg);lg.connect(o.frequency);lg.connect(o2.frequency);
 fl.type='lowpass';fl.frequency.value=850;fl.Q.value=.7;
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.setValueAtTime(v,t+d*.75);g.gain.exponentialRampToValueAtTime(.0001,t+d+.5);
 o.connect(fl);o2.connect(fl);fl.connect(g);g.connect(dest||mus);
 [o,o2,l].forEach(x=>{x.start(t);x.stop(t+d+.6)});
}
function ping(f,t,d,v,type){
 const o=A.createOscillator(),g=A.createGain();o.type=type||'triangle';o.frequency.value=f;
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.05);
}
const MEL=[[440,2],[349.23,1],[392,1],[440,1.5],[587.33,.5],[523.25,2],[440,2],[466.16,1.5],[440,.5],[392,1],[349.23,1],[329.63,2],[293.66,3.5]];
function loop(){
 let t=A.currentTime+.15;const B=1.35;
 voice(73.42,t,24,.12);voice(110,t,24,.07);
 MEL.forEach(([f,b])=>{voice(f,t,b*B*1.15,.13);t+=b*B});
 setTimeout(loop,Math.max(500,(t-A.currentTime-.6)*1000));
}
function bowOn(){
 if(!A||bw||wi>=N)return;
 const o=A.createOscillator(),o2=A.createOscillator(),l=A.createOscillator(),lg=A.createGain(),fl=A.createBiquadFilter(),g=A.createGain();
 o.type='triangle';o2.type='sine';o2.detune.value=3;fl.type='lowpass';fl.Q.value=.7;g.gain.value=0;
 l.frequency.value=3.1;lg.gain.value=1.2;l.connect(lg);lg.connect(o.frequency);lg.connect(o2.frequency);
 o.connect(fl);o2.connect(fl);fl.connect(g);g.connect(bus);[o,o2,l].forEach(x=>x.start());bw={o,o2,l,g,fl};
}
function bowSet(f,v){const t=A.currentTime;bw.o.frequency.setTargetAtTime(f,t,.06);bw.o2.frequency.setTargetAtTime(f,t,.06);bw.g.gain.setTargetAtTime(v,t,.07);bw.fl.frequency.setTargetAtTime(300+v*4200,t,.1)}
function bowOff(){if(!bw)return;const x=bw;bw=null;x.g.gain.setTargetAtTime(0,A.currentTime,.1);setTimeout(()=>[x.o,x.o2,x.l].forEach(n=>n.stop()),700)}
function setBtn(){$('#snd').textContent=soundOn?'♫ الصوت: يعمل':'♫ الصوت: متوقف'}
$('#snd').onclick=()=>{if(!A){audio();setBtn();return}soundOn=!soundOn;bus.gain.setTargetAtTime(soundOn?1:0,A.currentTime,.1);setBtn()};
/* ---------- words ---------- */
$('#verses').innerHTML=LINES.map((s,i)=>`<p class="v" data-i="${i}">${s.split(' ').map(w=>`<span class="w">${w}</span>`).join(' ')}</p>`).join('');
const words=$$('.w'),pgs=$$('#pg i'),N=words.length;
let wi=0,cur=0,acc=0,spd=0,down=false,lastX=0,bowT=0;
function reveal(){
 if(wi>=N)return;const w=words[wi++],p=w.parentNode,k=+p.dataset.i;
 p.classList.add('on');w.classList.add('on');$('#hint').style.opacity=0;
 if(k!==cur||wi===1){cur=k}pgs.forEach((x,j)=>x.classList.toggle('on',j<=k));
 if(wi===N)finish();
}
function finish(){bowOff();setTimeout(()=>{show('#s3');$('#s3').scrollIntoView({behavior:'smooth'})},1700)}
function show(s){const e=$(s);e.classList.remove('hidden');e.classList.add('fade')}
/* ---------- 3D violin ---------- */
let ok=0,V,B,R,S,C,strs=[],mats=[],amp=[0,0,0,0],dust,pa;
function initViolin(){try{
 const st=$('#vstage');
 R=new THREE.WebGLRenderer({canvas:$('#cv'),antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));
 R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
 S=new THREE.Scene();C=new THREE.PerspectiveCamera(32,1,.1,60);C.position.set(0,0,13);
 const es=new THREE.Scene();es.add(new THREE.Mesh(new THREE.BoxGeometry(40,40,40),new THREE.MeshBasicMaterial({color:0x17110a,side:THREE.BackSide})));
 [[0,9,7,12,4,6],[-10,1,3,4,12,3],[10,-3,4,3,12,2.5],[0,-9,6,10,3,1.5]].forEach(([x,y,z,w,h,k])=>{
  const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(0xffe2ab).multiplyScalar(k),side:THREE.DoubleSide}));p.position.set(x,y,z);p.lookAt(0,0,0);es.add(p)});
 S.environment=new THREE.PMREMGenerator(R).fromScene(es).texture;
 const k=new THREE.DirectionalLight(0xffe2b0,2.2);k.position.set(3,6,9);S.add(k);
 const r=new THREE.DirectionalLight(0xffc77a,2.4);r.position.set(-6,3,-5);S.add(r);S.add(new THREE.AmbientLight(0x2a2015,.6));
 /* wood texture */
 const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,512,0);
 ['#4a1c07','#9a4515','#d98a3a','#a9511a','#4a1c07'].forEach((col,i)=>g.addColorStop(i/4,col));x.fillStyle=g;x.fillRect(0,0,512,512);
 for(let i=0;i<260;i++){x.strokeStyle=Math.random()<.5?'rgba(40,12,0,.17)':'rgba(255,214,140,.13)';x.lineWidth=1+Math.random()*3;const py=Math.random()*512;x.beginPath();x.moveTo(0,py);x.bezierCurveTo(170,py+12,340,py-12,512,py+Math.random()*24-12);x.stroke()}
 const tex=new THREE.CanvasTexture(c);tex.encoding=THREE.sRGBEncoding;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(.7,.3);tex.offset.set(.5,.5);
 const M=THREE.MeshPhysicalMaterial,wood=new M({map:tex,roughness:.35,metalness:.08,clearcoat:1,clearcoatRoughness:.1}),
  ebony=new M({color:0x0c0907,roughness:.3,clearcoat:.8,side:THREE.DoubleSide}),maple=new THREE.MeshStandardMaterial({color:0xcf9a55,roughness:.5}),
  gold=new THREE.MeshStandardMaterial({color:0xe9cf8e,metalness:1,roughness:.28});
 V=new THREE.Group();S.add(V);
 const add=(geo,mat,x,y,z,p)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);(p||V).add(m);return m},V2=(a)=>a.map(p=>new THREE.Vector2(p[0],p[1]));
 /* body */
 const P=[[0,1.62],[.3,1.57],[.52,1.38],[.58,1.05],[.5,.66],[.36,.3],[.33,.05],[.41,-.22],[.62,-.58],[.7,-1.02],[.62,-1.46],[.34,-1.64],[0,-1.68]];
 const full=P.concat(P.slice(1,-1).reverse().map(p=>[-p[0],p[1]])),cr=new THREE.CatmullRomCurve3(full.map(p=>new THREE.Vector3(p[0],p[1],0)),true),pp=cr.getPoints(220).map(v=>[v.x,v.y]);
 add(new THREE.ExtrudeGeometry(new THREE.Shape(V2(pp)),{depth:.3,bevelEnabled:true,bevelThickness:.16,bevelSize:.1,bevelSegments:10,curveSegments:1}),wood,0,0,0);
 add(new THREE.ExtrudeGeometry(new THREE.Shape(V2(pp.map(p=>[p[0]*.86,p[1]*.86]))),{depth:.02,bevelEnabled:true,bevelThickness:.14,bevelSize:.08,bevelSegments:10,curveSegments:1}),wood,0,0,.44);
 /* f-holes */
 const fg=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0,.42],[-.05,.22],[0,0],[.06,-.22],[.02,-.42]].map(p=>new THREE.Vector3(p[0],p[1],0))),24,.017,6);
 [1,-1].forEach(s=>{add(fg,ebony,.3*s,-.6,.604).scale.x=s});
 /* neck, fingerboard, pegbox, scroll */
 add(new THREE.ExtrudeGeometry(new THREE.Shape(V2([[-.11,.25],[.11,.25],[.075,2.55],[-.075,2.55]])),{depth:.07,bevelEnabled:false}),ebony,0,0,.62);
 add(new THREE.BoxGeometry(.13,1.45,.2),wood,0,2,.5);add(new THREE.BoxGeometry(.2,.62,.22),wood,0,2.95,.5);
 [[1,2.78],[-1,2.9],[1,3.02],[-1,3.14]].forEach(([s,y])=>{const m=add(new THREE.CylinderGeometry(.04,.03,.3,10),ebony,s*.2,y,.5);m.rotation.z=Math.PI/2;add(new THREE.SphereGeometry(.05,10,8),gold,s*.36,y,.5)});
 add(new THREE.TorusGeometry(.17,.055,14,40,Math.PI*1.75),wood,0,3.43,.5).rotation.z=1.2;add(new THREE.SphereGeometry(.07,12,10),wood,0,3.43,.5);
 add(new THREE.BoxGeometry(.16,.035,.17),ebony,0,2.57,.705);
 /* bridge, tailpiece */
 const bs=new THREE.Shape(V2([[-.26,0],[.26,0],[.21,.1],[.16,.19],[-.16,.19],[-.21,.1]])),h=new THREE.Path();h.absarc(0,.085,.045,0,6.283);bs.holes.push(h);
 const bg=new THREE.ExtrudeGeometry(bs,{depth:.035,bevelEnabled:false});bg.rotateX(Math.PI/2);add(bg,maple,0,-.58,.6);
 add(new THREE.ExtrudeGeometry(new THREE.Shape(V2([[-.06,-.95],[.06,-.95],[.13,-1.58],[-.13,-1.58]])),{depth:.06,bevelEnabled:false}),ebony,0,0,.6);
 add(new THREE.SphereGeometry(.04,10,8),gold,0,-1.82,.15);
 /* strings */
 const lm=new THREE.LineBasicMaterial({color:0xcaa764});
 [-.105,-.035,.035,.105].forEach(sx=>{
  const gg=new THREE.CylinderGeometry(.0085,.0085,3.17,5,60),m=new THREE.MeshStandardMaterial({color:0xf3deaa,metalness:1,roughness:.22,emissive:0xd8a04a,emissiveIntensity:.15});
  const s=add(gg,m,sx,.985,.79);s.userData.o=Float32Array.from(gg.attributes.position.array);strs.push(s);mats.push(m);
  V.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(sx,-.6,.79),new THREE.Vector3(sx*.8,-1.3,.67)]),lm))});
 /* bow */
 B=new THREE.Group();
 const sg=new THREE.CylinderGeometry(.016,.012,3.3,10);sg.rotateZ(Math.PI/2);
 add(sg,new M({color:0x5b2a12,roughness:.35,clearcoat:.9}),0,0,.16,B);
 add(new THREE.BoxGeometry(2.95,.045,.012),new THREE.MeshStandardMaterial({color:0xf3ead6,roughness:1}),.03,0,0,B);
 add(new THREE.BoxGeometry(.34,.1,.15),ebony,-1.5,0,.07,B);add(new THREE.BoxGeometry(.1,.07,.09),maple,1.58,0,.08,B);
 const rg=new THREE.CylinderGeometry(.055,.055,.07,16);rg.rotateZ(Math.PI/2);add(rg,gold,-1.28,0,.16,B);
 B.position.set(0,-.25,1.35);B.rotation.set(.05,0,-.06);V.add(B);
 V.position.y=-.9;V.rotation.z=.14;
 /* dust */
 const n=140;pa=new Float32Array(n*3);for(let i=0;i<n*3;i++)pa[i]=(Math.random()-.5)*(i%3===1?10:8);
 const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(pa,3));
 const sc=document.createElement('canvas');sc.width=sc.height=64;const sx=sc.getContext('2d'),sr=sx.createRadialGradient(32,32,0,32,32,32);sr.addColorStop(0,'#fff');sr.addColorStop(.3,'rgba(255,230,170,.5)');sr.addColorStop(1,'rgba(255,230,170,0)');sx.fillStyle=sr;sx.fillRect(0,0,64,64);
 dust=new THREE.Points(dg,new THREE.PointsMaterial({map:new THREE.CanvasTexture(sc),size:.17,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false,color:0xf0d9a0}));S.add(dust);
 const fit=()=>{const w=st.clientWidth,hh=st.clientHeight;R.setSize(w,hh,false);C.aspect=w/hh;C.updateProjectionMatrix()};
 new ResizeObserver(fit).observe(st);fit();ok=1;requestAnimationFrame(frame);
}catch(e){console.warn(e)}}
function frame(ms){
 requestAnimationFrame(frame);if(!ok)return;
 const T=ms/1000;spd*=.9;
 V.rotation.y=Math.sin(T*.5)*(down?.14:.4);V.rotation.x=-.1+Math.sin(T*.37)*.03;V.position.y=-.9+Math.sin(T*.9)*.06;
 const tx=down?bowT:Math.sin(T*.7)*.35;B.position.x+=(tx-B.position.x)*.15;B.position.z+=((down?.82:1.35)-B.position.z)*.08;
 const e=down?Math.min(1,spd/25):0;
 strs.forEach((s,i)=>{
  amp[i]+=((i===cur?e:0)-amp[i])*.2;const p=s.geometry.attributes.position,o=s.userData.o,a=amp[i]*.035;
  for(let j=0;j<p.count;j++){const yy=o[j*3+1]/3.17+.5;p.array[j*3]=o[j*3]+a*Math.sin(Math.PI*yy)*Math.sin(T*60+yy*3)}
  p.needsUpdate=true;mats[i].emissiveIntensity=.15+amp[i]*2.2+(wi>0&&i<=cur?.35:0);
 });
 for(let i=0;i<pa.length;i+=3){pa[i+1]+=.004+spd*.0004;if(pa[i+1]>5)pa[i+1]=-5}dust.geometry.attributes.position.needsUpdate=true;dust.rotation.y=T*.02;
 if(bw&&A)bowSet(F[cur],Math.min(1,spd/30)*.16);
 R.render(S,C);
}
/* ---------- interaction ---------- */
const stg=$('#vstage');
function mv(e){const r=stg.getBoundingClientRect();bowT=Math.max(-.8,Math.min(.8,((e.clientX-r.left)/r.width-.5)*3.2))}
stg.addEventListener('pointerdown',e=>{audio();down=true;lastX=e.clientX;try{stg.setPointerCapture(e.pointerId)}catch(_){}bowOn();mv(e)});
stg.addEventListener('pointermove',e=>{if(!down)return;const dx=Math.abs(e.clientX-lastX);lastX=e.clientX;spd=Math.max(spd,dx*1.2);acc+=dx;while(acc>=STEP&&wi<N){acc-=STEP;reveal()}mv(e)});
['pointerup','pointercancel'].forEach(v=>stg.addEventListener(v,()=>{down=false;bowOff()}));
stg.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){audio();spd=20;reveal();reveal()}});
$('#begin').onclick=()=>{audio();setBtn();show('#s2');if(!ok)initViolin();$('#s2').scrollIntoView({behavior:'smooth'})};
function sparks(el,n,big){
 const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
 for(let i=0;i<n;i++){const s=document.createElement('i'),a=Math.random()*6.283,d=60+Math.random()*(big?160:90);
  s.className='sp';s.textContent=['✦','✧','♪','·'][i%4];s.style.cssText=`left:${x}px;top:${y}px;--dx:${Math.cos(a)*d}px;--dy:${Math.sin(a)*d-40}px`;
  document.body.appendChild(s);setTimeout(()=>s.remove(),1300)}
}
function play(k){
 if(!A)return;const t=A.currentTime+.05;
 if(k==='calm')[261.63,329.63,392].forEach((f,i)=>voice(f,t+i*1.1,3.8,.045,bus));
 if(k==='smile')[392,493.88,587.33,659.25].forEach((f,i)=>ping(f,t+i*.24,1.3,.045,'sine'));
 if(k==='mis')[[329.63,0],[392,.32],[440,.64],[392,1.0]].forEach(([f,d])=>ping(f,t+d,.55,.035,'triangle'));
}
$$('.rb').forEach(b=>b.onclick=()=>{
 audio();const k=b.dataset.k,m=MSG[k],r=$('#res');
 $$('.rb').forEach(x=>x.classList.toggle('act',x===b));
 r.innerHTML='<p>'+m[0]+'</p>'+(m[1]?'<div class="stamp">'+m[1]+'</div>':'');
 r.style.display='block';r.classList.remove('fade');void r.offsetWidth;r.classList.add('fade');
 play(k);sparks(b,k==='calm'?4:7,k==='smile');$('#toEnd').classList.remove('hidden');
});
$('#toEnd').onclick=()=>{
 show('#s4');$('#s4').scrollIntoView({behavior:'smooth'});
 if(A){mus.gain.setTargetAtTime(.045,A.currentTime,3.5);voice(293.66,A.currentTime+.3,9,.05,bus)}
};
$('#again').onclick=()=>{
 wi=0;cur=0;acc=0;words.forEach(w=>w.classList.remove('on'));$$('.v').forEach(v=>v.classList.remove('on'));pgs.forEach(p=>p.classList.remove('on'));
 ['#s3','#s4','#toEnd'].forEach(s=>$(s).classList.add('hidden'));$('#res').style.display='none';$$('.rb').forEach(b=>b.classList.remove('act'));
 $('#hint').style.opacity=1;if(A)mus.gain.setTargetAtTime(.11,A.currentTime,1.5);$('#s2').scrollIntoView({behavior:'smooth'});
};
for(let i=0;i<26;i++){const m=document.createElement('i'),z=2+Math.random()*3;m.className='mote';m.style.cssText=`left:${Math.random()*100}%;width:${z}px;height:${z}px;animation-duration:${9+Math.random()*10}s;animation-delay:-${Math.random()*14}s`;$('#s1').appendChild(m)}

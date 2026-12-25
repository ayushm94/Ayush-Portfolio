const $=s=>document.querySelector(s), root=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
// loader
let n=0;
const tick=setInterval(()=>{n=Math.min(100,n+4);$('#count').textContent=n;
  if(n===100){clearInterval(tick);root.classList.add('done')}},calm?0:30);
// words light up as you scroll
const st=$('.statement');
st.innerHTML=st.textContent.split(' ').map(w=>`<span>${w}</span>`).join(' ');
const words=st.querySelectorAll('span');
// sideways gallery
const work=$('.work'),track=$('.track'),bar=$('.bar i');
let dist=0;
if(calm){root.classList.add('static');words.forEach(w=>w.classList.add('on'))}
const figs=[...track.children];
const index=document.createElement('div');index.className='index';
figs.forEach((f,i)=>{
  const b=document.createElement('button'),im=f.querySelector('img');
  b.innerHTML=`<img src="${im.src}" alt="">`;b.setAttribute('aria-label','Show '+im.alt);
  b.onclick=()=>go(i);index.append(b);
});
track.after(index);
const go=i=>scrollTo(0,work.offsetTop+dist*i/(figs.length-1));
function size(){
  if(calm)return;
  dist=(figs.length-1)*innerHeight*.6;
  work.style.height=dist+innerHeight+'px';onScroll();
}
function onScroll(){
  if(calm)return;
  const p=Math.min(1,Math.max(0,-work.getBoundingClientRect().top/(dist||1)));
  const at=p*(figs.length-1),now=Math.round(at);
  bar.style.transform=`scaleX(${p})`;
  figs.forEach((f,i)=>{
    const d=i-at;   // below 0: already passed, above 0: still deep in space
    f.style.transform=d<0?`translate3d(${d*90}%,0,0) rotateY(${d*-50}deg)`:`translate3d(0,${-d*3}%,${-d*420}px)`;
    f.style.opacity=Math.max(0,d<0?1+d*1.5:1-d*.45);
    f.style.zIndex=100-i;f.classList.toggle('on',i===now);
    index.children[i].classList.toggle('on',i===now);
  });
  const t=st.getBoundingClientRect().top, q=(innerHeight*.85-t)/(innerHeight*.55);
  words.forEach((w,i)=>w.classList.toggle('on',i<q*words.length));
}
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',size);addEventListener('load',size);size();
// full view
const box=$('#box');
document.querySelectorAll('[data-full]').forEach(b=>b.onclick=()=>{
  const i=box.querySelector('img');i.src=b.querySelector('img').src;i.alt=b.querySelector('img').alt;box.showModal()});
box.onclick=e=>{if(e.target===box)box.close()};

// one thread, star depth, chapter counter
const cv=document.createElement('canvas'),hud=document.createElement('div');
cv.id='space';hud.id='hud';document.body.prepend(cv);document.body.append(hud);
const ctx=cv.getContext('2d');
const chapters=[['.hero','Hello'],['.work','My work'],['.about','About'],['.skills','Skills'],['.services','What I do'],['.contact','Contact']];
const stars=Array.from({length:220},()=>({x:Math.random()*2-1,y:Math.random()*2-1,z:Math.random()}));
let W,H,smooth=scrollY;
function fit(){const d=Math.min(devicePixelRatio,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0)}
addEventListener('resize',fit);fit();
function frame(t){
  smooth+=(scrollY-smooth)*(calm?1:.08);
  const p=smooth/Math.max(1,root.scrollHeight-H), time=calm?0:t/1000;
  ctx.clearRect(0,0,W,H);
  for(const s of stars){
    const z=(((s.z-smooth/2600-time/60)%1)+1)%1+.05;
    const x=W/2+s.x*W*.3/z, y=H/2+s.y*H*.3/z;
    ctx.fillStyle=`rgba(255,255,255,${Math.min(.8,1.05-z)})`;
    ctx.fillRect(x,y,1.6/z**.5,1.6/z**.5);
  }
  const end=H*(.25+.75*p);let x=0;
  ctx.beginPath();
  for(let y=0;y<=end;y+=8){
    x=W*(.5+.38*Math.sin(y/H*3.2+smooth/520)+.07*Math.sin(y/H*9-time));
    y?ctx.lineTo(x,y):ctx.moveTo(x,y);
  }
  ctx.strokeStyle='#ff3b30';ctx.lineWidth=2.5;ctx.shadowColor='#ff3b30';ctx.shadowBlur=14;ctx.stroke();
  ctx.beginPath();ctx.arc(x,Math.floor(end/8)*8,5,0,7);ctx.fillStyle='#fff';ctx.fill();ctx.shadowBlur=0;
  let c=0;chapters.forEach((ch,i)=>{if($(ch[0]).getBoundingClientRect().top<H/2)c=i});
  hud.textContent=`${c+1} / ${chapters.length}  ${chapters[c][1]}`;
  fly();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// skills fly out of deep space
const sec=$('.skills'),items=[...sec.querySelectorAll('li')];
const spots=[[-22,-12],[20,10],[-18,16],[24,-14],[0,20],[-25,2],[22,0],[-8,-18],[6,6]];
function fly(){
  if(calm)return;
  const r=sec.getBoundingClientRect(), p=Math.min(1,Math.max(0,-r.top/(r.height-H)));
  items.forEach((li,i)=>{
    const d=i-p*(items.length+1)+1.5;            // distance from the viewer
    const s=1/Math.max(.25,.45+d*.45), o=d<0?1+d*1.6:1-d/4;
    const [x,y]=spots[i];
    li.style.transform=`translate(-50%,-50%) translate(${x*s*(W<700?.5:1)}vw,${y*s}vh) scale(${Math.min(s,2.6)})`;
    li.style.opacity=Math.max(0,Math.min(1,o));
  });
}

// cinematic work scene
const tint=['190,20,35','170,70,50','30,100,220','0,140,140','0,150,165','30,80,200','150,90,40','200,120,0','200,30,50','30,80,140'];
figs.forEach((f,i)=>{
  const c=f.querySelector('figcaption'),open=()=>f.querySelector('[data-full]').click();
  c.querySelector('span').textContent=String(i+1).padStart(2,'0')+'  —  '+c.querySelector('span').textContent;
  const v=document.createElement('button');v.className='view';v.textContent='View work ↗';v.onclick=open;c.append(v);
});
const scene=document.createElement('canvas');scene.className='scene';$('.pin').prepend(scene);
const sx=scene.getContext('2d');
const dots=Array.from({length:70},()=>[Math.random(),Math.random(),2+Math.random()**3*26,Math.random()*6]);
const rgb=[190,20,35];let mx=0,my=0;
function draw(t){
  requestAnimationFrame(draw);
  const r=$('.pin').getBoundingClientRect();
  if(calm||r.bottom<0||r.top>innerHeight)return;
  const w=scene.clientWidth,h=scene.clientHeight,s=t/1000;
  if(scene.width!==w||scene.height!==h){scene.width=w;scene.height=h}
  const now=Math.max(0,figs.findIndex(f=>f.classList.contains('on')));
  tint[now].split(',').forEach((v,i)=>rgb[i]+=(v-rgb[i])*.05);
  const c=a=>`rgba(${rgb.map(Math.round)},${a})`;
  sx.globalCompositeOperation='source-over';sx.fillStyle='#050203';sx.fillRect(0,0,w,h);
  let g=sx.createRadialGradient(w*.68,h*.55,0,w*.68,h*.55,w*.75);
  g.addColorStop(0,c(.95));g.addColorStop(.5,c(.4));g.addColorStop(1,c(0));
  sx.fillStyle=g;sx.fillRect(0,0,w,h);
  sx.globalCompositeOperation='lighter';
  for(const [x,y,size,ph] of dots){
    sx.fillStyle=c(.12+.1*Math.sin(s+ph));sx.beginPath();
    sx.arc(x*w+mx*size,((y*h-s*size)%h+h)%h+my*size,size,0,7);sx.fill();
  }
  // light streaks meeting on the right
  const ex=w*.92+mx*30,ey=h*.57+my*30;
  [[.05,.2],[.3,1.05],[.55,-.1],[.78,.95],[1.05,.7]].forEach(([a,b],i)=>{
    sx.beginPath();sx.moveTo(w*a,h*b+Math.sin(s+i)*25);
    sx.bezierCurveTo(w*.45,h*(b*.6+.2),w*.65,ey+Math.sin(s*1.3+i)*40,ex,ey);
    for(const [lw,col] of [[14,c(.18)],[5,'rgba(255,120,90,.35)'],[1.5,'rgba(255,240,220,.9)']]){
      sx.lineWidth=lw;sx.strokeStyle=col;sx.stroke();}
  });
  g=sx.createRadialGradient(ex,ey,0,ex,ey,120);g.addColorStop(0,'rgba(255,230,200,.7)');g.addColorStop(1,c(0));
  sx.fillStyle=g;sx.fillRect(ex-120,ey-120,240,240);
}
requestAnimationFrame(draw);

// chapter menu on the right
const menu=document.createElement('nav');menu.className='chapters';
chapters.forEach(([sel,name])=>{const a=document.createElement('button');a.textContent=name;
  a.onclick=()=>$(sel).scrollIntoView();menu.append(a)});
document.body.append(menu);
addEventListener('scroll',()=>{let c=0;chapters.forEach((ch,i)=>{if($(ch[0]).getBoundingClientRect().top<innerHeight/2)c=i});
  [...menu.children].forEach((a,i)=>a.classList.toggle('on',i===c))},{passive:true});
dispatchEvent(new Event('scroll'));

// ring cursor
const ring=document.createElement('div'),dot=document.createElement('div');
ring.id='ring';dot.id='dot';
if(!calm&&matchMedia('(pointer:fine)').matches){
  document.body.append(ring,dot);root.classList.add('cursor');
  let x=-99,y=-99,rx=x,ry=y;
  addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;mx=x/innerWidth-.5;my=y/innerHeight-.5;
    dot.style.translate=`${x}px ${y}px`;
    ring.classList.toggle('big',!!e.target.closest('a,button,summary'))});
  (function follow(){rx+=(x-rx)*.14;ry+=(y-ry)*.14;ring.style.translate=`${rx}px ${ry}px`;requestAnimationFrame(follow)})();
}

// cut-out photo: turns with scroll, leans with the mouse
const cut=$('.cut'),first=$('.hero');
function turn(){
  if(calm)return;
  const p=Math.min(1,Math.max(0,scrollY/(first.offsetHeight-innerHeight||1)));
  cut.style.setProperty('--ry',(p*50-25+mx*14)+'deg');
  cut.style.setProperty('--rx',(-my*8)+'deg');
  cut.style.setProperty('--spin',p*360+'deg');
  cut.style.setProperty('--zoom',.94+p*.14);
}
addEventListener('scroll',turn,{passive:true});addEventListener('pointermove',turn);turn();

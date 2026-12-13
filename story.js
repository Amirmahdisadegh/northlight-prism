(()=>{
'use strict';
const home=el('home'),pin=el('pin'),stage=el('stage'),orb=$('.object'),optic=el('optic'),grain=el('grain'),
 ctx=grain.getContext('2d'),dust=el('stardust'),dc=dust.getContext('2d'),panels=$$('.chapter'),buttons=$$('.segments button'),
 photos=$$('.print'),prints=$('.prints'),paper=$('.paper'),sign=$('.signature'),play=el('playStory'),step=el('step'),quick=el('quickDate');
const low=location.search.includes('lite')||location.search.includes('static')||navigator.connection?.saveData||navigator.deviceMemory<=2||navigator.hardwareConcurrency<=2;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(x,a)),smooth=(a,b,x)=>{let q=clamp((x-a)/(b-a));return q*q*(3-2*q)},mix=(a,b,x)=>a+(b-a)*x;
let seed=34961;
function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
let pinHeight=0;let device=null,requested=false,active=-1,size=0,run=0,manual=false,p=0,target=0,frame=0,last=0,slow=0,coarse=low;
let tx=0,ty=0,mx=0,my=0,auto=false,autoStart=0,autoFrom=0,visible=true,lastScroll=-1,artKeys=[],dirty=true;
const dustPoints=Array.from({length:510},()=>[random(),random(),random(),random()]);
function stars(){
 if(!dc)return;
 const s=dust.width;dc.clearRect(0,0,s,s);dc.save();dc.translate(s*.5,s*.5);dc.scale(s,s);
 for(let i=0;i<3;i++){
 dc.save();dc.rotate(-.44+i*.085);dc.beginPath();dc.ellipse(0,0,.432+i*.014,.273+i*.015,0,0,Math.PI*2);
 let grd=dc.createLinearGradient(-.45,0,.4,.2);
 grd.addColorStop(0,'#e7deff4a');grd.addColorStop(.35,'#b89fe900');grd.addColorStop(.68,'#ddcbff00');grd.addColorStop(1,'#cbbcfd47');
 dc.strokeStyle=grd;dc.lineWidth=.00074;dc.stroke();dc.restore()
 }
 for(const [u,v,l,a] of dustPoints){
 let x=u-.5,y=v-.5;const strength=clamp((.5-Math.hypot(x,y))*6.5)*(.13+.82*a);
 if(!strength)continue;dc.globalAlpha=strength;dc.fillStyle=l>.35?'#fffbff':'#b49df7';
 dc.beginPath();dc.arc(x,y,.00034+l*l*.00134,0,6.284);dc.fill()
 }
 for(let [x,y,w] of [[-.258,-.241,.017],[.305,.21,.02],[.298,-.262,.009],[-.295,.182,.01],[-.119,.32,.006]]){
 dc.save();dc.translate(x,y);dc.scale(w,w);dc.globalAlpha=.94;
 const g=dc.createRadialGradient(0,0,0,0,0,2);g.addColorStop(0,'#e3d2ffaf');g.addColorStop(1,'#9862fc00');dc.fillStyle=g;dc.fillRect(-2,-2,4,4);
 dc.fillStyle='white';dc.beginPath();dc.moveTo(1,0);for(let i=0;i<4;i++){dc.quadraticCurveTo(.04,.04,0,1);dc.rotate(Math.PI/2)}dc.fill();dc.restore()
 }
 dc.restore()
}
const particles=Array.from({length:3100},(_,i)=>{
 let x=(i%62+random())/62-.5,y=(Math.floor(i/62)+random())/50-.5;
 return [x,y,random()*6.283,.15+random()*.34,random(),random()*1.25+.55,i%3]
});
const shades=['#fdf2ff','#b192ff','#8db8ff'];
function sample(){
 const pic=photos[1].querySelector('img'),cn=document.createElement('canvas');cn.width=62;cn.height=50;
 const c=cn.getContext('2d',{willReadFrequently:true});if(!c||!pic.naturalWidth)return;
 try{
 const w=pic.naturalWidth,h=pic.naturalHeight,r=Math.max(62/w,50/h);
 c.drawImage(pic,(62-w*r)*.83,(50-h*r)*.45,w*r,h*r);
 const pixels=c.getImageData(0,0,62,50).data;
 for(let i=0;i<3100;i++){let j=i*4;particles[i][7]='rgb('+pixels[j]+','+pixels[j+1]+','+pixels[j+2]+')'}
 }catch{}dirty=true;queue()
}
function particleFrame(t){
 if(!ctx)return;const n=grain.width;if(t<=.23||t>=.995||manual){if(!grain.hidden)grain.hidden=true;return}
 grain.hidden=false;ctx.clearRect(0,0,n,n);
 ctx.save();ctx.translate(n/2,n/2);ctx.scale(n,n);
 let s=smooth(.235,.55,t),create=smooth(.49,.9,t),alpha=smooth(.23,.43,t)*(1-smooth(.815,.99,t));
 ctx.globalCompositeOperation='lighter';
 if(t<.77){
 const g=ctx.createRadialGradient(0,0,0,0,0,.47);
 g.addColorStop(0,'#efeaff');g.addColorStop(.1,'#ad8bff99');g.addColorStop(.45,'#724dff40');g.addColorStop(1,'#2e00ff00');
 ctx.globalAlpha=smooth(.23,.4,t)*(1-smooth(.4,.72,t));ctx.fillStyle=g;ctx.fillRect(-.5,-.5,1,1);
 for(let i=0;i<(coarse?20:58);i++){
 const a=i*2.4+s*1.42,r=s*(.2+.24*(i%7)/7),u=Math.cos(a),v=Math.sin(a);
 ctx.beginPath();ctx.moveTo(u*r*.33,v*r*.33);ctx.quadraticCurveTo(-v*r*.59,u*r*.59,u*r,v*r);ctx.lineWidth=.0007+(i%3)*.00045;ctx.strokeStyle=shades[i%3];ctx.globalAlpha=alpha*.35*(1-smooth(.43,.67,t));ctx.stroke()
 }
 }
 ctx.globalCompositeOperation=t<.69?'lighter':'source-over';
 for(let i=0;i<particles.length;i+=coarse?3:1){
 const [x,y,a,r,z,w,col,c]=particles[i],angle=a+t*(2.1+z*3.4),radius=(.028+s*r)*(1-create*.26);
 const f=smooth(.46+z*.18,.83+z*.08,t),X=mix(Math.cos(angle)*radius,x*.775,f),Y=mix(Math.sin(angle)*radius,y*.562,f);
 let d=(.00085+w*.00155)*(1+f*2.5);
 if(i%17===1&&t<.76){
 ctx.globalAlpha=alpha*.5*(1-f);ctx.strokeStyle=shades[col];ctx.lineWidth=.0012;
 ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X+Y*.125*(1-f),Y-X*.125*(1-f));ctx.stroke()
 }
 ctx.globalAlpha=alpha*(.48+.52*z);ctx.fillStyle=f>.68&&c?c:shades[col];if(f<.61&&i%5===0){ctx.beginPath();ctx.arc(X,Y,d*.65,0,Math.PI*2);ctx.fill()}else ctx.fillRect(X-d/2,Y-d/2,d,d);
 }
 ctx.restore()
}
function giveUp(){optic.dataset.disabled='1';device=null;orb.classList.remove('rendered');dirty=true;queue()}
function attach(){
 if(!window.northOptic||manual||!visible||p>.5||optic.dataset.disabled)return;
 try{device=window.northOptic(optic,coarse?0:1);setSize();device.paint(0);orb.classList.add('rendered');dirty=true;queue()}
 catch{giveUp()}
}
function request3D(){
 if(requested||manual||low||!visible||p>.48)return;
 requested=true;
 if(window.northOptic){attach();return}
 const lib=document.createElement('script'),embedded=el('packed3d');
 if(embedded){lib.textContent=embedded.textContent;document.head.append(lib);attach();lib.remove()}
 else{lib.src='optic.min.js';lib.onload=attach;lib.onerror=giveUp;document.head.append(lib)}
}
optic.addEventListener('webglcontextlost',e=>{e.preventDefault();giveUp()});
function setSize(){
 const n=Math.round(Math.min(coarse?540:1020,size*Math.min(devicePixelRatio||1,1.65)));
 if(device&&optic.width!==n)device.size(n);
 const side=Math.round(Math.min(1040,size*1.32));
 if(dust.width!==side){dust.width=dust.height=side;stars()}
 let g=Math.min(coarse?490:900,Math.round(size*1.12));
 if(grain.width!==g)grain.width=grain.height=g
}
function layout(){
 if(document.activeElement?.tagName==='INPUT'&&innerHeight<500)return;
 const wasInStory=run>0&&scrollY>0&&scrollY<=run+1;const previous=manual;manual=reduced.matches||innerHeight<365||innerHeight<620&&innerHeight>=innerWidth||!CSS.supports('position','sticky');
 home.classList.toggle('simple',manual);home.classList.add('ready');
 size=stage.offsetWidth;pinHeight=pin.offsetHeight;run=manual?0:Math.min(2850,Math.max(1020,Math.round(pin.offsetHeight*2.65)));
 window.headerEdge=run;home.style.setProperty('--run',run+'px');
 if(manual){pause();p=target=Math.round(p);orb.classList.remove('rendered')}else if(device)orb.classList.add('rendered');
 if(previous!==manual){tx=ty=mx=my=0}
 if(wasInStory&&!auto)window.scrollTo({top:manual?0:target*run/3,behavior:'instant'});
 setSize();dirty=true;handleScroll();scrolled()
}
function inert(b,val){if(val){b.setAttribute('inert','');b.style.visibility='hidden'}else{b.removeAttribute('inert');b.style.visibility='visible'}}
function chapter(n){
 if(active===n)return;
 const direction=n>active?1:-1;
 if(active>=0&&!manual)motion(panels[n],[{opacity:.15,translate:'0 '+(direction*19)+'px'},{opacity:1,translate:'0 0'}],365);
 active=n;
 panels.forEach((a,i)=>inert(a,i!==n));buttons.forEach((b,i)=>i===n?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
 el('num').textContent=two(n+1);
 step.lastElementChild.textContent=n===3?'See all booths':manual?'Next scene':'Scroll to explore';
 step.setAttribute('aria-label',n===3?'See all booths':'Next scene');
 orb.disabled=n!==0;orb.tabIndex=n===0?0:-1;
 photos.forEach((b,j)=>{let enabled=n>=2||n===1&&j===1;b.disabled=!enabled;b.tabIndex=enabled?0:-1;b.style.pointerEvents=enabled?'auto':'none'});
}
function arrange(t){
 const burst=smooth(1.08,1.88,t),stack=smooth(2.12,2.97,t),fade=smooth(.72,.985,t);
 prints.style.opacity=fade;paper.style.opacity=sign.style.opacity=smooth(.69,1,stack);
 if(fade<=0)return;
 prints.style.transform="scale("+(1-.11*burst)+")";
 const theta=.122173,ratio=size/100;
 photos.forEach((b,j)=>{
 const side=j-1;
 let x0=side*26,y0=side===0?-3:side<0?4:3;
 let x=mix(0,x0,burst),y=mix(0,y0,burst);
 let w=mix(80,side?38:42,burst),h=mix(61,side?48:51,burst);
 let angle=mix(0,side*14+(side===0?-3:0),burst);
 let shift=side*24.6-2.7;
 x=mix(x,-Math.sin(theta)*shift,stack);
 y=mix(y,Math.cos(theta)*shift,stack);
 w=mix(w,31.6,stack);h=mix(h,22.6,stack);angle=mix(angle,7,stack);
 const hover=!manual&&b.matches(':hover')&&active===2;
 const depth=(side===0?1:.65)*burst*(1-stack);
 const tilt=mx*depth*9,lean=my*depth*-8;
 x+=mx*depth*2;y+=my*depth*2;
 b.style.zIndex=hover?'5':side===0?'3':'2';
 b.style.opacity=side?smooth(.05,.48,burst):'1';
 b.style.width=w+'%';b.style.height=h+'%';b.style.padding=(mix(1.15,0,stack))+'% '+mix(1.15,0,stack)+'% '+mix(mix(1.15,3.9,burst),0,stack)+'%';
 b.style.borderRadius=(1-stack)*ratio*mix(2.35,.8,burst)+'px';
 b.style.boxShadow='0 '+(1-stack)*12+'px '+(1-stack)*35+'px rgba(5,2,22,'+(.37*(1-stack))+')';
 b.style.transform='translate(-50%,-50%) translate3d('+ratio*x+'px,'+ratio*y+'px,'+(hover?36:0)+'px) rotateZ('+angle+'deg) rotateY('+tilt+'deg) rotateX('+lean+'deg) scale('+(mix(.78,1,fade)*(hover?1.05:1))+')';
 })
}
function draw(t,changed){
 chapter(Math.round(t));
 if(changed){
 panels.forEach((a,i)=>{
 let dist=i-t,opacity=1-.21*smooth(.30,.5,Math.abs(dist));a.style.opacity=opacity;
 a.style.transform='translateY('+Math.round(42*dist)+'px)';
 buttons[i].style.setProperty('--part',(clamp(t-i+1)*100)+'%')
 });
 dust.style.transform='rotate('+t*19+'deg) scale('+(1+Math.sin(Math.min(1,t)*Math.PI)*.22)+')';
 dust.style.opacity=1-smooth(.24,.55,t)*.52;
 orb.style.opacity=1-smooth(.31,.515,t);
 const edge=42;
 const mask=t<.155||t>.54?'none':'radial-gradient(closest-side,black '+(edge*2-13)+'%,transparent '+(edge*2+9)+'%)';
 orb.style.maskImage=mask;orb.style.webkitMaskImage=mask;
 particleFrame(t)
 }
 if(t<.54){
 const zoom=smooth(.035,.51,t);
 if(device&&!manual){device.paint(zoom,mx*(1-zoom),my*(1-zoom));orb.style.transform='none'}
 else orb.style.transform='perspective(900px) rotateX('+(-my*5)+'deg) rotateY('+(mx*7+zoom*13)+'deg) rotateZ('+zoom*8+'deg) scale('+(1+zoom*3.4)+')';
 }
 arrange(t);
}
function pause(){if(!auto)return;auto=false;play.setAttribute('aria-label','Play story');play.innerHTML=icon('play')}
window.pauseStory=pause;
function queue(){if(frame===0&&visible&&!document.hidden)frame=requestAnimationFrame(tick)}
function tick(now){
 frame=0;
 if(!visible||document.hidden||modal.open)return;
 const dt=Math.min(50,now-last||16);if(auto&&last>autoStart&&now-last>50)autoStart+=now-last-50;last=now;
 if(auto){
 const elapsed=Math.max(0,now-autoStart)/1000,sequence=autoFrom+elapsed/(autoFrom<1?3.7:3.4);
 const n=Math.floor(sequence);
 const v=Math.min(3,n+smooth(.10,.88,sequence-n));
 if(v>=3)pause();
 target=v;if(Math.abs(window.scrollY-v*run/3)>.6)window.scrollTo({top:v*run/3,behavior:'instant'})
 }
 const old=p;
 p=manual||Math.abs(target-p)<.001?target:mix(p,target,1-Math.exp(-dt/(auto?38:62)));
 mx=mix(mx,tx,1-Math.exp(-dt/110));my=mix(my,ty,1-Math.exp(-dt/110));
 if(!requested&&p<.42&&now>210)request3D();
 if(requested&&!device&&!manual&&!low&&window.northOptic&&!optic.dataset.disabled&&p<.42)attach();
 draw(p,dirty||old!==p);
 dirty=false;
 if(!coarse&&dt>30&&old!==p&&++slow>6){coarse=true;if(p>.54)setSize()}
 if(auto||p!==target||Math.abs(mx-tx)>.004||Math.abs(my-ty)>.004)queue()
}
function handleScroll(){
 if(modal.open)return;
 visible=scrollY<run+pinHeight+16;
 if(!visible){if(auto)pause();return}
 if(!manual&&!auto)target=clamp(scrollY/run*3,0,3);
 if(lastScroll!==scrollY)dirty=true;lastScroll=scrollY;queue()
}
function go(n){
 pause();n=clamp(n,0,3);
 if(manual){p=target=n;draw(n,true);return}
 window.scrollTo({top:n*run/3,behavior:'smooth'})
}
window.jumpToStrip=()=>go(3);window.storyStep=d=>go(Math.round(target)+d);
buttons.forEach((b,i)=>b.onclick=()=>go(i));step.onclick=()=>{pause();if(active===3)el('booths').scrollIntoView();else go(active+1)};
orb.onclick=()=>go(1);el('moreShots').onclick=()=>go(2);el('previewStrip').onclick=()=>go(3);
el('tryPhoto').onclick=()=>viewer(artKeys[1],photos[1]);el('makeStrip').onclick=()=>viewer(artKeys[1],photos[1]);
photos.forEach((b,i)=>b.onclick=()=>viewer(artKeys[i],b));
window.updateStrip=()=>{
 el('previewStrip').firstChild.textContent=strip.length===3?'My strip ':'See a sample ';
 let chosenPhotos=strip.length===3?strip:[['g4',0],['flash',0],['glam',0]];
 photos.forEach((b,i)=>{
 const [k,f]=chosenPhotos[i],image=b.firstElementChild;
 if(k!==artKeys[i]){
 image.onload=i===1?sample:null;image.src=photo(k);artKeys[i]=k;image.alt=desc[k];b.setAttribute('aria-label','Open '+desc[k]);image.style.objectPosition=k==='flash'?'83% 44%':'50% 42%'
 }
 image.style.filter=filters[f]
 });
 dirty=true;queue()
};
play.onclick=()=>{
 if(auto){pause();return}
 if(p>=2.96){window.scrollTo({top:0,behavior:'instant'});p=target=0;dirty=true}
 auto=true;autoFrom=Math.floor(p)+Math.acos(1-2*(p%1))/Math.PI*.78+.1;autoStart=performance.now();
 play.setAttribute('aria-label','Pause story');play.innerHTML=icon('pause');queue()
};
const today=new Date();quick.querySelector('input').min=today.getFullYear()+'-'+two(today.getMonth()+1)+'-'+two(today.getDate());
quick.onsubmit=e=>{e.preventDefault();draft.date=quick.querySelector('input').value;book()};
function interrupt(){if(auto)pause()}
for(const evt of ['wheel','touchstart','keydown'])addEventListener(evt,e=>{if(e.target.closest?.('#playStory')&&e.type!=='wheel')return;interrupt()},{passive:true});
document.addEventListener('click',e=>{if(e.target.closest('a'))interrupt()});
pin.addEventListener('pointermove',e=>{
 if(manual||e.pointerType==='touch'||modal.open||p>.54&&p<1.01||p>2.98)return;
 tx=clamp((e.clientX/innerWidth-.55)*2.5,-1,1);ty=clamp((e.clientY/innerHeight-.5)*2,-1,1);queue()
},{passive:true});
pin.addEventListener('pointerleave',()=>{tx=ty=0;queue()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else handleScroll()});
addEventListener('scroll',handleScroll,{passive:true});addEventListener('resize',layout);reduced.addEventListener?.('change',layout);
layout();window.updateStrip();draw(p,true);setTimeout(request3D,260);
})();

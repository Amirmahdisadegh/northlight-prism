const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], el=id=>document.getElementById(id);
const icon=n=>'<i aria-hidden="true"><svg viewBox="0 0 24 24"><use href="#'+n+'"/></svg></i>';
$$('i[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i));
const logo='<svg viewBox="0 0 44 44" aria-hidden="true">'+Array.from({length:10},(_,i)=>'<path transform="rotate('+i*36+' 22 22)" fill="currentColor" d="M21 1Q24 -1 27 2L24 15 18 19Z"/>').join('')+'</svg>Northlight';
$$('.brand').forEach(b=>b.innerHTML=logo);
const staticView=/[?&]static\b/.test(location.search),reduced=staticView?{matches:true,addEventListener(){}}:matchMedia('(prefers-reduced-motion: reduce)'),ease='cubic-bezier(.18,.85,.24,1)';
const motion=(node,frames,ms=480,delay=0)=>!node.animate?{finished:Promise.resolve()}:node.animate(frames,{duration:reduced.matches?1:ms,easing:ease,delay:reduced.matches?0:delay,fill:'backwards'});
function rise(node,delay=0){motion(node,[{opacity:0,translate:'0 22px',filter:'blur(5px)'},{opacity:1,translate:'0 0',filter:'none'}],600,delay)}
const photo=k=>'assets/'+k+'.webp', two=n=>('0'+n).slice(-2);
const desc={flash:'After hours',glam:'Studio glam',g4:'Just married',v360:'One more song',g1:'Under the lights',g2:'A toast',g3:'Dance floor',openair:'All together',roaming:'First dance',corporate:'The gala',party:'Confetti hour',digital:'Cheers',card:'Best friends',scribble:'Signed prints'};
const gallery=['flash','g4','glam','v360','g1','digital','openair','g3','g2','roaming','party','scribble'];
const nav=$('#nav'),menu=$('.menu'),modal=$('#modal'),content=$('#content');
function toggleMenu(open){$('nav').classList.toggle('open',open);$('nav').classList.toggle('navdrop',open);menu.setAttribute('aria-expanded',open);menu.setAttribute('aria-label',open?'Close menu':'Open menu');menu.innerHTML=icon(open?'cross':'menu')}
menu.onclick=e=>{e.stopPropagation();toggleMenu(!$('nav').classList.contains('open'))};
document.addEventListener('click',e=>{if(!e.target.closest('.menu')&&$('nav').classList.contains('open'))toggleMenu(false)});
function scrolled(){nav.classList.toggle('solid',window.scrollY>Math.max(25,(window.headerEdge||0)+24))}
addEventListener('scroll',scrolled,{passive:true});scrolled();
function swipe(node,fn){
 let x=0,y=0;node.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
 node.addEventListener('touchend',e=>{let dx=x-e.changedTouches[0].clientX,dy=y-e.changedTouches[0].clientY;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.4)fn(Math.sign(dx))},{passive:true})
}
document.addEventListener('pointermove',e=>{
 if(reduced.matches||e.pointerType==='touch')return;
 const g=e.target.closest('.glass');if(g){let r=g.getBoundingClientRect();g.style.setProperty('--shine',((e.clientX-r.left)/r.width*100)+'%')}
},{passive:true});
const booths=[
 ['Open-Air Booth','flash','Room for the whole crew.','A studio backdrop, soft light and instant prints. Gather up to ten friends and take as many shots as you like.','Groups of up to 10','Prints'],
 ['Black & White Glam','glam','Timeless studio portraits.','Soft, even light and a high-contrast monochrome finish. Each pair takes home a portrait and a digital copy.','Studio lighting','Prints'],
 ['360 Video Booth','v360','Slow motion, full volume.','Step onto the platform while a camera circles your group. Leave with a short slow-motion clip made for sharing.','Video','Slow motion'],
 ['AI Photo Booth','party','A whole new world in a frame.','Choose a theme, then turn each portrait into a stylised scene. Preview the result before choosing what to share.','Custom themes','Digital'],
 ['Trading Card Booth','card','Turn guests into collectibles.','Give each guest a printed card with their portrait, nickname and playful stats in your team colours.','Custom artwork','Prints'],
 ['Roaming Booth','g3','The booth comes to you.','A host brings a handheld booth to the dance floor and dinner tables. Guests can take posed photos and share them in seconds.','No fixed space','Digital'],
 ['Event Photography','roaming','The moments between poses.','A roaming photographer captures candid moments and crowd shots throughout your event. Relive them in a curated online album.','Candid coverage','Gallery'],
 ['Digital Booth','digital','Photos and looping GIFs.','A compact, self-serve booth for quick portraits and looping GIFs, with instant sharing by QR code.','GIFs','Small footprint'],
 ['Scribble Booth','scribble','Draw, sign and print.','Guests add drawings, signatures or a note to each picture using a touchscreen. Print a copy for the guest book.','Touchscreen','Prints']
];
const events=['All 9','Weddings','Corporate','Parties'],types=['Wedding','Corporate / Brand','Private party','Other event'],groups=[booths.map((_,i)=>i),[1,0,6,8],[3,4,5,7],[2,8,5,0]];
let eventType=0,chosen=-1,activeFilter=0;
function slide(p){let b=p.querySelector('[aria-pressed=true]'),s=p.querySelector('.slider');if(!b)return;s.style.width=b.offsetWidth+'px';s.style.transform='translateX('+b.offsetLeft+'px)'}
function pills(p,items,index,cb){p.innerHTML='<span class="slider"></span>'+items.map((a,i)=>'<button aria-pressed="'+(index===i)+'">'+a+'</button>').join('');let tabs=[...p.querySelectorAll('button')];tabs.forEach((b,i)=>b.onclick=()=>{tabs.forEach(t=>t.setAttribute('aria-pressed',t===b));slide(p);cb(i)});slide(p)}
function cards(n){
 activeFilter=n;if(n)eventType=n-1;
 $('#grid').innerHTML=groups[n].map((id,j)=>{let [name,img,line]=booths[id];return '<button class="card" data-id="'+id+'"><img loading="lazy" src="'+photo(img)+'" alt=""><span class="glass tag">'+(n&&j===0?'Top pick':two(id+1))+'</span><span class="round glass">'+icon('up')+'</span><span><strong>'+name+'</strong><small>'+line+'</small></span></button>'}).join('');
 $$('.card').forEach((c,j)=>{rise(c,j*42);c.onclick=()=>detail(+c.dataset.id,c)})
}
pills($('.filters'),events,0,cards);cards(0);
addEventListener('resize',()=>{$$('.pills').forEach(slide);if(innerWidth>850)toggleMenu(false)});
document.fonts?.ready.then(()=>$$('.pills').forEach(slide));
let lastTrigger=null,returnRect=null,mode='',raf=0,closeBusy=false;
function show(html,title,kind='sheet',trigger=null){
 window.pauseStory?.();
 cancelAnimationFrame(raf);
 if(!modal.open){lastTrigger=trigger||document.activeElement;returnRect=trigger?.getBoundingClientRect()}
 mode=kind;modal.className=kind==='view'||kind==='reel'?'viewer':'';modal.setAttribute('aria-label',title);
 content.innerHTML=html;if(!modal.open)modal.showModal();else $('.close').focus({preventScroll:true});modal.scrollTop=0;
 if(kind==='sheet')rise(content);
}
function fly(node,r,back=false){
 const t=node.getBoundingClientRect();if(!r||!r.width||!t.width||r.y>innerHeight||r.bottom<0)return;
 let key=[{transform:'translate('+(r.left+r.width/2-t.left-t.width/2)+'px,'+(r.top+r.height/2-t.top-t.height/2)+'px) scale('+(r.width/t.width)+','+(r.height/t.height)+')',borderRadius:'36px',opacity:.45,filter:'blur(4px)'},{transform:'none',borderRadius:getComputedStyle(node).borderRadius,opacity:1,filter:'none'}];
 return motion(node,back?key.reverse():key,back?280:620)
}
async function close(){
 if(closeBusy||!modal.open)return;closeBusy=true;cancelAnimationFrame(raf);
 const target=mode==='view'?$('.pic img'):mode==='detail'?$('.detail img'):null;
 const anim=target&&fly(target,returnRect,true);if(anim)await anim.finished.catch(()=>{});
 modal.close();content.replaceChildren();mode='';closeBusy=false;
 window.updateStrip?.();
 if(lastTrigger?.isConnected)lastTrigger.focus({preventScroll:true});lastTrigger=null;returnRect=null
}
$('.close').onclick=close;modal.oncancel=e=>{e.preventDefault();close()};modal.onclick=e=>{if(e.target===modal||e.target.classList.contains('view'))close()};
function detail(id,trigger,matched=false){
 const [name,img,,copy,...tags]=booths[id];
 show('<div class="detail"><img src="'+photo(img)+'" style="object-position:'+(img==='flash'?'75%':'center')+'" alt="'+name+'"><div class="sheet"><div class="label">'+(matched?'Your match':'Experience '+two(id+1)+' / 09')+'</div><h2>'+name+'</h2><p>'+copy+'</p><div class="tags">'+tags.map(t=>'<span>'+t+'</span>').join('')+'</div><button class="btn dark" id="choose">Check my date '+icon('up')+'</button>'+(matched?'<button class="back">Retake quiz</button>':'')+'</div></div>',name,'detail',trigger);
 if(trigger)fly($('.detail img'),returnRect);rise($('.detail .sheet'),120);
 $('#choose').onclick=()=>{chosen=id;book()};if(matched)$('.back').onclick=()=>quiz()
}
const questions=[['What’s the occasion?',types],['What should guests take home?',['A printed keepsake','A shareable clip or image','Candid photographs']],['What’s the mood?',['Elegant and timeless','Big, playful energy','Personal and creative']]];
let answers=[];
function quiz(step=0){
 if(step===0)answers=[];
 if(step===3){
 const [event,format,vibe]=answers;eventType=event;
 const matrix=[[[1,0,8],[1,4,4],[0,8,4],[1,0,8]],[[7,2,3],[7,2,3],[7,2,3],[7,2,3]],[[6,5,6],[6,5,5],[6,5,5],[6,5,6]]];
 detail(matrix[format][event][vibe],null,true);return}
 const [q,opts]=questions[step];
 show('<div class="sheet"><div class="label">Booth finder · '+two(step+1)+' / 03</div><h2>'+q+'</h2><div class="choices">'+opts.map(o=>'<button class="choice">'+o+icon('arrow')+'</button>').join('')+'</div>'+(step?'<button class="back">Back</button>':'')+'</div>',q);
 $$('.choice').forEach((b,i)=>b.onclick=()=>{answers[step]=i;quiz(step+1)});if(step)$('.back').onclick=()=>quiz(step-1)
}
$$('[data-find]').forEach(b=>b.onclick=()=>quiz());
const rail=$('.rail');
rail.innerHTML=gallery.map(k=>'<button class="frame" aria-label="Open '+desc[k]+'"><img loading="lazy" alt="" style="object-position:'+(k==='flash'?'75%':'center')+'" src="'+photo(k)+'"></button>').join('');
$$('.frame').forEach((b,i)=>b.onclick=()=>viewer(gallery[i],b));
function roll(dir){let gap=$$('.frame')[1].offsetLeft-$('.frame').offsetLeft;rail.scrollTo({left:dir===1&&rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2?0:dir===-1&&rail.scrollLeft<2?rail.scrollWidth:rail.scrollLeft+dir*gap,behavior:reduced.matches?'instant':'smooth'})}
$('.mid .prev').onclick=()=>roll(-1);$('.mid .next').onclick=()=>roll(1);
const quotes=[['“We found a photo of both our grandmas in sunglasses the next morning. It’s on our fridge now.”','Maya & Jules · Wedding'],['“The trading cards got people talking to each other before the first speaker even went on.”','Alex R. · Brand launch'],['“The roamer caught everyone, even the friends who never leave the dance floor.”','Sam L. · Birthday party']];
$('.dots').innerHTML=quotes.map((q,i)=>'<button aria-label="Review '+(i+1)+'"></button>').join('');
$$('.dots button').forEach((b,i)=>b.onclick=()=>{$$('.dots button').forEach(x=>x.classList.toggle('active',x===b));$('#quote').innerHTML='<blockquote>'+quotes[i][0]+'</blockquote><p>'+quotes[i][1]+'</p>';rise($('#quote'))});$('.dots button').click();
const filters=['none','grayscale(1) contrast(1.12)','sepia(.45) saturate(1.25) contrast(1.08)'],strip=[];
let gi=0,look=0;
function viewer(k,trigger){
 gi=gallery.indexOf(k);look=0;
 show('<div class="view"><div class="pills looks" role="group" aria-label="Photo finish"></div><div class="stage"><button class="round glass prev" aria-label="Previous photo">'+icon('arrow')+'</button><div class="pic"><img alt=""><span class="caption glass"></span></div><button class="round glass next" aria-label="Next photo">'+icon('arrow')+'</button></div><div class="row"><div class="tray"></div><button class="btn pearl add"></button><button class="btn glass save">'+icon('download')+' Save strip</button></div></div>','Photo studio','view',trigger);
 pills($('.looks'),['Original','Glam B&W','Vintage'],0,i=>{look=i;$('.pic img').style.filter=filters[i]});
 showPic(0);drawTray();
 $('.stage .prev').onclick=()=>showPic(-1);$('.stage .next').onclick=()=>showPic(1);swipe($('.pic'),showPic);
 $('.add').onclick=()=>{
 if(strip.length===3){close().then(()=>{window.jumpToStrip?.();if(el('home').classList.contains('simple'))window.scrollTo({top:0,behavior:'instant'})});return}
 strip.push([gallery[gi],look]);drawTray();
 const target=$$('.tray button').at(-1),src=$('.pic img');
 target.style.pointerEvents='none';fly(target,src.getBoundingClientRect())?.finished.finally(()=>target.style.pointerEvents='');if(strip.length<3)showPic(1)
 };
 $('.save').onclick=async()=>{const b=$('.save');try{await saveStrip();if(b.isConnected)b.innerHTML=icon('download')+' Save again'}catch{b.textContent='Retry save'}}
}
$('#studio').onclick=()=>viewer('flash',$('#studio'));
function showPic(d){
 gi=(gi+d+gallery.length)%gallery.length;
 const key=gallery[gi],node=$('.pic img');node.style.pointerEvents='none';node.src=photo(key);node.alt=desc[key];node.style.filter=filters[look];
 $('.caption').textContent=two(gi+1)+' / '+gallery.length+'  ·  '+desc[key];
 if(!d){node.decode().then(()=>{if(node.isConnected)fly(node,returnRect)}).catch(()=>{})}
 else motion(node,[{opacity:0,transform:'translateX('+d*55+'px) scale(.94)',filter:'blur(9px)'},{opacity:1,transform:'none',filter:filters[look]}],470)
}
function drawTray(){
 window.updateStrip?.();
 $('.tray').innerHTML=strip.map(([k,i],j)=>'<button aria-label="Remove photo '+(j+1)+'"><img alt="" style="filter:'+filters[i]+';object-position:'+(k==='flash'?'78%':'50%')+'" src="'+photo(k)+'"></button>').join('')+'<span></span>'.repeat(3-strip.length);
 $$('.tray button').forEach((b,i)=>b.onclick=()=>{strip.splice(i,1);drawTray()});$('.add').innerHTML=strip.length===3?'View my strip '+icon('arrow'):icon('plus')+' Add to strip ('+strip.length+'/3)';$('.save').disabled=strip.length!==3;$('.save').innerHTML=icon('download')+' Save strip'
}
async function saveStrip(){
 const cv=document.createElement('canvas');cv.width=900;cv.height=2190;const ctx=cv.getContext('2d');ctx.fillStyle='#faf9ff';ctx.fillRect(0,0,900,2190);
 for(const [j,[k,f]] of strip.slice().entries()){
 let im=new Image();im.src=photo(k);await im.decode();
 const scale=Math.max(820/im.width,636/im.height),w=820/scale,h=636/scale;
 const filterOK='filter' in ctx;
 if(filterOK)ctx.filter=filters[f];ctx.drawImage(im,(im.width-w)*(k==='flash'?.95:.5),(im.height-h)*.42,w,h,40,40+j*666,820,636);
 if(!filterOK&&f){
 const data=ctx.getImageData(40,40+j*666,820,636),pixels=data.data;
 for(let at=0;at<pixels.length;at+=4){
 const r=pixels[at],g=pixels[at+1],b=pixels[at+2],l=.2126*r+.7152*g+.0722*b;
 if(f===1)pixels[at]=pixels[at+1]=pixels[at+2]=(l-128)*1.12+128;
 else{pixels[at]=r*.65+l*.52;pixels[at+1]=g*.65+l*.39;pixels[at+2]=b*.65+l*.24}
 }
 ctx.putImageData(data,40,40+j*666)
 }
 }
 ctx.filter='none';ctx.fillStyle='#171128';ctx.textAlign='center';ctx.font='600 58px DM, sans-serif';ctx.fillText('✦ Northlight',450,2120);
 let link=document.createElement('a');link.download='Northlight-Photostrip.jpg';link.href=cv.toDataURL('image/jpeg',.94);link.click()
}
let paused=false;
function reel(){
 show('<div class="reel"><img alt=""><div class="reelBar"><div></div></div><div class="reelInfo"><div class="label"></div><h2></h2></div><button class="round glass" aria-label="Pause">'+icon('pause')+'</button></div>','Photo highlights','reel');
 const keys=['flash','g4','openair','g1','v360','g3'],labels=['After hours.','Just married.','Strike a pose.','Feet off the floor.','One more song.','The life of the party.'];
 let t=0,prev=performance.now(),last=-1;paused=false;
 const btn=$('.reel button');btn.onclick=()=>{paused=!paused;btn.innerHTML=icon(paused?'play':'pause');btn.setAttribute('aria-label',paused?'Play':'Pause');$('.reel img').style.animationPlayState=paused?'paused':'running'};
 function tick(now){
 if(mode!=='reel'||closeBusy)return;
 if(!paused)t+=Math.min(100,now-prev);prev=now;let i=Math.floor(t/3000);
 if(i>=keys.length){close();return}
 if(last!==i){
 last=i;let im=new Image();im.src=photo(keys[i]);im.alt=desc[keys[i]];$('.reel img').replaceWith(im);$('.reelInfo .label').textContent='Northlight  /  '+two(i+1)+' of 06';$('.reelInfo h2').innerHTML='<em>'+labels[i]+'</em>';rise($('.reelInfo h2'))
 }
 $('.reelBar div').style.transform='scaleX('+t/18000+')';raf=requestAnimationFrame(tick)
 }raf=requestAnimationFrame(tick)
}
$('[data-reel]').onclick=reel;
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!modal.open)toggleMenu(false);
 if(mode==='reel'&&e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();$('.reel button').click()}
 const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;
 if(mode==='view')showPic(d);else if(!modal.open&&e.target.tagName!=='INPUT'&&scrollY<el('home').offsetHeight-innerHeight+10)window.storyStep?.(d)
});
const extras=['Photo keychains','Guest book','Custom backdrop','Branded overlays','Props'],selectedExtras=new Set();
$('#addons').innerHTML=extras.map(x=>'<button aria-pressed="false">'+icon('plus')+x+'</button>').join('');
$$('#addons button').forEach((b,i)=>b.onclick=()=>{let x=extras[i];const on=b.classList.toggle('active');b.setAttribute('aria-pressed',on);if(on)selectedExtras.add(x);else selectedExtras.delete(x);b.innerHTML=icon(on?'check':'plus')+x});
const faqs=[['How much does a booth cost?','Your quote depends on the booth, rental hours, venue and extras. Choose a booth or select “Not sure yet” in the date form to start a custom plan.'],['What if I’m short on space?','The digital booth works well in smaller rooms. Our roaming options move with your guests and need no permanent booth area.'],['Can we combine experiences?','Yes. Pair a portrait booth with roaming photography, for example. Include your second choice in the notes on your inquiry.'],['Can you match our brand?','We can customise the backdrop, print layout and digital overlays using your colours, logo and event artwork.'],['When will we get the photos?','Guests can share individual photos during the event. The host receives a link to the private gallery the next day.']];
$('.faqs').innerHTML=faqs.map(([q,a],i)=>'<details name="questions" '+(i===0?'open':'')+'><summary>'+q+'</summary><p>'+a+'</p></details>').join('');
$$('details').forEach(d=>d.ontoggle=()=>{if(d.open)rise(d.querySelector('p'))});
let draft={};
function book(){
 const now=new Date(),today=now.getFullYear()+'-'+two(now.getMonth()+1)+'-'+two(now.getDate());
 const options=(list,index)=>list.map((n,i)=>'<option '+(i===index?'selected':'')+'>'+n+'</option>').join('');
 show('<form class="sheet"><div class="label">Event inquiry · Preview</div><h2>Check your <em>date.</em></h2><p>Build your event plan. This demo doesn’t send details or reserve a date.</p><div class="fields"><label>Event type<select name="type">'+options(types,eventType)+'</select></label><label>Event date<input type="date" name="date" required min="'+today+'"></label><label class="wide">Experience<select name="experience">'+options(['Not sure yet',...booths.map(b=>b[0])],chosen+1)+'</select></label><label>Your name<input name="name" autocomplete="name" placeholder="First name" required maxlength="60"></label><label>Email<input type="email" autocomplete="email" name="email" placeholder="you@example.ca" required maxlength="120"></label><label class="wide">Notes (optional)<input name="notes" placeholder="City, guest count or a second booth" maxlength="240"></label></div><small>Extras · '+([...selectedExtras].join(', ')||'None selected')+'</small><button class="btn dark" type="submit">Preview inquiry '+icon('arrow')+'</button></form>','Check your date');
 const f=$('#content form');for(const [key,value] of Object.entries(draft))f.elements.namedItem(key).value=value;
 f.oninput=()=>{let {type,experience,...rest}=Object.fromEntries(new FormData(f));eventType=types.indexOf(type);chosen=booths.findIndex(b=>b[0]===experience);draft=rest};
 f.onsubmit=e=>{e.preventDefault();f.oninput();
 const data=Object.fromEntries(new FormData(f));
 show('<div class="sheet"><div class="label">Preview only · Nothing sent</div><h2>Your event <em>plan.</em></h2><p class="summary"></p><button class="btn dark edit">Edit details</button><button class="back">Done</button></div>','Inquiry preview');
 $('.summary').textContent=[data.name+' · '+data.email,data.type+' · '+data.date,data.experience,...selectedExtras,data.notes].filter(Boolean).join('\n');$('.edit').onclick=book;$('.back').onclick=()=>{draft={};el('quickDate').reset();close()}
 }
}
$$('[data-book]').forEach(b=>b.onclick=book);
document.addEventListener('pointerdown',e=>{
 const t=e.target.closest('.glass:not(.dock,.lens), .card, .frame');if(!t||reduced.matches)return;
 const r=t.getBoundingClientRect(),bubble=document.createElement('span');bubble.className='ring';bubble.style.left=e.clientX-r.left+'px';bubble.style.top=e.clientY-r.top+'px';t.append(bubble);
 motion(bubble,[{transform:'scale(.4)',opacity:.95},{transform:'scale(5.5)',opacity:0}],720).finished.finally(()=>bubble.remove())
},{passive:true});
if('IntersectionObserver' in window){
 const appear=new IntersectionObserver(entries=>entries.forEach(t=>{if(t.isIntersecting){rise(t.target);appear.unobserve(t.target)}}),{rootMargin:'0px 0px -4% 0px'});
 $$('.title,.steps article,.extras,#faq,footer h2,.match').forEach(n=>appear.observe(n))
}

// Use the map's own pin, including its title, as the target of the speech tail.
let dock=null;
function layoutDiary(){
 if(!dock)return;
 const {panel,pin,t}=dock;
 const top=H<=580?8:Math.ceil(document.querySelector('header').getBoundingClientRect().bottom)+12;
 const bottom=H-foot-(H>580?13:6),room=bottom-top;
 const portrait=W<570&&room>W*.95||room>W*1.16;
 const edge=clamp(W*.036,10,38);
 const size=Math.round(clamp(Math.min(W*.18,room*.15),46,96));
 pin.style.setProperty('--size',size+'px');
 const pinWidth=pin.offsetWidth,pinHeight=pin.offsetHeight;
 const tipGap=portrait?22:clamp(W*.035,22,35);
 const roomH=room-(portrait?pinHeight+tipGap:0);
 const roomW=W-edge*2-(portrait?0:pinWidth+tipGap);
 const cap=panel===comicPage?555:500;
 const strip=roomH<310;
 panel.classList.toggle('compact',strip);
 const frame=strip?30:roomH<418?52:70;
 let width=Math.floor(Math.min(cap,roomW,panel===comicPage?roomH-frame:Infinity));
 width=Math.max(145,width);
 panel.style.width=width+'px';
 panel.style.setProperty('--height',Math.floor(roomH)+'px');
 if(panel===comicPage){
  const drawing=panel.querySelector('.drawing');
  drawing.style.width='100%';
  const title=panel.querySelector('.inkTitle');
  title.classList.toggle('tight',width<310);
  const excess=panel.offsetHeight-Math.floor(roomH);
  if(excess>0)drawing.style.width=Math.max(112,drawing.clientWidth-excess-1)+'px'
 }
 const height=panel.offsetHeight;
 // East-facing pins sit on the right, western ones on the left. On tall
 // screens retain the native horizontal offset instead of centering every tail.
 const side=portrait?'bottom':t.ll[0]>=113?'right':'left';
 const sign=side==='left'?-1:1;
 const drift=clamp((t.ll[0]-110)*.009,-.22,.22);
 let x,y,tip,X,Y;
 if(portrait){
  x=(W-width)/2;y=top+(roomH-height)*.43;
  tip=Math.round(width*(.5+drift));
  X=x+tip+(t.id==='sh'?size*.125:0);Y=y+height+tipGap+pinHeight/2
 }else{
  const inset=edge+Math.max(0,roomW-width)*.25;
  x=side==='right'?inset:W-inset-width;y=top+(room-height)*.45;
  tip=Math.round(clamp(height*(.51+(33-t.ll[1])*.008),pinHeight*.6,height-pinHeight*.6));
  X=x+(side==='right'?width:0)+sign*(tipGap+pinWidth/2);Y=y+tip+Math.min(8,pinHeight*.09)
 }
 panel.dataset.side=side;
 panel.style.left=Math.round(x)+'px';panel.style.top=Math.round(y)+'px';
 panel.style.setProperty('--tip',tip+'px');
 panel.style.transformOrigin=portrait?tip+'px 100%':(side==='left'?'0 ':'100% ')+tip+'px';
 dock.target=[Math.round(X),Math.round(Y)];
 // Rotate towards the free part of the globe, then compensate in screen space
 // for the small remaining difference. The city remains at its true coordinates.
 const zoom=portrait?1.56:1.43;
 const yaw=clamp((X-W/2)/(R*zoom)*43,-27,27);
 const pitch=clamp((Y-baseY)/(R*zoom)*40,-22,34);
 const aim=[t.ll[0]-yaw,clamp(t.ll[1]+pitch,-78,78)];
 const projection=d3.geoOrthographic().translate([0,0]).rotate([-aim[0],-aim[1]]).scale(R*zoom);
 const [dx,dy]=projection(t.ll);
 dock.camera={aim,zoom,x:X-W/2-dx,y:Y-baseY-dy}
}
function alignDiary(frame,progress){
 const {aim,zoom,x,y}=frame.camera;
 const start=frame.from;
 center=d3.geoInterpolate(start.center,aim)(progress);
 scale=mix(start.scale,zoom,progress);
 px=mix(start.x,x,progress);py=mix(start.y,y,progress);
 schedule()
}
function positionDiary(t,panel,ready){
 const pin=nodes[t.id];
 const frame=dock={panel,t,pin,from:{center:center.slice(),x:px,y:py,scale}};
 $('map').classList.add('anchored');
 pin.hidden=false;pin.classList.remove('dot');pin.classList.add('currentCity');
 pin.setAttribute('aria-current','location');$('pins').inert=true;
 panel.classList.add('bubble','settling');
 panel.insertAdjacentHTML('beforeend','<svg class="tail" aria-hidden="true" viewBox="0 0 26 16"><path d="M1 1.5 Q5 2 12.5 14 Q13 15 14 14 Q20 3 25 1.5"/></svg>');
 layoutDiary();
 // Product screenshots and covers can finish loading after the note opens.
 // Remeasure its final bounds so the tail and the pin stay paired.
 if(panel===modal&&window.ResizeObserver){
  frame.observer=new ResizeObserver(()=>{
   if(dock!==frame)return;
   const size=panel.offsetWidth+':'+panel.offsetHeight;
   if(size===frame.lastSize)return;
   frame.lastSize=size;resizeDiary()
  });
  frame.observer.observe(panel)
 }
 const leaf=turnLeaf(frame);
 if(leaf)panel.classList.remove('settling');
 const duration=reduce.matches?0:leaf?530:460;
 const start=performance.now();
 function glide(now){
  if(dock!==frame)return;
  const progress=duration?clamp((now-start)/duration,0,1):1;
  alignDiary(frame,smooth(progress));
  if(progress<1){frame.raf=requestAnimationFrame(glide);return}
  frame.raf=0;
  render();
  panel.classList.remove('settling');
  frame.clearLeaf?.();
  if(!reduce.matches&&!leaf)frame.enter=panel.animate([
   {opacity:0,transform:'scale(.90)'},{opacity:1,transform:'scale(1)'}
  ],{duration:235,easing:'cubic-bezier(.2,.8,.3,1)'});
  ready?.()
 }
 glide(start)
}
function resizeDiary(){
 if(!dock)return;
 layoutDiary();if(!dock.raf)alignDiary(dock,1)
}
function releaseDiary(){
 if(!dock)return;
 dock.observer?.disconnect();dock.clearLeaf?.();cancelAnimationFrame(dock.reverseFrame);
 const {panel,pin,raf:motion,enter,exit}=dock;dock=null;
 cancelAnimationFrame(motion);enter?.cancel();exit?.cancel();
 pin.classList.remove('currentCity');pin.removeAttribute('aria-current');$('pins').inert=false;
 panel.classList.remove('settling','bubble','compact');
 panel.style.cssText='';delete panel.dataset.side;panel.querySelector('.tail')?.remove();
 $('map').classList.remove('anchored');
 schedule()
}
function foldDiary(next,backToStage=false){
 if(!dock||reduce.matches||dock.raf){next();return}
 const frame=dock;
 if(frame.exit)return;
 if(reading)clearTimeout(reading.timer);
 frame.enter?.cancel();
 if(backToStage&&returnLeaf(frame,next))return;
 frame.exit=frame.panel.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.93)'}],
  {duration:165,easing:'ease-in',fill:'forwards'});
 frame.exit.finished.then(()=>{if(dock===frame)next()},()=>{})
}
function restoreScene(){
 if(selected>=0&&!stage.hidden)moveTo(projects[selected].ll,closeUp?2.85:1.24,false)
}

const comicPage=document.getElementById('comicPage');
let reading=null,requestedComic=null;
function prepare(t){
 if(!t)return;
 const picture=new Image();
 picture.src=t.comic||comicSource(t);
 return picture
}
function discardPage(){
 requestedComic=null;
 if(!reading)return;
 clearTimeout(reading.timer);
 for(const a of reading.actions)a.cancel();
 releaseDiary();
 reading=null;comicPage.hidden=true;comicPage.replaceChildren();
 $('map').classList.remove('reading')
}
function endReading(){
 const prev=reading;
 if(!prev)return;
 const {t,preview}=prev;
 if(preview==='stop'){foldDiary(()=>{halt();restoreScene()});return}
 const next=nextTrip(t.i);
 if(next==null)startEnding();
 else visit(next,true,preview==='pair'?'stop':false)
}
function clockPage(){
 if(!reading||!running)return;
 reading.started=performance.now();reading.timer=setTimeout(endReading,reading.left)
}
function pausePage(){
 if(!reading||!running)return;
 clearTimeout(reading.timer);
 if(reading.started)reading.left=Math.max(350,reading.left-(performance.now()-reading.started));
 running=false;
 for(const a of reading.actions)if(a.playState==='running')a.pause();
 controls()
}
function togglePage(){
 if(running){pausePage();return}
 running=true;
 for(const a of reading.actions)if(a.playState==='paused')a.play();
 if(!reading.timed){
  reading.timed=true;
  const duration=beats[reading.t.key][2];
  reading.left=Math.max(3800,duration-(reading.actions[0]?.currentTime||0))
 }
 if(!dock?.raf)clockPage();controls()
}
// Completion belongs to a page. A city gets one small postmark.
const finished=new Set(), stampKey='offdesk:'+location.pathname+':'+journalConfig.year+':read';
function restoreStamps(){
 try{for(const k of JSON.parse(localStorage.getItem(stampKey)||'[]')){
  const t=projects.find(t=>t.key===k);if(t)stamp(t,false)
 }}catch{}
}
function stamp(t,store=true){
 if(finished.has(t.key))return;
 finished.add(t.key);
 const pin=nodes[t.id];pin.classList.add('stamped');
 pin.setAttribute('aria-label','转到'+t.name+'，已读过手记');
 if(store)try{localStorage.setItem(stampKey,JSON.stringify([...finished]))}catch{}
}
function watchNote(t){
 paper.onscroll=()=>{
  if(modal.open&&paper.scrollTop+paper.clientHeight>=paper.scrollHeight-6){
   stamp(t);paper.onscroll=null
  }
 };
 requestAnimationFrame(()=>paper.onscroll?.())
}
// First pause, optional third beat, total time in milliseconds.
function bindSwipe(panel,state){
 let start=null,ignoreClick=false;
 panel.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0){start=null;return}
  ignoreClick=false;start=[e.clientX,e.clientY,e.pointerId];
  panel.setPointerCapture(e.pointerId)
 };
 panel.onpointercancel=()=>{start=null};
 panel.onpointerup=e=>{
  if(!start||start[2]!==e.pointerId||state!==reading)return;
  const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;
  if(Math.abs(dx)<Math.max(40,panel.offsetWidth*.13)||Math.abs(dx)<Math.abs(dy)*1.6)return;
  ignoreClick=true;
  const button=$(dx<0?'afterComic':'prevComic');
  if(!button.disabled)button.click()
 };
 panel.addEventListener('click',e=>{
  if(ignoreClick&&e.detail){ignoreClick=false;e.stopImmediatePropagation();e.preventDefault()}
 },true)
}

function revealPage(){
 const state=reading;
 if(!state)return;
 for(const a of state.actions)a.cancel();
 state.actions=[];
 const animate=(el,delay,duration)=>{
  if(!el||reduce.matches)return;
  state.actions.push(el.animate([{opacity:0,translate:'0 3px'},{opacity:1,translate:'0 0'}],{delay,duration,easing:'ease-out',fill:'backwards'}))
 };
 const parts=comicPage.querySelectorAll('.drawing img');
 const [second,third,duration]=beats[state.t.key];
 animate(parts[0],0,450);
 animate(parts[1],second,490);
 if(third)animate(parts[2],third,460);
 const last=state.actions[state.actions.length-1];
 const complete=()=>{if(reading===state){stamp(state.t);}};
 if(last)last.finished.then(complete,()=>{});else complete();
 if(running){clearTimeout(state.timer);state.left=duration;clockPage()}
}
function showComic(t,picture,preview=false){
 const pending={};
 requestedComic=pending;
 const display=()=>{
  if(requestedComic!==pending||t.i!==selected)return;
  if(!picture.naturalWidth){
   halt();openTrip(t.i);return
  }
  discardPage();
  reading={t,preview,actions:[],timed:running,left:beats[t.key][2]};
  const title=t.title;
  const shortTitle=title.startsWith(t.name)?title.slice(t.name.length):title;
  comicPage.innerHTML='<div class="inkTitle"><h2><b>'+escapeText(t.name)+'</b> '+escapeText(shortTitle)+'</h2><time>'+t.day+'</time><button id="fold" aria-label="收起漫画">×</button></div><button class="drawing" aria-label="放大漫画"><span></span></button><div class="inkFoot"><button id="reveal">↻ 再看一遍</button></div>';
  const panel=comicPage.querySelector('.drawing');
  panel.setAttribute('aria-label','放大漫画。'+t.panels.join(' '));
  picture.alt=t.panels.join(' ');picture.draggable=false;
  panel.firstChild.append(picture);
  for(let n=0;n<(1);n++){
   const layer=document.createElement('span'),part=picture.cloneNode();
   part.alt='';layer.append(part);panel.append(layer)
  }
  bindSwipe(panel,reading);
  panel.onclick=()=>{
   if(!reading||dock?.exit)return;
   pausePage();for(const a of reading.actions)a.finish();
   $('full').replaceChildren(picture.cloneNode());$('mediaTitle').textContent=t.name+' · '+shortTitle;

   $('light').classList.add('inkZoom');$('light').showModal()
  };
  $('reveal').onclick=()=>{pausePage();reading.timed=false;revealPage()};
  $('fold').onclick=()=>foldDiary(()=>{halt();restoreScene();stage.querySelector('.tag')?.focus({preventScroll:true})});
  comicPage.hidden=false;$('map').classList.add('reading');
  controls();positionDiary(t,comicPage,revealPage);
  if(running)prepare(projects[nextTrip(t.i)])
 };
 if(picture.complete)display();else picture.onload=picture.onerror=display
}
function comicNav(t){
 $('caption').innerHTML='<button id="prevComic">‹ 上一篇</button><button id="readCurrent">读手记</button><button id="afterComic"></button><button id="back">回到地球</button>';
 const prev=sequence[sequence.indexOf(t.i)-1],next=nextTrip(t.i);
 $('prevComic').disabled=prev==null;
 $('prevComic').onclick=()=>visit(prev,running,false,true);
 $('afterComic').textContent=next==null?'尾声 ›':'下一篇 ›';
 $('afterComic').onclick=()=>next==null?startEnding():visit(next,running,false,true);
 $('readCurrent').onclick=()=>openTrip(t.i);
 $('back').onclick=home;
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&reading)pausePage()});

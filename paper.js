function putAway(){
 if(stage.hidden||reduce.matches||dock||stage.classList.contains('seeking'))return;
 const pop=stage.querySelector('.pop');
 if(!pop)return;
 const rect=pop.getBoundingClientRect();
 const leaf=pop.cloneNode(true);
 if(stage.classList.contains('flatPlan'))leaf.classList.add('carryPlan');
 leaf.inert=true;leaf.setAttribute('aria-hidden','true');leaf.classList.add('leaving');
 Object.assign(leaf.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
 $('map').append(leaf);
 const a=leaf.animate([{transform:getComputedStyle(pop).transform},{transform:'perspective(640px) rotateX(83deg) scale(.72)',opacity:0}],{duration:235,easing:'ease-in',fill:'both'});
 a.onfinish=a.oncancel=()=>leaf.remove()
}

function stepScene(t,dir){
 const group=ticketRoute||monthGroups.get(monthOf(t));
 const items=group.length>1?group:itinerary;
 const dest=items[(items.indexOf(t)+dir+items.length)%items.length];
 visit(dest.i,false,false,false,items===itinerary?null:items)
}
function touchPaper(pop,t){
 let drag=null,moved=false;
 const look=(x,y)=>{
  orbit=reduce.matches?0:clamp(x*16,-16,16);tilt=reduce.matches?0:clamp(-y*7,-7,7);
  stage.style.setProperty('--depth',orbit);
  stage.style.setProperty('--yaw',orbit+'deg');stage.style.setProperty('--tilt',tilt+'deg');schedule()
 };
 pop.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  moved=false;drag={x:e.clientX,y:e.clientY,id:e.pointerId};
  pop.setPointerCapture(e.pointerId)
 };
 pop.onpointermove=e=>{
  if(!e.isPrimary)return;
  const box=stage.getBoundingClientRect();
  if(drag){
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(Math.hypot(dx,dy)>6){moved=true;if(running)halt()}
   if(moved&&!reduce.matches)pop.style.translate=clamp(dx*.34,-44,44)+'px 0'
  }
  if(e.pointerType==='mouse'||moved)look((e.clientX-box.left)/box.width*2-1,(e.clientY-box.top)/box.height*2-1)
 };
 pop.onpointerleave=()=>{if(!drag)look(0,0)};
 pop.onpointerup=pop.onpointercancel=pop.onlostpointercapture=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  drag=null;look(0,0);
  const offset=pop.style.translate;pop.style.translate='';
  if(offset&&!reduce.matches)pop.animate([{translate:offset},{translate:'0 0'}],{duration:185,easing:'ease-out'});
  if(e.type==='pointerup'&&Math.abs(dx)>Math.max(36,pop.offsetWidth*.15)&&Math.abs(dx)>Math.abs(dy)*1.35){
   moved=true;stepScene(t,dx<0?1:-1)
  }
 };
 pop.onclick=e=>{
  if(moved&&e.detail)return;
  if(!closeUp)return streetView();
  openTrip(t.i)
 }
}
function wireRail(){
 const rail=$('rail'),buttons=[...rail.children];
 let touch=null,blockClick=false;
 rail.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  blockClick=false;
  const btn=e.target.closest('.month');if(!btn)return;
  const b=rail.getBoundingClientRect();
  touch={id:e.pointerId,start:e.clientX,last:e.clientX,time:e.timeStamp,left:b.left,step:b.width/months.length,
   stops:months.map(m=>{const list=monthGroups.get(m);return list.includes(projects[selected])&&buttons[months.indexOf(m)].classList.contains('active')?projects[selected]:list[0]})};
  btn.setPointerCapture(e.pointerId)
 };
 rail.onpointermove=e=>{
  const s=touch;
  if(!s||s.id!==e.pointerId)return;
  if(!s.live){
   if(Math.abs(e.clientX-s.start)<6)return;
   s.live=true;blockClick=true;
   halt();dismiss();roam=false;paused=false;focusMode=true;
   $('map').classList.add('inScene','scrubbing')
  }
  const x=clamp((e.clientX-s.left)/s.step-.5,0,months.length-1);
  if(e.timeStamp>s.time)s.speed=(e.clientX-s.last)/(e.timeStamp-s.time);
  s.last=e.clientX;s.time=e.timeStamp;s.x=x;
  const a=Math.floor(x),b=Math.ceil(x),i=Math.round(x),t=s.stops[i];
  const frac=reduce.matches?i-a:x-a;
  center=d3.geoInterpolate(s.stops[a].ll,s.stops[b].ll)(frac);
  px=0;py=landingY();scale=1.24;
  if(s.index!==i){
   s.index=i;selected=t.i;ticketRoute=monthGroups.get(months[i]);
   stand(selected,true);arrival=0
  }
  if(!reduce.matches)stage.style.setProperty('--fold',Math.abs(i-x)*138+'deg');
  const k=(x+.5)/months.length;
  rail.style.setProperty('--runner',k*100+'%');
  rail.style.setProperty('--rise',(66.5-120*k*(1-k))+'%');
  schedule()
 };
 function release(e){
  const s=touch;
  if(!s||e&&s.id!==e.pointerId)return;
  touch=null;if(!s.live)return;
  $('map').classList.remove('scrubbing');
  stage.style.removeProperty('--fold');
  const velocity=(!e||e.type!=='pointerup'||reduce.matches||e.timeStamp-s.time>65)?0:s.speed||0;
  const i=clamp(Math.round(s.x+clamp(velocity*45/s.step,-.48,.48)),0,months.length-1);
  visit(s.stops[i].i,false,false,false,monthGroups.get(months[i]))
 }
 rail.onpointerup=rail.onpointercancel=rail.onlostpointercapture=release;
 window.addEventListener('blur',()=>release());
 rail.addEventListener('click',e=>{
  if(blockClick&&e.detail){blockClick=false;e.stopImmediatePropagation();e.preventDefault()}
 },true)
}



// Keep a single visible illustration while the diary unfolds around it.
// The temporary leaf lives inside the native dialog, above its backdrop.
function turnLeaf(frame,reverse=false){
 const panel=frame.panel;
 if(reduce.matches||panel!==modal||stage.hidden||stage.classList.contains('flatPlan'))return false;
 const cover=paper.querySelector('.cover > :first-child');
 const source=stage.querySelector('.pop');
 if(!cover||!source||paper.scrollTop>15)return false;
 const a=source.getBoundingClientRect(),b=cover.getBoundingClientRect(),r=panel.getBoundingClientRect();
 if(!a.height||!b.height||b.bottom>r.bottom+4)return false;
 const ms=reverse?360:530;
 const paperBase=document.createElement('span'),copy=document.createElement('span');
 paperBase.className='blankLeaf';copy.className='driftingInk';
 copy.setAttribute('aria-hidden','true');copy.append(cover.cloneNode(true));
 Object.assign(copy.style,{top:b.top-r.top-1+'px',left:b.left-r.left-1+'px',width:b.width+'px',height:b.height+'px'});
 const dx=a.left+a.width/2-b.left-b.width/2,dy=a.top+a.height/2-b.top-b.height/2;
 const x=a.left+a.width/2-r.left-r.width/2,y=a.top+a.height/2-r.top-r.height/2;
 const pageStart='translate('+x+'px,'+y+'px) scale('+a.width/r.width+','+a.height/r.height+')';
 const inkStart='translate('+dx+'px,'+dy+'px) scale('+a.width/b.width+')';
 panel.classList.add('turning');panel.prepend(paperBase,copy);
 const animations=[];
 const run=(el,frames)=>animations.push(el.animate(frames,{duration:ms,fill:'both',direction:reverse?'reverse':'normal',easing:'cubic-bezier(.35,.08,.19,1)'}));
 run(paperBase,[{transform:pageStart,opacity:0},{opacity:1,offset:.36},{transform:'none',opacity:1,offset:.66},{transform:'none',opacity:1}]);
 run(copy,[{transform:inkStart},{transform:'none'}]);
 for(const el of panel.querySelectorAll('.noteHead,#content,.tail'))run(el,[{opacity:0},{opacity:0,offset:.66},{opacity:1}]);
 frame.clearLeaf=()=>{
  animations.forEach(a=>a.cancel());paperBase.remove();copy.remove();panel.classList.remove('turning');frame.clearLeaf=null
 };
 return true
}
function returnLeaf(frame,next){
 if(!turnLeaf(frame,true))return false;
 frame.exit=frame.panel.animate([{opacity:1},{opacity:1}],{duration:360});
 const start=performance.now();
 function step(now){
  if(dock!==frame)return;
  const f=clamp((now-start)/360,0,1);
  alignDiary(frame,1-smooth(f));
  if(f<1)frame.reverseFrame=requestAnimationFrame(step);
  else{render();next()}
 }
 frame.reverseFrame=requestAnimationFrame(step);
 return true
}
function readTrail(){
 const points=itinerary.filter(t=>finished.has(t.key)).map(t=>t.ll);
 ctx.save();ctx.lineCap='round';ctx.setLineDash([1.5,5]);
 ctx.strokeStyle='#99522e';ctx.lineWidth=1.55;ctx.globalAlpha=.56;
 ctx.beginPath();draw({type:'LineString',coordinates:points});ctx.stroke();ctx.restore()
}
// The epilogue always tells the full year, even on a first visit.
function threadJourney(progress){
 const points=itinerary.slice(0,Math.ceil(itinerary.length*progress)).map(t=>t.ll);
 if(points.length<2)return;
 ctx.save();ctx.strokeStyle='#a84a2b';ctx.lineWidth=1.5;ctx.globalAlpha=.64;
 ctx.setLineDash([2,5]);ctx.beginPath();draw({type:'LineString',coordinates:points});ctx.stroke();ctx.restore()
}

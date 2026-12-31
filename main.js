const $=id=>document.getElementById(id), canvas=$('planet'),ctx=canvas.getContext('2d'),modal=$('drawer'),paper=$('content'),stage=$('stage');
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),wrap=x=>((x+540)%360+360)%360-180,geo=d3.geoOrthographic().precision(.38),draw=d3.geoPath(geo,ctx);
let selected=-1,running=false,raf=0,delay=0,route=null,focusMode=false,paused=false,closeUp=false;
let W,H,R,foot,baseY,scale=1,px=0,py=0,center=overview.slice(),land,detail,water=[],waiting=false;
const sprites={},nodes={};
function resize(){
 W=canvas.clientWidth;H=canvas.clientHeight;foot=(H<=560?105:148)+parseFloat(getComputedStyle(document.querySelector('footer')).paddingBottom||0);document.documentElement.style.setProperty('--foot',foot+'px');
 let dpr=Math.min(devicePixelRatio||1,2.25);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
 const top=H<560?10:W<700?80:38;
 R=Math.min(W*.44,(H-foot-top)*.48);baseY=top+(H-foot-top)/2;
 if(W<700)baseY-=Math.max(0,(H-foot-top-2*R)*.055);

 if(dock)resizeDiary();else if(focusMode&&!raf)py=landingY();schedule()
}
function schedule(){if(!waiting){waiting=true;requestAnimationFrame(()=>{waiting=false;render()})}}
let requestFineMap;
async function init(){
 for(const key of new Set(terrain.map(a=>a[0]).concat('flight','movingTrain','spout','reed','shrub'))){
 const a=new Image(210,168);sprites[key]=a;a.onload=schedule;
 a.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(icon(art[key]).replace('<svg ','<svg width="210" height="168" '));
 }
 const load=async size=>{const t=size===110?land110:land50;return topojson.feature(t,t.objects.land)};
 land=await load(110);
 for(const [id,a,b] of terrain)if(d3.geoContains(land,[a,b]))onLand.add(id+':'+a+':'+b);
 let seed=77;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let i=0;i<3200;i++)water.push([[rand()*360-180,Math.asin(rand()*2-1)*180/Math.PI],rand(),rand()]);
 schedule();
 // The overview must work even if a mobile connection drops during zoom.
 let requested=false;
 const finer=()=>{
  if(requested)return;
  requested=true;
  load(50).then(map=>{detail=map;schedule()}).catch(()=>{setTimeout(()=>{requested=false},30000)});
 };
 requestFineMap=finer;
}
function sprite(id,x,y,size){
 const img=sprites[id];if(img.complete&&img.naturalWidth)ctx.drawImage(img,x-size/2,y-size*.4,size,size*.8);
}
let coastKey='',coast;function render(){
 if(!land)return;
 if(scale>2.5&&!detail&&!raf&&requestFineMap)requestFineMap();
 const r=R*scale;if(!dock&&!raf){px=clamp(px,-r*.9,r*.9);py=clamp(py,-r*.9,r*.9)}
 let cx=W/2+px,cy=baseY+py;geo.translate([cx,cy]).rotate([-center[0],-center[1],0]).scale(r);
 ctx.clearRect(0,0,W,H);ctx.lineJoin='round';ctx.lineCap='round';
 if(scale<1.45)ellipse(cx,cy+r*.974,r*.47,r*.062,0,'#294c4011');
 ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();
 ctx.fillStyle='#c9e3eb';ctx.fillRect(0,0,W,H);
 const factor=clamp(R/319,.53,1.3), space=[];
 ctx.lineWidth=.92;ctx.strokeStyle='#6492a2';
 for(const [ll,j,z] of water){
 if(z>Math.min(1,.205*scale**1.8))continue;
 const dist=d3.geoDistance(ll,center);if(dist>1.48)continue;
 const [x,y]=geo(ll);if(x<0||x>W||y<0||y>H)continue;
 const q=(2.1+j*2.5)*factor*(1-.26*dist);ctx.save();ctx.translate(x+Math.sin(tick*1.15+j*50)*2,y+Math.cos(tick*1.1+z*64)*1.4);ctx.rotate((j-.5)*.55);
 ctx.beginPath();ctx.moveTo(-q*2,0);ctx.quadraticCurveTo(-q,q,0,0);ctx.quadraticCurveTo(q,q,q*2,-q*.1);ctx.stroke();ctx.restore();
 }
 const key=[cx,cy,r,...center,!!detail&&!raf].join(',');
 if(key!==coastKey){
 coastKey=key;coast=new Path2D();draw.context(coast)(scale>2.5&&detail&&!raf?detail:land);draw.context(ctx)
 }
 ctx.save();ctx.translate(0,clamp(r*.012,2,7));ctx.fillStyle='#69a89a';ctx.fill(coast);ctx.strokeStyle='#426857';ctx.lineWidth=1;ctx.stroke(coast);ctx.restore();
 ctx.strokeStyle='#fff8da';ctx.lineWidth=3;ctx.stroke(coast);ctx.fillStyle='#b6d9c1';ctx.fill(coast);riverInk(r);ctx.strokeStyle='#416053';ctx.lineWidth=.9;ctx.stroke(coast);
 ctx.restore();
 const collides=b=>space.some(a=>b[0]<a[2]&&b[2]>a[0]&&b[1]<a[3]&&b[3]>a[1]);
 const lines=[];const u=clamp(R/310,.54,1.26),size=clamp(46*u,27,59);
 if(dock){
  const [x,y]=geo(dock.t.ll),{pin}=dock;
  pin.style.left=x+'px';pin.style.top=y+'px';
  const dx=pin.offsetWidth/2+10,dy=pin.offsetHeight/2+8;
  space.push([x-dx,y-dy,x+dx,y+dy])
 }else if(focusMode&&!stage.hidden){
  const [x,y]=geo(projects[selected].ll),half=stage.offsetWidth*.58;
  const labelHalf=Math.max(126,stage.querySelector('.ticket').offsetWidth/2);
  space.push([x-half,y-stage.offsetHeight-4,x+half,y+24],[x-labelHalf,y+9,x+labelHalf,y+108]);
 }
 for(const [id,[name,lon,lat,dx,dy]] of Object.entries(places)){
 const el=nodes[id],ll=[lon,lat],d=d3.geoDistance(ll,center),[x,y]=geo(ll);
 if(el===dock?.pin)continue;
 el.hidden=ending||(closeUp&&!dock)||(focusMode&&id===projects[selected]?.id)||d>Math.PI/2||x<-20||x>W+20||y<0||y>H;
 if(el.hidden)continue;
 let k=u*clamp(1-(scale-1)/13,.12,1),ax=x+dx*k,ay=y+dy*k;
 const half=focusMode?size*.51:name.length*(W<700?6.6:7.7)+(W<700?7:11),h=size*.8+(focusMode?0:W<700?18:25);
 // Try a small local displacement before collapsing the sign to a dot.
 const fits=(X,Y)=>Y-h>=2&&Y<=H-foot+10&&X>=half&&X<=W-half&&!collides([X-half,Y-h,X+half,Y+1]);
 let dot=d>1.38||!fits(ax,ay);
 if(dot&&d<=1.38&&scale<2.1){
  search:for(const shift of [4,8,12,16,21,26]){
   for(const [a,b] of [[0,-1],[0,1],[1,0],[-1,0],[-1,-1],[1,-1],[-1,1],[1,1]]){
    const X=ax+a*shift,Y=ay+b*shift;
    if(fits(X,Y)){ax=X;ay=Y;dot=false;break search}
   }
  }
 }
 if(dot&&focusMode){el.hidden=true;continue}
 if(!dot)space.push([ax-Math.max(half,size/2)-3,ay-h-4,ax+Math.max(half,size/2)+3,ay+3]);else{ax=x;ay=y}
 el.classList.toggle('dot',dot);el.style.setProperty('--size',size+'px');
 el.style.left=ax+'px';el.style.top=ay+'px';el.style.zIndex=dot?1:2;
 if(!dot){
 lines.push(()=>{ctx.save();if(focusMode)ctx.globalAlpha=.21;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ax,ay-10);ctx.lineWidth=1;ctx.strokeStyle='#365647cc';ctx.stroke();
 ctx.beginPath();ctx.arc(x,y,W<700?2.4:3.25,0,2*Math.PI);ctx.fillStyle='#f87755';ctx.fill();ctx.strokeStyle=ink;ctx.stroke();ctx.restore();
 });
 }
}
 if(focusMode&&selected>=0&&!dock){
 let [x,y]=geo(projects[selected].ll);stage.style.left=Math.round(x)+'px';stage.style.top=Math.round(y)+'px';space.push([x-Math.min(W*.47,320),y-235,x+Math.min(W*.47,320),y+120]);
 }
 scenery(r,cx,cy,factor,space,collides);for(let fn of lines)fn();
 if(ending)lightCities();else if(!dock&&!focusMode&&!route&&finished.size>1)readTrail();
 if(!dock&&focusMode&&!stage.hidden)garden(...geo(projects[selected].ll),projects[selected]);
 if(route){
 ctx.save();ctx.globalAlpha=route.alpha;ctx.beginPath();draw({type:'LineString',coordinates:route.line});const start=geo(route.line[0]),finish=geo(route.point);
 const trail=ctx.createLinearGradient(...start,...finish);
 trail.addColorStop(0,'#34594900');trail.addColorStop(.7,'#345949a8');trail.addColorStop(1,'#244837');
 ctx.strokeStyle=trail;ctx.lineWidth=1.6;ctx.setLineDash([3,5]);ctx.stroke();
 const [x,y]=geo(route.point),[a,b]=geo(route.ahead),[d,e]=geo(route.before);
 ctx.translate(x,y);ctx.rotate(Math.atan2(b-e,a-d)+.42);ctx.shadowColor='#27424066';ctx.shadowOffsetY=5;sprite('flight',0,0,65*factor);ctx.restore();
 }
 if(!firstPaint){firstPaint=true;$('boot').hidden=true}
}
let firstPaint=false;
// The same carry-on appears on the way out and back home.
function carryOn(){
 // The same red cabin case and leather loop as in the homecoming illustration.
 return `<svg viewBox="0 0 174 214" aria-hidden="true" fill="none" stroke="#3b3531" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">
 <ellipse cx="87" cy="199" rx="77" ry="6" fill="#edddc9" stroke="none"/>
 <path d="M69 72V21m36 47V18" stroke-width="9"/>
 <path d="M69 72V21m36 47V18" stroke="#77746e" stroke-width="4.5"/>
 <path d="M68 60V23m36 24V19" stroke="#dfdcd1" stroke-width="1.4"/>
 <path d="M63 23Q61 10 72 9L100 7Q112 6 111 19L101 20Q101 16 98 16L77 17Q73 17 74 22Z" fill="#625e5a"/>
 <path d="M66 17Q67 12 73 12L101 10Q107 10 108 15" stroke="#a69c91" stroke-width="1.7"/>
 <path d="M75 71Q73 59 81 58L94 57Q101 57 101 65" stroke-width="6"/>
 <g fill="#59544f">
 ${[[45,191],[122,192],[62,197],[131,196]].map(([x,y])=>`<g transform="translate(${x} ${y})"><rect x="-4" y="-13" width="8" height="12" rx="2"/><ellipse cy="-1" rx="6.5" ry="7.3"/><ellipse cx="2" cy="-1" rx="4.1" ry="6.8" stroke-width="1.5"/><path d="M1 -5Q-1 -4 0 0" stroke="#999087" stroke-width="1.2"/></g>`).join('')}
 </g>
 <path d="M53 65L119 60Q142 59 142 78L143 171Q143 184 128 186L58 189Q31 186 31 175L30 88Q30 69 53 65Z" fill="#ce271e"/>
 <path d="M56 69L124 63Q144 62 144 80L145 172Q145 188 130 189L61 191Q46 191 46 174L45 88Q45 73 56 69Z" fill="#eb3022"/>
 <path d="M64 65Q41 67 41 87L42 173Q42 186 50 189M36 103L36 164" stroke="#821c17" stroke-width="1.6"/>
 <path d="M51 172L50 92Q49 76 61 74M81 72L124 69" stroke="#ff8970" stroke-width="3.2"/>
 ${[61,75,89,103,117,131].map(x=>`<g transform="translate(${x} ${88-x*.06})"><path d="M0 0L1 90" stroke="#af211a" stroke-width="2.7"/><path d="M2 1L3 89" stroke="#f14430" stroke-width="1.5"/></g>`).join('')}
 <g class="hangTag">
 <path d="M65 58Q59 65 66 74L70 76 73 67" fill="#ffae58"/>
 <g transform="translate(67 72) rotate(13)">
 <path d="M-9 9Q-9 4 0 0Q9 4 9 9L9 28Q9 31 6 31H-6Q-9 31 -9 28Z" fill="#ff9a49"/>
 <path d="M-6 10V28H6V10" stroke="#ffda99" stroke-width="1.2" stroke-dasharray="2 2"/>
 <circle cy="6" r="2.1" fill="#66514a" stroke-width="1.4"/>
 </g>
 <path d="M66 78Q68 69 74 63Q77 59 73 57" stroke-width="5.6"/>
 <path d="M66 78Q68 69 74 63Q77 59 73 57" stroke="#ffa456" stroke-width="2.5"/>
 </g>
 <path d="M13 140h8m-12 8h12m-5 8h5" stroke="#799488" stroke-width="1.7"/>
 <path d="M127 41q8-1 9-11 1 10 9 11-8 1-9 11-1-10-9-11Z" fill="#ffdb76" stroke-width="1.8"/>
 </svg>`
}
function intro(){
 const opener=$('departure');
 if(reduce.matches||location.hash)return;
 opener.innerHTML=carryOn()+'<strong>'+escapeText(journalConfig.title)+'</strong><span>'+escapeText(document.querySelector('#journal small').textContent)+'</span><small>跳过开场 ›</small>';
 opener.hidden=false;$('map').inert=true;
 let timer;
 function finish(){
  if(opener.hidden)return;
  clearTimeout(timer);opener.hidden=true;$('map').inert=false;
  if(!location.hash&&!reduce.matches){
   center=[overview[0]-26,overview[1]];moveTo(overview.slice(),1,false,()=>{roam=true});
   $('map').animate([{opacity:.08},{opacity:1}],{duration:560,easing:'ease-out'})
  }
  window.removeEventListener('keydown',skip);
  window.removeEventListener('hashchange',finish)
 }
 function skip(e){if(['Escape','Enter',' '].includes(e.key)){e.preventDefault();finish()}}
 opener.onclick=finish;window.addEventListener('keydown',skip);window.addEventListener('hashchange',finish);
 timer=setTimeout(finish,2300)
}
let ending=false,lineIndex=0,lineTimer=0,linePaused=false;
const lights=Object.keys(places);
function lightCities(){
 const pulse=reduce.matches?0:Math.sin(tick*2);
 const progress=(lineIndex+1)/(epilogue.length-1);
 threadJourney(progress);
 lights.forEach((id,n)=>{
  if(n>=Math.ceil(progress*lights.length))return;
  const [,lon,lat]=places[id];
  if(d3.geoDistance([lon,lat],center)>Math.PI/2)return;
  const [x,y]=geo([lon,lat]),r=clamp(R/80,2.3,4);
  ctx.save();
  const since=performance.now()-litAt;
  const first=Math.ceil(lineIndex*lights.length/(epilogue.length-1));
  if(!reduce.matches&&n>=first&&!linePaused)ctx.globalAlpha=clamp((since-(n-first)*410)/430,0,1);
  ellipse(x,y,r*2.4+pulse,r*2.4+pulse,0,'#ffbd3b66');
  ellipse(x,y,r+.8,r+.8,0,'#ff7546','#fff9db',1.5);
  ellipse(x,y,r*.52,r*.52,0,'#fff5a4');ctx.restore();
 })
}
let litAt=0;
function updateTimer(){
 clearTimeout(lineTimer);
 const last=lineIndex===epilogue.length-1;
 $('prevLine').disabled=lineIndex===0;
 $('nextLine').hidden=$('pauseLine').hidden=last;
 $('pauseLine').textContent=linePaused?'继续':'暂停';
 if(!last&&!linePaused)lineTimer=setTimeout(()=>showLine(lineIndex+1),Math.max(4200,epilogue[lineIndex].length*200));
}
function showLine(i){
 if(!ending)return;
 lineIndex=clamp(i,0,epilogue.length-1);
 const verse=$('verse'),text=epilogue[lineIndex];
 verse.replaceChildren();
 const sentence=document.createElement('span');
 sentence.textContent=text;
 verse.append(sentence);
 const last=lineIndex===epilogue.length-1;
 litAt=performance.now();schedule();
 $('prevLine').textContent=last?'‹ 上一段':'‹';
 verse.classList.toggle('last',last);
 $('map').classList.toggle('arrived',last);$('homecoming').hidden=!last;
 if(lineIndex===epilogue.length-2||last)moveTo(projects[projects.length-1].ll,1,false);
 else if(i<epilogue.length-2&&(raf||Math.abs(center[0]-overview[0])>1))moveTo(overview.slice(),1,false);
 if(!reduce.matches)verse.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:700});
 updateTimer();
}
function startEnding(){
 if(reading&&!reduce.matches&&!dock?.raf&&!dock?.exit)return foldDiary(startEnding);
 halt();dismiss();selected=-1;roam=false;ending=true;
 $('map').classList.add('ending');$('end').hidden=false;
 linePaused=reduce.matches;loadReunion();showLine(0);
 if(!raf)moveTo(overview.slice(),1,false);
 $('pauseLine').focus({preventScroll:true});
}
function exitEnding(){
 clearTimeout(lineTimer);ending=false;$('map').classList.remove('ending','arrived');$('homecoming').hidden=true;$('end').hidden=true;
 $('verse').textContent='';
}
$('pauseLine').onclick=()=>{linePaused=!linePaused;litAt=0;updateTimer();schedule()};
$('prevLine').onclick=()=>showLine(lineIndex-1);
$('nextLine').onclick=()=>showLine(lineIndex+1);
$('returnMap').onclick=()=>{home();$('play').focus({preventScroll:true})};
document.addEventListener('visibilitychange',()=>{
 if(!ending)return;
 if(document.hidden)clearTimeout(lineTimer);else updateTimer();
});

const monthGroups=new Map(months.map(m=>[m,byMonth(m)]));
function setup(){
 for(const [id,[name]] of Object.entries(places)){
 let el=document.createElement('button');el.className='pin '+id;el.hidden=true;
 el.innerHTML=icon(landmarks[id])+'<span>'+escapeText(name)+'</span>';
 el.setAttribute('aria-label','转到'+name);
 const group=projects.filter(t=>t.id===id);
 el.onclick=()=>visit(group[0].i,false,false,false,group.length>1?group:null);nodes[id]=el;$('pins').append(el);
 }
 $('rail').classList.toggle('crowded',months.length>8);
 for(const m of months){
 const found=monthGroups.get(m);let btn=document.createElement('button');
 btn.className='month';btn.title=m+'月 · '+[...new Set(found.map(t=>t.name))].join('、');
 btn.innerHTML=icon(landmarks[found[0].id])+'<i></i><b>'+m+'月</b>';
 btn.onclick=()=>visit(found[(found.indexOf(projects[selected])+1)%found.length].i,false,false,false,found);
 const fraction=(months.indexOf(m)+.5)/months.length;
 btn.style.setProperty('--arc',(-13.5+120*(fraction-.5)**2)+'%');
 $('rail').append(btn)
 }
 controls();schedule()
}
// Small ink drawings for the ticket and the action bar.
function mark(name){
 const paths={
  prev:'<path d="m15 5-7 7 7 7" stroke-width="1.65"/>',
  next:'<path d="m9 5 7 7-7 7" stroke-width="1.65"/>',
  book:'<path fill="#fffef6" d="M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1Z"/><path d="M12 6v14M5 9l4 .5M5 13l4 .5M15 14l4-1"/><path d="M16 4v6l1.8-1.5L20 10V4Z" fill="#fb8559" stroke-width="1.2"/>',
  panels:'<path d="m3 3 18-.3.2 18L3 21Z" fill="#fffef6"/><path fill="#ffdc74" d="M3 3h8L8 12H3Z"/><path d="M3 12h18m-7 0v9M6 18l4-3m5-7 2-2"/>',
  world:'<circle cx="12" cy="12" r="9.8" fill="#c3e7ee"/><path fill="#88c99b" stroke-width="1.3" d="M3 9q2-6 8-6l1 4-3 2v3l-3-1Zm12-3 5 1 2 6-4-2-2 3-4-3 2-2Zm-9 8 5 1 1 3-3 3-2-3Z"/>',
  flip:'<path d="M3 10a9 9 0 0 1 16-4l2 3m0-5v5h-5M21 14a9 9 0 0 1-16 4l-2-3m0 5v-5h5"/>'
 };
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>'
}
function openingReplay(){return running&&selected===sequence[0]&&!reading}
function controls(){
 if(ending)return;
 const current=projects[selected];
 const play=$('play');play.innerHTML=icon(running?p('M5 4H9V20H5ZM15 4H19V20H15Z',ink):p('M6 4L20 12 6 20Z',w,1.9),'0 0 24 24');
 play.title=running?'暂停':selected<0||nextTrip(selected)==null?'回放全年':'继续回放';play.setAttribute('aria-label',play.title);
 const activeMonth=current&&(months.find(m=>monthGroups.get(m)===ticketRoute&&ticketRoute.includes(current))??monthOf(current));
 [...$('rail').children].forEach((b,i)=>b.classList.toggle('active',activeMonth===months[i]));
 const cap=$('caption');
 cap.classList.toggle('hasActions',!!current&&!reading&&!openingReplay());
 cap.classList.toggle('hasComic',!!reading);
 $('play').setAttribute('aria-pressed',String(running));
 if(reading){
  play.title=running?'暂停回放':'继续回放';play.setAttribute('aria-label',play.title);
  comicNav(current);return
 }
 if(openingReplay()){cap.textContent='按日期回放，连线只表示先后顺序。';return}
 if(!current){cap.innerHTML=W<700?'拖动地球 · 滑动月份 · 点地名看手记':'拖动地球 · 拨动月份 · 点击地名看手记';return}
 cap.innerHTML='<button id="show">'+mark('book')+'读手记</button><button id="draw">'+mark('panels')+'看漫画</button><button id="back">'+mark('world')+'回到地球</button>';
 $('draw').onclick=()=>{if(stage.hidden){visit(current.i,false,false,true,ticketRoute);return}halt();showComic(current,prepare(current))};
 $('show').onclick=()=>openTrip(selected);$('back').onclick=home;
}

let bag=[];
function surprise(){
 if(!bag.length)bag=sequence.slice().sort(()=>Math.random()-.5);
 if(bag[bag.length-1]===selected)bag.unshift(bag.pop());
 const i=bag.pop();visit(i);
 if(!reduce.matches)$('surprise').firstChild.animate([{transform:'rotate(0)'},{transform:'rotate(360deg)'}],{duration:600,easing:'ease-out'})
}
$('surprise').onclick=surprise;
function halt(){discardPage();$('crossing').hidden=true;$('crossing').replaceChildren();if(ending)exitEnding();cancelAnimationFrame(raf);raf=0;clearTimeout(delay);running=false;route=null;controls();schedule()}
function dismiss(){stage.hidden=true;closeUp=false;$('map').classList.remove('closer');focusMode=false;orbit=tilt=0;stage.style.removeProperty('--depth');stage.style.removeProperty('--yaw');stage.style.removeProperty('--tilt');$('map').classList.remove('inScene')}
function moveTo(ll,k,flying,callback,departFrom,quick=false){
 cancelAnimationFrame(raf);
 const start=center.slice(),old=scale,ox=px,oy=py,delta=d3.geoDistance(start,ll),interp=d3.geoInterpolate(start,ll);
 const same=delta<.0001&&old>1.1, fly=flying&&!same&&delta>.025;
 const duration=reduce.matches?0:quick?380:same?620:fly?1450+delta*290:760;
 const origin=departFrom||start;
 const path=d3.geoInterpolate(origin,ll),span=d3.geoDistance(origin,ll);
 let startTime;
 function step(now){
 if(!startTime)startTime=now;
 const a=duration?Math.min(1,(now-startTime)/duration):1,t=smooth(a);
 const advance=fly?smooth(clamp((a-.08)/.74,0,1)):t;
 center=interp(advance);
 const pull=smooth(clamp(a/.36,0,1)),push=smooth(clamp((a-.4)/.6,0,1));
 const cruise=Math.min(old,clamp(1.46-delta*.46,.8,1.32));
 scale=fly?mix(mix(old,cruise,pull),k,push):same?mix(old,k,t)-.18*Math.sin(a*Math.PI):mix(old,k,t);
 px=ox*(1-t);py=oy*(1-t)+(k>1?landingY()*(fly?push:t):0);
 if(fly&&a<.86&&span>.001){
 const progress=smooth(clamp((a-.06)/.79,0,1));
 const arc=m=>{let pt=path(m);pt[1]=clamp(pt[1]+Math.sin(m*Math.PI)*Math.min(11,span*16),-89,89);return pt};
 route={line:Array.from({length:42},(_,j)=>arc(progress*j/41)),point:arc(progress),ahead:arc(Math.min(1,progress+.01)),before:arc(Math.max(0,progress-.012)),alpha:clamp(Math.min(a*8,(.86-a)*7),0,1)}
 }else route=null;
 if((flying||focusMode)&&stage.hidden&&selected>=0&&(a>=(quick?.35:same?.34:.68)||reduce.matches))stand(selected,false,quick);
 schedule();
 if(a<1)raf=requestAnimationFrame(step);else{raf=0;center=ll.slice();if(callback)callback()}
 }
 raf=requestAnimationFrame(step)
}
function landingY(){return H<=465?0:H<=600?8:Math.min(closeUp?78:43,(H-foot)*(closeUp?.109:.061))}
let ticketRoute=null;
function visit(i,auto=false,previewPair=false,turnPage=false,routeGroup=null){
 if(reading&&!reduce.matches&&!dock?.raf&&!dock?.exit)return foldDiary(()=>visit(i,auto,previewPair,turnPage,routeGroup));
 ticketRoute=routeGroup;
 const from=projects[selected],to=projects[i];
 const origin=dock?.t.ll;
 const quick=!auto&&!turnPage&&!reading&&focusMode&&!closeUp;
 if(!reading)putAway();
 halt();dismiss();roam=false;selected=i;running=auto;paused=false;focusMode=true;
 $('map').classList.add('inScene');controls();

 const pic=auto||turnPage?prepare(to):null;
 const arrive=()=>{
  $('crossing').hidden=true;$('crossing').replaceChildren();
  moveTo(to.ll,1.24,true,()=>{
   if(auto||turnPage)delay=setTimeout(()=>showComic(to,pic,previewPair),turnPage?360:openingReplay()&&reduce.matches?2600:1150)
  },origin,quick)
 };
 arrive()
}
function home(){if(!reading)putAway();if(reading&&!reduce.matches&&!dock?.raf&&!dock?.exit)return foldDiary(home);halt();dismiss();selected=-1;paused=false;controls();moveTo(overview.slice(),1,false,()=>{roam=true})}
$('north').onclick=home;
$('play').onclick=()=>{if(reading)return togglePage();if(running){const mid=!!raf||stage.hidden;halt();if(mid)visit(selected);return}
 visit(paused?selected:(nextTrip(selected)??sequence[0]),true)};
function manual(){roam=false;halt();dismiss();paused=false;selected=-1;controls()}
const zoomBy=n=>{manual();scale=clamp(scale*n,.72,20);schedule()};
$('plus').onclick=()=>focusMode&&!stage.hidden&&!closeUp?streetView():zoomBy(1.35);
$('minus').onclick=()=>focusMode&&!stage.hidden?closeUp?midView():home():zoomBy(1/1.35);
const ptrs=new Map();let prev=null;
function fingers(){
 const [a,b]=[...ptrs.values()];return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]:a
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,[e.clientX,e.clientY]);prev=fingers()};
canvas.onpointermove=e=>{
 if(!ptrs.has(e.pointerId))return;
 ptrs.set(e.pointerId,[e.clientX,e.clientY]);let f=fingers(),dx=f[0]-prev[0],dy=f[1]-prev[1];
 if(Math.abs(dx)+Math.abs(dy)<1&&!f[2])return;
 if(ending||focusMode||running||selected>=0||raf)manual()
 if(f[2]||e.shiftKey){if(f[2]&&prev[2])scale=clamp(scale*f[2]/prev[2],.72,20);px+=dx;py+=dy;}
 else {const k=63/R/scale;center=[wrap(center[0]-dx*k),clamp(center[1]+dy*k,-90,90)]}
 prev=f;schedule()
};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{ptrs.delete(e.pointerId);prev=fingers()};
$('map').addEventListener('wheel',e=>{if(reading)return;e.preventDefault();zoomBy(Math.exp(-clamp(e.deltaY,-150,150)*(e.ctrlKey?.013:.002)))},{passive:false});
canvas.ondblclick=e=>{let pt=geo.invert([e.clientX,e.clientY]);if(pt){manual();moveTo(pt,Math.min(20,scale*1.6),false)}};
window.onkeydown=e=>{if(modal.open||$('light').open)return;if(reading){
 if(e.key==='Escape')$('fold').click();
 if(e.key==='ArrowLeft')$('prevComic').click();
 if(e.key==='ArrowRight')$('afterComic').click();
 return
}if(e.key==='Escape')return home();if(e.key==='+')zoomBy(1.25);if(e.key==='-')zoomBy(.8);if(!e.key.startsWith('Arrow'))return;
 if(focusMode&&!stage.hidden&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){
  e.preventDefault();stepScene(projects[selected],e.key==='ArrowRight'?1:-1);return
 }
 e.preventDefault();manual();center=[wrap(center[0]+(e.key==='ArrowLeft'?-10:e.key==='ArrowRight'?10:0)/scale),clamp(center[1]+(e.key==='ArrowDown'?-10:e.key==='ArrowUp'?10:0)/scale,-90,90)];schedule()};

function ticket(t){
 const holder=document.createElement('div');
 holder.className='ticket';
 const event=t.title;
 const title=event.startsWith(t.name)?event:t.name+' · '+event;
 const label=document.createElement('button');
 label.className='tag';label.title='读手记';
 label.setAttribute('aria-label',title+'，'+t.day+'，读手记');
 label.innerHTML='<b>'+escapeText(title)+'</b><span>'+t.day.replace(/ /g,'')+'</span>';
 label.onclick=()=>openTrip(t.i);
 holder.append(label);
 const group=ticketRoute||monthGroups.get(monthOf(t));
 if(group.length>1){
  const pos=group.indexOf(t);
  const marks=document.createElement('span');marks.className='pages';marks.setAttribute('aria-hidden','true');
  marks.innerHTML=group.map((_,i)=>'<i'+(pos===i?' class="here"':'')+'></i>').join('');
  label.append(marks);
  label.setAttribute('aria-label',label.getAttribute('aria-label')+'，第'+(pos+1)+'项，共'+group.length+'项');
  for(const dir of [-1,1]){
   const dest=group[(pos+dir+group.length)%group.length];
   const step=document.createElement('button');
   step.className='turn '+(dir<0?'prev':'next');
   step.innerHTML=mark(dir<0?'prev':'next');
   step.title=dest.name+' · '+dest.title;
   step.setAttribute('aria-label',(dir<0?'上一个项目，':'下一个项目，')+step.title);
   step.onclick=()=>visit(dest.i,false,false,false,group);
   if(dir<0)holder.prepend(step);else holder.append(step)
  }
 }
 return holder
}
function stand(i,seeking=false,quick=false){
 const t=projects[i];arrival=performance.now();
 stage.className='';
 stage.classList.toggle('seeking',seeking);stage.classList.toggle('swift',quick);
 stage.innerHTML='<button class="pop">'+sticker(t)+'</button>';
 stage.append(ticket(t));stage.hidden=false;
 const pop=stage.firstChild;
 pop.setAttribute('aria-label','放大'+t.name+'贴片');
 if(!seeking)touchPaper(pop,t);
 controls()
}
function showDialog(){
 if(!modal.open)modal.showModal();modal.scrollTop=0;paper.scrollTop=0;
}
function openTrip(i){
 if(stage.hidden&&raf&&!reading){clearTimeout(delay);cancelAnimationFrame(raf);raf=0;center=projects[i].ll.slice();scale=1.24;px=0;py=landingY()}
 if(reading&&!reduce.matches&&!dock?.raf&&!dock?.exit)return foldDiary(()=>openTrip(i));
 halt();
 if(stage.hidden||selected!==i){
  selected=i;focusMode=true;roam=false;$('map').classList.add('inScene');stand(i)
 }
 const t=projects[i];
 const cover='<div class="cover">'+sticker(t)+'</div>';
 $('title').textContent=t.title.startsWith(t.name)?t.title:t.name+' · '+t.title;
 paper.innerHTML='<small>'+journalConfig.year+' 年 '+t.day+'</small>'+cover+'<p>'+t.note.map(escapeText).join('</p><p>')+'</p><button class="tab" id="list">全年手记</button><button class="tab on" id="locate">在地球上定位</button>';

 const hand=document.createElement('button');hand.className='tab';hand.textContent='看漫画';
 hand.onclick=()=>{closeNote(()=>visit(t.i,false,false,true,ticketRoute))};
 $('list').before(hand);$('list').onclick=()=>closeNote(journal);$('locate').onclick=()=>closeNote(()=>visit(i,false,false,false,ticketRoute));
 showDialog();positionDiary(t,modal,()=>watchNote(t))
}
function closeNote(next){
 if(dock?.panel!==modal){modal.close();return}
 foldDiary(()=>{
  paper.onscroll=null;releaseDiary();modal.close();
  if(next)next();else restoreScene()
 },!next)
}
function journal(){
 paper.onscroll=null;
 halt();if(stage.hidden){dismiss();schedule()}
 $('title').textContent=document.title;
 paper.innerHTML='<p>'+introduction.map(escapeText).join('</p><p>')+'</p><h3>在路上</h3>';
 for(const t of itinerary){

 const b=document.createElement('button');b.className='entry';b.innerHTML=icon(landmarks[t.id])+'<span>'+escapeText(t.name)+'<small>'+escapeText(t.title)+'</small></span><em>'+t.day+'</em>';
 b.onclick=()=>{modal.close();visit(t.i)};paper.append(b)
 }
 const tail=document.createElement('button');tail.className='entry endEntry';
 tail.innerHTML=icon(art.flight)+'<span>尾声<small>'+escapeText(epilogue[0])+'</small></span>';
 tail.onclick=()=>{modal.close();startEnding()};paper.append(tail);
 showDialog()
}
$('journal').onclick=journal;$('close').onclick=()=>closeNote();
modal.oncancel=e=>{e.preventDefault();closeNote()};
modal.onclick=e=>{if(e.target===modal)closeNote()};
modal.onclose=()=>{if(!modal.open&&dock?.panel===modal){paper.onscroll=null;releaseDiary();restoreScene()}};
window.onresize=()=>{resize();controls()};
if(document.fonts)document.fonts.ready.then(()=>{if(dock)resizeDiary()});
resize();setup();wireRail();restoreStamps();init().catch(()=>{$('caption').textContent='地图加载失败，请刷新重试'});


$('light').addEventListener('close',()=>{$('light').classList.remove('inkZoom');$('full').replaceChildren()});
$('shut').onclick=()=>$('light').close();
$('light').onclick=e=>{if(e.target===$('light'))$('light').close()};
$('light').onkeydown=e=>e.stopPropagation();
const links=Object.fromEntries(projects.map(t=>['#stop-'+t.key,t.i]));
function handleLink(){
 if(modal.open){if(dock?.panel===modal)releaseDiary();modal.close()}
 if(location.hash==='#replay'){visit(sequence[0],true);return}
 if(location.hash.startsWith('#comic-')){const t=projects.find(t=>t.key===location.hash.slice(7));if(t){visit(t.i,false,false,true);return}}if(location.hash==='#ending')return startEnding();if(Object.prototype.hasOwnProperty.call(links,location.hash))visit(links[location.hash]);else home()}


function loadReunion(){
 if(!$('homecoming').querySelector('.case'))$('homecoming').insertAdjacentHTML('beforeend','<div class="case">'+carryOn()+'</div>');
}
if(location.hash)handleLink();window.onhashchange=handleLink;
roam=!location.hash;intro();requestAnimationFrame(animate);

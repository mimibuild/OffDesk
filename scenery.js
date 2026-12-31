// Globe lighting and miniature paper scenes.
const tau=2*Math.PI,rad=Math.PI/180,reduce=matchMedia('(prefers-reduced-motion: reduce)');
let tick=0,orbit=0,tilt=0,arrival=0,roam=false,rest=0;
const smooth=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
const weather=[
 ['#d0e9a8','#75c39c','#fff7cf'],['#b9e7b1','#57b893','#fff7df'],
 ['#c7e6a7','#5bae83','#ffedb1'],['#eedc9c','#7db282','#fff2c7'],
 ['#e2df99','#63b2a0','#ffe5ba'],['#f3d893','#8db179','#ffecc2'],
 ['#e2d998','#73af91','#ffe1b5'],['#dee9dc','#76b4ac','#fff6ee'],
 ['#ffe3ad','#dfa46b','#ffc887'],['#c9e89d','#66ba8c','#fff0b5'],
 ['#ebe098','#7ab590','#ffe8ac'],['#e6eee0','#75b9a6','#fff2d9'],
 ['#b3e4ad','#54b895','#fff1b9'],['#cde39b','#6db98f','#ffd697'],
 ['#f1da9f','#86bb87','#ffe7bd'],['#d4e6ab','#77baa0','#fff2cf']
];
function ellipse(x,y,rx,ry,angle,color,edge,width=1){
 ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,tau);ctx.fillStyle=color;ctx.fill();
 if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke()}
}
// Selected river courses are deliberately generalized at globe scale.
const onLand=new Set();
const streams=[
 [[92,33],[97,33],[100,28],[101,26],[104,29],[107,30],[110,31],[114,30],[116,30],[118,32],[122,31]],
 [[97,35],[101,34],[103,36],[105,37],[106,40],[110,41],[111,35],[115,35],[119,38]],
 [[91,52],[93,56],[89,60],[86,65],[85,73]],[[108,54],[111,57],[118,60],[125,60],[130,62],[124,68],[127,73]],
 [[79,30],[83,26],[89,25],[91,21]],[[33,0],[32,13],[31,17],[33,25],[31,31]],
 [[-74,-5],[-68,-4],[-63,-3],[-58,-3],[-53,-1],[-49,-1]], [[-93,47],[-91,41],[-89,37],[-91,32],[-89,29]],
 [[33,57],[45,56],[50,55],[49,52],[44,49],[48,46]]
];
function riverInk(r){
 if(scale>4.4)return;
 ctx.save();ctx.clip(coast);
 ctx.globalAlpha=.74*clamp((4.4-scale)/2.2,0,1);
 for(const course of streams){
  if(course.some(ll=>d3.geoDistance(ll,center)>1.54))continue;
  const pts=course.map(ll=>geo(ll));
  ctx.beginPath();ctx.moveTo(...pts[0]);
  for(let i=1;i<pts.length-1;i++){
   const [x,y]=pts[i],[u,v]=pts[i+1];
   ctx.quadraticCurveTo(x,y,(x+u)/2,(y+v)/2)
  }
  ctx.lineTo(...pts[pts.length-1]);
  ctx.lineWidth=clamp(r*.007,1.35,4)+1.1;ctx.strokeStyle='#619686';ctx.stroke();
  ctx.lineWidth-=1.1;ctx.strokeStyle='#b8e6f6';ctx.stroke()
 }
 ctx.restore();
}
function drawHills(r,cx,cy,factor,space,collides){
 if(scale>4.4)return;
 const props=[];
 let walkers=0;
 for(let [id,a,b,s] of terrain){
  const cloud=id==='cloud',wet=id==='boat'||id==='whale',bird=id==='gull';
  const person=['hiker','cyclist','fishing'].includes(id);
  if(person&&walkers>=2)continue;
  if(cloud)a+=4.1*Math.sin(tick*.13+b);
  if(id==='boat'&&b<0&&b!==-1)a+=7*Math.sin(tick*.11+a);
  const d=d3.geoDistance([a,b],center);
  const edge=cloud?1.55:1.46;
  if(d>edge)continue;
  if(!wet&&!bird&&!cloud&&!person&&!onLand.has(id+':'+a+':'+b))continue;
  let [x,y]=geo([a,b]);
  if(cloud){x+=(x-cx)*.052;y+=(y-cy)*.052}
  s*=factor*Math.min(scale**.68,1.98)*clamp(1.93-d,.59,1);
  if(x<-s||x>W+s||y<0||y>H-foot+8)continue;
  if(focusMode&&(person||y<110||y>H-foot-30||x<s*.48||x>W-s*.48))continue;
  const box=[x-.42*s,y-s*(person?.73:.56),x+.42*s,y+s*.09];
  if(collides(box))continue;
  if(person)walkers++;
  space.push(box);props.push({x,y,s,a,b,id,d,cloud,wet,bird,edge});
 }
 for(let {x,y,s,a,b,id,d,cloud,wet,bird,edge} of props.sort((u,v)=>u.y-v.y)){
  ctx.save();ctx.globalAlpha=clamp((edge-d)*12,0,1)*clamp(4.4-scale,0,1)*(focusMode?.64:1);
  if(cloud){
   ellipse(x+(cx-x)*.06,y+(cy-y)*.06,s*.35,s*.085,0,'#376e7b18');
   sprite(id,x,y+2*Math.sin(tick*.55+a),s);
  }else if(wet||bird){
   ctx.translate(x+4*Math.sin(tick*.59+a),y+2*Math.sin(tick*1.28+b));ctx.rotate(.07*Math.sin(tick*1.2+a));
   sprite(id,0,0,s);
   const blast=reduce.matches?0:Math.max(0,Math.sin(tick*.94+b)*2-1);
   if(id==='whale'&&blast){ctx.globalAlpha*=blast;sprite('spout',0,-s*.09*blast,s)}
   if(bird)sprite('gull',s*.85,-s*.42,s*.65);
  }else{
   // Tilt each paper scene around its contact point on the sphere.
   ctx.translate(x,y);ctx.rotate(Math.atan2(x-cx,cy-y)*.38*clamp(d-.36,0,1)*(y<cy?1:.26));
   ctx.scale(1-.13*d,1-.065*d);
   ellipse(0,0,s*.38,s*.062,0,'#315d421c');
   ctx.globalAlpha*=.9;
   const riding=id==='cyclist';
   sprite(id,riding?s*.18*Math.sin(tick*.48):0,-s*.27+(riding?s*.018*Math.sin(tick*4):0),s);
   if(id==='hiker')walkerArm(s,-s*.27,a);
   if(id==='pathTrain'){
    const t=reduce.matches?.49:(tick%15)/15;
    const offset=t<.32?mix(-9,28,smooth(t/.32)):28;
    ctx.beginPath();ctx.rect(-s*.16,-s*.29,s*.65,s*.28);ctx.clip();
    sprite('movingTrain',s*offset/80,-s*.27,s);
   }
  }
  ctx.restore()
 }
}
function sides(t,k,yaw){
 const pair={
  bj:['shrub','grove'],tj:['reed','shrub'],sh:['reed','boat'],cd:['grove','ridge'],
  yc:['sand','ridge'],jn:['shrub','reed'],qd:['boat','shrub'],wz:['reed','shrub'],wx:['reed','boat'],
  ur:['snowy','grove'],dub:['sand','shrub'],hf:['shrub','grove']
 }[t.id]||['shrub','grove'];
 for(const i of [0,1]){
  const id=pair[i],s=k*(id==='boat'?60:97),sign=i*2-1;
  sprite(id,(sign*196+yaw*34)*k,-s*.27+sign*yaw*k*20,s)
 }
 if(t.id==='qd'||t.id==='sh')sprite('gull',211*k,(-86+Math.sin(tick)*3)*k,30*k);
}

function scenery(r,cx,cy,factor,space,collides){
 const t=projects[selected],col=weather[selected%weather.length],light=t?clamp((scale-1.1)/1.8,0,1):0;
 ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,tau);ctx.clip();
 const grad=ctx.createRadialGradient(cx-r*.24,cy-r*.36,r*.12,cx,cy,r);
 grad.addColorStop(0,'#fffbd238');grad.addColorStop(.59,'#fffeec06');grad.addColorStop(.87,'#22657515');grad.addColorStop(.977,'#10465747');grad.addColorStop(1,'#e1fffc68');
 ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
 if(light){const haze=ctx.createLinearGradient(0,0,0,H);haze.addColorStop(0,col[2]+'ca');haze.addColorStop(.64,col[2]+'26');haze.addColorStop(1,'#fffce288');ctx.fillStyle=haze;ctx.globalAlpha=light;ctx.fillRect(0,0,W,H)}
 ctx.restore();ctx.beginPath();ctx.arc(cx,cy,r,0,tau);ctx.strokeStyle='#29483e';ctx.lineWidth=1.4;ctx.stroke();
 if(!ending)drawHills(r,cx,cy,factor,space,collides);
}
function garden(x,y,t){
 const col=weather[t.i%weather.length],width=Math.min(stage.offsetWidth,W*.77),q=width/420;
 const amt=reduce.matches?1:smooth(clamp((performance.now()-arrival)/650,0,1));
 const k=q*(.55+.45*amt),yaw=orbit*.018,s=35*k;
 ctx.save();ctx.globalAlpha=amt;ctx.translate(x,y-9*k);
 const green=col[0],edge='#385142';
 ellipse(6*k,17*k,241*k,s,.012,'#163f3429');
 ellipse(0,6*k,237*k,s,0,col[1],edge);
 ellipse(0,0,237*k,s,0,green,edge);
 ellipse(0,-1*k,207*k,s*.78,0,'#fffae1','#617154');
 for(let i=0;i<30;i++){
 const a=i*2.4+yaw,X=Math.cos(a)*221*k,Y=Math.sin(a)*s*.91;
 ctx.beginPath();ctx.moveTo(X-2*k,Y-3*k);ctx.lineTo(X,Y);ctx.lineTo(X+2*k,Y-4*k);ctx.strokeStyle='#5d803f';ctx.lineWidth=.85;ctx.stroke();
 }
 sides(t,k,yaw);seasonalMarks(t,k);
 ctx.restore()
}
function animate(now){
 if(!document.hidden&&!modal.open&&!$('light').open&&!reduce.matches){
 const frame=reading?180:stage.hidden?75:65;
 if(now-rest>frame){
 tick+=Math.min(.18,(now-rest)/1000);rest=now;
 if(roam&&!raf&&!ptrs.size&&selected<0&&scale<1.2)center[0]=overview[0]+5*Math.sin(tick*.075);
 if(scale<4&&!raf&&!(ending&&(linePaused||lineIndex===epilogue.length-1)))schedule()
 }}
 requestAnimationFrame(animate)
}

// Short accents in the margins of the pop-up. These are illustrations, not weather records.
function seasonalMarks(t,k){
 if(reduce.matches||reading||raf||k<.25)return;
 const age=(performance.now()-arrival)/1000;
 const progress=((age+10.6)%12)/3.6;
 if(progress>1||age<1.4)return;
 const m=monthOf(t),sun=t.id==='dub'||m===7||t.id==='yc',snow=t.id==='ur'||(m===12&&!sun);
 const rain=t.id==='wz'||t.id==='wx';
 ctx.save();
 for(let j=0;j<5;j++){
  const f=clamp(progress*1.6-j*.135,0,1);
  if(f===0||f===1)continue;
  const side=j%2?1:-1;
  const X=side*(175+17*(j%3)+12*Math.sin(f*5+j));
  const Y=-236+26*(j%3)+(sun?15:156)*f;
  ctx.save();ctx.translate(X*k,Y*k);
  ctx.globalAlpha=.87*Math.sin(f*Math.PI);
  ctx.scale(k,k);ctx.lineWidth=1.6;
  if(sun){
   ctx.strokeStyle='#956135';ctx.fillStyle='#ffdf74';ctx.beginPath();
   ctx.moveTo(0,-10);ctx.quadraticCurveTo(1,-1,8,0);ctx.quadraticCurveTo(1,1,0,10);
   ctx.quadraticCurveTo(-1,1,-8,0);ctx.quadraticCurveTo(-1,-1,0,-10);ctx.fill();ctx.stroke()
  }else if(rain){
   ctx.strokeStyle='#3686a0';ctx.lineWidth=2.8;ctx.beginPath();ctx.moveTo(2,-9);ctx.lineTo(-3,5);ctx.stroke()
  }else if(snow){
   ellipse(0,0,4.2,4.2,0,'#fffefa','#8db5c1')
  }else{
   ctx.rotate(f*4+j);ctx.fillStyle=m<6?'#fed2bf':j%2?'#f6bd59':'#e69856';ctx.strokeStyle=m<6?'#ae7962':'#99612c';
   ctx.beginPath();ctx.moveTo(-8,0);ctx.quadraticCurveTo(-1,-10,8,-2);ctx.quadraticCurveTo(1,8,-8,0);ctx.fill();ctx.stroke()
  }
  ctx.restore()
 }
 ctx.restore()
}
// The little walker raises the stick, then plants it again.
function walkerArm(s,y,phase){
 const lift=reduce.matches?0:Math.max(0,Math.sin(tick*.78+phase)-.72)/.28;
 ctx.save();ctx.translate(-s/2,y-s*.4);ctx.scale(s/80,s/80);
 ctx.strokeStyle=ink;ctx.lineWidth=2.3;
 ctx.beginPath();ctx.moveTo(44,20);ctx.lineTo(54,26-5*lift);ctx.lineTo(58+2*lift,21-7*lift);
 ctx.moveTo(60+2*lift,18-7*lift);ctx.lineTo(56+9*lift,46-4*lift);ctx.stroke();
 ctx.restore()
}

// Convert the editable journal into the lists used by the globe, comic and timeline.
function escapeText(value){
  return String(value).replace(/[&<>"']/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
function check(ok,message){
  if(ok)return;
  document.getElementById('bootHint').textContent='请检查 journal.js · '+message;
  document.getElementById('bootExtra').hidden=false;
  throw Error(message)
}
const nonempty=s=>typeof s==='string'&&s.trim().length>0;
const pairOK=pair=>Array.isArray(pair)&&pair.length>=2&&pair.slice(0,2).every((x,i)=>Number.isFinite(x)&&Math.abs(x)<=(i?90:180));
const knownArt=name=>typeof name==='string'&&Object.hasOwn(art,name);
const cfg=journalConfig,overview=cfg.center,introduction=cfg.intro,epilogue=cfg.ending;
check(nonempty(cfg.title)&&Number.isInteger(cfg.year)&&pairOK(overview),'标题、年份或地球中心有误');
check(Array.isArray(introduction)&&introduction.every(nonempty)&&Array.isArray(epilogue)&&epilogue.length>=2&&epilogue.every(nonempty),'尾声至少需要两句话');
check(Array.isArray(cfg.entries)&&cfg.entries.length&&cfg.cities,'请至少填写一篇手记及其城市');
const places=Object.create(null),landmarks=Object.create(null),entryKeys=new Set();
const projects=[...cfg.entries].sort((a,b)=>String(a.date).localeCompare(String(b.date))).map((row,i)=>{
  const {city:id,key,date,scene='hiker',note,panels,title,sticker='',comic=''}=row;
  const issue='第 '+(i+1)+' 篇 · ';
  check(nonempty(key)&&/^[a-z0-9_-]+$/i.test(key)&&!entryKeys.has(key),issue+'编号不合法或重复');
  entryKeys.add(key);
  const city=cfg.cities[id];
  check(nonempty(id)&&/^[a-z][a-z0-9_-]*$/i.test(id)&&Object.hasOwn(cfg.cities,id)&&Array.isArray(city)&&nonempty(city[0])&&pairOK(city.slice(1)),issue+'城市或经纬度有误');
  const [name,lon,lat,marker='hamlet',dx=0,dy=-38]=city;
  check(knownArt(marker)&&knownArt(scene)&&[dx,dy].every(Number.isFinite),issue+'图标、场景或偏移量有误');
  check(/^\d{4}-\d{2}-\d{2}$/.test(date)&&date.startsWith(cfg.year+'-')&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().startsWith(date),issue+'日期有误');
  check(nonempty(title)&&Array.isArray(note)&&note.length&&note.every(nonempty)&&Array.isArray(panels)&&panels.length===2&&panels.every(nonempty),issue+'请填写标题、正文和两句分镜');
  for(const path of [comic,sticker])check(path===''||typeof path==='string'&&/^assets\/[a-z0-9_-]+\.(png|webp|jpe?g)$/i.test(path),issue+'图片应在 assets/ 下，文件名请用英文、数字、短横线或下划线');
  places[id]=[name,lon,lat,dx,dy];landmarks[id]=art[marker];
  const m=+date.slice(5,7),day=m+' 月 '+Number(date.slice(8))+' 日';
  return {key,id,day,m,title,note,panels,scene,i,name,ll:[lon,lat],sticker,comic}
});
const itinerary=projects, months=[...new Set(projects.map(t=>t.m))];
const monthOf=t=>t.m,byMonth=m=>projects.filter(t=>t.m===m);
const sequence=projects.map(t=>t.i),nextTrip=i=>sequence[i+1];
const beats=Object.fromEntries(projects.map(t=>[t.key,[1750,0,6100]]));
document.title=cfg.title+' · '+cfg.year;
document.getElementById('brand').textContent=cfg.title;
document.querySelector('#journal small').textContent=cfg.year+' · '+Object.keys(places).length+' 座城，'+projects.length+' 篇手记';
document.getElementById('badge').innerHTML=icon(art.flight);

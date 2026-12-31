// Reuse the journal's vector vocabulary. Optional local art replaces either layer.
function landscape(t,detail=false){
 const coast=['boat','fishing','wz','qd'].includes(t.scene);
 const mark=landmarks[t.id],hero=detail?art[t.scene]:mark;
 const side=coast?art.gull:art.cloud;
 const accent=hero===mark?(coast?art.boat:art.woods):mark;
 const base=coast?p('M6 122Q52 110 122 120T233 122Q204 142 132 138T6 122Z','#b7e2e8')+
     p('M39 128q6 4 12 0t12 0m102 4q6 4 12 0t12 0','none',1.3):
     p('M8 124Q64 103 123 115T229 124Q184 143 83 136T8 124Z','#a8d299')+
     p('M32 127Q89 118 202 128','none',1);
 return c(192,36,19,'#ffd372')+at(25,4,.76,art.cloud)+at(150,1,.5,side)+base+
   at(10,85,.68,coast?art.reed:art.grove)+at(174,72,.91,accent)+
   at(50,18,1.79,hero)
}
function vignette(t,i){
 const chime=p('M20 40Q28 39 28 22Q29 4 41 5Q55 6 55 22Q55 38 63 40Z',yell)+c(41,46,5,red)+p('M14 10L5 4M10 23H1M64 12L73 5M67 24H77');
 const ice=p('M21 42V57Q25 65 29 57V42M51 42V57Q55 65 59 57V42','#e3b276')+(i?'':p('M11 44V19Q25-9 39 19V44Z',red)+p('M41 44V19Q55-9 69 19V44Z',yell));
 const letter=p('M5 10H74V55H5Z',w)+p('M5 10L39 37L74 10M5 55L30 31M74 55L48 31')+c(39,35,5,red);
 const extra={cyclist:chime,tj:ice,boat:i?art.hiker:art.gull,fishing:art.gull,wz:letter,cd:i?art.grove:art.hiker};
 return extra[t.scene]||(i?art.flight:art.cloud)
}
function sticker(t){
 if(t.sticker)return '<img src="'+t.sticker+'" alt="'+escapeText(t.title)+'">';
 return icon(landscape(t,true),'0 0 240 144')
}
function comicSource(t){
 const rows=t.panels.map((line,i)=>{
   const x=i?48:395,scale=.95;
   const sz=Math.min(29,540/Math.max(1,Array.from(line).length));
   return '<g transform="translate(0 '+(i*300)+')">'+
     '<rect x="12" y="12" width="576" height="276" rx="18" stroke="none" fill="'+(i?'#fdf1d9':'#e3f3ee')+'"/>'+
     at(i?246:45,23,1.23,landscape(t,!!i))+
     at(x,65,scale*1.98,vignette(t,i))+
     '<text x="300" y="252" font-family="sans-serif" text-anchor="middle" fill="#263c33" font-size="'+sz+'" stroke="none">'+escapeText(line)+'</text></g>'
 });
 const svg=icon(rows.join(''),'0 0 600 600').replace('<svg ','<svg width="1200" height="1200" ');
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
}

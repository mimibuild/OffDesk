const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const read=n=>fs.readFileSync(__dirname+'/../'+n+'.js','utf8')
const config=vm.runInNewContext(read('journal')+';journalConfig')
function demo(cfg){
 const ctx={journalConfig:cfg,document:{getElementById:()=>({}),querySelector:()=>({})}}
 return vm.runInNewContext(read('art')+'\n'+read('data')+'\n'+read('scenes')+
 '\n;({projects,places,months,byMonth,escapeText,comicSource,sticker})',ctx)
}
const first=config.entries[0]
const only={...config,entries:[first]}
const data=demo(only)
assert.equal(data.months.length,1)
assert.equal(Object.keys(data.places).length,1)
const all=demo({...config,entries:Array.from({length:24},(_,i)=>({...first,key:'entry-'+i,date:'2026-'+String(1+i%12).padStart(2,'0')+'-15'})).reverse()})
assert.equal(all.months.length,12)
assert.equal(all.byMonth(5).length,2)
const custom=demo({...only,cities:{x:['A & B',1,1]},entries:[{...first,city:'x',panels:['<b>','&']}]})
assert(decodeURIComponent(custom.comicSource(custom.projects[0])).includes('&lt;b&gt;'))
assert(!custom.sticker(custom.projects[0]).includes('undefined'))
for(const invalid of [{entries:[first,first]},{entries:[]},{cities:{}},{ending:['X']},...['2026-02-30','2025-01-01'].map(date=>({entries:[{...first,date}]})),{entries:[{...first,comic:'https://example.org/1.png'}]}]){
 assert.throws(()=>demo({...only,...invalid}))
}
console.log('OK · 单站、全年、跨月排序、同城复用、配置错误和本地素材路径')

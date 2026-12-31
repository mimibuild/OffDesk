const version='diary-ink-2.3'
const base='日式手账漫画，单幅。松弛黑线，明快饱满的四色平涂，保留主色，拉开冷暖。有人时保留发型衣着动作，点眼、短弧嘴，肤色自然偏暖。发色连成块，发缝极细短，不露白。'
const desk='桌面只留关键物件，省去杂物和线缆。'
const finish='主体完整，四边留空一成。无排线、文字、边框。'
const deskScenes=new Set(['meet','booth','design','code','ship','diary'])
const scenes={
 meet:'保留交谈时的视线和手势，不增减参与者。',
 talk:'保留讲解者的视线和手势，投影简化成色块。',
 booth:'用几笔交代展位，呈现手与主产品的互动，去掉遮挡手的立牌。',
 design:'保留设计动作和手里的工具，图稿只画色块。',
 code:'保留操作动作，手和设备完整入画，屏幕只画色块。',
 ship:'保留交付对象和具体动作，不画单号。',
 award:'保留奖杯独特轮廓与材质，若有人握杯，手完整入画，不添加名次。',
 trip:'保留交通工具和一个有辨识度的随身物件。',
 diary:'选一个动作、一件物品，画出当时的生活片段。',
 portrait:'肩部以上近景，保留脸型、分发方向、配饰和神态。'
}
function brief(scene){
 if(!Object.prototype.hasOwnProperty.call(scenes,scene))throw Error('未知场景')
 return base+scenes[scene]+(deskScenes.has(scene)?desk:'')+finish
}
const flashBrief=scene=>brief(scene)+'透明底，无底板和投影。'
module.exports={version,brief,flashBrief,scenes}
if(require.main===module)console.log(flashBrief(process.argv[2]||'diary'))

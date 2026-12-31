const ink='#242724',g='#48bb86',yell='#ffd15b',red='#f67851',blue='#338cce',sky='#b2def2',w='#fff9e9';
const p=(d,f='none',sw=1.5)=>'<path d="'+d+'" fill="'+f+'" stroke-width="'+sw+'"/>',
c=(x,y,r,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>',
at=(x,y,k,s)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+s+'</g>',
icon=(s,box='0 0 80 64')=>'<svg viewBox="'+box+'" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" stroke="'+ink+'" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none">'+s+'</svg>';
const tree=p('M-3 -6Q-13 -6 -9 -16Q-12 -24 -5 -25Q0 -36 7 -26Q13 -25 10 -17Q16 -7 4 -6Z',g)+p('M0 0v-17m0 6 4-4M-6 -20l1-2');
const fir=p('M0 0v-10M-10 -7L-5 -15H-8L-3 -25H-6L0 -36 7 -25H4L9 -15H6L11 -7Z',g);
const boat=p('M11 44Q42 46 69 43L59 54H19Z',w)+p('M39 42V5L13 40Z',red)+p('M44 14V40L65 39Z',w)+p('M12 57q5 4 10 0 6 4 12 0m12 1q6 4 12-1l9 1');
const arch=p('M7 53V28H73V53H64V36H16V53Z',w)+p('M2 27Q18 28 25 20H55Q62 27 78 27L71 32H10Z',blue)+p('M23 21H57V13H23Z',red)+p('M14 13Q30 14 40 4Q50 14 66 13L58 18H22Z',blue);
const art={
 wx:at(0,16,.69,boat)+p('M46 49H72M52 48V35H66V48M54 30V20H64V30M59 5V10',w)+p('M45 32Q55 31 59 25Q63 31 73 32L69 36H49ZM48 18Q55 17 59 10Q63 17 70 18L67 21H51Z',red)+p('M57 48V41H61V48M48 54q5 3 10 0t10 0M23 59h18',sky),
yc:c(58,15,9,yell)+p('M3 46L19 20 26 28 39 12 57 36 65 28 78 46Z','#90c7ae')+p('M3 46Q26 38 48 46T78 47L77 56Q36 61 3 55Z','#ffdc8a')+p('M9 50Q25 43 45 49T72 50M27 54Q44 52 57 55', 'none',1)+p('M18 45L20 16H28L31 45Z',w)+[16,22,28,34,40].map((v,i)=>p('M'+(18-i*.6)+' '+v+'L24 '+(v-4)+'L'+(30+i*.6)+' '+v+'Z',red)).join('')+p('M24 12V6M23 45v-3h2v3')+at(65,49,.58,tree),
sh:p('M4 56H76M8 55V31H18V55M47 55V18L58 11V55M61 55V26H70V55',sky)+p('M20 55L30 39L39 55M27 39V17H34V39Z',w)+p('M30 19V3M50 24V48M65 32V44')+c(30,18,5,red)+c(30,38,10,red)+p('M25 35q2-4 6-3M1 60q6 3 14 0t15 0 16 0 15 0 15 0'),
boat,cloud:p('M10 45C-4 44 3 33 13 34Q13 25 24 27C28 15 49 16 54 28Q67 24 68 34C85 33 80 47 69 46Q61 50 53 47Q47 51 37 47Q23 52 18 46Z',w),
hills:p('M1 49Q9 47 17 32Q24 17 34 28Q41 18 46 12Q54 7 62 27Q68 42 79 48','#6bcb98')+p('M14 48Q25 47 34 28M48 34l5-10m6 9 5 7M21 36l4-4')+at(7,53,.55,tree)+at(71,54,.66,fir),
woods:at(16,51,.9,fir)+at(34,46,1.15,tree)+at(50,53,.9,fir)+at(65,51,.8,tree)+p('M21 54l3 1 3-3m30 3 4 1'),
whale:p('M13 41Q10 21 30 22Q44 22 54 36Q61 37 62 30Q52 25 57 18Q66 17 68 24Q72 17 78 22Q77 30 70 31Q69 55 38 55Q15 55 13 41Z','#65aad9')+p('M13 42Q34 47 54 44Q33 67 13 42',w)+p('M28 16Q28 6 21 8M32 16Q36 6 41 12M22 48l2-2M29 51l2-4')+c(24,34,1.3,ink),
flight:p('M18 40L5 27 12 25 26 32 44 21 20 11 29 7 62 12Q78 6 78 14Q77 20 61 25L45 53 36 57 42 33 24 41 17 53 11 54Z',w)+p('M18 40L5 27 12 25 26 32M44 21 20 11 29 7 62 12M61 25 45 53 36 57 42 33',yell)+p('M67 12l4 3 6-2M32 31l2-1m5-3 2-1m5-2 2-1m5-2 2-1m5-2 2-1'),
bj:at(9,55,.72,tree)+at(70,54,.85,tree)+p('M11 51L68 51 76 58 5 58Z',w)+p('M18 51V37H62V51Z',red)+p('M24 39V51M31 39V51M49 39V51M56 39V51M36 51V42Q40 38 44 42V51Z',ink)+p('M21 33V28H59V34M26 23V17H54V23',red)+p('M11 37Q25 33 29 28H51Q55 33 69 37Q43 41 11 37M16 27Q29 22 32 18H48Q52 22 64 27Q42 31 16 27M22 17Q35 14 40 6Q45 14 58 17Q43 20 22 17',blue)+c(40,5,3,yell)+p('M29 58l6-7h10l6 7M14 54v-2m48 2v-2M36 55h8',w),
dub:p('M4 57H78M8 57V34H18V57M20 57V29H28V57M56 57V38H62V57M64 57V23L73 31V57',w)+p('M29 57V42H32V28H36V16H39V8H42V24H46V33H49V44H53V57Z',sky)+p('M40 8V1M40 19V57M35 38V54M45 43V52M11 38H15M67 33v14')+c(19,15,8,yell)+at(61,58,.55,tree),
tj:c(40,27,24,w)+Array.from({length:10},(_,i)=>'<g transform="rotate('+36*i+' 40 27)">'+p('M40 27V4','none',1)+c(40,4,3,i%2?red:yell)+'</g>').join('')+p('M29 57L40 26 51 57M4 58H76M7 52H73V56H7Z',sky)+c(40,27,4,blue),
cd:at(10,55,.86,tree)+at(69,54,.68,tree)+c(24,15,8,ink)+c(53,15,8,ink)+p('M17 33Q14 8 39 9Q63 7 62 34C64 56 16 57 17 33Z',w)+p('M22 34Q19 25 29 23Q38 22 33 31Q25 42 22 34M46 29Q42 22 50 23Q59 26 56 34Q51 39 46 29',ink)+c(29,28,1.6,w)+c(50,28,1.6,w)+p('M36 34Q40 32 43 34L40 37Z',ink)+p('M35 38Q38 42 40 37Q42 41 45 38M16 52L60 43',g)+p('M50 45Q64 31 68 41L58 44Q68 46 66 53Z',g),
jn:at(4,4,.9,arch)+p('M1 55Q8 51 16 55T31 55M40 55Q49 51 57 55T75 55M25 60Q32 57 37 60M27 51Q24 39 19 43M36 48Q36 29 30 37M45 50Q48 33 54 42','none',2),
qd:p('M3 57L30 47H74V52H31L20 58Z',w)+p('M39 47V28H66V47Z',w)+p('M47 46V36H56V46M42 33H45M60 33H63',blue)+p('M29 29L53 9 75 29ZM53 9V5',red)+at(0,17,.56,boat)+p('M34 58q5 4 11 0m11 0q6 3 11 0'),
wz:p('M5 47V23H31V35H53V19H74V47M2 51H18Q40 24 62 51H78V56H58Q40 36 22 56H2Z',w)+p('M2 23L16 10L35 23H2M49 19L64 6L78 19Z',ink)+p('M11 30H17V37H11ZM58 25H66V32H58ZM27 60Q33 57 38 60M48 60L53 59',blue)+at(41,36,.67,tree),
ur:c(57,15,10,yell)+p('M2 51L25 13L35 24L46 7L77 51Z','#78bcde')+p('M14 31L25 13L35 24L46 7L62 30L50 23L44 30L39 24L27 36L24 26Z',w)+p('M9 54Q18 27 39 39Q59 27 76 53','#8ad09b')+at(10,56,.86,fir)+at(69,55,.75,fir),
hf:p('M12 29H67V55H12Z',w)+p('M4 30L39 4L75 30Z',red)+p('M30 55V37H44V55M51 35H60V44H51Z',sky)+at(66,55,.8,tree)
};
// Small ink drawings sized for a 30–65px pop-up. The original notes and coordinates stay in data.js.
const redPine=at(13,56,.78,tree),wavelet=p('M5 57q5 4 11 0t11 0m18 2q6 3 11-1t14 0','none',1.6);
const ripple=(x,y)=>'<g class="spring">'+c(x,y,2.1,sky)+'</g>';
art.bj=at(6,1,.96,p('M12 52H68L76 59H5Z',w)+p('M19 51V35H61V51ZM26 34V18H54V34Z',red)+p('M25 39V51M32 39V51M47 39V51M55 39V51M37 51V43H43V51M28 59L34 52H46L52 59',w)+p('M11 37Q22 35 29 28H51Q58 35 69 37Q40 42 11 37M16 27Q25 25 32 18H48Q56 26 64 27Q42 32 16 27M21 17Q35 14 40 6Q47 14 59 17Q46 21 21 17',blue)+c(40,5,3,yell))+at(11,53,.72,tree);
art.tj='<g class="ferris">'+c(40,27,23,w)+Array.from({length:10},(_,i)=>'<g transform="rotate('+36*i+' 40 27)">'+p('M40 27V4','none',1)+c(40,4,3,i%2?red:yell)+'</g>').join('')+'</g>'+p('M28 55L40 27 52 55M7 57Q40 48 73 57V60Q40 54 7 60Z',sky)+c(40,27,4,blue);
art.cd=art.cd.slice(art.cd.indexOf('<circle'))+p('M15 56L61 43M23 54L13 40Q25 40 23 54M28 53Q21 48 14 54Z',g);
art.jn=p('M5 49Q9 39 41 42Q77 40 76 50Q72 60 37 59Q5 59 5 49',sky)+p('M2 43Q13 26 21 40Q26 30 30 43M52 41Q69 25 78 44','#67c69a')+
 p('M28 48C29 34 23 29 19 33C11 40 7 28 15 25Q29 20 33 40C32 25 26 9 37 9C48 9 40 31 41 40Q46 18 59 23C73 26 63 38 57 31Q49 27 48 48','#edfbff')+
 p('M14 50q6-3 11 0m9 3q5-3 10 0m8-3q6-4 13 0')+ripple(23,19)+ripple(51,14)+ripple(65,18);
art.qd=p('M6 52L29 44H76V49H31L16 56H6ZM32 44V27H64V44Z',w)+p('M38 44V31M58 44V31M45 44V35H52V44',red)+p('M23 28Q39 24 48 13Q58 25 73 28Q49 32 23 28','#48b794')+p('M29 19Q41 17 48 9Q55 18 67 19Q51 23 29 19M48 9V5','#69c99f')+p('M4 18q7-6 13 1 3-8 12-8M23 48v6M38 49v5M62 49v5')+wavelet;
art.wz=p('M7 48V24H31V40H50V19H72V50Z',w)+p('M2 25L17 13L36 25H2M46 20L61 8L77 20Z','#414846')+p('M12 32H18V39H12ZM58 26H65V35H58Z',sky)+p('M2 49H13Q39 20 66 49H77V54H60Q39 32 19 54H2Z',w)+wavelet;
art.ur=p('M1 53L21 14L33 27L46 6L77 53Z','#83c6dc')+p('M11 32L21 14L33 27L46 6L63 32L50 25L43 32L39 27L32 36L23 27Z',w)+p('M2 55Q19 34 35 48Q62 32 77 55','#85cc91')+
 p('M46 55L48 21H60L63 55ZM46 23V17H62V23Z','#e79c5d')+p('M45 17Q55 13 54 7Q62 12 63 17ZM55 7V3',yell)+p('M51 21V18M57 21V18M49 29H60M48 39H61M49 50H61');
art.dub=p('M4 56H76M14 55V39H18V25H22V14H26V7H29V28H33V42H38V55Z',sky)+p('M26 7V2M26 19V53M21 35V50')+p('M44 55Q53 35 48 15Q68 29 67 55Z',w)+p('M51 21L51 55M52 30H59M51 38H64M51 46H65M43 55H71','none',1.6)+c(67,11,7,yell);
// Both cats have black backs. The smaller white markings belong to the tuxedo only.
// Rounded ink contours in the same viewBox as the original small paintings.
const grove=at(11,54,.83,tree)+at(32,52,1.28,fir)+at(49,55,1.02,tree)+at(66,54,.64,tree)+p('M4 55q9 0 13-1m4 0 3 2 2-2m11 0 2 2 4-2m15 1 2 1 2-2');
const ridge=p('M1 51C10 42 14 16 30 25C43 30 45 7 56 13C67 18 70 37 79 51','#95d392')+p('M15 52Q31 48 41 27C47 16 52 16 59 26Q73 46 79 49','#66bd92')+p('M10 50Q24 25 37 39Q55 54 66 51','#7eca98')+p('M46 34l5-8m2 5 5 8M22 42l-4 5m33 6 2 1 2-3','none',1.25);
const snowy=p('M1 50Q8 43 18 23Q21 16 28 24L34 30L44 14Q48 6 54 13Q68 34 79 50','#79b8c2')+p('M12 34L19 22Q22 16 28 24L34 30L44 14Q48 6 54 13L66 33L54 25L50 31L45 26L35 39L25 29L22 35Z',w)+p('M3 54Q19 38 34 48Q58 34 78 52','#7ac693')+at(14,56,.63,fir)+at(23,57,.43,fir)+at(62,55,.52,fir);
const sand=p('M1 47C23 30 29 40 44 28Q58 16 78 44Q60 56 31 53','#f4dc9e')+p('M4 46Q26 27 45 46Q58 55 73 48M9 51L18 46M40 37Q50 28 62 38','none',1.25);
const hut=p('M3 26V9L11 2L20 11V27ZM20 11H34V26H20Z',w)+p('M1 11L10 0H28L36 11H21L11 3L3 12Z',red)+p('M8 26V17H14V26M23 15H29V21H23Z',sky);
const hamlet=at(11,52,1,tree)+at(56,41,.8,tree)+at(38,25,.91,hut)+at(9,33,.87,hut)+at(70,56,.69,fir)+p('M2 56q24-6 39 0m2-2 4 2 3-3M55 55l5-1');
const pathTrain= ridge+ p('M21 51V42C21 24 43 24 43 42V51Z','#f7eed9')+p('M25 51V42C25 29 40 29 40 42V51Z','#354342')+p('M25 52H78M32 55H76');
const movingTrain=p('M0 40H24Q32 40 38 48Q39 51 32 51H0Z',w)+p('M0 47H33M6 42v3m7-3v3m7-3v3m5-3 4 3','none',1.45);
const cyclist=c(16,47,11,w)+c(54,47,11,w)+p('M16 47L30 32 36 47H16M36 47L49 32H29M54 47L46 23H52M24 32H33')+p('M28 31L37 36 32 45M30 29L41 13L48 23',blue,3)+p('M22 31L32 13Q38 9 41 15L33 31Z',red)+c(41,8,6,w)+p('M33 6Q39-2 46 5H51',yell);
const hiker=at(7,55,.73,fir)+p('M5 56Q29 55 50 47T78 43','#8ece9a')+p('M37 34L26 50M37 34L48 39V47','none',4)+p('M28 35L33 16H44L48 33Z',red)+p('M26 17Q17 24 24 33H29L34 17Z',yell)+c(40,10,7,w)+p('M31 8Q35 0 45 5L51 9Z',blue);
const fishing=p('M3 55Q14 35 37 46L43 55Z','#c2c6bf')+p('M25 39H43V54H50','none',4)+p('M17 40L21 20Q31 16 35 39Z',yell)+c(27,13,7,w)+p('M15 12L25 3L39 12Z',red)+p('M26 24L41 33M36 37Q55 5 70 13V47M51 52q5 4 10 0t10 0')+c(70,47,2.5,red);
const gull=p('M2 42Q14 16 39 35Q54 12 78 24Q54 24 39 45Q22 26 2 42Z',w,2);
Object.assign(art,{grove,ridge,snowy,sand,hamlet,pathTrain,movingTrain,cyclist,hiker,fishing,gull,
 spout:p('M29 16Q29 4 17 6M32 16Q33 5 41 8','none',2),shrub:at(26,55,1.3,tree)+at(51,56,.85,fir),
 reed:p('M1 54Q29 52 77 55M37 52L22 22Q37 27 40 50L48 13Q50 41 45 52L65 28L52 53M17 51L11 36L23 51','#75bc83')});
art.whale=art.whale.replace('M28 16Q28 6 21 8M32 16Q36 6 41 12','');
const terrain=[
 ['snowy',80,41,42],['grove',133,69,50],['ridge',30,58,41],['pathTrain',89,54,38],['hamlet',125,43,31],
 ['ridge',63,30,43],['grove',115,1,45],['grove',55,47,44],['snowy',163,63,52],
 ['sand',47,21,47],['sand',135,-25,65],['grove',146,-30,42],['snowy',171,-43,55],
 ['cyclist',78,15,31],['hiker',59,39,32],['fishing',141,39,34],
 ['grove',53,63,44],['hamlet',8,50,59],['ridge',27,44,53],['snowy',10,45,41],['grove',23,62,49],['hamlet',30,54,51],['cyclist',-4,41,30],
 ['sand',10,23,72],['sand',29,24,60],['ridge',37,11,61],['grove',20,2,57],['hamlet',25,-27,53],['grove',29,-12,51],['hiker',5,9,34],
 ['snowy',-150,64,52],['grove',-100,57,66],['pathTrain',-114,42,67],['snowy',-124,53,59],['hamlet',-85,40,53],['hiker',-105,33,35],
 ['ridge',-99,20,55],['grove',-65,-6,69],['hamlet',-49,-19,50],['snowy',-70,-27,60],['ridge',-69,-44,60],['fishing',-79,-4,36],
 ['whale',164,16,49],['boat',82,-20,45],['boat',-151,33,44],['whale',-26,-24,47],['boat',-32,27,46],['whale',-135,-30,42],['boat',-6,-42,42],['boat',-175,-21,42],['boat',126,-1,34],['whale',55,-46,40],
 ['cloud',47,57,56],['cloud',158,41,46],['cloud',105,-34,56],['cloud',-53,14,40],['cloud',-85,35,52],['cloud',35,29,54],['cloud',-156,1,46],['cloud',-5,58,56],['cloud',-81,-18,46],['cloud',-130,53,58],
 ['cloud',86,51,42],['cloud',130,8,38],['gull',144,20,19],['gull',73,-2,19],['gull',169,24,21],['gull',-30,8,20],['gull',-131,31,22]
];

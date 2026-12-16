import {bunkerDepth} from './lastChance.js'
// Local +X faces the freight road. All pieces share the forest tile's batches.
export function drawBunker({b,box:boxAt,rock:rockAt,paint,winter,near}){
 const {x,z,color}=b
 const surface=(u,y,v,...args)=>boxAt(x+u,y,z+v,...args)
 // The room and each of its fittings share one below-grade origin.
 const rock=(u,y,v,...args)=>rockAt(u,y-bunkerDepth,v,...args)
 const slab=(u,y,v,...args)=>surface(u,y-bunkerDepth,v,...args)
 const iron=0x343f3d,green=0x505b45,rust=0x985539,black=0x202625,cream=0xe0d4ad
 const moss=winter?0xdde8eb:0x57653e
 // Only the stair head, vent cowls and a bent mast rise above the turf.
 for(const s of [-1,1]){
  surface(8,-1.73,1.85*s,8.12,4.68,.46,color)
  surface(8,.64,1.85*s,8.2,.15,.57,moss)
  surface(11.76,1.29,1.66*s,.7,2.58,.67,color)
  surface(11.88,1.24,1.3*s,.48,2.48,.1,iron)
  surface(4.28,.27,s*1.02,.65,.64,2.05,color)
  surface(4.28,.63,s*1.02,.78,.14,2.07,moss)
 }
 surface(11.74,2.67,0,1.16,.53,4.25,color)
 surface(11.74,3,0,1.23,.16,4.34,moss)
 surface(11.97,2.24,0,.39,.39,2.76,iron)
 if(near)paint('ARMY  •  06',x+12.35,2.69,z,3.09,.43,Math.PI/2,true)
 if(near)paint('WEATHER POST',x+12.19,2.24,z,2.57,.36,Math.PI/2,true)
 for(const v of [-3.7,-2.55]){
  surface(-2,.48,v,.52,1.2,.52,iron)
  surface(-2,1.16,v,.84,.14,.84,rust)
 }
 surface(1.6,1.28,4,.16,2.8,.16,rust,0,0,.13)
 surface(1.44,2.36,4.35,.09,.11,2.4,iron,-.38)
 if(!near)return
 for(let i=0;i<24;i++){
  const u=4+(i+.5)/3,h=bunkerDepth*(i+.5)/24
  slab(u,h-.11,0,.34,.22,3.36,i%2?0x525956:0x626964)
  slab(u-.14,h+.012,0,.051,.024,3.23,i%6?0x98977d:0xe0ae57)
 }
 for(const s of [-1,1]){
  slab(8,2.91,s*1.49,8.92,.09,.095,rust,0,0,Math.atan(bunkerDepth/8))
  for(let i=0;i<5;i++){
   slab(4.55+i*1.73,1.15+i*.865,s*1.55,.1,.12,.28,iron)
   surface(4.92+i*1.45,.91,s*1.85,.1,.89,.1,rust)
   rockAt(x+4.92+i*1.45,.69,z+s*2.03,.62,.21,.44,moss)
  }
  surface(7.82,1.3,s*1.85,6.05,.105,.11,rust)
  for(let i=0;i<7;i++)surface(12.13,.26+i*.28,s*1.49,.06,.15,.19,i%2?iron:0xcda55f)
  for(let i=0;i<10;i++)rockAt(x+4.4+i*.75,.09,z+s*2.29,.56,.18+.11*Math.sin(i),.45,moss)
 }
 // Landing and an open steel door at the foot of the stairs.
 slab(0,-.11,0,8.4,.22,12.4,0x494f4d)
 slab(0,3.12,0,8.86,.74,12.92,color)
 slab(-3.99,1.38,0,.48,2.8,12,color)
 for(const s of [-1,1]){
  slab(0,1.38,s*6,8.3,2.8,.52,color)
  slab(4,1.38,s*3.56,.5,2.8,5.14,color)
  slab(4.11,1.31,s*1.09,.56,2.62,.22,iron)
  slab(4.35,1.36,s*1.23,.1,2.62,.12,0xcaa351)
  for(let i=0;i<8;i++)slab(4.42,.25+i*.31,s*1.23,.05,.16,.14,iron,s*.33)
 }
 slab(4,3.22,0,.5,1.56,3.95,color)
 slab(3.68,1.29,2.38,.14,2.51,2.08,green)
 for(const h of [.22,1.29,2.4])slab(3.59,h,2.38,.08,.1,2.02,iron)
 paint('06   /   DUTY ROOM',x+4.47,2.94-bunkerDepth,z,3.1,.43,Math.PI/2,true)
 for(const s of [-1,1]){
  slab(-1,.008,s*3.42,5.4,.013,.065,0x9f956b)
  for(let j=0;j<7;j++)rock(x-2.65+.54*j,0,z+s*(3.85+.21*Math.cos(j)),.64,.025,.38,0x3b4140)
 }
 // Faded lower wall paint, conduit runs and a row of unlit fixtures.
 for(const s of [-1,1]){
  slab(0,.76,s*5.72,7.53,1.18,.06,green)
  slab(-3.73,.76,s*2.87,.07,1.18,5.74,green)
  slab(0,2.63,s*2.52,7.7,.13,.13,rust)
  for(let i=-3;i<=3;i++)slab(i,2.71,s*2.52,.07,.18,.25,iron)
  slab(s*1.84,2.68,0,.56,.12,2.42,iron)
  slab(s*1.84,2.59,0,.42,.08,2.28,0xa9b4a2)
 }
 // Two empty cots opposite the dented lockers.
 for(const u of [-2.4,-.25,.25,2.4]){
  for(const v of [4.53,5.49])slab(u,1.26,v,.07,2.22,.07,iron)
 }
 for(const s of [-1,1])for(const h of [.56,1.57]){
  slab(s*1.32,h,5,2.24,.1,1.04,iron)
  slab(s*1.32,h+.12,5,2.14,.16,.95,0x817555)
  slab(s*2.09,h+.25,5,.43,.11,.8,cream)
  slab(s*.71,h+.26,5,.83,.14,.95,green)
 }
 for(let i=0;i<6;i++){
  const u=-2+i*.8
  slab(u,1.23,-5.2,.78,2.1,.91,iron)
  slab(u,1.23,-4.73,.71,2,.08,i===2?black:green)
  if(i===2)continue
  for(let k=0;k<3;k++)slab(u,2.05-k*.09,-4.68,.43,.038,.03,black)
  slab(u+.22,1.26,-4.65,.046,.24,.08,cream)
 }
 // The third locker holds a palm-sized weather crawler, its aerial bent.
 const unit=(u,y,v,...args)=>slab(-.4+u,y,-4.7+v,...args)
 unit(0,.81,.02,.74,.06,.42,green)
 for(const s of [-1,1]){
  unit(.19*s,.92,.045,.11,.17,.32,iron)
  for(let j=0;j<4;j++)unit(.19*s,.92,-.08+j*.085,.13,.19,.04,black)
  unit(s*.092,1.14,.19,.047,.065,.024,0xe6ad4f)
 }
 unit(0,1,.03,.33,.18,.29,0xae793c)
 unit(0,1.14,.04,.42,.19,.25,0xc7bda2)
 unit(0,1.14,.17,.35,.135,.022,0x141f22)
 unit(.096,1.34,.03,.021,.24,.021,iron,0,0,.15)
 unit(.096,1.46,.03,.093,.042,.04,rust)
 unit(0,1.72,.02,.45,.3,.034,cream)
 for(let j=0;j<4;j++)unit(-.04,1.81-j*.05,.045,j===3?.17:.29,.011,.012,green)
 // Narrow tread marks lead from the locker to two brass contacts under a cot.
 for(const s of [-1,1]){
  for(let i=0;i<28;i++){
   const v=-4+i*.3
   if(i%6!==1)slab(-.4+s*.19+.18*Math.sin(v),.008,v,.083,.013,.095,0x383e3a)
  }
  slab(-.54+s*.19,.047,4.64,.081,.045,.28,0xb69855)
 }
 slab(-.54,.02,4.64,.64,.04,.43,black)
 // Receiver cabinets flank a reel-to-reel deck and the handwritten log.
 for(const s of [-1,1]){
  slab(-3.23,1.36,s*2.39,.91,2.37,1.4,black)
  for(let k=0;k<4;k++){
   const y=.55+.54*k
   slab(-2.74,y,s*2.39,.09,.49,1.31,k%2?green:0x667069)
   slab(-2.68,y,s*2.14,.04,.21,.51,k===2?0xbb9356:iron)
   for(let i=0;i<2;i++)rock(x-2.65,y,z+s*(2.69+i*.22),.07,.086,.086,black)
  }
 }
 slab(-3.13,.92,0,1.26,.12,3.36,0x83634a)
 for(const s of [-1,1])slab(-3.14,.51,s*1.46,1.12,.82,.12,iron)
 slab(-3.42,1.43,0,.38,.93,1.19,iron)
 for(const s of [-1,1]){
  rock(x-3.19,1.55,z+s*.29,.06,.265,.265,cream)
  rock(x-3.13,1.55,z+s*.29,.05,.113,.113,black)
 }
 slab(-3.14,1.13,0,.24,.12,.56,black)
 for(const s of [-1,1])slab(-2.81,1.02,.83+s*.16,.47,.05,.31,cream,0,0,.04)
 // A chipped enamel mug and the last barometric chart.
 slab(-2.96,1.103,-.87,.19,.24,.19,0xad452c)
 slab(-2.96,1.229,-.87,.2,.02,.2,cream)
 slab(-2.96,1.24,-.87,.16,.01,.16,black)
 slab(-2.96,1.11,-1.01,.05,.12,.11,0xad452c)
 slab(-3.68,2.19,0,.06,.72,2.73,0xb7ad87)
 const y=i=>2.18+.12*Math.sin(i*.65)+.05*Math.cos(i*2)
 for(let j=0;j<14;j++){
  const dy=y(j+1)-y(j)
  slab(-3.63,y(j)+dy/2,(j-6.5)*.18,.024,.027,Math.hypot(.18,dy),rust,-Math.atan(dy/.18))
 }
}

// Like the other canvas landmarks, project one elevation at low detail.
// Inside, use the recorder as the landmark instead of the front wall.
export function sketchBunker(g,left,base,scale,inside,winter){
 g.save()
 g.translate(left,base);g.scale(scale,scale)
 const rect=(color,...args)=>{g.fillStyle=color;g.fillRect(...args)}
 if(inside==='locker'){
  rect('#364035',-1.24,-2.3,2.48,2.3)
  rect('#171e1c',-.37,-2.2,.74,2)
  rect('#6e735e',-.37,-.84,.74,.065)
  rect('#c8b894',-.21,-1.85,.42,.27)
  rect('#ac7232',-.18,-1.09,.36,.22)
  rect('#cec7ab',-.22,-1.25,.44,.2)
  rect('#141f22',-.18,-1.22,.36,.14)
  for(const s of [-1,1])rect('#efbe58',s*.09-.025,-1.18,.05,.07)
 }else if(inside){
  rect('#454b45',-5.75,-2.85,11.5,2.85)
  rect('#242d2a',-3.2,-2.46,6.4,2.46)
  rect('#887457',-1.7,-1,3.4,.15)
  rect('#b6aa88',-1.23,-2.48,2.46,.54)
  for(const s of [-1,1]){
   for(let j=0;j<4;j++){
    rect('#576456',s*2.4-.67,-2.4+j*.56,1.34,.48)
    rect('#c4ac79',s*2.4-.47,-2.31+j*.56,.44,.22)
   }
   g.fillStyle='#ddd5b6';g.beginPath()
   g.arc(s*.29,-1.48,.25,0,2*Math.PI);g.fill()
   rect('#252723',s*.29-.08,-1.56,.16,.16)
  }
 }else{
  rect('#343b35',-2,-.75,4,.75)
  for(let i=0;i<6;i++)rect('#9e9069',-1.4+i*.1,-.1-i*.094,2.8-i*.2,.04)
  for(const s of [-1,1]){
   rect('#74796f',s*1.66-.34,-2.56,.68,2.56)
   rect('#c4a45d',s*1.41-.06,-2.5,.12,2.5)
  }
  rect('#313b34',-2.08,-2.95,4.16,.77)
  rect(winter?'#d9e6ed':'#4b563b',-2.12,-3.06,4.24,.14)
  g.fillStyle='#e5c88e';g.textAlign='center';g.font='bold .49px monospace'
  g.fillText('ARMY  06',0,-2.41)
 }
 g.restore()
}

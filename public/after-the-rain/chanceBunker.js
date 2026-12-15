// Local +X faces the freight road. All pieces share the forest tile's batches.
export function drawBunker({b,box,rock,paint,winter,near}){
 const {x,z,color}=b
 const slab=(u,y,v,...args)=>box(x+u,y,z+v,...args)
 const iron=0x343f3d,green=0x505b45,rust=0x985539,black=0x202625,cream=0xe0d4ad
 const moss=winter?0xdde8eb:0x57653e,earth=winter?0xa7b8bb:0x4b503b
 slab(0,.04,0,8.4,.28,12.4,0x494f4d)
 slab(0,3.12,0,8.86,.74,12.92,color)
 slab(-3.99,1.38,0,.48,2.8,12,color)
 for(const s of [-1,1]){
  slab(0,1.38,s*6,8.3,2.8,.52,color)
  slab(4,1.38,s*3.56,.5,2.8,5.14,color)
  slab(0,1.15,s*7.29,8.3,3.72,1.72,earth,-s*.35)
  slab(4.11,1.31,s*1.09,.56,2.62,.22,iron)
 }
 slab(4,2.61,0,.5,.32,2,color)
 slab(-5.34,1.29,0,1.63,3.84,12.7,earth,0,0,-.37)
 slab(-.19,3.52,0,8.24,.22,12.64,moss)
 // A pair of capped vents and the remains of a mast.
 for(const v of [-3.7,-2.55]){
  slab(-2,4,v,.65,1.55,.65,iron)
  slab(-2,4.85,v,1,.14,1,rust)
 }
 slab(1.6,5.1,4,.18,3.48,.18,rust,0,0,.13)
 slab(1.44,6.36,4.35,.09,.11,2.4,iron,-.38)
 if(!near)return
 // The bank has slumped over the concrete edge. Leave the doorway clear.
 for(let i=0;i<25;i++){
  const v=i*.5-6,j=Math.sin(i*17)
  rock(x+3.83,3.56,z+v,.72+.15*j,.28+.16*j,.56,moss)
  if(i%3)slab(4.27,3.14-.22*j,v,.06,.46+.4*j,.14,i%2?0x555b4e:0x656554)
  if(Math.abs(v)>1.6)rock(x+4.18,.06,z+v,.29,.26+j*.12,.46,earth)
 }
 for(const s of [-1,1]){
  for(let i=0;i<9;i++)rock(x+3.7-i,1.45,z+s*7.19,1.09,1.58+.26*Math.cos(i),1.49,i%2?earth:moss)
  for(let i=0;i<4;i++){
   slab(4.26,.36+i*.69,s*3.6,.024,.024,4.78,0x5c625b)
   slab(4.28,.36+i*.69,s*5.54,.09,.09,.09,iron)
  }
  slab(4.3,1.5,s*1.26,.08,2.59,.13,0xcaa351)
  for(let j=0;j<7;j++)slab(4.35,.33+j*.37,s*1.26,.04,.17,.16,iron,s*.33)
 }
 // Recessed steel door slid to one side, rust bleeding from its runners.
 slab(4.32,1.34,2.46,.14,2.62,2.09,green)
 for(const h of [.24,1.29,2.4])slab(4.41,h,2.46,.08,.1,2.02,iron)
 for(const v of [1.61,3.31])slab(4.42,1.34,v,.06,2.54,.1,rust)
 slab(4.45,1.5,1.92,.12,.48,.07,cream)
 slab(4.37,2.73,1.32,.24,.14,4.93,rust)
 slab(4.35,3.12,0,.24,.63,3.79,iron)
 paint('ARMY  •  06',x+4.49,3.12,z,3.66,.56,Math.PI/2,true)
 paint('WEATHER POST',x+4.31,1.79,z-3.27,3.46,.56,Math.PI/2,true)
 // Water streaks below the vents and patches of damp on the slab.
 for(const v of [-4.83,-4.57,-2.47,-2.36,4.36,4.48,4.56]){
  const h=1.15+.82*Math.sin(v*14)
  slab(4.262,2.73-h/2,v,.018,h,.068,0x656961)
 }
 for(const s of [-1,1]){
  slab(-1,.188,s*3.42,5.4,.013,.065,0x9f956b)
  for(let j=0;j<7;j++)rock(x-2.65+.54*j,.18,z+s*(3.85+.21*Math.cos(j)),.64,.025,.38,0x3b4140)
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
 if(inside){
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
  rect('#434f3c',-8,-2.5,16,2.5)
  rect('#74796f',-6,-3.45,12,3.45)
  rect(winter?'#d9e6ed':'#4b563b',-6.5,-3.72,13,.35)
  rect('#253029',-1,-2.5,2,2.5)
  rect('#445139',-3.34,-2.56,2.1,2.56)
  for(const s of [-1,1])rect('#c4a45d',s*1.09-.06,-2.6,.12,2.6)
  rect('#313b34',-1.7,-3.31,3.4,.67)
  g.fillStyle='#e5c88e';g.textAlign='center';g.font='bold .49px monospace'
  g.fillText('ARMY  06',0,-2.81)
 }
 g.restore()
}

import {color,decks,frames,halfSpan,ink,nameText,signTitle,standard} from './stationDesign.js'

// The walkable deck, train clearance, lift and right of way stay fixed.
// The preview uses these same meshes and sign dimensions at full scale.
const profiles=[
 [0,0],[0,1.5,0],[1.16,0,1.16],[0,.66,1.06,1.28,1.35,1.28,1.06,.66,0],[1.5,0]
]
function canopy({quad,box},d,paint,trim,frame){
 const curve=profiles[d.roof],half=halfSpan(d)
 const point=(i,z,dy=0)=>[-18.73+6.46*i/(curve.length-1),11.3+curve[i]+dy,z]
 const lo=12-half,hi=12+half
 for(let i=1;i<curve.length;i++){
  for(const dy of [0,.24])quad(point(i-1,lo,dy),point(i,lo,dy),point(i,hi,dy),point(i-1,hi,dy),paint,0,0,1,1,dy?1:.63)
  for(const z of [lo,hi])quad(point(i-1,z),point(i,z),point(i,z,.24),point(i-1,z,.24),trim)
  for(let z=lo+1;z<hi;z+=4){
   quad(point(i-1,z),point(i,z),point(i,z,-.17),point(i-1,z,-.17),frame)
   quad(point(i-1,z,.28),point(i,z,.28),point(i,z+.09,.28),point(i-1,z+.09,.28),trim)
  }
 }
 for(const i of [0,curve.length-1]){
  const [x,y]=point(i,12)
  box(x,y+.12,12,.1,.27,2*half,paint)
  box(x,y,12,.13,.055,2*half,trim)
 }
}
function mural({box,ball,tri},d,paint,trim){
 box(-16.82,9.35,12,.09,2.74,6.8,paint)
 const peak=(z,y,w,h,c)=>tri([-16.74,y,z-w],[-16.74,y,z+w],[-16.74,y+h,z],c)
 if(d.art===1){
  for(const z of [10.5,13.5]){
   peak(z,8.1,1.8,2.4,trim);peak(z,9.7,.6,.81,0xf8f5e5)
  }
 }else if(d.art===2){
  ball(-16.72,9.51,12,.12,1.86,1.86,0xffaa55)
  for(let i=0;i<4;i++)box(-16.63,8.24+i*.22,12,.04,.13,6.5-i*.34,trim)
 }else if(d.art===3){
  for(let i=-2;i<=2;i++)for(let j=0;j<3;j++)peak(12+i*1.3,8.15+j*.58,.7-j*.1,1.25-Math.abs(i)*.27,trim)
 }else for(let i=0;i<27;i++)for(let j=0;j<3;j++)box(-16.73,8.7+j*.61+.39*Math.sin(i*.48),8.88+i*.24,.06,.2,.25,j===1?0xf0f3de:trim)
}
function furniture({box,ball},d,paint,trim,frame){
 // Everything sits behind x = -16.3, outside the walking and boarding strip.
 for(const z of [4,20]){
  if(d.seat){
   const c=d.seat===1?0xb97843:paint
   for(const k of [-1,1])box(-16.68,8.01,z+k*1.1,.42,.44,.1,frame)
   for(let i=-1;i<=1;i++){
    const split=d.seat===3
    box(-16.63+(split?0:i*.16),8.27,z+(split?i:0),split?.56:.15,.1,split?.91:3,c)
    box(-16.86,8.57+(split?0:i*.13),z+(split?i:0),.1,split?.46:.11,split?.91:3,c)
   }
  }
  if(d.garden)for(const k of [-1,1]){
   const u=z+2.4*k
   box(-16.69,8.06,u,.58,.55,1.22,paint)
   box(-16.69,8.32,u,.64,.09,1.28,trim)
   for(let i=-2;i<=2;i++){
    const y=8.56+.1*Math.cos(i*2)
    ball(-16.68,y,u+i*.22,.5,.56,.39,i%2?0x547537:0x799648)
    if(d.garden>1)ball(-16.6,y+.25,u+i*.22,.19,.26,.22,d.garden===2?0xeb69a3:0xffba36)
   }
  }
 }
}
export function platformScene(a,town,d=standard){
 const {box,flat,sign,facade,wall,block,ball,rail,steel}=a
 const paint=color(d.paint),trim=color(d.trim),frame=frames[d.frame],half=halfSpan(d)
 box(-15.05,7.4,12,4.45,.75,37,decks[d.deck])
 flat(-13.36,7.79,12,.43,36.8,0xffce80)
 flat(-13.7,7.79,12,.16,36.8,trim)
 if(d.deck)for(let z=-6;z<=30;z++)flat(-15.42,7.793,z,3.22,.038,0x665c54)
 canopy(a,d,paint,trim,frame)
 for(let z=13-half;z<12+half;z+=4){
  box(-17.05,5.66,z,.3,11.3,.32,frame)
  if(d.roof){
   for(const k of [-1,1]){
    const height=profiles[d.roof].at(k===1?-1:0)
    if(height)box(-15.5+k*3,11.24+height/2,z,.12,height+.12,.15,frame)
   }
  }
  box(-15.45,11.12,z,6,.32,.24,frame)
  if(d.light===0||d.light===2)box(-15.45,10.89,z,3,.09,.14,d.light?0xabeeff:0xffe2ae,1)
  else{
   box(-15.45,10.74,z,.04,.56,.04,steel)
   if(d.light===1)ball(-15.45,10.39,z,.52,.61,.52,0xffc182,1)
   else box(-15.45,10.39,z,.34,.48,.34,0xff9f39,1)
  }
 }
 for(let z=-4;z<=28;z+=4){
  box(-17.17,8.72,z,.11,.12,4.1,frame)
  box(-17.17,8.26,z,.11,1,.11,frame)
  if(d.screen===1)box(-17.21,9.1,z,.05,2.6,3.94,0x73939a,3)
  if(d.screen===2)for(let i=-4;i<=4;i++)box(-17.22,9.07,z+i*.44,.1,2.6,.16,frame)
 }
 if(d.art)mural(a,d,paint,trim)
 furniture(a,d,paint,trim,frame)
 for(const z of [4,20])facade(-16.66,z,Math.PI/2,()=>{
  box(0,9.76,-.09,5.74,1,.12,trim)
  sign(0,9.76,0,5.58,.84,signTitle(d,town),d.board,ink(d.board),d.type===1)
 })
 box(-15.62,3.5,8,2.48,7,2.65,paint)
 block(-15.62,8,1.24,1.33)
 if(rail)facade(-14.34,8,Math.PI/2,()=>{
  wall(0,1.34,0,1.86,2.68,0x8a9997)
  sign(0,2.96,.03,2.51,.45,'L I F T   /   0 1',d.board,ink(d.board))
  box(0,3.44,.53,3.16,.15,1.55,trim)
 })
 if(rail&&d.entry){
  // A street-facing entrance under the viaduct. Keep the crossing,
  // coach bay, passenger paths and lift access clear below the canopy.
  facade(-8.93,12,Math.PI/2,()=>{
   box(0,5.8,0,9.6,1.45,.34,paint)
   sign(0,5.9,.19,9.2,1.18,signTitle(d,town),d.board,ink(d.board),d.type===1)
   box(0,5.02,.25,10,.17,1.14,trim)
   box(0,4.91,.65,9.74,.08,.15,0xffe1ae,1)
   if(d.entry===1){
    box(0,4.82,.16,9.6,.1,2.8,0x6a989c,3)
    for(let i=-4;i<=4;i++)box(i,4.79,.16,.06,.14,2.9,frame)
   }else if(d.entry===2){
    for(const k of [-1,1])for(let i=0;i<7;i++)box(k*(5+i*.37),5.94,.24,.2,2.47-i*.17,.26,frame)
   }else{
    for(const k of [-1,1])for(let i=0;i<3;i++)box(k*(5+i*.24),5.96,.21,.14,2.86-.56*i,.25,trim,1)
    for(let i=0;i<3;i++)box(0,6.63+i*.19,.22,9.5-i*.88,.09,.16,trim)
   }
  })
 }
 for(const k of [-1,1])box(-11+1.08*k,7.87,-10,.24,1.5,.44,0xb04532)
}
export function streetSign({facade,sign,box,rail},town,d=standard){
 facade(-8,21,Math.PI/2,()=>{
  for(const x of [-2.2,2.2])box(x,1.49,0,.15,3,.15,frames[d.frame])
  if(d.entry===1)box(0,3.07,0,6.1,.12,.38,0xffefcc,1)
  if(d.entry===2){
   for(const x of [-3,3])box(x,1.79,0,.29,3.58,.32,frames[d.frame])
   box(0,3.33,0,6.9,.33,.57,color(d.paint))
  }
  if(d.entry===3)for(const k of [-1,1])for(let j=0;j<3;j++)box(k*(3.01+j*.16),2.39,0,.1,2.48-j*.53,.12,color(d.trim),1)
  box(0,2.39,0,5.92,1.18,.13,color(d.trim))
  sign(0,2.39,.1,5.75,1.03,signTitle(d,town),d.board,ink(d.board),d.type===1)
  sign(0,1.56,.1,4.5,.51,rail?nameText(d.sub)||'S O U N D   L I N E':'R O U T E    /    0 2',d.paint,ink(d.paint))
 })
}

// Surround the isolated station with a short section of the track and green.
export function stationModel(a,town,d){
 const {box,tree,flat,concrete,paving,steel}=a
 flat(-12,-.04,12,220,220,0x78935b,0,concrete,40,40)
 flat(-10,.012,12,19,45,0xd2cec2,5,paving,7,19)
 for(let i=0;i<60;i++){
  const z=i*2.8-65,h=10+6*Math.cos(i*7)
  tree(-35+6*Math.sin(i*5),z,h,0)
  tree(-55+8*Math.cos(i*3),z,2*h,0)
  tree(-i*1.6+34,-36+5*Math.sin(i*3),1.5*h,0)
 }
 box(-11,6.87,15,4.12,.72,54,0x918f88,0,concrete)
 for(const z of [0,24]){
  box(-11,3.29,z,1.18,6.58,1.16,0xb1aaa0,0,concrete)
  box(-11,6,z,3.23,1.12,1.16,0xb1aaa0,0,concrete)
 }
 for(const k of [-1,1]){
  box(-11+k*.84,7.34,15,.14,.16,54,steel)
  box(-11+1.99*k,7.43,15,.14,.51,54,0x637577)
 }
 platformScene(a,town,d)
 streetSign(a,town,d)
}

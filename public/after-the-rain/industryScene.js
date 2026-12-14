import {yardPhase} from './industry.js'
const {sin,cos,PI}=Math
const iron=0x283e48,brass=0xf1ac37,red=0xaa4935,pine=0x246864,cream=0xeee2c7,
 stone=0x949b94,glass=0x28404a,lamp=0xffda99

// Keep the existing cross-pier open. Both lift arms project north over water.
export function shipyard({box,pole,sign,quad,end,concrete,wood},s){
 for(const k of [-1,1]){
  const x=-56+k*3.75
  box(x,-.29,35.7,2.7,.67,16.3,stone,0,concrete)
  for(let j=0;j<5;j++){
   pole(x,-1,29+j*3.44,.63,2.14,iron)
   box(x-k*1.24,.08,29+j*3.44,.16,.08,2.1,brass)
   pole(x+k*.86,.55,29+j*3.44,.085,1.1,cream)
  }
  for(const y of [.54,1.05])box(x+k*.86,y,35.84,.07,.07,13.83,cream)
  for(const z of [30,40]){
   box(x+k*.25,.44,z,1.02,.79,2.3,iron)
   box(x+k*.25,5.66,z,.6,10.1,.68,brass)
   for(let j=0;j<4;j++)box(x+k*.25,1+j*.42,z,.61,.2,.7,iron)
   box(x+k*.25,10.83,z,.97,.12,.92,lamp,1)
  }
  box(x+k*.25,9.65,35,.53,.65,11.6,brass)
  box(x+k*.25,8.95,35,.58,.11,11.6,iron)
  for(let j=0;j<9;j++)box(x+k*.25,9.28,30+j*1.25,.18,1.12,.12,iron)
 }
 for(const z of [30,40]){
  box(-56,10.22,z,8.7,.8,.72,brass)
  for(let k of [-1,1]){
   box(-56+k*2.08,9.65,z,.63,.48,1.64,iron)
   pole(-56+k*3.04,9.24,z,.18,2.07,brass,0,-k*.66)
  }
 }
 sign(-56,10.24,40.38,6.82,.72,'BELLHAVEN   /   SHIPYARD','#253d45','#fff4d2')
 box(-52,6.94,40.26,1.68,2.43,1.9,brass)
 box(-52,7.32,40.26,1.76,1.12,2,glass)
 box(-52,8.04,40.26,1.94,.22,2.21,cream)
 for(let j=0;j<10;j++)box(-52,.64+j*.56,40.52,.84,.077,.09,cream)
 end()
 // Workshop apron on the landward side of the hoist.
 if(s.shop){
  box(-47.6,-.34,36,6.98,.72,15.9,iron)
  box(-47.6,2.63,35.3,6.5,5.22,12.8,red,0,wood)
  for(const k of [-1,1]){
   quad([-47.6,6.57,28.3],[-47.6+k*3.64,5.12,28.3],[-47.6+k*3.64,5.12,42.14],[-47.6,6.57,42.14],iron)
   box(-47.6+k*3.22,2.65,41.77,.24,5.24,.21,cream)
  }
  box(-47.6,5.77,41.69,4.4,1.07,.24,iron)
  sign(-47.6,5.76,41.84,4.3,.91,'MACHINE SHOP','#22353d','#ffd98f')
  box(-47.6,1.8,41.77,4.72,3.6,.22,iron)
  for(let j=0;j<8;j++)box(-49.7+j*.6,1.8,41.91,.053,3.56,.07,stone)
  for(let j=0;j<5;j++)box(-49.8+j*1.1,4.44,41.8,1,.78,.18,lamp,2)
  for(let j=0;j<6;j++)box(-50.9,3.66,30+j*2,.1,1.32,1.56,lamp,2)
  end()
 }
}

// The canal is already reserved and has public walks along both banks.
export function powerhouse({box,pole,sign,flat,quad,end,concrete},s){
 const x=40.5
 box(x,1.3,-91,17,4,12,stone,0,concrete)
 flat(x,3.34,-101.9,16.9,12.2,0x3f777a,7)
 for(const k of [-1,1]){
  box(x+k*8.23,1.72,-99,.46,4.3,26,stone,0,concrete)
  quad([x+k*7.7,3.36,-86],[x+k*4.56,3.36,-86],[x+k*4.56,-.33,-77],[x+k*7.7,-.33,-77],0x74b5bb)
  for(const edge of [4.38,7.93])box(x+k*edge,1.72,-82,.32,4.3,9.6,stone,0,concrete)
  // Twin sluice gates.
  for(let j=0;j<6;j++)box(x+k*6.15,4.22+j*.22,-86,3.33,.195,.17,red)
  pole(x+k*6.15,6.35,-86,.13,2.18,iron)
  box(x+k*6.15,7.59,-86,3.87,.4,.84,brass)
  for(const d of [-1,1])box(x+k*6.15+d*1.69,5.36,-86,.29,4.63,.5,iron)
 }
 box(x,0,-83,8.54,2.4,10.4,stone,0,concrete)
 box(x,4.26,-84,8.36,6.45,8,pine)
 box(x,7.57,-83.7,8.94,.33,9.34,iron)
 for(const y of [1.3,5.54,7.26])box(x,y,-79.89,8.52,.19,.42,cream)
 for(let j=-4;j<=4;j++){
  box(x+j*.9,6.44,-79.91,.73,1.37,.22,lamp,2)
  box(x+j*.9,3.48,-79.87,.08,4.06,.23,cream)
 }
 box(x,3.53,-79.98,7.99,3.88,.1,glass)
 sign(x,1.54,-77.77,7.91,.96,'STILLWATER   /   HYDRO','#174847','#f9eecd')
 for(let j=0;j<(s.second?2:1);j++){
  const u=x+(j?1:-1)*1.92
  pole(u,2.15,-79.13,2.51,1.78,red)
  pole(u,3.14,-79.13,2.66,.18,cream)
  pole(u,4.72,-79.13,.42,1.73,iron)
  pole(u,5.49,-79.13,1.47,.63,brass)
 }
 end()
 // Transmission towers follow the canal, clear of both towpaths.
 for(const z of [-89,-106]){
  for(const k of [-1,1]){
   pole(x+k*1.31,10.35,z,.24,14,iron,0,k*.077)
   for(let j=0;j<5;j++)pole(x,4.9+j*2.63,z,.123,3.6,iron,0,k*.74)
  }
  box(x,16.62,z,9.5,.29,.39,iron)
  for(const dx of [-4,0,4]){
   for(let j=0;j<4;j++)pole(x+dx,16.85+j*.18,z,.41,.13,cream)
   if(z===-89)for(let j=0;j<17;j++)box(x+dx,17.52,-89.5-j,.056,.056,1.03,iron)
  }
 }
 if(s.storage)for(let i=0;i<3;i++){
  box(38.3+i*2.21,8.68,-85.38,1.92,1.94,3.63,cream)
  for(let j=0;j<6;j++)box(38.3+i*2.21,8.21+j*.19,-83.52,1.57,.099,.1,iron)
 }
 end()
}

export function movingKit({box,pole,end}){
 const part=()=>end(0,0,0,0,false)
 pole(0,0,0,2.42,.68,pine)
 for(let k=0;k<12;k++)box(1.21*sin(k*PI/6),0,1.21*cos(k*PI/6),.18,.59,.18,k%3?iron:brass)
 const rotor=part()
 for(const z of [-3.37,3.37]){
  box(0,-.49,z,4.36,.2,.52,brass)
  for(const k of [-1,1]){
   box(k*2.08,.39,z,.16,1.88,.5,brass)
   box(k*2.08,1.38,z,.38,.45,.64,iron)
  }
 }
 const cradle=part()
 box(0,-2.43,0,.052,4.86,.053,iron)
 const wire=part()
 box(0,0,0,.12,.09,.41,0xe0fafa,1)
 const foam=part()
 box(0,0,0,.049,.12,.042,0xffbb53,1)
 return {rotor,cradle,wire,foam,spark:part()}
}
export function industryMotion(town,s,actors,push,t){
 const a=actors.industry
 if(town===4&&s.plant){
  for(let j=0;j<(s.second?2:1);j++)push(a.rotor,40.5+(j?1:-1)*1.92,3.59,-79.13,t*2.4)
  for(let i=0;i<60;i++){
   const u=(t*.66+i*.193)%1,k=i%2?1:-1
   push(a.foam,40.5+k*(6.12+1.4*sin(i*67)),Math.max(-.26,3.46-5.2*u),-86+12.7*u,i*.28)
  }
 }
 if(town!==6||!s.yard)return
 const job=s.job,phase=job&&yardPhase(job),y=-1.1+(phase?3.14*phase.lift:0)
 const z=35
 push(a.cradle,-56,y,z)
 for(const k of [-1,1])for(const d of [-1,1]){
  push(a.wire,-56+k*2.08,9.7,z+d*3.37)
  push(a.wire,-56+k*2.08,y+6.3,z+d*3.37)
 }
 if(!job)return
 push(actors.marine.boats[job.type?2:0],-56,y,z)
 if(phase.lift===1&&sin(t*4)>-.41)for(let i=0;i<13;i++){
  const u=(t*2+i*.071)%1
  push(a.spark,-57.68-u*.53,y-.28+.38*u-1.61*u*u,z+1.18+u*cos(i*3),i)
 }
}

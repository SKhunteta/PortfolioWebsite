// Both hotels face the public street. The lobby and ground-floor room are
// part of the airport collision map, including on the walk back to the gate.
export const airportHotels={
 5:{name:'Runway House',x:-55,z:-114,story:'Flight crews leave their wake-up times on the oak counter. The first shuttle leaves for the terminal at five.'},
 9:{name:'Propeller Inn',x:-24,z:-119,story:'The night clerk keeps a room for passengers waiting on the little plane to Widow’s Inlet. A brass bell on the desk wakes the morning crew.'}
}
export function inHotel(id,x,z){
 const p=airportHotels[id]
 return !!p&&Math.abs(x-p.x)<4.75&&z<p.z+1&&z>p.z-4.35
}
export function drawAirportHotel(a,id){
 const {box,block,flat,pole,sign,end,wood}=a
 const {name,x,z}=airportHotels[id],local=id===9
 const trim=local?0x953f26:0x185457,timber=local?0x965e39:0xb47c4d
 const dark=0x1d3339,linen=0xf4e7cd,warm=0xffd599
 const solid=(u,y,v,w,h,d,c,m=0,t=0)=>{
  box(x+u,y,z+v,w,h,d,c,m,t)
  block(x+u,z+v,w/2,d/2)
 }
 const label=(u,y,v,w,h,text)=>{
  box(x+u,y,z+v-.036,w+.04,h+.04,.06,dark)
  sign(x+u,y,z+v,w,h,text,local?'#672f24':'#163e43','#ffe4ab')
 }
 flat(x,.1,z-1.68,9.6,5.4,timber,9,wood,4,3)
 solid(0,1.57,-4.35,9.6,3.14,.14,timber,9,wood)
 for(const k of [-1,1]){
  solid(k*4.75,1.57,-2.18,.15,3.14,4.4,timber,9,wood)
  solid(k*2.85,.38,0,3.8,.75,.14,trim)
  box(x+k*2.85,1.74,z,3.8,1.97,.06,0x7da2a6,3)
  for(const u of [.95,2.85,4.75])box(x+k*u,1.55,z,.1,3.1,.16,dark)
  box(x+k*2.85,2.9,z,3.8,.43,.18,dark)
  box(x+k*2.93,3,z+.58,2.88,.04,.08,warm,1)
 }
 solid(1.58,1.53,-.45,.13,3,.94,timber,9,wood)
 solid(1.58,1.53,-3.31,.13,3,2.11,timber,9,wood)
 // Night desk, room keys, bell, suitcases and a paper shade.
 solid(-2.55,.62,-2.85,3.2,1.06,.75,trim)
 box(x-2.55,1.18,z-2.85,3.27,.09,.81,timber,9,wood)
 pole(x-1.56,1.28,z-2.72,.18,.11,0xf6bd57)
 pole(x-1.56,1.36,z-2.72,.057,.05,dark)
 for(let i=0;i<9;i++)box(x-3.15+i%3*.55,1.37+Math.floor(i/3)*.34,z-4.23,.44,.28,.11,dark)
 for(let i=0;i<2;i++){
  const u=-4+i*.55
  solid(u,.45,-.64,.49,.71,.47,i?trim:0x924834)
  box(x+u,.87,z-.64,.23,.13,.05,dark)
 }
 label(-2.6,2.53,-4.19,2.5,.42,'NIGHT DESK')
 flat(x,.114,z-1.95,1.7,3.68,trim)
 // The guest room opens off the lobby on the right.
 solid(3.46,.31,-3.14,1.87,.45,2.2,dark)
 box(x+3.46,.62,z-3.14,1.9,.24,2.23,linen)
 for(const k of [-1,1])box(x+3.46+.46*k,.815,z-3.93,.8,.16,.42,0xfff6e4)
 box(x+3.46,.758,z-2.59,1.93,.057,.67,trim)
 solid(2.06,.42,-3.84,.63,.62,.67,timber,9,wood)
 pole(x+2.06,.99,z-3.84,.07,.55,dark)
 pole(x+2.06,1.25,z-3.84,.41,.34,warm,1)
 label(3.43,1.95,-4.23,1.92,.63,local?'BLACK BEAR':'ALDERTON SOUND')
 box(x,3.16,z-1.62,10,.28,5.8,dark)
 label(0,2.82,1.27,5.2,.58,name.toUpperCase())
 // lit windows on the upper floors
 const levels=local?1:2
 for(let j=0;j<levels;j++){
  const h=4.63+2.7*j
  box(x,h,z-2.19,9.6,2.7,4.43,timber,9,wood)
  for(let i=-2;i<=2;i++){
   const u=x+i*1.85
   box(u,h,z+.06,1.48,1.69,.11,dark)
   box(u,h,z+.13,1.29,1.48,.04,(i+j)%3?warm:0x425965,(i+j)%3?1:0)
   box(u,h,z+.17,.07,1.49,.055,dark)
  }
 }
 box(x,3.4+2.7*levels,z-2.2,10.3,.26,5.1,trim)
 end()
}

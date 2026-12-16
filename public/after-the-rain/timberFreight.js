// These dedicated freight vehicles use their own depot berths. They do not
// occupy residential bays or consume vehicles from the autonomous fleet.
export function freightKit({box,ball,end}){
 function finish(){return end(0,0,0,0,false)}
 const cargo=(z,y)=>{
  for(let j=0;j<3;j++)for(let i=0;i<4-j;i++){
   const x=(i-(3-j)/2)*.54
   box(x,y+j*.45,z,.49,.44,6.6,0x785437)
   for(const k of [-1,1])ball(x,y+j*.45,z+3.31*k,.21,.21,.03,0xe1ad76)
  }
  for(const j of [-1,1])for(const k of [-1,1])box(k*1.18,y+.54,z+j*2.75,.1,1.8,.15,0x413b34)
 }
 box(0,.84,0,2.47,.44,10.8,0x3b3c3b);cargo(-1.6,1.35)
 box(0,1.55,3.71,2.44,1.83,3.1,0xb74d31)
 box(0,2.63,3.87,2.26,.8,2.1,0x29454f)
 box(0,3.08,3.87,2.44,.18,2.36,0xf5dfb3)
 for(const j of [-1,1]){
  for(const z of [-4.4,-3.12,1.35,4.06])ball(j*1.12,.56,z,.25,.57,.57,0x242627)
  box(j*.87,1.42,5.3,.48,.3,.09,0xffeda8,1)
 }
 const truck=finish()
 for(const z of [-16,-8,0,8,16]){
  box(0,8.17,z,3.1,.72,7.91,0x40473e)
  if(z===16){
   box(0,9.5,z,3.1,2.37,7.8,0xaf5438)
   box(0,10.47,z+2,3.2,1.1,3,0x30444b)
   box(0,11.18,z+2,3.29,.24,3.3,0xf1dfbf)
  }else cargo(z,8.78)
 }
 const rail=finish()
 box(0,.4,0,10,2,30,0x384a49)
 box(0,1.33,0,10.2,.42,30.5,0xb15c36)
 for(const j of [-1,0,1])for(const z of [-8,0,8]){
  for(let i=0;i<4;i++)box(j*3,1.93+.73*i,z,2.76,.69,7.3,i%2?0xc58f58:0xe3b878)
  for(const side of [-1,1])box(j*3,3.04,z+side*2.36,2.85,3.1,.11,0x454a48)
 }
 box(0,2.63,-13,6,3,3,0xf6dfb9);box(0,4.4,-13,4.4,1.2,2.6,0x304754)
 return {rail,truck,barge:finish()}
}
export function portFreight(f,kit,push,t,water,occupied){
 const q=f.timber
 if(!q?.ship)return
 if(q.freight==='truck')push(kit.truck,-2.33,.04,(t*7.2)%290-145)
 if(q.freight==='barge')push(kit.barge,-149,water+.09*Math.sin(t*.55),147-(t*2.3)%310,Math.PI)
 if(q.freight==='rail'&&!occupied){
  const phase=t%52
  if(phase>22&&phase<34)push(kit.rail,-11,0,227-(phase-22)*21,Math.PI)
 }
}

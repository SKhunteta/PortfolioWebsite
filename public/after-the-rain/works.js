const {PI,cos,sin,min,max}=Math
const clamp=x=>max(0,min(1,x))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
const iron=0x33494e,gold=0xf9ac32,orange=0xe35829,stone=0xb3b1a5
export const spanSeconds=36
export const forkTrack={from:-298,to:-106,z:46,stops:[-202,-119]}
export function kitOfParts({box,pole,ball,end}){
 const part=()=>end(0,0,0,0,false)
 for(let k of [-1,1]){
  for(let side of [-1,1])box(.61*k,3,.61*side,.15,6,.15,gold)
  for(let j=0;j<3;j++){
   box(0,2*j,.61*k,1.39,.12,.12,orange)
   box(.61*k,2*j,0,.12,.12,1.39,orange)
   pole(0,2*j+1,.61*k,.102,2.37,gold,0,j%2?.54:-.54)
  }
 }
 const mast=part()
 for(let k of [-1,1]){
  for(let y of [.4,1.66])box(5,y,k*.58,24,.19,.16,gold)
  for(let i=-6;i<17;i++)pole(i,1,k*.58,.115,1.65,gold,0,i%2?.69:-.69)
  pole(k*.51,3.39,0,.17,4.75,orange,0,k*.22)
 }
 box(-5.52,.05,0,2.93,2.37,1.9,stone)
 box(0,-.45,0,2.15,2.3,2.15,orange)
 box(0,-.02,0,2.19,.88,2.19,iron)
 pole(7,3.64,0,.091,14.51,iron,0,1.29)
 pole(-3,3.64,0,.09,7.27,iron,0,-.98)
 ball(16.67,1.87,0,.38,.36,.38,0xff7733,1)
 const jib=part()
 for(let s of [-1,1])box(0,-3,s*.31,.063,6.9,.059,iron)
 box(0,-6.44,0,.93,.76,.75,orange)
 box(0,-7,0,3.2,.52,1.15,stone)
 const hook=part()
 for(let i of [-1,1]){
  for(let j of [-1,1])box(i*2.8,-1.61,j*2.8,.26,3.21,.26,stone)
  box(0,.54,3*i,6.2,.09,.09,gold);box(i*3,.54,0,.09,.09,6.2,gold)
  for(let j=-3;j<=3;j+=2)box(j,.25,3*i,.08,.73,.08,orange)
 }
 box(0,0,0,6.3,.26,6.3,stone)
 const form=part()
 for(let k of [-1,1]){
  box(0,-2.32,k*1.61,1.55,6.45,1.61,stone)
  box(0,.51,k*1.61,1.81,.47,1.88,iron)
 }
 box(0,.29,0,2.18,.48,5.27,stone)
 const pier=part()
 box(0,1.77,0,12,.49,5.17,stone)
 for(let k of [-1,1]){
  box(0,1.07,k*1.69,12,.91,.41,iron)
  box(0,.78,k*1.69,12,.19,.68,0x61847e)
  for(let j=-5;j<6;j+=2)box(j,1.13,k*1.89,.2,.79,.17,0x66918b)
 }
 const slab=part()
 for(let k of [-1,1]){
  box(0,2.29,k*.84,3,.19,.15,0x755343)
  box(0,2.42,k*.84,3,.09,.17,stone)
  for(let y of [2.78,3.16])box(0,y,k*2.46,3,.064,.065,iron)
  box(0,2.6,k*2.46,.08,1.2,.08,iron)
 }
 for(let j of [-1,0,1])box(j,2.09,0,.34,.17,2.96,0x513e33)
 const track=part()
 for(let k of [-1,1]){
  box(0,5.14,k*2.18,.17,6.38,.17,iron)
  box(0,2.31,k*2.18,.37,.63,.4,stone)
  box(0,7.34,k*1.19,.12,.13,2.18,iron)
 }
 box(0,8.24,0,.21,.18,4.52,iron)
 for(let y of [7.12,7.52])box(6,y,0,12,.045,.054,iron)
 const wire=part()
 for(let k of [-1,1]){
  for(let j of [-1,1]){
   box(-5+j*4,5,k*2.2,.42,6,.4,orange)
   box(-5+j*4,2.4,k*2.2,2,.66,.61,iron)
   box(-5+j*4,8,0,.6,.58,5.5,gold)
  }
  for(let y of [8.29,9.64])box(.72,y,k*2,24,.19,.26,gold)
  for(let j=0;j<20;j++)pole(-10.65+1.18*j,8.98,k*2,.2,1.84,orange,0,j%2?.718:-.718)
  for(let x of [-11,12.45])ball(x,9.92,k*2,.39,.34,.39,0xff6321,1)
  box(6+4*k,8,0,.67,.55,4.75,gold)
 }
 box(-7,6.6,-2.48,3,2.44,1.63,gold)
 box(-7,6.88,-2.49,3.1,1.03,1.67,iron)
 const crane=part()
 box(0,0,0,.063,1,.061,iron)
 const cord=part()
 box(0,1.17,0,16,2.34,2.95,stone)
 box(0,2.39,-1.32,16,.085,.19,gold)
 for(let i of [-6,-2,2,6])box(i,4.11,1,.13,3.4,.14,iron)
 box(0,5.81,.21,15.87,.19,2.85,iron)
 box(0,5.68,-.76,15,.071,.099,0xffe8c5,1)
 for(let j=0;j<2;j++){
  box(j*3-1.5,3.1,.57,1.83,.19,.54,iron)
  box(j*3-1.5,2.73,.57,.49,.66,.42,iron)
 }
 return {mast,jib,hook,form,pier,slab,track,wire,crane,cord,platform:part()}
}
// Sort once per rebuild. A prefix of the same buffer drives both renderers.
export function stage(mesh,mem,x,z,w,d){
 const buffer=new Float32Array(mem,mesh.p,mesh.n*20),copy=buffer.slice()
 const top=i=>max(copy[i*20+1],copy[i*20+6],copy[i*20+11])
 const order=Array.from({length:mesh.n},(_,i)=>i).sort((a,b)=>top(a)-top(b))
 order.forEach((j,i)=>buffer.set(copy.subarray(j*20,j*20+20),20*i))
 if(mesh.leases?.size){
  const leases=new Map()
  order.forEach((j,i)=>{if(mesh.leases.has(j))leases.set(i,mesh.leases.get(j))})
  mesh.leases=leases
 }
 mesh.construction={x,z,w,d,heights:order.map(top)}
 mesh.lod=null
}
export function erect(kit,mesh,push,progress,t){
 const {x,z,w,d,heights}=mesh.construction
 const h=.16+heights.at(-1)*min(1,progress*1.09)
 let lo=0,hi=mesh.n
 while(lo<hi){let mid=(lo+hi)>>1;if(heights[mid]<=h)lo=mid+1;else hi=mid}
 mesh.count=lo
 if(progress>=1)return
 const a=PI+.74*sin(t*.8),height=h+12,dx=x+w/2+1.1
 if(progress<.94&&Math.min(w,d)>7){
  for(let i of [-1,1])for(let j of [-1,1])push(kit.form,x+i*(w-6.3)*.35,h+.27,z+j*(d-6.3)*.35)
 }
 for(let j=height;j>0;j-=6)push(kit.mast,dx,j-6,z)
 push(kit.jib,dx,height,z,a)
 let r=6+3*sin(t*1.6)
 push(kit.hook,dx+r*cos(a),height,z-r*sin(a),a)
}
export function westFork(kit,push,age,train,t,occupied){
 const u=clamp(age/spanSeconds),v=min(7,7*u/.83),i=Math.floor(v),f=v-i
 const edge=-190+12*i,front=edge-12+12*ease(f/.52),z=forkTrack.z
 for(let x=forkTrack.from;x<=forkTrack.to;x+=12){
  push(kit.pier,x,0,z)
  if(x===forkTrack.to)break
  if(x<edge)push(kit.slab,x+6,0,z)
  for(let n=0;n<4;n++){
   let a=x+1.5+n*3
   if(a<min(edge,-221+123*u))push(kit.track,a,1.1*ease((a+228-123*u)/7),z)
  }
  if(x+12<min(edge-10,-235+139*u)||u>=.96)push(kit.wire,x,0,z)
 }
 if(i<7){
  const h=3.62*(1-ease((f-.52)/.48))
  push(kit.crane,front,0,z)
  push(kit.slab,front+6,h,z)
  for(let a of [-1,1])for(let b of [-1,1])for(let j=0;j<6-h;j++)push(kit.cord,front+6+a*4,h+2.51+j,z+1.62*b)
 }else if(u<.96)push(kit.crane,-118-220*ease((u-.83)/.13),0,z)
 if(u>=.96)for(let x of forkTrack.stops)push(kit.platform,x,0,49.56)
 if(u>=1&&!occupied){
  const phase=t%30,dir=phase<15?1:-1
  const v=ease((phase%15)/10)
  push(train,dir>0?-203+76*v:-127-76*v,-5.18,z,dir*PI/2)
 }
}

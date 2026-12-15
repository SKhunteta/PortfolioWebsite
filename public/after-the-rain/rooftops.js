// Keep the original garden flag for existing saves, pricing and Pip's designs.
export const roofOptions=['Utility roof','Roof garden','Solar array','Greenhouse','Seating terrace']
export const roofIndex=p=>p.roof?([2,3,4].includes(p.roofUse)?p.roofUse:1):0
export function setRoof(p,n){
 p.roof=n>0
 if(n>=2&&n<roofOptions.length)p.roofUse=n
 else delete p.roofUse
}
export function roofDetail(type,x,y,z,w,d,box){
 const steel=0x495962,cedar=0xba7848,frame=0xe5ded0
 const part=(u,h,v,a,b,c,color)=>box(x+u,y+h,z+v,a,b,c,color)
 if(type===2){
  const n=Math.max(1,Math.floor(w/1.6)),span=w/n
  for(let i=0;i<n;i++){
   const u=(i+.5-n/2)*span
   part(u,.22,0,.12,.44,.16,steel)
   part(u,.45,0,span-.06,.1,d,frame)
   part(u,.515,0,span-.15,.05,d-.08,0x234270)
   part(u,.545,0,.03,.01,d-.08,0x81aace)
   part(u,.545,0,span-.14,.01,.03,0x81aace)
  }
 }else if(type===3){
  part(0,.85,0,w,1.7,d,0x729e98)
  part(0,1.74,0,w+.07,.12,d+.08,frame)
  part(0,1.96,0,w,.37,d*.66,0x97c7bd)
  const n=Math.ceil(w/1.35)
  for(let i=0;i<=n;i++)part(w*(i/n-.5),.86,0,.07,1.74,d+.09,frame)
  part(0,.44,0,w+.04,.53,d+.04,0x43694f)
 }else{
  part(0,.06,0,w,.12,d,cedar)
  for(const side of [-1,1]){
   part(0,1,side*d/2,w,.07,.08,steel)
   part(side*w/2,1,0,.08,.07,d,steel)
   for(const end of [-1,1])part(side*w/2,.5,end*d/2,.08,1,.08,steel)
  }
  const n=Math.max(1,Math.floor(w/3))
  for(let i=0;i<n;i++){
   const u=(i+.5-n/2)*w/n
   part(u,.32,0,.21,.42,.27,steel)
   part(u,.57,0,Math.min(1.9,w*.8),.13,.52,frame)
   part(u,.81,-.22,Math.min(1.9,w*.8),.4,.09,cedar)
  }
 }
}
export function arcadeFloors(p,w,front,trim,{box,wall,win}){
 // Carry each street-facing bay out to the columns. Respect setbacks and
 // voids drawn in the custom floor plan, keeping the ground passage open.
 const bays=p.plan?p.plan.cells.slice(-6):[[p.h,0,0,0]]
 const span=w/bays.length
 box(0,3.73,front+1.86,w,.84,3.32,trim)
 bays.forEach(([top,,,base],i)=>{
  if(top<=base)return
  const x=(i+.5-bays.length/2)*span,h=3.18*(top-base),y=4.2+base*3.18+h/2
  box(x,y,front+1.76,span,h,3.5,trim)
  wall(x,y,front+3.53,span-.14,h-.18,0xffedce,2,win[1],Math.max(1,Math.round(span/3))/8,(top-base)/8)
  box(x,y+h/2+.1,front+1.78,span,.22,3.7,trim)
 })
}

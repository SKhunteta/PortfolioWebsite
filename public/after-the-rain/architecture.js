import {validLayers,turnLayers,floatingCells,material,occupiedFloorArea} from './layers.js'
export {occupiedFloorArea} from './layers.js'
import {roofIndex,roofDetail} from './rooftops.js'
// A row runs left to right when viewed from the street. Row zero is the back.
// Each bay holds [top floor, cladding, window treatment, skipped floors]. The ground-floor
// storefront spans the parcel, so a zero is a roof terrace, not a tunnel.
export const N=6
export const finishes=['Brick','Cedar','Stone','Steel']
export const glazing=['Punched','Fins','Ribbon','Curtain wall']
export const makePlan=(p,civic)=>civic?{
 cells:Array.from({length:N*N},()=>[p.h,p.mat,0,0]),
 trim:'#'+civic.color.toString(16).padStart(6,'0')
}:{
 cells:Array.from({length:N*N},()=>[p.h,p.mat,p.style,0]),
 trim:['#604336','#9d5735','#e3cc9f','#283b49'][p.style]
}
export const peak=plan=>plan.layers?plan.layers.length:Math.max(...plan.cells.map(c=>c[0]))
export function validPlan(plan,h,civic=false,p){
 return !!plan&&typeof plan.trim==='string'&&/^#[a-f0-9]{6}$/i.test(plan.trim)&&
  Array.isArray(plan.cells)&&plan.cells.length===N*N&&Array.from(plan.cells).every(c=>
   Array.isArray(c)&&c.length===4&&Array.from(c).every((v,i)=>Number.isInteger(v)&&v>=0&&v<=[24,3,3,23][i])&&
   (c[3]===0||c[3]<c[0])&&(!civic||c[0]>0&&!c[3]))&&
  (plan.layers===undefined?
   plan.link===undefined&&plan.ground===undefined&&peak(plan)>0&&peak(plan)===h&&!unsupported(plan).size:
   !civic&&validLayers(plan,h,p))
}
// Only enclosed living floors count toward housing, excluding any
// already assigned as offices. The historic capacity formula is unchanged.
export function residentialArea(p,skip=0){
 let area=0
 for(let index=skip;index<p.plan.layers.length;index++){
  const {kind}=p.plan.layers[index]
  if(kind==='rooms'||kind==='cottages')area+=occupiedFloorArea(p,index+1)
 }
 return area
}
export function floorArea(p,skipFirst=false){
 if(p.plan?.layers){
  let area=0
  for(let level=1+Number(skipFirst);level<=p.plan.layers.length;level++)area+=occupiedFloorArea(p,level)
  return area
 }
 const levels=p.plan?p.plan.cells.reduce((sum,[h,,,base])=>sum+Math.max(0,h-Math.max(+skipFirst,base)),0)/(N*N):p.h-skipFirst
 const over=p.cover&&p.arcade&&p.overArcade?(p.plan?p.plan.cells.slice(-N).reduce((sum,[h,,,base])=>sum+Math.max(0,h-Math.max(+skipFirst,base)),0)/N:levels):0
 return p.w*((p.d-(p.r!=null?p.set||0:0))*levels+3.5*over)
}
// Use the most common occupied finish for the podium and neighborhood survey.
export function dominant(plan){
 const counts=[0,0,0,0]
 if(plan.layers){
  for(const l of plan.layers)for(const code of l.cells)if(code)counts[material(code)]++
 }else for(const [h,m,,base] of plan.cells)counts[m]+=h-base
 return counts.indexOf(Math.max(...counts))
}
export function turnPlan(plan){
 if(plan.layers)return turnLayers(plan)
 return {...plan,cells:plan.cells.map((_,i)=>plan.cells[(N-1-i%N)*N+Math.floor(i/N)])}
}
const steps=[N,1,-N,-1]
export function adjacent(i,k){
 if(k===1&&i%N===N-1||k===3&&i%N===0)return -1
 return i+steps[k]
}
// A lifted wing needs a continuous path through shared floors to the podium.
// This is a design constraint, not a structural load simulation.
export function unsupported(plan,p){
 if(plan.layers)return new Set(Array.from(floatingCells(plan,p),i=>i%(N*N)))
 const {cells}=plan
 const floating=new Set(),queue=[]
 cells.forEach(([h,,,base],i)=>{
  if(base)floating.add(i)
  else if(h)queue.push(i)
 })
 for(const i of queue){
  const [h,,,base]=cells[i]
  for(let k=0;k<4;k++){
   const j=adjacent(i,k)
   if(!floating.has(j))continue
   const [top,,,low]=cells[j]
   if(h>low&&top>base){floating.delete(j);queue.push(j)}
  }
 }
 return floating
}
// The camera looks out of a real occupied corner, including on setback floors.
// Select the outermost front + right corner for the requested viewing direction.
export function corner(plan,floor,side){
 let best=-Infinity,point
 plan.cells.forEach(([h,,,base],i)=>{
  if(plan.layers?!plan.layers[floor-1]?.cells[i]:h<floor||base>=floor)return
  let x=i%N,z=Math.floor(i/N)
  for(let j=0;j<side;j++)[x,z]=[N-1-z,x]
  if(x+z>best){best=x+z;point=[(x+1)/N,(z+1)/N]}
 })
 return point
}

// Build only exposed faces. Repeated glazing uses a tiled atlas for curtain
// walls. Coordinates are local to the existing shop, including rural scaling.
export function sculpt(p,{wall,box,flat,turn,tree,materials,win,civic=false}){
 const {w,d,plan:{cells,trim}}=p,dx=w/N,dz=d/N,accent=parseInt(trim.slice(1),16)
 const paint=[0xf8d9c7,0xffedce,0xd1d2cf,0x526d7e],ink=0x223037
 const level=h=>civic?.075+3.5*h:4.2+3.18*h
 if(!civic)box(0,4.08,0,w+.14,.24,d+.14,accent)
 let gardens=0
 cells.forEach(([h,,,base],i)=>{
  const x=((i%N)+.5-N/2)*dx,z=(Math.floor(i/N)+.5-N/2)*dz,y=level(h)
  if(base){
   box(x,level(base)+.07,z,dx,.14,dz,accent)
   flat(x,level(0)+.012,z,dx,dz,0x929a98,0,materials[2],dx/4,dz/4)
  }
  flat(x,y+.012,z,dx,dz,0x929a98,0,materials[2],dx/4,dz/4)
  if(p.roof&&gardens<6&&(i*7%11<2||h===p.h&&gardens===0)){
   if(roofIndex(p)>1)roofDetail(roofIndex(p),x,y+.02,z,dx*.86,dz*.84,box)
   else{
    box(x,y+.24,z,dx*.7,.43,dz*.7,0xb09f8c)
    tree(x,z,2.5+i%3*.4,i%3,y+.45)
   }
   gardens++
  }
 })
 for(let k=0;k<4;k++){
  turn(k)
  const width=k%2?dz:dx,depth=k%2?dx:dz
  cells.forEach(([h,m,g,base],i)=>{
   const [other,,,start]=cells[adjacent(i,k)]||[-1,0,0,0]
   let u=(i%N+.5-N/2)*dx,v=(Math.floor(i/N)+.5-N/2)*dz
   for(let j=0;j<k;j++)[u,v]=[-v,u]
   v+=depth/2
   // Each party wall may be exposed both below a bridge and above it.
   if(other<h||start>h){
    const y=level(h)
    box(u,y+.13,v-.05,width,.25,.15,accent)
    if(h<p.h){
     box(u,y+.94,v-.08,width,.055,.07,accent)
     box(u-width*.47,y+.57,v-.08,.06,.74,.07,accent)
    }
   }
   face(base,Math.min(h,start))
   face(Math.max(base,other),h)
   function face(low,top){
    if(low>=top)return
    const y=level(top),bottom=level(low),H=y-bottom
    const center=(y+bottom)/2
    wall(u,center,v,width,H,paint[m],0,materials[m],width/4,H/4)
    // The two central bays front the permanent civic entrance.
    const entry=civic&&k===0&&Math.abs(u)<dx&&low===0
    if(entry)box(u,1.77,v+.03,width,3.48,.08,paint[m],0,materials[m])
    if(g===3){
     wall(u,center,v+.018,width-.09,H,0xffffff,2,win[1],.124,(top-low)/8,(i%8)/8,k/8)
     box(u-width/2+.046,center,v+.06,.09,H,.14,accent)
    }else if(g===1){
     for(const side of [-1,1])box(u+side*width*.43,center,v+.15,.11,H,.38,accent)
    }
    for(let j=low;j<top;j++){
     if(entry&&j===0)continue
     const base=level(j),wide=width*[.63,.76,.97,1][g],tall=[2.19,2.66,1.75,3.18][g]
     if(g!==3){
      wall(u,base+1.63,v+.019,Math.min(width,wide+.12),tall+.15,ink)
      wall(u,base+1.63,v+.037,wide,tall,0xffffff,2,win[g%2],.123,.123,((i+j*5)%8)/8,((j+k*2+i*3)%8)/8)
     }
     if(g===2||g===3)wall(u,base+.13,v+.06,width,g===2?.34:.12,accent)
     else wall(u,base+1.56-tall/2,v+.05,wide+.09,.13,accent)
    }
   }
  })
 }
 turn(0)
}

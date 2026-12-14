// City designs and free-placement designs have separate, stable save IDs.
export const formats=[
 {name:'Grocery store',brand:'Alder Grocery',radius:38,base:42,rate:.48},
 {name:'Supermarket',brand:'Sound Foods',radius:78,base:85,rate:.68}
]
const foodIndex=(p,id)=>p?.style-(id?15:8)
const costco={...formats[1],brand:'Costco Wholesale',warehouse:true}
export const foodType=(p,id)=>id&&p?.style===16&&p.costco?costco:formats[foodIndex(p,id)]
export function foodPrice(p,id){
 const f=foodType(p,id)
 return Math.round(f.base+p.w*p.d*f.rate)
}
// The door faces positive local Z. A recessed front keeps the entrance and
// awning inside the parcel even when another project touches its edge.
export function storeFrame(p,citySite){
 const {x,z}=citySite||p,a=citySite?citySite.angle:p.r*Math.PI/2
 const u=Math.round(Math.cos(a)),v=Math.round(Math.sin(a))
 const point=(l,d)=>[x+u*l+v*d,z-v*l+u*d]
 const block=(l,d,w,h)=>[...point(l,d),Math.abs(u*w+v*h),Math.abs(v*w+u*h)]
 const front=p.d/2-2.35,back=-p.d/2+.32,side=p.w/2-.37
 const inside=(X,Z)=>Math.abs((X-x)*u-(Z-z)*v)<side&&(X-x)*v+(Z-z)*u>back&&(X-x)*v+(Z-z)*u<front
 return {x,z,a,front,back,side,point,block,inside}
}

// Permanent cottages in the six settlement scenes. One household per
// cottage, independent of the lease book for player-built housing.
const row=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const islands=(n)=>[-1,1].flatMap(k=>row(n,i=>[-24+19*i,k*(n===5?60:61+5*Math.sin(i*4))]))
const cottages=[[],[],
 [...row(5,i=>[36+18*i,38]),[18,40],[17,-6],...row(5,i=>[-54,42-i*12]),...row(5,i=>[-28,-39-i*14])],
 [...row(3,i=>[22+i*34,-94]),...[-7,12,32,84].map(z=>[-61,z])],
 [...row(3,i=>[65+i*19,-37]),...row(3,i=>[105,-2+i*20]),...[-1,1].flatMap(k=>row(3,i=>[-75+k*13.6,-6+i*21]))],
 [[20,-40],[42,-40],[20,-68],[42,-68],[-26,-56],[-26,-40],[-53,75],[-53,97]],
 islands(5),islands(3)
]
// Assign each occupied address to its nearest qualifying shop.
// A proposal can never count leases it would remove.
export function foodReport(state,coords,id,list=id?state.region.plots[id]:state.lots){
 const sites=state.housing.areas[id].sites,stores=[],points=[]
 let homes=0,served=0
 list.forEach((p,i)=>{
  const f=foodType(p,id)
  if(f)stores.push({i,f,at:id?p:coords[i],customers:0})
 })
 let farthest=null
 function assign(a,count,i){
  if(!count)return
  homes+=count
  let best=Infinity,choice,nearest=Infinity
  for(const store of stores){
   const d=Math.hypot(store.at.x-a.x,store.at.z-a.z)
   nearest=Math.min(nearest,d)
   if(d<=store.f.radius&&d<best){choice=store;best=d}
  }
  points.push({x:a.x,z:a.z,count,covered:!!choice})
  if(choice){served+=count;choice.customers+=count}
  else if(i>=0&&(!farthest||nearest>farthest.distance||nearest===farthest.distance&&count>farthest.count))
   farthest={i,count,distance:nearest}
 }
 list.forEach((p,i)=>{
  if(p.style<4||p.style===7)assign(id?p:coords[i],sites[i]?.leases.length||0,i)
 })
 for(const [x,z] of cottages[id])assign({x,z},1,-1)
 if(id>=2&&id<6&&state.region.works[id]===3){
  for(const x of [-26,-36])assign({x,z:-5},1,-1)
 }
 // Shared district sales tax. A second store serving the same households
 // redistributes customers without creating another copy of the revenue.
 return {stores,points,homes,served,farthest,income:Math.ceil(served/35)}
}
export function foodForecast(state,coords,id,index,p){
 const list=(id?state.region.plots[id]:state.lots).slice()
 const before=foodReport(state,coords,id,list)
 if(index<0)index=list.length
 list[index]=p
 const after=foodReport(state,coords,id,list)
 return {report:after,index,customers:after.stores.find(q=>q.i===index)?.customers||0,added:after.served-before.served}
}

// A schematic of the same straight-line catchments used in the ledger.
export function foodMap(report,id,preview=-1){
 const view=id?'-126 -120 332 240':'-80 -108 250 168'
 const green='#9ce0c7',gold='#efc282'
 let svg='<svg role="img" aria-label="Store coverage by address, north up" viewBox="'+view+'" style="width:100%;height:176px;display:block;stroke:none;background:#101f25;border-radius:6px;margin-top:12px">'
 for(let k=-120;k<=200;k+=20)svg+='<path d="M-130 '+k+'h340 M'+k+' -130v260" stroke="#24363c" stroke-width=".7"/>'
 for(const {i,f,at} of report.stores){
  const color=i===preview?gold:green
  svg+='<circle cx="'+at.x+'" cy="'+at.z+'" r="'+f.radius+'" fill="'+color+'" fill-opacity=".1" stroke="'+color+'" stroke-width="1" stroke-dasharray="4 3"/>'
 }
 for(const {x,z,covered,count} of report.points){
  const size=Math.min(6,3+Math.sqrt(count)*.35)
  svg+=covered?'<circle cx="'+x+'" cy="'+z+'" r="'+size+'" fill="'+green+'"/>':
   '<circle cx="'+x+'" cy="'+z+'" r="'+size+'" stroke="#ff967d" stroke-width="2" fill="#16252b"/>'
 }
 for(const {at} of report.stores)svg+='<rect x="'+(at.x-5)+'" y="'+(at.z-5)+'" width="10" height="10" fill="'+gold+'" stroke="#15252a" stroke-width="1.5"/>'
 return svg+'</svg><div style="display:flex;justify-content:space-around;font-size:13px;margin-top:6px"><span style="color:'+green+'">● Served</span><span style="color:#ff967d">○ Outside</span><span style="color:'+gold+'">■ Store</span></div>'
}

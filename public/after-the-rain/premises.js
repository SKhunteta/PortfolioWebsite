import {groundArea} from './layerGround.js'
import {occupiedFloorArea} from './layers.js'
import {parkingArea} from './garages.js'
import {menuFor,restaurants} from './restaurants.js'
// Indices are persistent save IDs. Layout zero also accepts the original grants.
export const layouts=['Flexible shop','Two retail units','Commercial kitchen','Public market · 4 stalls','Offices','Business incubator · 3 desks','Medical suite','Workshop','Warehouse','Hotel','Manufacturing','Food hall · 3 kitchens']
export const fitting=[0,24,32,95,38,78,56,48,42,90,112,86]
export const publiclyRun=[3,5,11]
// Custom ground can have no commercial entrance at all. Use the same net
// floor area in the quote, the lease book and when restoring a saved design.
const shopArea=p=>(p.plan?.ground?groundArea(p):p.w*(p.d-(p.r!=null?p.set||0:0)))-parkingArea(p)
const hasShop=p=>!p.plan?.ground||Math.round(shopArea(p))>0
export const frontage=(p,d)=>!!p&&(p.style<4||d>0&&p.style===8)&&hasShop(p)
export const layoutOf=p=>Number.isInteger(p.layout)&&layouts[p.layout]&&hasShop(p)?p.layout:0
// The office setting is a floor number, not a count. Keep physical floor
// numbers stable when a deck or a specialist module interrupts the stack.
export const adaptable=l=>l.kind==='rooms'||l.kind==='cottages'
export function upper(p){
 if(!(p.style<4&&Number.isInteger(p.offices)&&p.offices>0&&hasShop(p)))return 0
 let top=Math.min(p.offices,p.h,p.plan?.layers?.length??24)
 if(p.plan?.layers)while(top&&!adaptable(p.plan.layers[top-1]))top--
 return top
}
// The legacy shop ID also records the last tenant's facade. Specialist layouts
// only get a storefront from a current ground-floor operator.
export const storefront=p=>!hasShop(p)?null:layoutOf(p)?(active(p.tenants?.[0])?sectors[p.tenants[0].k]?.shop:null):p.shop
export const groundCount=p=>({1:2,3:4,5:3,11:3})[layoutOf(p)]||1
export function spaces(p){
 const count=groundCount(p),layout=layoutOf(p),area=Math.round(shopArea(p)/count)
 const units=area>0?Array.from({length:count},(_,j)=>({j,layout,area,label:'Street '+(j+1)})):[]
 const top=upper(p)
 for(let level=1;level<=top;level++){
  let area
  if(p.plan?.layers){
   if(!adaptable(p.plan.layers[level-1]))continue
   area=occupiedFloorArea(p,level)
  }else{
   const fraction=p.plan?p.plan.cells.filter(([h,,,b])=>h>=level&&b<level).length/36:1
   area=p.w*(p.d-(p.r!=null?p.set||0:0))*fraction
  }
  // Classic and layered grids multiply fractional bay areas in a different order.
  const metres=Math.round(area+1e-9)
  if(metres>0)units.push({j:count+level-1,layout:4,area:metres,label:'Office floor '+level})
 }
 return units
}
export function fitCost(p){
 const top=upper(p)
 const count=p.plan?.layers?p.plan.layers.slice(0,top).filter(adaptable).length:top
 return fitting[layoutOf(p)]+35*count
}
export const officeArea=p=>upper(p)?spaces(p).filter(u=>u.j>=groundCount(p)).reduce((n,u)=>n+u.area,0):0
export const firms=[
 {name:'Spruce Coffee',shop:0,grant:42,jobs:6,radius:46},
 {name:'Tidepool Books',shop:1,grant:55,jobs:8,radius:72},
 {name:'Juniper Kitchen',shop:2,grant:86,jobs:16,radius:56},
 {name:'Northlight Arts',shop:3,grant:72,jobs:10,radius:84},
 {name:'Moss & Stem',shop:4,grant:34,jobs:4,radius:42},
 {name:'Foghorn Brewing',shop:6,grant:95,jobs:18,radius:65},
 {name:'The Rain Check',shop:1,grant:38,jobs:4,radius:59,sector:24},
 {name:'The Brass Kettle',shop:2,grant:64,jobs:9,radius:48,sector:25},
 {name:'Second Tide Records',shop:3,grant:46,jobs:5,radius:75,sector:26},
 {name:'Kiln & Copper',shop:2,grant:71,jobs:12,radius:61,sector:27},
 {name:'Tallow & Tar',shop:6,grant:78,jobs:11,radius:57,sector:28},
 {name:'Halyard’s',shop:2,grant:59,jobs:8,radius:49,sector:29},
 {name:'Hollis Corner Store',shop:5,grant:49,jobs:6,radius:43,sector:30}
]
// New grants follow the existing 24 sectors, not the six original grant IDs.
export const sectorFor=i=>firms[i]?.sector??i
const grantBySector=new Map(firms.map((f,i)=>[sectorFor(i),f]))
// Brand, sector, strengths, eligible layouts, m², payroll headcount, annual pay ($k),
// preferred trades, input, output, electricity (MW), fallback facade.
const retail=[0,1,3],food=[0,2,3,11],office=[4,5],plant=[7,8,10]
export const sectors=[
 ['', 'Café',[0,3,5],food,16,6,39,'Cook Baker','provisions'],
 ['', 'Books',[0,7],retail,20,8,45,'Bookseller Bookbinder Librarian','timber'],
 ['', 'Restaurant',[0,3,5],food,32,16,48,'Cook','catch'],
 ['', 'Gallery',[3,7],retail,20,10,52,'Illustrator Designer Photographer'],
 ['', 'Florist',[2,3],retail,15,4,41,'Florist','produce'],
 ['', 'Brewery',[0,5], [0,2,7,10],78,18,55,'Bar manager Cook','produce','provisions',1],
 ['Daybreak Bread','Bakery',[0,2,3],food,18,7,46,'Baker','produce','provisions',0,0],
 ['Cascadia Systems','Software',[0,5],office,35,42,114,'Designer Accountant Planner','data','software',1,3],
 ['Vale & Alder','Architecture',[0,7],office,22,14,85,'Planner Designer Illustrator','software','plans',0,3],
 ['West Fork Lodge','Hotel',[3,4,5,7],[9],105,26,53,'Cook Accountant Translator','provisions','beds',1,2],
 ['Moraine Supply','Outfitter',[3,4,7],retail,22,8,48,'Photographer Courier','timber',null,0,5],
 ['Sound Packing','Seafood processing',[5,6],plant,84,28,62,'Mechanic Cook','catch','provisions',2,5],
 ['Red Cedar Works','Timber mill',[2,4,7],plant,116,32,66,'Carpenter Mechanic','logs','timber',2,5],
 ['Northstar Marine','Marine engineering',[5,6],[7,10],100,84,78,'Marine engineer Electrician Mechanic','timber','parts',3,5],
 ['Rainshadow Pictures','Film studio',[0,3,4],[4,7,8],60,23,82,'Sound technician Photographer Illustrator','beds',null,1,3],
 ['Glacial Compute','Data center',[4,5],[8,10],125,20,105,'Electrician Mechanic','parts','data',5,3],
 ['Harbor Health','Clinic',[0,2,5],[6],62,17,88,'Nurse Accountant',null,null,0,4],
 ['Valley Growers','Farm cooperative',[2,3],[3,7,8],25,12,48,'Florist Courier',null,'produce',0,5],
 ['West Passage','Fishing fleet',[5,6,7],[7,8],66,19,64,'Mechanic Electrician','parts','catch',1,5],
 ['Sound Freight','Logistics',[2,5,6],[8,10],96,35,68,'Courier Mechanic','software','freight',2,5],
 ['Cedar Press','Publishing',[0,7],office,20,11,59,'Bookseller Bookbinder Archivist','timber',null,0,1],
 ['Icefield Research','Research lab',[4,7],[4,6],64,22,94,'Planner Teacher Nurse','data',null,2,3],
 ['Orchard Kitchen','Food processing',[2,3],[2,7,10],72,20,51,'Baker Cook','produce','provisions',1,2],
 ['Rainier Woodlands','Forestry',[2,4,7],[7,8],70,16,59,'Carpenter Mechanic',null,'logs',0,5],
 ['', 'Used books',[0,7],retail,16,4,43,'Bookseller Bookbinder','timber'],
 ['', 'Chowder counter',[0,5],food,22,9,46,'Cook','catch'],
 ['', 'Record shop',[0,3],retail,18,5,47,'Sound technician Illustrator'],
 ['', 'Noodle kitchen',[0,5],food,25,12,49,'Cook','produce'],
 ['', 'Dockside bar',[0,5,6],food,32,11,50,'Bar manager Cook','provisions'],
 ['', 'Fish window',[0,5,6],food,17,8,46,'Cook','catch'],
 ['', 'Corner shop',[0,2,3],retail,17,6,43,'Courier','provisions'],
 ['Cascade Systems','Software offices',[0],office,82,58,119,'Planner Designer','data','software',2,3],
 ['Fernlight Labs','Biotech',[0,4],[4,6],77,35,107,'Nurse Teacher','data',null,2,4],
 ['Kestrel Aero','Aircraft engineering',[0,5],[4,7],84,41,82,'Mechanic Electrician','parts','plans',2,5],
 ['Basin Ropeworks','Net works',[0,6],plant,64,18,57,'Mechanic Carpenter','timber','parts',1,5],
 ['The Undertow','Music venue',[0],[0,7],64,13,52,'Bar manager Sound technician','provisions',null,1,6]
].map(([name,type,towns,uses,min,jobs,pay,skills,input,output,mw=0,shop],k)=>({k,name:name||grantBySector.get(k).name,type,towns,uses,min,jobs,pay,skills,input,output,mw,shop:shop??grantBySector.get(k).shop,radius:grantBySector.get(k)?.radius||66}))
// Specialize the restaurant lease without renumbering saved sectors or
// adding a new automatic bidder for every menu.
const kitchens=new Map(restaurants.map(r=>[r.id,{...sectors[2],...r}]))
export const businessFor=b=>b.k===2&&kitchens.get(b.cuisine)||sectors[b.k]
export const grantFits=(p,k)=>Number.isInteger(k)&&!!firms[k]&&!layoutOf(p)&&Math.round(shopArea(p))>=sectors[sectorFor(k)].min
export const validGrant=(p,d,id=p.business)=>Number.isInteger(id)&&frontage(p,d)&&grantFits(p,id-1)&&firms[id-1].shop===p.shop
const bounded=(n,limit=1e9)=>Number.isSafeInteger(n)&&n>=0&&n<=limit?n:0
export function readSpace(p,q,d){
 if(!frontage(q,d))return
 if(layoutOf(p))q.layout=p.layout
 if(upper(p))q.offices=upper(p)
 if(q.cover&&p.arcade===true)q.arcade=true
 if(q.arcade&&q.style<4&&p.overArcade===true)q.overArcade=true
 if(q.roof&&[2,3,4].includes(p.roofUse))q.roofUse=p.roofUse
 for(const {j,layout,area} of spaces(q)){
  const b=p.tenants?.[j],f=Number.isInteger(b?.k)&&businessFor(b)
  if(!f||area<f.min||!f.uses.includes(layout)||!bounded(b.uid)||typeof b.name!=='string'||!b.name.trim()||/[<>]/.test(b.name))continue
  const v={k:b.k,uid:b.uid,name:b.name.slice(0,72)}
  if(menuFor(b)){v.cuisine=b.cuisine;v.name=f.name}
  for(const key of ['owner','age','bad','good','opening','relief','loan','holiday','jobs','tax','rent','customers','revenue','cost','sponsor'])v[key]=bounded(b[key])
  // Station bonuses are signed reductions in lost sales and tax.
  v.loss=Number.isSafeInteger(b.loss)&&b.loss>=-12&&b.loss<=100?b.loss:0
  v.lost=Number.isSafeInteger(b.lost)&&b.lost>=-v.tax&&b.lost<=1e9?b.lost:0
  for(const key of ['local','green','homes','coop','small','branch'])v[key]=b[key]===true
  v.jobs=Math.min(v.jobs,f.jobs)
  v.staff=Array.isArray(b.staff)?b.staff.filter(n=>bounded(n)).slice(0,v.jobs):[]
  ;(q.tenants??=[])[j]=v
 }
 if(bounded(p.vacancy,12))q.vacancy=p.vacancy
}
// A copied blueprint must never copy an occupant or revive a closed business.
export function reconcile(p,old,d){
 delete p.tenants
 delete p.vacancy
 if(!frontage(p,d)){
  delete p.layout;delete p.offices;delete p.business
  return
 }
 if(p.offices)p.offices=upper(p)
 if(!old||!frontage(old,d)||layoutOf(p)!==layoutOf(old)||(!layoutOf(p)&&p.shop!==old.shop)){
  delete p.business
  p.vacancy=1
  return
 }
 if(old.vacancy)p.vacancy=old.vacancy
 if(old.business&&validGrant(p,d,old.business))p.business=old.business
 else delete p.business
 for(const {j,layout,area} of spaces(p)){
  const b=old.tenants?.[j]
  if(b&&businessFor(b).uses.includes(layout)&&area>=businessFor(b).min)(p.tenants??=[])[j]=b
 }
 if((old.business||old.tenants?.[0])&&!p.business&&!p.tenants?.[0]&&!p.vacancy)p.vacancy=1
}
export const active=b=>b&&!b.opening
export const tenantList=p=>(p?.tenants||[]).filter(Boolean)
export function signs(p){
 if(!hasShop(p))return []
 if(p.business&&!p.tenants?.[0]&&validGrant(p,1))return []
 const count=groundCount(p)
 if(!p.tenants&&!p.layout&&!p.vacancy&&(!p.newWork||p.business))return []
 return spaces(p).filter(u=>u.j<count).map(({j})=>{
  const b=p.tenants?.[j]
  return !b?p.vacancy>1?'CLOSED · FOR LEASE':'FOR LEASE':b.opening?'SOON · '+b.name:b.bad>=4?'FINAL DAYS · '+b.name:b.name
 })
}
export const powerFor=b=>active(b)?Math.ceil(sectors[b.k].mw*(b.green?.5:1)*(b.small?.5:1)):0

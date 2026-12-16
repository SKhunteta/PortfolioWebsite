import {drawCurbs} from './siteSurvey.js'
import {nameText} from './stationDesign.js'
import {corridors,streetScene} from './streetGrid.js'
import {localWalks} from './sound.js'
import {plant} from './nursery.js'
import {railColor} from './rail.js'
import {tenantFirm} from './commerce.js'
// Draw the same static scenes in plan, without switching districts, advancing
// simulation time, or allocating any meshes in the game's WASM heap.
import {quay,cityStops,cityTrack,siteX,siteZ,cityLimits} from './quay.js'
import {sceneSeed,settlementScene,industrySites} from './district.js'
import {valleyStop} from './valley.js'
import {airportMarks,terminalScene} from './airport.js'
import {ports} from './passage.js'
import {terminal} from './islands.js'
import {lotFrame,footprint,overlap} from './plots.js'
import {lotUse,uses} from './fuel.js'
import {millRoute,exitsFor,roads} from './highways.js'
import * as river from './millRiver.js'
import {foodType,storeFrame} from './groceries.js'
import {forkTrack,spanSeconds} from './works.js'
import {inks,locate,stopsOf} from './bus.js'
import {drawNorth,northernSites} from './northernScene.js'

const {min,max,cos,sin,abs}=Math
const noop=()=>{}
const water='#17485e',road='#73858a',paving='#536363',roof='#cbbea0',grass='#405b47'
const bounds=[
 [-111,cityLimits.north-6,cityLimits.east+6,cityLimits.south+6],null,[-132,-120,209,120],[-132,-245,209,120],
 [-232,-210,209,132],[-131,-214,209,120],[-95,-120,211,120],[-95,-120,211,120]
]
export function districtPlan(id,state,coords,context,projectName=(p,i)=>p.customName||(!id&&coords[i].name)){
 const corridor=id===-1,north=id>=8
 const extent=north?[-132,-296,[543,736,302][id-8],142]:corridor?[-310,72,310,river.length-108]:bounds[id]
 const region=state.region,faces=[],marks=[],houses=[],plots=corridor||north?[]:region.plots[id]
 const edits=region.grid?.[id]||[]
 const cleared=plots.map(p=>footprint(p,.22)).concat(corridors(id,edits))
 const clears=(x,z,r=.15)=>cleared.some(b=>overlap(b,[x,z,r,r]))
 const landmark=(name,x,z,extra)=>marks.push({name:nameText(name),x,z,...extra})
 let seed=sceneSeed(id),ox=0,oz=0,angle=0
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const point=(x,z)=>[ox+x*cos(angle)+z*sin(angle),oz+z*cos(angle)-x*sin(angle)]
 function facade(x,z,a,draw){
  ox=x;oz=z;angle=a;draw();ox=oz=angle=0
 }
 const [l,t,r,b]=extent
 function rect(x,y,z,w,d,color,kind='ground'){
  const [u,v]=point(x,z),pad=(w+d)/2
  if(u+pad<l||u-pad>r||v+pad<t||v-pad>b)return
  faces.push({x:u,z:v,w,d,y,angle,color,kind})
 }
 function surface(y,col,m){
  if(m===7)return water
  if(m===6)return road
  if(m===5)return paving
  if(y>1.5)return roof
  if(y<-.02)return col===0x846344?'#777049':grass
  return (col>>8&255)>(col>>16)+6?'#55764b':'#a08360'
 }
 function flat(x,y,z,w,d,col,m){
  if(min(w,d)<.35||w*d<1)return
  rect(x,y,z,w,d,surface(y,col,m),m===7?'water':m===6&&y>=-.02?'street':'ground')
 }
 function box(x,y,z,w,h,d,col,m){
  if(min(w,d)<.48||w*d<1.2)return
  const top=y+h/2
  rect(x,top,z,w,d,top>1.5?roof:top<-.5?'#394a47':'#aa906f',top>1.5?'building':'deck')
 }
 function polygon(vertices,col,m){
  const pts=vertices.map(([x,,z])=>point(x,z))
  if(pts.every(([x])=>x<l)||pts.every(([x])=>x>r)||pts.every(([,z])=>z<t)||pts.every(([,z])=>z>b))return
  const [[x,z],[u,v],[a,c]]=pts
  if(abs((u-x)*(c-z)-(v-z)*(a-x))<.45)return
  const y=vertices.reduce((n,p)=>n+p[1],0)/vertices.length
  // Preserve the actual ice and bedrock faces above the valley and islands.
  const terrain=corridor?vertices.length===3:id>=6?x>198:(id===3||id===4)&&z< -112
  const color=terrain?'#'+col.toString(16).padStart(6,'0'):!corridor&&y<.7&&!m?'#81904c':surface(y,col,m)
  faces.push({pts,y,color,kind:terrain?'relief':'surface'})
 }
 function tree(x,z,h,type=1,y=0){
  const [u,v]=point(x,z)
  if(u<l-6||u>r+6||v<t-6||v>b+6||clears(u,v,.6))return
  faces.push({x:u,z:v,y:y+h,r:min(5,h*(type?.31:.19)),color:type?'#619061':'#285d4a',kind:'tree'})
 }
 function stampMesh(name,palette,sx=1,sz=1){
  if(name!=='house')return
  rect(0,6,0,9.32*sx,8.49*sz,roof,'house')
  houses.push({x:ox,z:oz,w:9.32*sx,d:8.49*sz,angle})
 }
 const api={station:region.stations?.[id]||undefined,...context,id,box,flat,tree,facade,stampMesh,clears,cleared,landmark,rand,
  reset:n=>seed=n,pick:list=>list[Math.floor(rand()*list.length)],end:()=>({}),
  wall:noop,pole:noop,ball:noop,block:noop,sign:noop,bench:noop,table:noop,lamp:noop,win:[0,0],leaves:[6,7,8],
  white:0xffffff,steel:0x526062,wood:1,paving:2,concrete:3,asphalt:4,brick:5,
  tri:(a,b,c,col,m)=>polygon([a,b,c],col,m),quad:(a,b,c,d,col,m)=>polygon([a,b,c,d],col,m)}
 // Remote ports use the same static scene pass but have no city grid or
 // editable parcels. The public walk list includes landing and airport stops.
 if(north){
  const location={at:id}
  drawNorth({...api,landmark:noop},location)
  return {id,beds:[],bounds:extent,faces:faces.sort((a,b)=>a.y-b.y),marks:northernSites(location),parcels:[],houses}
 }
 if(corridor){
  api.highway=region.highways?.[millRoute]!=null&&region.highways[millRoute]>=0
  for(let i=0;i<river.length/river.span;i++)river.section(api,i,0)
 }else if(!id){
  const scene=quay(api)
  scene.environment();api.reset(7156);scene.roads(state.street);scene.station()
 }else{
  settlementScene(api)
  if(id===5){airportMarks(landmark);terminalScene(api)}
  industrySites(id,region.industry,api)
 }
 streetScene(id,edits,api,state.street)
 if(!id)drawCurbs(state,coords,api)
 if(ports[id]){
  terminal(api,id,region.sea.halls[id])
  if(id<6)landmark('Ferry landing',...ports[id].berth)
 }
 if(!corridor)for(const p of localWalks[id])landmark(p.name,p.x,p.z)
 // Project boundary and building are distinct. Rural projects use their
 // reserved footprints, including quarter-turn rotation and landscaping.
 const parcels=(id?plots:coords).map((site,i)=>{
  const p=id?site:state.jobs.find(j=>j.i===i&&j.p.style<4)?.p||state.lots[i]
  const store=foodType(p,id),park=p.style===4,house=p.style===7
  let [x,z,w,d]=id?footprint(p):[store?site.x:siteX(site,p),house?site.z:siteZ(site,p),p.d/2,p.w/2]
  if(!id&&p.style>=4&&!store){w=8;d=8.9}
  const use=lotUse(p)
  const building=p.style<4||house||store||id&&p.style===8||use===4
  const vacant=!id&&i>=24&&p.style===6&&!p.newWork
  const color=Number.isInteger(p.exitIndex)?'#2477a8':use===1?'#46ccbd':use===2?'#f17d55':use===4?'#99b7bd':vacant?'#58744f':park||id&&p.style===10?'#6c9855':store?'#eeb868':building?'#d3b998':p.style===6?'#39474b':'#899697'
  const firm=tenantFirm(p,id)
  const name=(p.customName&&projectName(p,i))||firm?.name||store?.name||(use&&uses[use])||projectName(p,i)
  if(name)marks.push({name,x,z,lot:i,custom:!!(p.customName||firm||use)})
  const parcel={x,z,w:w*2,d:d*2,color,building:!!building,house}
  if(use===4){
   const frame=id?lotFrame(p):{scaleX:1,scaleZ:1},a=id?p.r*Math.PI/2:site.angle
   const offset=-2.83*frame.scaleZ
   parcel.structure={x:x+sin(a)*offset,z:z+cos(a)*offset,angle:a,w:16.44*frame.scaleX,d:6.32*frame.scaleZ}
  }else if(store){
   const f=storeFrame(p,id?null:site)
   const [u,v,a,b]=f.block(0,(f.back+f.front)/2,f.side*2,f.front-f.back)
   parcel.structure={x:u,z:v,w:a,d:b}
  }else if(id&&building){
   const f=lotFrame(p),a=p.r*Math.PI/2,offset=-f.center*f.scaleZ
   parcel.structure={x:x+sin(a)*offset,z:z+cos(a)*offset,angle:a,
    w:(house?9.32:f.width)*f.scaleX,d:(house?8.49*14/16:f.depth)*f.scaleZ}
  }else if(house)parcel.structure={x,z:siteZ(site,p),w:8.49*p.d/16,d:9.32*p.w/16}
  if(house)houses.push(parcel.structure)
  return parcel
 })
 const beds=(id?plots:state.gardens||[]).filter(plant).map(({x,z,health})=>({x,z,health}))
 return {id,beds,bounds:extent,faces:faces.sort((a,b)=>a.y-b.y),marks,parcels,houses}
}

export function paintPlan(plan){
 const [l,t,r,b]=plan.bounds,cv=document.createElement('canvas')
 const k=plan.id===-1?1:min(6,1280/max(r-l,b-t))
 cv.width=Math.round((r-l)*k);cv.height=Math.round((b-t)*k)
 const g=cv.getContext('2d')
 g.scale(cv.width/(r-l),cv.height/(b-t));g.translate(-l,-t)
 g.fillStyle=grass;g.fillRect(l,t,r-l,b-t)
 function block({x,z,w,d,color,angle,building}){
  g.fillStyle=color
  if(angle){g.save();g.translate(x,z);g.rotate(-angle);x=z=0}
  g.fillRect(x-w/2,z-d/2,w,d)
  if(building){g.strokeStyle='#273c40';g.lineWidth=.36;g.strokeRect(x-w/2,z-d/2,w,d)}
  if(angle)g.restore()
 }
 for(const f of plan.faces){
  g.fillStyle=f.color
  if(f.pts){
   g.beginPath();for(const p of f.pts)g.lineTo(...p)
   g.closePath();g.fill()
   if(f.kind==='relief'){g.lineWidth=.28;g.strokeStyle=f.color;g.stroke()}
  }else if(f.r){
   g.beginPath();g.arc(f.x,f.z,f.r,0,2*Math.PI);g.fill()
   g.strokeStyle='#1c473b';g.lineWidth=.32;g.stroke()
  }else block({...f,building:f.kind==='house'||f.kind==='building'})
 }
 for(const site of plan.parcels){
  if(site.structure){
   block({...site,color:site.house?'#668052':paving,building:false})
   block({...site,...site.structure})
  }else block(site)
 }
 for(const bed of plan.beds){
  g.beginPath();g.arc(bed.x,bed.z,.9,0,Math.PI*2)
  g.fillStyle=!bed.health?'#806452':bed.health<45?'#ffb772':'#b3de82';g.fill()
  g.strokeStyle='#1b4138';g.lineWidth=.36;g.stroke()
 }
 return {...plan,image:cv,faces:undefined}
}
export function drawPlan(g,plan,x,y,k){
 const [l,t,r,b]=plan.bounds
 g.drawImage(plan.image,x+l*k,y+t*k,(r-l)*k,(b-t)*k)
}
export function transit(g,plan,region,seconds,xy,showRail=true,showBuses=true){
 const {id}=plan
 function line(points,color,width,dashed=false){
  g.beginPath();for(const p of points)g.lineTo(...xy(p))
  g.lineWidth=width;g.strokeStyle=color;g.setLineDash(dashed?[5,4]:[]);g.stroke();g.setLineDash([])
 }
 function dot(p,color,r){
  g.beginPath();g.arc(...xy(p),r,0,Math.PI*2);g.fillStyle=color;g.fill()
  g.strokeStyle='#102733';g.lineWidth=2;g.stroke()
 }
 function rail(path,stops,building=false){
  line(path,'#112935',5,building);line(path,building?railColor:'#85e9d3',2.6,building)
  for(const p of stops)dot(p,'#a2f1de',6)
 }
 for(const {x,z,index,age} of exitsFor(region,id)){
  const [u,v]=xy([x,z])
  dot([x,z],age<0?'#ff853e':'#2477a8',9)
  g.font='bold 11px Arial';g.fillStyle='#fff6dc';g.fillText(roads[index].number,u,v+4)
 }
 if(showRail&&(region.rail[id]||region.railWork?.[id]!=null)){
  const {x,from,to}=cityTrack
  if(!id)rail([[x,from],[x,to]],cityStops)
  else rail([[valleyStop[0],-12],[valleyStop[0],564]],region.rail[id]?[valleyStop]:[],!region.rail[id])
 }
 if(showRail&&id===4&&Number.isFinite(region.life[4].viaduct)){
  const {from,to,z,stops}=forkTrack,building=seconds-region.life[4].viaduct<spanSeconds
  rail([[from,z],[to,z]],building?[]:stops.map(x=>[x,z]),building)
 }
 if(showBuses)for(const l of region.lines)if(l.id===id){
  line(l.path,'#172e38',5);line(l.path,inks[l.slot],3)
  for(const s of stopsOf(l)){const {x,z}=locate(l.path,s);dot([x,z],inks[l.slot],4)}
 }
}

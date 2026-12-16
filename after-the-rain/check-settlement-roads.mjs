import assert from 'node:assert/strict'
import {surveyForest,restoreForest,commission,checkSite} from '../public/after-the-rain/longwater.js'
import {fundLink,quoteLink,linkPath,accessLimit} from '../public/after-the-rain/settlementLinks.js'
import {pieces,footprint,dist,lerp,lineLength,workPath} from '../public/after-the-rain/forestFootprint.js'
import {forestDay,retireWork} from '../public/after-the-rain/forestIndustry.js'
import {forestScenery,settlementRoads} from '../public/after-the-rain/forestScenery.js'
import {villageScene} from '../public/after-the-rain/atlasSettlementScene.js'
import {villageSolid} from '../public/after-the-rain/atlasSettlementModel.js'

const alder=surveyForest().gates[2],bay={x:107500,z:403500}
const s={day:0,cash:2000,weather:0,trust:90,region:{rail:[],highways:[]}}
restoreForest(s)
function build(from,to,name){
 const f=s.longwater,q=quoteLink(f,to,from,'road'),before=s.cash
 assert.ok(q.work,q.error)
 assert.equal(fundLink(s,to,from,'road'),'')
 assert.equal(s.cash,before-q.link.cost)
 assert.equal(accessLimit(f,to),0)
 assert.deepEqual(linkPath(f.links.at(-1),f),q.path)
 assert.equal(q.km,lineLength(q.path)/1000)
 assert.deepEqual(q.path,workPath(f.works.at(-1)))
 assert.match(commission(s,to,4,name),/Connect this site/)
 assert.equal(s.cash,before-q.link.cost)
 while(s.day<q.link.due){s.day++;forestDay(s)}
 assert.equal(checkSite(f,to,4),'')
 assert.equal(commission(s,to,4,name),'')
 return f.works.at(-1)
}

// Check actual 3D strip coverage as well as survey geometry. The map's line
// between markers looked connected even when the pavement ended 90 m early.
function pavement(f,size=128){
 const scene=forestScenery(f,{}),strips=[]
 const put=(_,color,x,y,z,width,h,length,pitch=0,yaw=0)=>{
  if(width>=4)strips.push({x,z,width,depth:length*Math.cos(pitch),c:Math.cos(yaw),s:Math.sin(yaw)})
 }
 const tiles=new Set()
 for(const w of f.works)for(const {m} of pieces(w)){
  const x=Math.floor(m.x/size)*size,z=Math.floor(m.z/size)*size,key=x+','+z
  if(tiles.has(key))continue
  tiles.add(key)
  scene.draw(put,x,z,size,false)
 }
 return p=>strips.some(({x,z,width,depth,c,s})=>
  Math.abs((p.x-x)*c-(p.z-z)*s)<=width/2+.001&&Math.abs((p.x-x)*s+(p.z-z)*c)<=depth/2+.001)
}
function continuous(f,w,from,to){
 const path=pieces(w),at=footprint(f),paved=pavement(f),distant=pavement(f,512)
 assert.ok(dist(path[0].a,from)<.01,'Road must begin at the gate or village lane')
 assert.ok(dist(path.at(-1).b,to)<.01,'Road must reach the village lane')
 const {sample}=settlementRoads(f)
 let prev=from
 for(const seg of path){
  assert.ok(dist(seg.a,prev)<.01,'Gap in the road centreline')
  prev=seg.b
  if(!seg.approach)continue
  assert.ok(!seg.bore)
  const n=Math.ceil(seg.length)
  for(let i=0;i<=n;i++){
   const p=lerp(seg.a,seg.b,i/n)
   assert.equal(at(p.x,p.z)?.w,w)
   assert.ok(Number.isFinite(sample(p.x,p.z,.001)))
   assert.ok(!villageSolid(f,p.x,p.z),'Road crosses a home')
   assert.ok(paved(p)&&distant(p),'Missing 3D pavement at '+JSON.stringify(p))
  }
 }
}
// The Stillwater trailhead is in protected watershed. A buried
// approach there must not silently qualify as a completed surface road.
assert.match(fundLink(s,bay,surveyForest().gates[4],'road'),/approach/i)
assert.equal(s.longwater.works.length,0)
assert.equal(s.cash,2000)
const north={...bay,z:bay.z-23}
const road=build(alder,bay,'Tern Bay')
continuous(s.longwater,road,alder,north)
const {sample}=settlementRoads(s.longwater),pad=surveyForest().height(bay.x,bay.z)
assert.equal(sample(north.x,north.z),pad)

// At this junction the last 4 m terrain cell straddles the lane and
// asphalt. Extending the road's uphill grade into the 6 m grading margin
// used to cover the entrance even with both pavement meshes present.
let laneTop
villageScene(s.longwater.projects[0],pad,null,(x,y,z,w,h,d)=>{
 if(x===0&&z===0&&d>=46)laneTop=pad+y+h/2
},false,false)
for(const dx of [-4,0,4])for(const dz of [-24,-20]){
 const ground=sample(bay.x+dx,bay.z+dz,6)
 assert.ok(ground<laneTop,'Graded terrain buries the Tern Bay entrance')
}

// A previous save stored the inset survey points only. Loading it twice
// must recover the connecting pieces without charging or duplicating them.
const old=structuredClone(s)
delete old.longwater.works[0].access
Object.assign(old.longwater.works[0],{points:[{x:107500,z:395590},{x:107500,z:403410}],cost:216,due:16})
Object.assign(old.longwater.links[0],{cost:216,due:16})
const balance=old.cash
for(let i=0;i<2;i++){
 const f=restoreForest(old)
 assert.equal(f.works.length,1)
 assert.equal(f.links.length,1)
 assert.equal(f.works[0].cost,216)
 assert.equal(f.works[0].due,16)
 assert.ok(accessLimit(f,bay))
 assert.equal(f.projects[0].name,'Tern Bay')
 assert.deepEqual(workPath(f.works[0]),workPath(road))
 assert.equal(old.cash,balance)
 continuous(f,f.works[0],alder,north)
}

// Both ends of an oblique road between player villages meet the common
// lane from the outside, avoiding the row of houses on each side.
const next={x:108000,z:403700}
const diagonal=build(bay,next,'Fern Creek')
continuous(s.longwater,diagonal,{...bay,z:bay.z+23},{...next,z:next.z-23})
assert.equal(retireWork(s,diagonal),'')
assert.equal(accessLimit(s.longwater,next),0)
const remaining=pavement(s.longwater)
assert.ok(!remaining({...next,z:next.z-23}))
assert.ok(remaining(north))
// A due-east approach must curve around the houses at both ends.
const east={x:108500,z:bay.z}
const branch=build(bay,east,'Oak End')
continuous(s.longwater,branch,{...bay,z:bay.z+23},{...east,z:east.z+23})
console.log('Alder Flats, Tern Bay, diagonal village roads, old saves and retired pavement passed')

import assert from 'node:assert/strict'
import {checkGrid,corridors,networkRoads,quote,streetScene,streets} from '../public/after-the-rain/streetGrid.js'
import {serviceConflict,propose} from '../public/after-the-rain/streetPlanner.js'
import {newRegion,normalizeRegion} from '../public/after-the-rain/region.js'
import {sketch,valid,onStreets} from '../public/after-the-rain/bus.js'
import {placeDock,dockPose,laneValid} from '../public/after-the-rain/bikes.js'
import {preset,conflict} from '../public/after-the-rain/plots.js'
import {districtPlan} from '../public/after-the-rain/cartography.js'

import {walkGrid} from '../public/after-the-rain/residentPaths.js'

const from={x:1,z:1},to={x:41,z:1}
const walkers=walkGrid(()=>false,[[0,0,50,0,'walk']])
assert(Math.abs(walkers(from,to,.5).z-0)<1e-8)
assert(Math.abs(walkers(from,to,.5,false).z-1)<1e-8)
const detour=walkGrid((x,z)=>z===0&&x===20,[[0,0,50,0,'walk']])
assert(Math.abs(detour(from,to,.5).z-1)<1e-8)

const region=newRegion(),grid=region.grid
const added=[130,-21,130,57,'road'],branch=[130,12,156,12,'road']
assert.deepEqual(propose([130,57],[129,-23],streets(2),'road'),added)
assert.equal(checkGrid(2,[added,branch]),'')
assert.match(checkGrid(2,[[130,10,140,10,'road']]),/Connect/)
assert.match(checkGrid(2,[added],[[130,0,2,2,'House']]),/House/)
assert.match(checkGrid(2,[added,[131,0,131,42,'walk']]),/parallel/)
assert.match(checkGrid(2,[[0,-21,156,-21,'road']]),/Already/)
assert.match(checkGrid(2,[[0,-21,144,1,'walk']]),/straight/)
assert.match(checkGrid(7,[added]),/islands/)
assert.match(checkGrid(0,[added]),/Alderton/)
assert.equal(checkGrid(2,[[130,-21,130,57,'walk'],[130,0,146,0,'road']]).includes('open street'),true)
assert.deepEqual(quote([],[]),{cost:0,count:0})
assert.equal(quote([added],[added]).cost,0)
assert.equal(quote([],[added]).cost,58)
const closed=[103,-50,103,0,'walk'],passage=[51,-25,103,-25,'walk']
grid[0]=[closed,passage]
assert.equal(checkGrid(0,grid[0]),'')
assert(!onStreets(0,[[103,-70],[103,15]],grid))
assert(onStreets(0,[[103,-90],[103,-50]],grid))
assert(onStreets(0,[[103,0],[103,40]],grid))
assert(onStreets(0,[[103,-70],[103,15]]))
assert(!onStreets(0,[[51,-25],[103,-25]],grid))
assert.equal(networkRoads(0,[passage]).length,8)
for(const id of [2,3,4,5])grid[id]=[added,branch]
for(const id of [6,7])grid[id]=[[160,0,160,46,'walk']]
const p={...preset(7),x:130,z:34}
assert.equal(conflict(p,corridors(2,grid[2]),[]),'Street project')
assert.equal(conflict(p,corridors(2,[]),[]),'')
const path=sketch(2,[[130,-21],[130,3],[130,12],[140,12],[156,12]],grid)
assert.deepEqual(path,[[130,-21],[130,12],[156,12]])
const line={id:2,slot:0,path,stops:[0,33,59],start:0}
assert(!valid(line))
assert(valid(line,grid))
region.lines.push(line)
assert.match(serviceConflict(region,2,[added]),/B1/)
const lane={id:3,path}
assert(laneValid(lane,grid))
region.bikes.lanes.push(lane)
assert.match(serviceConflict(region,3,[added]),/bike lane/)
const {dock}=placeDock(region.bikes,4,[131,33],grid)
assert.deepEqual(dock,{id:4,x:130,z:33})
assert.equal(dockPose(dock,()=>6,grid).x,136)
region.bikes.docks.push(dock)
assert.match(serviceConflict(region,4,[]),/bike dock/)
assert.equal(serviceConflict(region,5,[]),'')
const s={region:structuredClone(region)}
normalizeRegion(s)
assert.deepEqual(s.region,region)
const state={region,street:5,jobs:[],lots:[]}
for(const id of [0,2,3,4,5,6,7]){
 const plan=districtPlan(id,state,[],{id,life:region.life[id],stage:0,estates:0,project:0,minute:1067,day:0})
 const flat=[]
 streetScene(id,grid[id],{flat:(...v)=>flat.push(v),box(){},end(){}})
 const [x,y,z,w,d]=flat[0]
 assert(plan.faces.some(f=>f.x===x&&f.z===z&&f.w===w&&f.d===d&&f.y===y),'Map matches street view')
}
s.region.grid[2]=[[130,0,150,-8,'road']]
s.region.grid[5]=[[0,-21,0,57,'walk']]
normalizeRegion(s)
assert.deepEqual(s.region.grid[2],[])
assert.deepEqual(s.region.grid[5],[])
assert.equal(s.region.lines.length,0)
assert.deepEqual(s.region.grid[0],grid[0])
console.log('Street edits, land protection, map geometry, transit dependencies and save migration passed')

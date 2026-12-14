import assert from 'node:assert/strict'
import {newRegion,normalizeRegion} from '../public/after-the-rain/region.js'
import {initHousing,handover,totals} from '../public/after-the-rain/housing.js'
import {preset,units} from '../public/after-the-rain/plots.js'
import {zoningPanel,toggleZone,develop} from '../public/after-the-rain/development.js'
import {loadGame} from './headless-game.mjs'

const s={region:newRegion(),cash:0,lots:[],day:0}
const r=s.region
const house={...preset(7),x:173,z:-2}
r.plots[2].push(house)
r.grid[3].push([156,-2,189,-2,'road'])
initHousing(s,[],2042)
const opened=[]
function open(d,i,p){
 handover(s,[],2042,d,i,p.customName,'insert')
 assert.equal(s.housing.areas[d].sites.length,s.region.plots[d].length)
 opened.push([d,p])
}
function advance(days,base=2042){
 for(let j=0;j<days;j++)develop(Object.assign(s,{day:s.day+1}),base,open)
}
const panel=d=>zoningPanel(s,d,(id,title)=>id+' '+title)
assert.equal(panel(7),'')
assert.match(panel(3),/Street project/)
assert.match(panel(4),/zone-4-4 Zone for homes/)
toggleZone(s,'zone-4-4')
toggleZone(s,'zone-4-0')
assert.match(panel(4),/zone-4-4 Remove zoning/)
assert.match(panel(4),/zone-4-0 Zone for homes/)
advance(1200)
assert.equal(opened.length,0,'No demand')
r.demand=420
advance(1200,500)
assert.equal(opened.length,0,'Unprofitable')
advance(500)
assert.equal(r.life[4].privateSite,1)
assert.equal(r.life[2].privateSite,1)
assert.equal(r.life[3].privateSite,1)
const copy=JSON.parse(JSON.stringify(s))
normalizeRegion(copy)
assert.deepEqual(copy.region.life,r.life)
toggleZone(s,'zone-4-1')
assert.equal(r.life[4].privateWork,undefined)
advance(500)
assert.equal(opened.length,3)
assert.equal(r.plots[2][0],house)
assert.ok(r.plots[2][1].z!==house.z)
assert.equal(r.plots[4].length,0)
advance(1200)
assert.equal(opened.length,4,'Empty developments should pause further construction')
assert.equal(s.cash,0)
for(const [d,p] of opened)assert.equal(totals(s,d).vacant,units(p))
const index=r.plots[5].pop()
assert.equal(index.customName,'101 East Road')
assert.match(panel(5),/zone-5-0 Zone for homes/)

// Exercise all eight permits per town against the full scene's static land,
// warehouse sites, rendering budget and plot restoration.
const game=await loadGame(`
 export {state,coords,lotConflict,restoreCity}
 export function visit(id){town=id;build()}
`)
const live=game.state
live.region.demand=420
for(let d=2;d<=5;d++)for(let i=4;i<8;i++)toggleZone(live,'zone-'+d+'-'+i)
const built=[]
for(let j=0;j<9500;j++){
 live.day++
 develop(live,2300,(d,i,p)=>{
  handover(live,game.coords,2300,d,i,p.customName,'insert')
  // Make this a full occupancy stress run without running the complete economy.
  live.housing.areas[d].sites[i].leases=Array.from({length:units(p)},()=>({rent:1200,pay:4800}))
  built.push([d,i])
 })
}
assert.equal(built.length,32)
for(let d=2;d<=5;d++){
 game.visit(d)
 for(const [town,i] of built)if(town===d)assert.equal(game.lotConflict(live.region.plots[d][i],i),'')
}
const restored=JSON.parse(JSON.stringify(live))
game.restoreCity(restored)
for(const [d,i] of built)assert.equal(restored.region.plots[d][i].customName,live.region.plots[d][i].customName)
console.log('Private housing, zoning controls, collision checks, occupancy, financing and saves passed')

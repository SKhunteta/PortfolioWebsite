import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {Ray,Vector3} from '../public/after-the-rain/three.js'
import {apartment} from '../public/after-the-rain/apartment.js'
import {apartmentBays,residentialLevels} from '../public/after-the-rain/apartmentEntry.js'
import {unitNumber} from '../public/after-the-rain/home.js'
import {capacity} from '../public/after-the-rain/housing.js'
import {blueprint} from '../public/after-the-rain/layerModules.js'
import {newLayer,syncLayers} from '../public/after-the-rain/layers.js'

let input
document.addEventListener=(type,listener)=>{if(type==='input')input=listener}
const change=(id,value)=>input({target:{id,value}})
const game=await loadGame(`
 stick.firstChild={style:{}}
 window.getSelection=()=>null
 canvas.setPointerCapture=()=>{}
 export {state,coords,build,action,enterFlat,leaveFlat,viewing,resize}
 export function windowHit(ray){
  return pickFacade(ray,world.filter(o=>o.site===0),mem,[...win,catPanes],leaves,state.lots,coords)
 }
 export function tick(dt){t+=dt;moveActors(dt)}
 export function pet(){
  const [,x,y,z]=viewing.catParts.at(-1)
  const [u,v]=project(x,y,z)
  const e={pointerId:1,button:0,clientX:u*innerWidth/W,clientY:v*innerHeight/H,pointerType:'mouse',preventDefault(){}}
  canvas.onpointerdown(e)
  canvas.onpointerup(e)
 }
`)
game.resize()
const p=game.state.lots[0],site=game.coords[0]
function build(plan){
 Object.assign(p,{style:1,w:17,d:14,set:1,offices:0,h:plan.layers.length,plan})
 game.build()
}

// Pick the center of each actual window, including those under a glazing bar.
function checkWindows(level){
 for(let side=0;side<4;side++)for(const [bay,unit] of apartmentBays(p,site,level,side).entries()){
  const room=apartment(p,site,level,side,0,unit)
  const [x,z]=room.world(0,room.Z+.1)
  const ray=new Ray(new Vector3(x,room.y+1.28,z),new Vector3(-Math.sin(room.a),0,-Math.cos(room.a)))
  const hit=game.windowHit(ray)
  assert.deepEqual([hit?.level,hit?.side,hit?.bay],[level,side,bay])
 }
}
build(blueprint('village'))
for(const level of residentialLevels(p))checkWindows(level)

const twist={...newLayer(16),shape:'curve',angle:37,x:1,z:-1}
const compact={...newLayer(1),kind:'cottages',angle:-17}
compact.cells=compact.cells.map((_,i)=>(i+Math.floor(i/6))%2)
build(syncLayers({trim:'#abc123',layers:[twist,{...newLayer(1),kind:'deck'},compact]}))
assert.deepEqual(residentialLevels(p),[1,3])
for(const level of [1,3])checkWindows(level)
assert.equal(apartmentBays(p,site,3,0).length,18)
for(const side of [1,2,3])assert.deepEqual(apartmentBays(p,site,3,side),[])

// Previews open the same furnished unit, orientation and cat as its window.
const side=3,bays=apartmentBays(p,site,1,side),bay=bays.findIndex(b=>b.cat)
const preview=apartment(p,site,1,side)
assert.ok(preview.cat?.perched)
game.enterFlat({index:0,p,level:1,side,bay})
const v=game.viewing
assert.deepEqual(v.room.world(0,v.room.Z),preview.world(0,preview.Z))
assert.equal(v.room.a,preview.a)
assert.deepEqual(v.room.cat,preview.cat)
assert.equal(v.room.home.unit,unitNumber(p,site,0,1,side))
game.tick(.1)
game.action('playCat')
game.tick(.45)
assert.ok(Number.isFinite(v.room.cat.playAt))
game.pet()
assert.ok(Number.isFinite(v.room.cat.petAt))
assert.equal(v.room.cat.playAt,undefined)
change('floorLevel',1)
assert.deepEqual([v.level,v.side,v.sides],[3,0,[0]])
assert.equal(v.catParts,null)
change('unitBay',16)
assert.ok(v.room.cat?.perched)
change('unitBay',17)
change('floorLevel',0)
assert.deepEqual([v.level,v.bay],[1,5])
change('facing',side)
change('unitBay',bay)
assert.equal(v.room.cat.petAt,undefined)
game.leaveFlat()

// Tiny floors may share a lease. They cannot consume half the unit numbers.
const shaft=newLayer()
shaft.cells[14]=1
build(syncLayers({trim:'#ffeebb',layers:[shaft,newLayer(1)]}))
assert.equal(capacity(p,0),4)
const units=new Set(apartmentBays(p,site,2,0).map((_,i)=>unitNumber(p,site,0,2,0,i)))
assert.equal(units.size,4)
console.log('Layered apartment window centers, floor selection, lease allocation, toy and petting passed')

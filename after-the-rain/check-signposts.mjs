import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'
import {bearings} from '../public/after-the-rain/signposts.js'

const pos={x:0,y:1.67,z:0}
const points=[-1,4,18,20,45,80,150].map(x=>({x,z:0}))
const project=x=>[x*10,250,x]
assert.deepEqual(bearings(points,pos,project,390,710,false).map(q=>q.distance),[18])
assert.deepEqual(bearings(points,pos,project,1280,720,false).map(q=>q.distance),[18,45])
assert.deepEqual(bearings(points,pos,project,1280,720,true).map(q=>q.distance),[4,45,80])
assert.deepEqual(bearings(points,pos,()=>[200,200,-1],390,710,false),[])
assert.deepEqual(bearings(points,pos,()=>[200,-10,1],390,710,false),[])

const query=document.querySelector
document.querySelector=id=>id==='#buildingName'?null:query(id)
const game=await loadGame(`
 export {action,explorePlace,state,pos,mode,panel,localTargets,icons}
`)
game.action('signToggle')
assert.equal(storage.get('atr.signs'),'off')
game.action('signToggle')
assert.equal(storage.get('atr.signs'),'on')
let count=0
for(const id of [0,2,3,4,5,6,7,8,9,10]){
 game.explorePlace(id)
 const points=game.localTargets()
 assert.ok(points.length>0)
 assert.equal(new Set(points.map(p=>p.go)).size,points.length)
 for(const p of points){
  assert.ok(game.icons[p.symbol],p.symbol)
  if(id<8)game.action('explore')
  game.action('jump-'+p.go)
  assert.equal(game.panel,'',p.name)
  assert.equal(game.mode,0,p.name)
  const distance=Math.hypot(game.pos.x-p.x,game.pos.z-p.z)
  assert.ok(distance<10,p.name+' '+distance)
  count++
 }
}
const {x,z}=game.pos
game.action('jump-walk-market')
assert.deepEqual([game.pos.x,game.pos.z],[x,z])
console.log(count+' landmark destinations, screen bounds, overlap, toggle and stale signs passed')

import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'
import {items,sites,buy,restore,credit,shelfToy,restorePark,northern} from '../public/after-the-rain/lantern.js'
import {levels,start,step,directions,canFinish,crewTotal,rescued} from '../public/after-the-rain/lanternRescue.js'
import {frame,christmas} from '../public/after-the-rain/lanternArt.js'
import {neon} from '../public/after-the-rain/lanternScene.js'
import {northernSites} from '../public/after-the-rain/northernScene.js'
import {byWalk} from '../public/after-the-rain/sound.js'

// Independently walk backwards from every win. This also checks every
// warning, including moves onto a crack that leave no winning continuation.
const boardKey=g=>g.pos+':'+g.cells.join('')
assert.equal(crewTotal,8)
for(const i of levels.keys()){
 const queue=[start(i)],seen=new Map(),parents=new Map(),winning=new Set()
 assert.equal(queue[0].cells.length,77)
 for(const board of queue){
  const key=boardKey(board)
  if(seen.has(key))continue
  seen.set(key,board)
  assert.equal(board.left,board.cells.filter(c=>c==='M').length)
  assert.equal(board.total-board.left,board.cells.filter(c=>c==='+').length)
  assert.equal(board.won,board.cells[board.pos]==='E')
  if(board.won){
   assert.equal(board.left,0)
   assert.equal(rescued(board),[0,2,4,8][i])
   winning.add(key)
  }
  for(const arrow of Object.keys(directions)){
   const next={...board,cells:board.cells.slice()}
   const target=board.cells[board.pos+directions[arrow]]
   const moved=step(next,arrow)
   if(board.won||target==='X'||(target==='E'&&board.left))assert.equal(moved,false)
   if(!moved){assert.deepEqual(next,board);continue}
   if(board.cells[board.pos]==='!')assert.equal(next.cells[board.pos],'X')
   const child=boardKey(next)
   if(!parents.has(child))parents.set(child,[])
   parents.get(child).push(key)
   queue.push(next)
  }
 }
 for(const child of winning)for(const key of parents.get(child)||[])winning.add(key)
 assert(winning.has(boardKey(queue[0])),levels[i][0])
 for(const [key,board] of seen){
  assert.equal(canFinish(board),winning.has(key))
  if(!winning.has(key))for(const k of parents.get(key)||[]){
   const prev=seen.get(k)
   if(winning.has(k))assert(board.cells[board.pos]==='!'||prev.cells[prev.pos]==='!')
  }
 }
}
const shaft=start(3)
assert(step(shaft,'ArrowRight')&&canFinish(shaft))
assert(step(shaft,'ArrowRight')&&!canFinish(shaft))
assert.notEqual(christmas(true),christmas(false))
assert.deepEqual(Array.from({length:144},(_,i)=>i).filter(f=>frame('lake',f).includes('scale(0.26)')),[86,87,88,89,90,91,92])
for(const {items:ids=[]} of Object.values(sites))for(const id of ids)assert.ok(items[id],id)
const flashes=[]
for(const town of [0,5]){
 const draw=(minute,t)=>neon({s:2910},town,t,minute,{},(_,x,y,z)=>flashes.push([x,y,z]))
 draw(750,1);draw(1300,6)
 assert.equal(flashes.length,town?2:0)
 draw(1300,1)
}
assert.equal(flashes.length,4)
assert.equal(flashes[0][0],-flashes[2][0])
assert.equal(flashes[0][2]+flashes[2][2],3096)
const bad={lantern:{owned:['wood','wood',null,'evil'],home:'untrusted',shelf:'berry',restored:'yes'}}
assert.deepEqual(restore(bad),{owned:['wood'],shelf:'',home:null,restored:false,letter:false})
assert.equal(restorePark({...bad,cash:3}),false)
const g=await loadGame('export {state,action,explorePlace,walkAt,lanternSite,northGo,save,parseCity,restoreCity,marks,holidayLights}')
const s=g.state
delete s.lantern
g.restoreCity(s)
const funds=s.cash
assert.equal(credit(s.lantern),40)
assert.equal(buy(s,'market','wood'),false)
for(const key of ['stacks','market','music','exchange','iceprint','wings','salt','lift','light','chair']){
 g.explorePlace(byWalk[key].d)
 g.action('walk-'+key)
 assert.equal(g.lanternSite(),key,key)
}
g.explorePlace(0)
g.action('pipWorks-visit')
assert.equal(g.lanternSite(),'museum')
g.explorePlace(7)
for(const [label,key] of [['The Dry Sock','bar'],['Pocket park','park']]){
 g.action('shore'+g.marks.findIndex(m=>m.name===label))
 assert.equal(g.lanternSite(),key)
}
for(const town of [8,9,10]){
 g.explorePlace(town)
 for(const [i,site] of northernSites(s.north).entries()){
  if(!northern[site.name])continue
  g.northGo(i)
  assert.equal(g.lanternSite(),northern[site.name],site.name)
 }
}
assert.ok(g.holidayLights.length>=45)
for(const [site,id] of [['salt','wood'],['trading','moss'],['general','tide'],['market','berry']]){
 assert(buy(s,site,id));assert(!buy(s,site,id))
}
assert.equal(credit(s.lantern),4)
assert.equal(s.cash,funds)
assert(restorePark(s));assert(!restorePark(s))
assert.equal(s.cash,funds-4)
Object.assign(s.lantern,{shelf:'wood',home:456,letter:true})
assert(g.save())
const copy=g.parseCity(storage.get('atr.alderton.1'))
g.restoreCity(copy)
assert.deepEqual(copy.lantern,s.lantern)
assert.equal(shelfToy(copy.lantern,{seed:456}),'wood')
assert.equal(shelfToy(copy.lantern,{seed:457}),null)
assert.equal(copy.firstMachine.enabled,false)
console.log('Little Lantern · all boards solvable, field stops, neon, film frames, voucher, restoration and save recovery passed')

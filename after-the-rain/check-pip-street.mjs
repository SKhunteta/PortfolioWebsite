import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'
import {decodeCity} from '../public/after-the-rain/save.js'
const query=document.querySelector
const panel=query('#panel'),input={value:''}
document.querySelector=k=>k==='#buildingName'?null:k==='#panel'?panel:k==='#pipName'?input:query(k)
const g=await loadGame(`
 export {state,action,saveKey,restoreCity,save,validCity,roster}
 export function samplePips(){
  t+=.125;state.seconds+=.125
  moveActors(.125)
  const found=[]
  for(const [mesh,x,y,z] of moving){
   const k=actors.fleet.friends.indexOf(mesh)
   if(k<0)continue
   const goal=new V(x,y+(k%2?0:.52),z)
   const ray=new T.Ray(pos,goal.clone().sub(pos).normalize())
   found.push({id:pipStreet.hit(ray,pos,V,blocked),x,y,z})
  }
  return found
 }
 export function clearView(){
  const q=pipStreet.focus(pos,t,turnGoal,lookGoal,true)
  if(!q)return false
  for(let i=.2;i<1.8;i+=.2){
   if(blocked(pos.x+i*sin(q.yaw),pos.z-i*cos(q.yaw)))return false
  }
  return !pipStreet.focus(pos,t,q.yaw+.1,q.pitch,true)
 }
 export function startPips(){walkAt(6.54,14);moveActors(.01)}
`)
g.startPips()
const poses=g.samplePips()
assert(poses.length>1)
const seen=poses.find(q=>q.id)
assert(seen)
g.action('pip')
assert.match(panel.innerHTML,/Meet the Pips/)
assert.match(panel.innerHTML,/Pip workshops/)
g.action('pipLives')
assert.match(panel.innerHTML,/pipCard/)
g.action('pipLife-'+seen.id)
assert.match(panel.innerHTML,/pipActivity/)
assert.match(panel.innerHTML,/Battery/)
input.value='Little Rain'
g.action('pipLife-name')
assert.match(panel.innerHTML,/Little Rain/)
g.action('pipLife-watch')
assert(g.clearView())
g.action('pipLives')
assert.match(panel.innerHTML,/Little Rain/)
g.action('close')
for(let i=0;i<70;i++)assert(g.samplePips().every(p=>[p.x,p.y,p.z].every(Number.isFinite)))
assert(g.state.pipFriends.length)
assert(g.state.pipBatteries.length)
const p=g.roster(g.state).get(1)
g.action('ps-'+p.id)
assert.match(panel.innerHTML,/pipLife-1"/)
g.action('pipLife-1')
assert.match(panel.innerHTML,/Folio/)
g.action('pipWorks')
assert.match(panel.innerHTML,/Quay Pip Museum/)
g.action('pipWorks-visit')
g.state.minute=700
g.action('pipWorks')
g.action('pipWorks-buy-0')
assert.equal(g.state.pipWorks.trim,0)
assert(g.save())
const copy=decodeCity(storage.get(g.saveKey))
assert(g.validCity(copy))
g.restoreCity(copy)
assert.equal(copy.pipNames[seen.id],'Little Rain')
assert.deepEqual(copy.pipFriends,g.state.pipFriends)
assert.deepEqual(copy.pipWorks,g.state.pipWorks)
assert.deepEqual(copy.pipBatteries,g.state.pipBatteries)
console.log('Street picking, resident journal, naming, social history, workshop and save round trip passed')

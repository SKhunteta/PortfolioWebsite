import assert from 'node:assert/strict'
import * as T from '../public/after-the-rain/three.js'
import {surveyForest,restoreForest,region} from '../public/after-the-rain/longwater.js'
import {rangers,patrol,period,nearbyRanger,onCircuit,cameraFor,observeDuty,rangerPanel} from '../public/after-the-rain/forestRangers.js'
import {rangerScene} from '../public/after-the-rain/rangerScene.js'

const {sites,height}=surveyForest()
const save={day:1,cash:1234,longwater:{seen:[0,2]}}
const f=restoreForest(save)
assert.equal(f.rangerNotes,0)
assert.equal(nearbyRanger(sites,sites[3],0),null)
const scene=new T.Scene()
const identity=x=>x
const rig=rangerScene({scene,cube:new T.BoxGeometry(),geo:identity,hold:identity,ground:height})
const group=scene.children[0]
for(const r of rangers){
 const site=sites[r.site],lap=period(r),observed=[]
 let previous=patrol(r,site,0)
 assert.equal(nearbyRanger(sites,site,0).r,r)
 for(let i=0;i<lap*20;i++){
  const t=i/20,q=patrol(r,site,t)
  assert.equal(region(q.x,q.z),r.site)
  assert.ok(height(q.x,q.z)>0&&onCircuit(site,q.x,q.z))
  assert.ok(Math.hypot(q.x-previous.x,q.z-previous.z)<.08,'continuous walk')
  previous=q
  for(const portrait of [true,false]){
   const p=cameraFor(q,.93,-.14,portrait)
   assert.ok(height(p.x,p.z)>0&&Number.isFinite(p.yaw))
   assert.equal(nearbyRanger(sites,p,t).r,r)
   assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<8)
  }
  if(observeDuty(f,q))observed.push(q.task)
  assert.equal(observeDuty(f,q),false)
  if(i%5===0){
   rig.draw(q,t)
   for(const mesh of group.children){
    assert.ok(mesh.count>0&&mesh.count<=mesh.instanceMatrix.count)
    assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
   }
  }
 }
 assert.deepEqual(observed.sort(),[0,1,2])
 const next=patrol(r,site,lap)
 assert.ok(Math.hypot(next.x-previous.x,next.z-previous.z)<.08)
 const regrowth=patrol(r,site,lap+((4-r.first)%3)*lap/3+8)
 assert.equal(regrowth.label,'Checking for regrowth')
 assert.equal(observeDuty({rangerNotes:0},regrowth),false)
 rig.hide()
 assert.equal(group.visible,false)
}
rig.dispose()
const loaded=restoreForest(JSON.parse(JSON.stringify(save)))
assert.equal(loaded.rangerNotes,511)
assert.deepEqual(loaded.seen,[0,2])
assert.equal(save.cash,1234)
const panel=rangerPanel(loaded,sites,(id,text)=>text)
assert.match(panel,/9 \/ 9 observations/)
for(const r of rangers)assert.ok(panel.includes('Follow '+r.name))
for(const rangerNotes of [-1,512,1.5,'123',null]){
 assert.equal(restoreForest({day:1,longwater:{rangerNotes}}).rangerNotes,0)
}
console.log('Three patrols, nine observations, repeat visits, animation matrices and save recovery passed.')

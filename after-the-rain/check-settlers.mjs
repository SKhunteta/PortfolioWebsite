import assert from 'node:assert/strict'
import {newRegion} from '../public/after-the-rain/region.js'
import {dailyCall} from '../public/after-the-rain/seasons.js'
import {visitorInterest,settleVisitor} from '../public/after-the-rain/settlers.js'

const s={day:0,sound:{view:0},region:newRegion()}
const places=[0,2,3,4,5,6,7]
assert.equal(visitorInterest(s,0),0)
let count=0,cruises=0,island=0,better=0
for(s.day=1;s.day<=3650;s.day++){
 assert.equal(visitorInterest(s,1),0)
 let ship=0
 for(const d of places){
  const n=visitorInterest(s,d)
  const improved=visitorInterest(s,d,{score:75,pull:.8,factors:{Nature:90,Culture:90,Walkability:90}})
  assert.ok(improved>=n)
  better+=improved
  if(!n)continue
  count++
  assert.equal(n,1)
  const restored=JSON.parse(JSON.stringify(s))
  assert.equal(visitorInterest(restored,d),n)
  const h={id:16,pay:3000,occupation:'Cook'}
  const expected={...h}
  assert.equal(settleVisitor(s,h,d),h)
  assert.deepEqual(h,settleVisitor(restored,expected,d))
  assert.equal(h.visitor,true)
  assert.equal(h.pay,3000)
  assert.equal(h.occupation,'Cook')
  assert.ok(h.background&&!/[<>]/.test(h.background))
  if(h.route==='Shore excursion'){
   ship++
   assert.ok(dailyCall({...s,day:s.day-1},d)?.visitors)
  }
  if(d===7){
   island++
   assert.equal(h.route,'Floatplane')
  }
 }
 assert.ok(ship<=1)
 cruises+=ship
}
assert.ok(count>100&&count<300)
assert.ok(cruises>0&&cruises<count&&island>0&&better>count)
s.sound.view=5
s.region.sea.levels[1]=3
let ferry=0
for(s.day=1;s.day<=3650;s.day++)for(const d of places){
 if(!visitorInterest(s,d))continue
 const h=settleVisitor(s,{},d)
 assert.notEqual(h.route,'Shore excursion')
 if(d===7&&h.route==='Ferry')ferry++
}
assert.ok(ferry>0)
console.log('Visitor applications · '+count+' in ten years, including '+cruises+' cruise households. Ferry access, appeal and reloads passed.')

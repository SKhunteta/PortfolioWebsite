import assert from 'node:assert/strict'
import {advanceCalendar,civicDate,minutesPerSecond,skipLength} from '../public/after-the-rain/calendar.js'
const day=(year,month,n)=>(Date.UTC(year,month-1,n)-Date.UTC(2042,10,13))/86400000
assert.equal(skipLength(0,'season'),18)
assert.equal(skipLength(0,'year'),365)
assert.equal(skipLength(day(2043,11,13),'year'),366)
const leap=day(2044,2,29)
assert.equal(civicDate(leap+skipLength(leap,'year')),'28 Feb 2045')
for(const month of [3,6,9,12]){
 const first=day(2043,month,1)
 assert.equal(skipLength(first-1,'season'),1)
 assert.equal(skipLength(first,'season'),day(2043,month+3,1)-first)
}
for(const minute of [0,.01,1067,1439.999]){
 const state={minute,day:0,jobs:[{left:4}]}
 let seconds=0
 advanceCalendar(state,366,(dt,target)=>{
  assert(dt>0&&dt<121)
  seconds+=dt
  if(state.jobs.length&&(state.jobs[0].left-=dt)<=0)state.jobs.pop()
  if(target===1440){state.day++;state.minute=0}
  else state.minute=target
 })
 assert.equal(state.day,366)
 assert.equal(state.minute,minute)
 assert(Math.abs(seconds*minutesPerSecond-366*1440)<.00001)
}
console.log('Season boundaries, leap days, midnight and year skips passed')

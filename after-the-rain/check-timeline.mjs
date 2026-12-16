import assert from 'node:assert/strict'
import {newRegion,normalizeRegion} from '../public/after-the-rain/region.js'
import {initHousing,renew} from '../public/after-the-rain/housing.js'
import {initPeople,syncPeople,roster} from '../public/after-the-rain/people.js'
import {preset} from '../public/after-the-rain/plots.js'
import {restoreTimeline,advanceTimeline,recordDailyHighlights,recordMoment,timelinePanel} from '../public/after-the-rain/timeline.js'

const coords=Array.from({length:24},(_,i)=>({x:i*10,z:0,angle:0,name:'House '+i}))
function restore(s){
 normalizeRegion(s);initHousing(s,coords,1500);initPeople(s,coords);restoreTimeline(s)
 return s
}
const s=restore({day:0,transit:0,trust:71,region:newRegion(),lots:coords.map(()=>({...preset(1),h:4}))})
const first=s.timeline.current
assert.equal(first.arrivals,0)
const old=s.housing.serial
renew(s,coords,1500,(_,i)=>coords[i].name)
syncPeople(s,coords)
recordDailyHighlights(s)
recordDailyHighlights(s)
const leased=[...roster(s).values()].filter(p=>p.h?.id>old&&p.part===0)
assert(leased.length>0)
assert.equal(first.arrivals,leased.length)
assert(first.newcomers[0].startsWith(leased[0].name))
assert(first.newcomers.length<=3)
recordMoment(s,'Plans in review','detail')
assert.equal(first.built,0)
recordMoment(s,'Terminal Yard · Apartments','project')
recordMoment(s,'West Fork bridge','project')
for(let i=0;i<100;i++)recordMoment(s,'Local event '+i)
assert.equal(first.moments.length,3)
assert.equal(first.built,2)
assert.deepEqual(restore(structuredClone(s)).timeline,s.timeline)
while(s.day<49){s.day++;advanceTimeline(s)}
assert.equal(s.timeline.years[0].year,2042)
assert.ok(!('trust' in s.timeline.years[0]))
assert(s.timeline.years[0].population>1862)
assert.equal(s.timeline.current.arrivals,0)
assert.equal(s.timeline.current.built,0)
s.economy={news:[{at:s.housing.cycle,d:0,text:'Quay Books opened its doors.'}]}
s.sound={dry:s.day}
recordDailyHighlights(s)
assert.match(s.timeline.current.moments[0],/Quay Books/)
assert.match(s.timeline.current.moments[1],/First Dry Day/)
for(let i=0;i<365+366;i++){s.day++;advanceTimeline(s)}
assert.deepEqual(s.timeline.years.map(y=>y.year),[2042,2043,2044])
assert.ok(!('trust' in s.timeline.years[0]))
const legacy=JSON.parse(JSON.stringify(s))
legacy.timeline.years[0].trust=47
legacy.timeline.current.trust=65
const copy=restore(legacy)
assert.deepEqual(copy.timeline,s.timeline)
const html=timelinePanel(copy,()=>'',(a,b)=>a+' '+b)
for(const label of ['2045 so far','2044 in review','Terminal Yard',leased[0].name,'New households '+leased.length])assert(html.includes(label),label)
assert.doesNotMatch(html,/Public trust/)
delete copy.timeline
restoreTimeline(copy)
assert.equal(copy.timeline.years.length,0)
assert.equal(copy.timeline.current.from,copy.day)
assert.equal(copy.timeline.current.arrivals,0)
console.log('Annual records, signed leases, project samples, leap years and legacy migration passed')

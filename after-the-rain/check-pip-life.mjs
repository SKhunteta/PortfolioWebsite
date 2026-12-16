import assert from 'node:assert/strict'
import {newRegion,normalizeRegion} from '../public/after-the-rain/region.js'
import {initHousing} from '../public/after-the-rain/housing.js'
import {initPeople,syncPeople,meet,roster,entry} from '../public/after-the-rain/people.js'
import {profile,rename} from '../public/after-the-rain/pips.js'
import {preset} from '../public/after-the-rain/plots.js'
import {restore,archives,daily,survivors,legacy} from '../public/after-the-rain/pipLife.js'
const coords=Array.from({length:24},(_,i)=>({x:i*10,z:0,angle:0,name:'House '+i}))
function load(s){
 normalizeRegion(s);initHousing(s,coords,1800);initPeople(s,coords)
 restore(s,coords)
 return s
}
const s=load({day:0,minute:740,transit:0,trust:70,weather:0,region:newRegion(),lots:coords.map(()=>({...preset(1),h:3}))})
assert.deepEqual(archives(s),[])
const [maya,leon,nell]=s.people.cast
const p=roster(s).get(maya)
meet(s,maya,'Alderton')
rename(s,p,'Orca')
const before=profile(s,p)
s.day=1
for(const id of [maya,nell])entry(s,id).died=s.day
syncPeople(s,coords);daily(s,coords);daily(s,coords)
assert.equal(archives(s).length,2)
assert.deepEqual(profile(s,archives(s).find(v=>v.id===maya)),before)
assert.equal(s.pipLife.find(v=>v.id===maya).heir,maya+2)
assert.match(legacy(s,maya),/Now lives with/)
assert.match(legacy(s,nell),/public chargers|independently/)
assert.equal(legacy(s,leon),'')
const unit={p:roster(s).get(maya+2),x:7,z:9,a:0,y:.075,inside:false}
const ctx={s,d:0,stations:[],pos:{x:7,z:9},blocked:()=>false,coords,units:[unit]}
const pair=survivors(ctx)
assert.equal(pair.length,1)
assert.equal(pair[0].p.id,maya)
assert.match(pair[0].history,/Out with/)
assert.equal(survivors({...ctx,units:[unit,...pair]}).length,0)
assert.equal(survivors({...ctx,blocked:()=>true}).length,0)
s.day=3;s.minute=510
const visit=survivors({...ctx,pos:{x:110,z:5}})
assert.equal(visit.length,1)
assert.match(visit[0].history,/Visiting/)
const saved=load(JSON.parse(JSON.stringify(s)))
assert.deepEqual(saved.pipLife,s.pipLife)
assert.deepEqual(profile(saved,archives(saved).find(v=>v.id===maya)),before)
saved.pipLife.push({id:leon,day:0,d:0,origin:0,x:0,z:0},null,{...saved.pipLife[0]}, {id:-1})
restore(saved,coords)
assert.deepEqual(saved.pipLife,s.pipLife)
delete saved.pipLife
restore(saved,coords)
assert.equal(archives(saved).length,2)
s.day++;entry(s,maya+2).died=s.day
syncPeople(s,coords);daily(s,coords)
assert.equal(s.pipLife.find(v=>v.id===maya).heir,maya+1)
s.day=36525;syncPeople(s,coords);daily(s,coords)
assert(archives(s).length<=128)
assert(archives(s).some(p=>p.id===maya))
assert(archives(s).some(p=>legacy(s,p.id).includes('independently')))
assert(archives(s).some(p=>legacy(s,p.id).includes('public chargers')))
console.log('Pip family handoffs, weekly visits, original profiles, independent walks and service passed')

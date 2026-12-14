// Run with Node 20+ from any directory. Exercise the real game and skip loop,
// including the starting lots, assets, housing renewals and migration code.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {roster} from '../public/after-the-rain/people.js'
import {stock,districts} from '../public/after-the-rain/economy.js'
import {tenantList} from '../public/after-the-rain/premises.js'
import {loadGame,storage} from './headless-game.mjs'

const api='export {state,restoreCity,parseCity,validCity,simulate,advanceDays,history,save,saveKey,saveStatus}'
const game=await loadGame(api)
const s=game.state
const years=Number(process.argv[2]??10)
assert.ok(Number.isSafeInteger(years)&&years>=10,'Pass a whole number of years (at least 10)')
const first=2042
const days=(Date.UTC(first+years,10,13)-Date.UTC(first,10,13))/86400000
s.trust=19
game.history('The first council convened.')

// Include four fairly large photo prints in every storage measurement.
for(const site of ['alder-grocery','bellhaven-shipyard','mill-river-cedar','stillwater-hydro']){
 const jpeg=await readFile(new URL(site+'.jpg',import.meta.url))
 s.gifts.push({site,date:'13 Nov 2042',img:'data:image/jpeg;base64,'+jpeg.toString('base64')})
}

// Cross the old 22-second payout boundary during ordinary play.
const openingCash=s.cash
game.simulate(23)
assert.equal(s.cash,openingCash)
assert.equal(s.housing.cycle,0)
const {minute}=s

// A full neighborhood can still have lost all its original households.
const leaseIds=()=>s.housing.areas[0].sites.flatMap(r=>r.leases.map(h=>h.id))
const original=new Set(leaseIds())
assert.ok(original.size>0)
const seen=new Set(),openings=new Map()
let peak=s.cash,largest=0
for(let day=1;day<=days;day++){
 game.advanceDays(1)
 assert.equal(s.day,day)
 assert.equal(s.minute,minute)
 assert.equal(s.housing.cycle,day,'Expected one budget per day')
 assert.ok(s.cash>=0&&s.cash<=8000,'Treasury out of bounds on day '+day+': $'+s.cash+'k')
 peak=Math.max(peak,s.cash)
 assert.ok(s.trust>=0&&s.trust<=100)
 if(day===7305)assert.ok([...roster(s).values()].some(p=>p.status==='housed'&&p.part===3),'No third generation after 20 years')
 if(day===365)assert.ok(s.trust>=60,'Trust did not recover within the first year')
 if(day===365||day===730){
  const retained=leaseIds().filter(id=>original.has(id)).length
  const minimum=day===365?.85:.75
  assert.ok(retained>=original.size*minimum,'Excessive turnover on day '+day+': '+retained+'/'+original.size)
  if(day===730)assert.ok(retained<original.size,'No original households moved in two years')
  console.log('Day '+day+' · '+retained+'/'+original.size+' original Alderton households remain')
 }
 // Observe each new UID, including branches. A relocation keeps its UID.
 for(const d of districts)for(const site of stock(s,d))for(const b of tenantList(site)){
  if(seen.has(b.uid))continue
  seen.add(b.uid)
  const key=d+'/'+b.k
  openings.set(key,(openings.get(key)||0)+1)
  assert.ok(openings.get(key)<=4,'Repeated openings in town/sector '+key+' ('+b.name+') on day '+day)
 }
 // Ensure the initial year's memory outlives the rolling detail log.
 if(day===365)for(let i=0;i<70;i++)game.history('Maintenance entry '+i,'detail')
 if(day%365===0||day===days){
  assert.ok(game.save(),'City failed to save on day '+day)
  const raw=storage.get(game.saveKey)
  largest=Math.max(largest,raw.length)
  assert.ok(raw.length<2_000_000,'Save exceeds 4 MB of UTF-16 on day '+day)
  const copy=game.parseCity(raw)
  assert.ok(game.validCity(copy),'Invalid save on day '+day)
  assert.deepEqual(copy.people,JSON.parse(JSON.stringify(s.people)))
  game.restoreCity(copy)
  assert.deepEqual(copy.timeline.years,s.timeline.years)
  assert.equal(copy.gifts.length,4)
  assert.equal(copy.trust,s.trust)
  assert.equal(copy.cash,s.cash)
 }
}
assert.ok(seen.size>0,'No businesses opened')
assert.ok(peak>openingCash,'Treasury never earned a surplus')
assert.ok(!s.log.some(item=>item.s.includes('first council')))
assert.deepEqual(s.timeline.years.map(y=>y.year),Array.from({length:years},(_,i)=>first+i))
assert.ok(s.timeline.years[0].moments.some(line=>line.includes('first council')))
assert.ok(s.timeline.years.every(y=>y.population>0&&Number.isFinite(y.trust)))
assert.ok(s.timeline.years.slice(2).some(y=>y.arrivals&&y.newcomers.length),'Household turnover stopped')
// Low space is visible before the first write fails. A failed save must
// retain the last good copy and clear its warning after a successful retry.
storage.set('other','x'.repeat(2*1024*1024))
assert.ok(game.save())
assert.equal(game.saveStatus,'low')
const saved=storage.get(game.saveKey),write=localStorage.setItem
game.history('Another day on the Sound.')
localStorage.setItem=()=>{throw new DOMException('Full','QuotaExceededError')}
assert.equal(game.save(),false)
assert.equal(game.saveStatus,'failed')
assert.ok(storage.get(game.saveKey)===saved)
localStorage.setItem=write
storage.delete('other')
assert.ok(game.save())
assert.equal(game.saveStatus,'ok')
assert.ok(storage.get(game.saveKey)!==saved)
console.log(`${days} daily budgets · peak $${peak}k · trust 19 → ${s.trust} · ${s.timeline.years.length} years retained · ${largest} save characters with four prints · ${seen.size} openings, max ${Math.max(...openings.values())} per town/sector`)

import assert from 'node:assert/strict'
import {normalizeRegion,newRegion} from '../public/after-the-rain/region.js'
import {initHousing,capacity,asking} from '../public/after-the-rain/housing.js'
import {initPeople,roster} from '../public/after-the-rain/people.js'
import {itinerary} from '../public/after-the-rain/routines.js'
import {initEconomy,settle,markets,bids,founders,decide,accounts,choices,balance,districts} from '../public/after-the-rain/economy.js'
import {spaces,tenantList,reconcile,sectors,signs} from '../public/after-the-rain/premises.js'
import {trade,invite} from '../public/after-the-rain/commerce.js'
import {powerReport} from '../public/after-the-rain/industry.js'
import {preset,priceOf} from '../public/after-the-rain/plots.js'
import {localPanel} from '../public/after-the-rain/economyPanel.js'

const coords=Array.from({length:24},(_,i)=>({x:i*8-50,z:0,angle:0,name:'Block '+i}))
const city=()=>({day:0,minute:650,transit:0,trust:70,weather:0,region:newRegion(),lots:coords.map(()=>({...preset(1),h:5,set:0})),jobs:[],cash:2000})
const store=(layout,x=35,z=16)=>({...preset(8),layout,x,z,w:16,d:14})
const restore=s=>{
 normalizeRegion(s);initHousing(s,coords,1750);initPeople(s,coords);initEconomy(s)
 return s
}
const advance=(s,n=1)=>{for(let i=0;i<n;i++){s.housing.cycle++;settle(s,coords)}}
const act=(s,d,a)=>decide(s,coords,d,a)
const simulate=s=>markets(s,coords)
const clone=s=>restore(JSON.parse(JSON.stringify(s)))
const s=restore(city())
const office={...s.lots[0],offices:2,layout:3}
assert.equal(spaces(office).length,6)
assert.ok(capacity(office,0)<capacity(s.lots[0],0)&&priceOf(office)>priceOf(s.lots[0]))
assert.equal(spaces({...office,h:1}).length,5) // four ground stalls and the one upper floor
const x=simulate(s),anika=s.people.cast[3]
assert.equal(founders(x[0],x).find(v=>v.p.id===anika).k,6)
assert(!act(s,0,'start-6-1-0-999999-1'))
assert(act(s,0,'start-6-1-0-'+anika+'-1'))
assert.equal(s.cash,1964)
assert(!act(s,0,'start-6-2-0-'+anika+'-1'))
assert.match(signs(s.lots[1])[0],/SOON/)
advance(s)
const bakery=s.lots[1].tenants[0]
assert(bakery.staff.includes(anika))
assert(bakery.revenue>0)
assert.match(signs(s.lots[1])[0],/Anika/)
assert(itinerary(s,roster(s).get(anika),coords).some(a=>a.label.includes('Anika')))
assert.equal(clone(s).lots[1].tenants[0].owner,anika)
assert.ok(invite(s,0,2,1))
advance(s)
assert.equal(s.lots[2].tenants[0].name,'Tidepool Books')
assert(!s.lots[2].business)
assert.equal(trade(s.lots,coords,0,[],s.region).branches.length,2)
advance(s,2)
assert(s.lots.flatMap(tenantList).length>2)
const staff=s.lots.flatMap(tenantList).flatMap(b=>b.staff)
assert.equal(staff.length,new Set(staff).size)
const edited={...s.lots[1],layout:4}
reconcile(edited,s.lots[1],0)
assert(!edited.tenants)
assert.equal(s.lots[1].tenants[0].owner,anika)
const growth=clone(s)
advance(growth,16)
assert(growth.lots.flatMap(tenantList).some(b=>b.branch))
const fresh=city()
fresh.region.plots[6]=[store(10,-40,23)]
fresh.region.plots[4]=[store(8,-20,14)]
fresh.region.plots[5]=[store(10,-18,30)]
fresh.region.plots[2]=[store(3,24,12)]
fresh.region.industry.yard=true
fresh.region.industry.plant=true
const t=restore(fresh)
for(const d of districts)act(t,d,'policy-0')
act(t,5,"policy-0")
const quote=bids(simulate(t),6,13,6)
assert(quote.local.length&&quote.rival&&quote.local[0].score+20>=quote.target)
const rent=asking(t,coords,1750,6,0,t.region.plots[6][0]),mw=powerReport(t).imports
assert(act(t,6,'bid-13-0-0-6'))
assert.equal(t.cash,2000-quote.cost)
assert(!act(t,6,'bid-13-0-0-6'))
advance(t,3)
assert(powerReport(t).imports>mw)
assert(asking(t,coords,1750,6,0,t.region.plots[6][0])>rent)
const ref=clone(t)
assert.deepEqual(ref.region.plots,t.region.plots)
assert.equal(ref.economy.policy[6][0],false)
const m=simulate(t)[6]
assert.equal(m.busy.length,1)
assert(m.output.parts&&m.needs.timber)
t.region.sea.levels[3]=0
assert(simulate(t)[6].freight<m.freight)
assert(act(t,6,'policy-4'))
assert.equal(balance(t,6),-3)
const kit={row:(a,b)=>a+b,btn:(a,b)=>b,money:String,address:(d,i)=>d+'/'+i,choose:()=>''}
for(const d of districts)for(const view of ['overview','opportunities','opportunities-quick','opportunities-firm-13-4','businesses','businesses-space','policies']){
 const h=localPanel(t,d,coords,view,-1,kit)
 assert(!/undefined|NaN/.test(h),h)
}
const a=restore(city())
act(a,0,'policy-0')
advance(a,9);assert.equal(a.lots.flatMap(tenantList).length,0)
assert(choices(simulate(a)[0],sectors[9]).length===0)
assert.equal(act(a,0,'bid-9-0-0-0'),undefined)
assert(act(a,0,'policy-1'))
assert.equal(balance(a,0),-3)
assert.equal(act(a,0,'relief-999'),undefined)
const m2=simulate(t)[6]
assert(Number.isFinite(accounts(m2,m2.busy[0]).revenue))
const malformed=city()
malformed.lots[0].tenants=[{uid:8,k:700,staff:[]}]
assert.equal(restore(malformed).lots[0].tenants,undefined)
console.log('Commercial fit-outs, founders, employment, competitor bids, policies, freight, energy, rent pressure, UI and save round trips passed')

// A poor bid loses to a better address without charging the losing town.
const contest=city()
contest.region.plots[2]=[store(9,165,82)]
contest.region.plots[4]=[store(9,-20,14)]
restore(contest)
assert.match(act(contest,2,'bid-9-0-0-0'),/Stillwater/)
assert.equal(contest.cash,2000)
assert.equal(contest.region.plots[4][0].tenants[0].k,9)
assert(!act(contest,2,'bid-9-0-0-0'))

// A remote shop closes after six losses. Its grant cannot be claimed twice.
const weak=city()
weak.region.plots[2]=[store(0,168,86)]
restore(weak)
act(weak,2,'policy-0')
assert(invite(weak,2,0,1))
advance(weak,4)
const weakShop=weak.region.plots[2][0]
assert.equal(weakShop.tenants[0].bad,4)
assert.match(signs(weakShop)[0],/FINAL DAYS/)
const rescue=clone(weak)
assert(act(rescue,2,'relief-'+weakShop.tenants[0].uid))
assert(!act(rescue,2,'relief-'+weakShop.tenants[0].uid))
advance(rescue,2)
assert.equal(rescue.region.plots[2][0].tenants[0].relief,4)
advance(weak,2)
assert.equal(tenantList(weakShop).length,0)
assert.match(signs(weakShop)[0],/CLOSED/)
const street=city()
street.region.plots[2]=[store(0,20,12)]
restore(street)
assert(invite(street,2,0,0))
street.region.railWork[2]=30 // civic days: foundations and piers
advance(street)
const cafe=street.region.plots[2][0].tenants[0]
assert.equal(cafe.loss,40)
street.region.lines=[{id:2,slot:0,path:[[0,-90],[0,90]],stops:[0,90,180],start:0}]
advance(street)
assert.equal(cafe.loss,15)
street.region.railWork[2]=null
advance(street)
assert.equal(cafe.loss,0)
street.region.rail[2]=true
street.region.age[2]=365
advance(street)
assert.equal(cafe.loss,-12)
for(const city of [street,clone(street)]){
 const saved=city.region.plots[2][0].tenants[0]
 assert.equal(saved.loss,-12)
 assert.equal(saved.lost,cafe.lost)
 const html=localPanel(city,2,coords,'businesses',-1,kit)
 assert.match(html,/Station footfall \+12%/)
 assert.doesNotMatch(html,/Rail works −-/)
}
const multiple=city()
multiple.lots[0].layout=3
restore(multiple)
assert(act(multiple,0,'bid-0-0-0-6'))
assert(act(multiple,0,'bid-6-0-1-6'))
advance(multiple,3)
assert.equal(tenantList(clone(multiple).lots[0]).length,2)
assert.equal(signs(multiple.lots[0]).length,4)
assert.equal(balance(multiple,0),tenantList(multiple.lots[0]).reduce((n,v)=>n+v.rent,-2))
console.log('Losing bids, sustained losses, closure, rescue, rail disruption and split public leases passed')

// Isolate outfitters in Alderton. A strong summer site score alone used
// to bring the same two stores back after every off-season collapse.
const winter=restore(city())
winter.economy.wait[0].fill(999)
winter.economy.wait[0][10]=0
const ideas=s=>{const towns=simulate(s);return founders(towns[0],towns)}
const applicant=ideas(winter)[0].p.id
advance(winter,35)
assert.equal(winter.lots.flatMap(tenantList).length,2)
advance(winter,6)
assert.equal(winter.lots.flatMap(tenantList).length,0)
assert.equal(winter.economy.wait[0][10],winter.housing.cycle+24)
const cooled=clone(winter)
advance(cooled,23)
assert.equal(ideas(cooled).length,0)
assert(!act(cooled,0,'start-10-0-0-'+applicant+'-2'))
advance(cooled)
assert.equal(ideas(cooled)[0].k,10)
advance(cooled,96)
assert.equal(cooled.economy.serial,winter.economy.serial)
assert(act(cooled,0,'start-10-0-0-'+ideas(cooled)[0].p.id+'-2'))
// The expansion path must respect the same wait, then allow a sound lease.
const branch=restore(city())
assert(act(branch,0,'start-6-1-0-'+anika+'-1'))
branch.economy.wait[0].fill(999)
branch.economy.wait[0][6]=24
advance(branch,23)
assert.equal(branch.lots.flatMap(tenantList).length,1)
advance(branch)
assert(branch.lots.flatMap(tenantList).some(b=>b.branch))
// Foxglove's vacant homes and current skilled residents can briefly
// support a gallery. A standing training program makes the retry viable.
const town=city()
town.region.plots[3]=[{...store(0),cover:true,w:15,d:15},{...preset(1),h:6,w:15,d:12,x:65,z:16}]
restore(town)
town.region.plots[3][1].protected=true
town.housing.areas[3].sites[1].leases.splice(-4)
town.economy.wait[3].fill(999)
town.economy.wait[3][3]=1
const galleryTenants=()=>tenantList(town.region.plots[3][0])
advance(town)
assert.equal(galleryTenants().length,0,'A temporary housing bonus triggered a repeat lease')
town.economy.policy[3][2]=true
advance(town,4)
assert.equal(galleryTenants()[0].k,3)
advance(town,20)
assert.equal(galleryTenants()[0].bad,0)

// A November coho run supports the first lease in Foxglove. After the
// June closure, another strong November alone cannot sustain a retry.
const fishTown=city()
fishTown.region.plots[3]=[store(11)]
restore(fishTown)
fishTown.economy.wait[3].fill(999)
fishTown.economy.wait[3][2]=0
const kitchens=()=>fishTown.region.plots[3].flatMap(tenantList)
advance(fishTown)
assert.equal(kitchens()[0].name,'Juniper Kitchen')
fishTown.day=210
advance(fishTown,10)
assert.equal(kitchens().length,0)
assert.ok(fishTown.economy.wait[3][2]>fishTown.housing.cycle)
fishTown.day=365
advance(fishTown,24)
assert.ok(fishTown.housing.cycle>fishTown.economy.wait[3][2])
assert.ok(simulate(fishTown)[3].supply.catch>0)
assert.equal(kitchens().length,0,'Seasonal catch triggered a repeat lease')

// Foxglove's gallery can turn a profit with two illustrators in town.
// After a closure, a brief return of those skills alone must not restart it.
const gallery=city()
gallery.region.plots[3]=[{...preset(1),x:173,z:77,w:16,d:17,h:3}]
restore(gallery)
gallery.economy.wait[3].fill(999)
gallery.economy.wait[3][3]=0
const artists=simulate(gallery)[3].pool
for(const p of artists)p.job='Cook'
const tenant=()=>tenantList(gallery.region.plots[3][0])[0]
advance(gallery)
assert.equal(tenant().k,3)
advance(gallery,6)
assert.equal(tenant(),undefined)
artists[0].job=artists[1].job='Illustrator'
advance(gallery,32)
assert.ok(gallery.housing.cycle>gallery.economy.wait[3][3])
assert.equal(tenant(),undefined,'Transient skills triggered a repeat lease')
// A trade school supplies lasting training even if both artists leave.
assert(act(gallery,3,'policy-2'))
artists[0].job=artists[1].job='Cook'
advance(gallery,12)
assert.equal(tenant().k,3)
assert.equal(tenant().bad,0)

// A new processor's own output used to saturate the market and undo
// the profits predicted from the pre-opening supply in Bellhaven.
const mixed=city()
for(const d of districts.slice(1)){
 mixed.region.plots[d]=Array.from({length:20},(_,i)=>store(i%12,-66+i%5*28,-32+Math.floor(i/5)*28))
}
restore(mixed)
const processors=new Set()
for(let i=0;i<240;i++){
 mixed.day++
 advance(mixed)
 for(const b of mixed.region.plots[6].flatMap(tenantList))if(b.k===11)processors.add(b.uid)
}
assert(processors.size>0&&processors.size<=4)
console.log('Town-sector cooldown, recovery, expansion and seasonal repeat failures passed')

// Midnight budgets must still see daytime cruise demand and grid load.
const port=restore(city())
port.minute=0
port.region.industry.plant=true
port.sound={view:5}
const empty=simulate(port)
port.sound.view=2
const calling=simulate(port)
assert.equal(powerReport(port).shore,0)
assert.equal(powerReport(port,true).shore,3)
assert.ok(calling[0].visitors>empty[0].visitors)
assert.ok(calling[6].visitors>empty[6].visitors)
assert.equal(calling[7].visitors,empty[7].visitors)
console.log('Daily cruise demand, shore power and Spruce Narrows restrictions passed')

// One pool of purchases per visit, including at a bookseller. Closing the
// accounts after midnight must use yesterday's manifest.
const shops=restore(city())
shops.lots[0].tenants=[{k:1,name:'Harbor Books',jobs:5,staff:[]}]
shops.lots[1].tenants=[{k:2,name:'Harbor Grill',jobs:5,staff:[]}]
shops.lots[2].tenants=[{k:6,name:'Bread',opening:1,jobs:5,staff:[]}]
shops.sound={view:0}
const shipDay=(Date.UTC(2043,6,12)-Date.UTC(2042,10,13))/86400000
shops.day=shipDay+1
const quiet=simulate(shops)[0],visit=markets(shops,coords,shipDay)[0]
assert.equal(quiet.busy[0].excursionCustomers,undefined)
assert.equal(visit.busy.length,2)
assert.equal(visit.busy.reduce((n,u)=>n+u.excursionCustomers,0),864)
assert.equal(visit.busy.reduce((n,u)=>n+u.excursionSales,0),8)
assert.ok(accounts(visit,visit.busy[0]).revenue>accounts(quiet,quiet.busy[0]).revenue)
assert.equal(visit.units[2].excursionCustomers,undefined)
console.log('Ship-day customers, finite local sales and midnight attribution passed')

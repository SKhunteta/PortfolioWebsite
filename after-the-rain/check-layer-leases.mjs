import assert from 'node:assert/strict'
import {newLayer,syncLayers,cutRange} from '../public/after-the-rain/layers.js'
import {groundPreset} from '../public/after-the-rain/layerGround.js'
import {layerArea} from '../public/after-the-rain/layerTransform.js'
import {makePlan,floorArea,validPlan} from '../public/after-the-rain/architecture.js'
import {frontage,upper,spaces,fitCost,officeArea,storefront,signs,reconcile,tenantList} from '../public/after-the-rain/premises.js'
import {invite,tenantFirm,commercePanel,trade} from '../public/after-the-rain/commerce.js'
import {fittings} from '../public/after-the-rain/economyPanel.js'
import {initEconomy,markets,settle,openingTenant} from '../public/after-the-rain/economy.js'
import {initHousing,capacity,hearing,handover} from '../public/after-the-rain/housing.js'
import {initPeople} from '../public/after-the-rain/people.js'
import {newRegion,normalizeRegion} from '../public/after-the-rain/region.js'
import {preset,restore} from '../public/after-the-rain/plots.js'

const coords=Array.from({length:24},(_,i)=>({x:i*8-50,z:0,angle:0,name:'Block '+i}))
const city=()=>({day:0,minute:650,transit:0,trust:70,weather:0,region:newRegion(),lots:coords.map(()=>({...preset(1),h:5,set:0})),jobs:[],cash:2000})
const load=s=>{
 normalizeRegion(s)
 initHousing(s,coords,1750)
 initPeople(s,coords)
 initEconomy(s)
 return s
}
const reload=s=>load(JSON.parse(JSON.stringify(s)))
const design=(...kinds)=>({...preset(1),w:12,d:12,h:kinds.length,plan:syncLayers({
 layers:kinds.map(kind=>({...newLayer(1),kind})),trim:'#ffeedd',ground:groundPreset('passage')
})})
const firm=(k,uid)=>({k,uid,name:'Firm '+uid,jobs:2,staff:[]})
const p=design('rooms','deck','shops','bridge','greenhouse','cottages','rooms','canopy')
p.offices=6
p.plan.layers[5].angle=22
const cottageArea=layerArea(p,p.plan.layers[5])
assert.ok(validPlan(p.plan,p.h,false,p))
assert.equal(floorArea(p),5*144+cottageArea)
assert.equal(capacity(p,0),3)
assert.equal(officeArea(p),144+Math.round(cottageArea))
assert.equal(fitCost(p),70)
assert.deepEqual(spaces(p).map(u=>[u.j,u.area]),[[0,64],[1,144],[6,Math.round(cottageArea)]])
const describe=p=>fittings(p,'',(_,s)=>s,()=>'')
assert.match(describe(p),/2 of 3 room or cottage floors for offices · 1 for housing/)
const choices=fittings(p,'',(_,s)=>s,(id,values)=>id==='offices'?values.map((v,i)=>i+' '+v).filter(Boolean).join(', '):'')
assert.match(choices,/0 None, 1 Through floor 1, 6 Through floor 6, 7 Through floor 7/)
assert.equal(fitCost({...p,offices:5}),35)
const s=city()
s.lots[0]={...p,tenants:[firm(0,1),firm(7,2),firm(8,3),firm(8,4),firm(8,5),firm(8,6),firm(20,7)]}
load(s)
const lot=s.lots[0]
assert.deepEqual(tenantList(lot).map(b=>b.uid),[1,2,7])
assert.deepEqual(markets(s,coords)[0].units.filter(u=>u.i===0).map(u=>u.j),[0,1,6])
assert.deepEqual(tenantList(reload(s).lots[0]),tenantList(lot))

// A leased upper floor must not pose as the ground-floor business or
// stop a new street tenant from moving in before the next budget.
const mixed=reload(s),block=mixed.lots[0]
delete block.tenants[0]
assert.equal(tenantFirm(block,0),null)
assert.ok(invite(mixed,0,0,0))
assert.equal(tenantFirm(block,0).name,'Spruce Coffee')
assert.ok(!signs(block).includes('FOR LEASE'))
assert.equal(trade([block],coords,0,[],mixed.region).branches.length,3)
const pending=reload(mixed)
assert.equal(pending.lots[0].business,1)
settle(pending,coords)
assert.equal(pending.lots[0].tenants[0].name,'Spruce Coffee')
assert.equal(pending.lots[0].tenants[6].uid,7)

// Deleting a street shop must release the entire office reservation before
// pricing or the housing hearing. Re-opening the editor cannot revive it.
const plaza=structuredClone(lot)
plaza.plan.ground=groundPreset('plaza')
plaza.layout=3
assert.equal(upper(plaza),0)
assert.equal(frontage(plaza,0),false)
assert.equal(storefront(plaza),null)
assert.deepEqual(signs(plaza),[])
assert.deepEqual(spaces(plaza),[])
assert.equal(fitCost(plaza),0)
assert.equal(capacity(plaza,0),Math.round((288+cottageArea)/56))
assert.match(describe(plaza),/Paint shop bays/)
assert.equal(hearing(s,0,0,plaza).n,capacity(plaza,0))
const reopened=reload({...s,lots:[plaza,...s.lots.slice(1)]}).lots[0]
assert.equal(reopened.offices,undefined)
assert.equal(reopened.layout,undefined)
assert.equal(reopened.tenants,undefined)
assert.equal(capacity(reopened,0),capacity(plaza,0))
reconcile(plaza,lot,0)
assert.equal(plaza.offices,undefined)
assert.equal(plaza.layout,undefined)
assert.equal(plaza.tenants,undefined)
assert.equal(tenantList(lot).length,3)
const parked={...lot,garage:1,plan:{...lot.plan,ground:groundPreset('market')}}
assert.equal(upper(parked),0)
assert.equal(fitCost(parked),0)

// A removed floor cannot carry an office or be charged for office work.
// Keep the remaining tenant at its physical level, even across a save.
const edited=structuredClone(lot)
edited.plan.layers[0].kind='deck'
reconcile(edited,lot,0)
assert.equal(fitCost(edited),35)
assert.deepEqual(tenantList(edited).map(b=>b.uid),[1,7])
cutRange(edited.plan,6,6,1,35)
reconcile(edited,lot,0)
assert.deepEqual(tenantList(edited).map(b=>b.uid),[1])
s.lots[0]=plaza
handover(s,coords,1750,0,0,'Plaza')
const before=s.housing.areas[0].sites[0].leases.length
assert.ok(before>0)
s.lots[0]=design('canopy')
assert.equal(hearing(s,0,0,s.lots[0]).lost,before)
handover(s,coords,1750,0,0,'Canopy')
assert.equal(s.housing.queue.length,before)
const saved=reload(s)
assert.equal(saved.housing.areas[0].sites[0].leases.length,0)
assert.equal(saved.housing.queue.length,before)

// A 32 m² market fits a café but cannot receive a brewery grant, even
// between invitation and the first budget tick or after a save round trip.
const small=design('rooms')
small.plan.ground=groundPreset('market')
s.lots[0]=small
assert.equal(openingTenant({...small,layout:9},lot,0),null)
assert.equal(invite(s,0,0,5),false)
assert.equal(s.cash,2000)
const kit={row:()=>'',btn:key=>key,money:String,address:(_,i)=>'Site '+i}
assert.doesNotMatch(commercePanel(s,0,coords,[],5,kit),/invite-0\b/)
assert.ok(invite(s,0,0,0))
assert.equal(reload(s).lots[0].business,1)
const tiny=structuredClone(small)
tiny.plan.ground=groundPreset('plaza')
tiny.plan.ground[0]=2
assert.equal(tenantFirm(tiny,0),null)
reconcile(tiny,small,0)
assert.equal(tiny.business,undefined)
assert.deepEqual(signs(tiny),['FOR LEASE'])
s.lots[0]={...tiny,business:1}
assert.equal(reload(s).lots[0].business,undefined)
settle(s,coords)
assert.equal(s.lots[0].business,undefined)
assert.equal(tenantList(s.lots[0]).length,0)

// Classic plans retain the old capacity convention and office pricing.
const legacy={...preset(1),h:4,offices:2}
legacy.plan=makePlan(legacy)
assert.equal(capacity(legacy,0),Math.round(legacy.w*legacy.d/56))
assert.equal(fitCost(legacy),70)
assert.deepEqual(restore([legacy]),[legacy])
console.log('Mixed floor leases, shop area, office charges, housing handover and old saves passed')

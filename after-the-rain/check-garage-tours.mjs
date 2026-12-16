import assert from 'node:assert/strict'
import {garageLevels,garageRoom,parkedBays} from '../public/after-the-rain/garageTour.js'
import {loadGame} from './headless-game.mjs'

const deck={style:6,deck:true},apartment={style:2,garage:2,extraBays:5}
const numbers=p=>garageLevels(p).map(l=>[l.first,l.count])
assert.deepEqual(numbers({style:6}),[])
assert.deepEqual(numbers({style:0,garage:1}),[[1,4]])
assert.deepEqual(numbers(apartment),[[1,4],[5,4],[9,4],[13,1]])
assert.deepEqual(numbers(deck),[[1,6],[7,6],[13,6],[19,6]])
const car={id:5,model:0,site:2,bay:1},visitor={id:6,site:7,bay:5}
const flow={parked:[car,visitor],visitors:new Map([[6,{site:2,bay:19}]])}
const parked=parkedBays(flow,2)
assert.deepEqual([...parked.keys()],[1,19])
assert.equal(parkedBays(flow,7).size,0)
for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2]){
 const site={x:44,z:-12,a,base:.08}
 const room=garageRoom(garageLevels(deck)[0],0,parked,site)
 assert.equal(room.cars[0].car,car)
 const [x,z]=room.world(-20/3,1),pos={x,z}
 for(let j=0;j<55;j++)room.step(pos,-.1*Math.sin(a),-.1*Math.cos(a))
 assert.ok(Math.hypot(pos.x-room.cars[0].x,pos.z-room.cars[0].z)>2)
 const roof=garageRoom(garageLevels(deck)[3],3,parked,site)
 assert.equal(roof.cars[0].car,visitor)
 assert.ok(roof.roof&&Math.abs(roof.y-9.23)<1e-9)
}

const query=document.querySelector,panel=query('#panel'),flat=query('#flat')
document.querySelector=k=>k==='#buildingName'?null:k==='#panel'?panel:k==='#flat'?flat:query(k)
let input
document.addEventListener=(event,fn)=>{if(event==='input')input=fn}
const g=await loadGame(`
 export {state,action,viewing,editor,draft,moveActors,moving,actors,pos,panel,simulate,survey,coords,nearGarage,siteX}
`)
const change=(id,value)=>input({target:{id,value:String(value)}})
const s=g.state,start=g.pos.clone(),cash=s.cash
g.action('cars')
assert.match(panel.innerHTML,/North Basin deck/)
g.action('visitGarage--1')
assert.match(flat.innerHTML,/North Basin deck/)
const found=[]
for(let n=0;n<5;n++){
 change('garageLevel',n)
 g.moveActors(.05)
 const ids=g.moving.filter(([mesh])=>g.actors.cars.includes(mesh)).map(o=>o[5])
 assert.deepEqual(ids,g.viewing.room.cars.map(v=>v.car.id))
 found.push(...ids)
}
assert.ok(found.length&&new Set(found).size===found.length)
g.action('flatBack')
assert.equal(g.panel,'cars')
assert.equal(g.pos.distanceTo(start),0)
g.editor(2)
change('parkingUse',4)
const draft=g.draft
g.action('walkGarage')
assert.ok(g.viewing.preview)
assert.equal(g.viewing.room.cars.length,0)
change('garageLevel',3)
assert.ok(g.viewing.room.roof)
g.action('flatBack')
assert.equal(g.draft,draft)
assert.equal(s.cash,cash)
g.action('submit')
g.simulate(8)
g.action('cars')
g.action('visitGarage-2')
assert.equal(g.viewing.preview,false)
const lot=s.lots[2],coord=g.coords[2],a=coord.angle
g.pos.set(g.siteX(coord,lot)+6.52*Math.cos(a)+7*Math.sin(a),1.6,coord.z+7*Math.cos(a)-6.52*Math.sin(a))
assert.equal(g.nearGarage({direction:{x:-Math.sin(a),y:0,z:-Math.cos(a)}}),2)
assert.equal(g.nearGarage({direction:{x:-Math.sin(a),y:1,z:-Math.cos(a)}}),-1)
g.action('flatBack')
g.editor(2)
change('style',1)
change('garage',2)
g.action('walkGarage')
change('garageLevel',1)
assert.match(flat.innerHTML,/B2/)
assert.ok(g.viewing.room.enclosed)
g.action('flatBack')
assert.equal(g.draft.garage,2)
g.action('resetDraft')
g.action('close')

g.action('economy')
assert.match(panel.innerHTML,/Next grant · \$280k/)
assert.match(panel.innerHTML,/Daily revenue/)
assert.match(panel.innerHTML,/Daily upkeep/)
assert.match(panel.innerHTML,/Daily earnings/)
const b=g.survey().budget
assert.equal(Math.round(Object.values(b.factors).reduce((sum,v)=>sum+v,0)),b.civic)
assert.ok(Math.abs(b.receipts-(b.landTax+b.shopsTax+b.local+b.foodIncome+b.power+b.civic+b.fares+b.fees+b.fuel.fees+b.curb.fees+b.salmon+b.fishFees+b.forest+b.coastTax))<1e-8)
assert.equal(b.income,b.receipts-(b.coastCare+b.forestCare+b.roadCare+b.curb.upkeep+b.sites+b.rail+b.ferries+b.highways+b.parking+b.garages+b.fuel.upkeep))
g.action('yard')
g.action('invest-yard')
g.simulate(1)
assert.equal(s.region.industry.job.automatic,true)
const beforeLaunch=s.cash
g.action('economy')
assert.doesNotMatch(panel.innerHTML,/contracts|booking fee/)
g.simulate(40)
assert.equal(s.cash,beforeLaunch+41)
assert.equal(s.region.industry.done,1)
g.action('close')
s.cash=6500
s.awards=Array(5).fill('done')
s.speed=0
g.action('economy')
assert.doesNotMatch(panel.innerHTML,/rebate|reserve limit/i)
assert.match(panel.innerHTML,/Clock paused/)
assert.doesNotMatch(panel.innerHTML,/Next grant/)
console.log('Garage floors, real and preview parking, collision, draft restoration and treasury guidance passed')

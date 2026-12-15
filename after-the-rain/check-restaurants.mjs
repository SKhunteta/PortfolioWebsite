import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {restaurants,restaurant,service,menusAt} from '../public/after-the-rain/restaurants.js'
import {markets,decide,initEconomy,settle} from '../public/after-the-rain/economy.js'
import {signs,readSpace,reconcile,businessFor} from '../public/after-the-rain/premises.js'
import {venueActors} from '../public/after-the-rain/venue.js'
import {inBookRoom} from '../public/after-the-rain/bookshop.js'
import {preset} from '../public/after-the-rain/plots.js'
import {roster} from '../public/after-the-rain/people.js'
import {kitchenShift,diningDay} from '../public/after-the-rain/dining.js'
import {itinerary} from '../public/after-the-rain/routines.js'

assert.equal(restaurants.length,67)
assert.equal(new Set(restaurants.map(q=>q.name)).size,67)
assert.equal(restaurants.filter(q=>q.format==='fast').length,14)
for(const r of restaurants){
 assert.equal(restaurant(r.id),r)
 assert.ok(r.menu&&r.hours&&r.name&&r.type&&r.grant>0)
 assert.match(r.id,/^[a-z]+$/)
 for(let j=0;j<r.jobs;j++){
  const {start,finish}=kitchenShift(r,j)
  assert.ok(start>14&&finish+13<1440&&finish>start&&finish-start<=480)
  assert.ok(service(r,start)&&service(r,finish-1))
 }
 assert.ok(service(r,r.start*60))
 assert.equal(!!service(r,r.end*60%1440),r.end===24)
 const b={k:2,cuisine:r.id,name:r.name,uid:1,jobs:100}
 const q={style:1,w:r.min,d:1}
 readSpace({tenants:[b]},q,0)
 assert.deepEqual(menusAt(q),[r])
 assert.equal(q.tenants[0].jobs,r.jobs)
 const next={...q}
 reconcile(next,q,0)
 assert.deepEqual(menusAt(next),[r])
 const smaller={...q,w:r.min-1}
 reconcile(smaller,q,0)
 assert.deepEqual(menusAt(smaller),[])
}
for(const id of ['diner','rail','drive'])for(let minute=0;minute<1440;minute++)assert.ok(service(restaurant(id),minute))
assert.deepEqual([17,23,0,2,3,12].map(h=>!!service(restaurant('ramen'),h*60)),[true,true,true,true,false,false])
assert.equal(businessFor({k:2,cuisine:'unknown'}).name,'Juniper Kitchen')
assert.equal(businessFor({k:0,cuisine:'thai'}).name,'Spruce Coffee')

const query=document.querySelector,panel=query('#panel')
document.querySelector=k=>k==='#buildingName'?null:k==='#panel'?panel:query(k)
const game=await loadGame(`
 export {state,coords,actors,action,venueRooms,bookRooms,build,pos}
 export function visit(d){town=d;build()}
 export function frame(id,minute){
  state.minute=minute
  escort={id,snap:true}
  residentCamera(.016)
  moveActors(0)
  escort=null
  return {neighbors,props:moving.map(([mesh])=>mesh),camera:pos.clone()}
 }
`)
const {state:s,coords,action,actors}=game
const lot=s.lots[0]
Object.assign(lot,{layout:11,vacancy:1,tenants:[]})
game.build()
action('dining')
assert.match(panel.innerHTML,/Fast food/)
for(const r of restaurants){
 action('eco-opportunities-dining-'+r.id)
 assert.ok(panel.innerHTML.includes(r.menu))
 assert.ok(panel.innerHTML.includes('eco-kitchen-'+r.id+'-0-0'))
}
action('eco-lease-0-2')
assert.match(panel.innerHTML,/eco-lease-0-2-dining/)
action('eco-lease-0-2-dining')
action('eco-lease-0-2-dining-thai')
assert.deepEqual(panel.innerHTML.match(/eco-kitchen-[\w-]+/g),['eco-kitchen-thai-0-2'])
const cash=s.cash
action('eco-kitchen-thai-0-2')
assert.equal(s.cash,cash-74)
assert.match(panel.innerHTML,/Lime Leaf/)
assert.match(panel.innerHTML,/Today’s shifts & guests/)
assert.ok(lot.tenants[2].staff.length>0)
assert.equal(lot.tenants[2].revenue,0)
assert.deepEqual(signs(lot),['FOR LEASE','FOR LEASE','Lime Leaf'])
const act=(id,i=0,j=0,d=0)=>decide(s,coords,d,'kitchen-'+id+'-'+i+'-'+j)
assert(!act('diner',0,2))
assert(!act('missing'))
assert.equal(s.cash,cash-74)
s.cash=35
assert(!act('drive'))
s.cash=cash-74
lot.protected=true
assert(!act('drive'))
lot.protected=false
const draw=minute=>{
 const v=game.venueRooms.find(v=>v.id===0),items=[]
 venueActors(v,minute,0,15,{x:v.room.x,y:1.67,z:v.room.z},actors,(obj,...pose)=>{
  assert(obj?.n&&pose.every(Number.isFinite))
  items.push(obj)
 },false)
 return items
}
assert.equal(draw(120).length,0)
assert.ok(draw(720).includes(actors.meals.plate))
const count=()=>markets(s,coords)[0].busy.filter(u=>u.i===0).map(u=>u.customers)
const [before]=count()
assert.ok(before>0)
assert(act('drive')&&act('ethiopian',0,1))
game.build()
const diners=count()
assert.equal(diners.reduce((a,b)=>a+b),before)
assert.ok(Math.max(...diners)-Math.min(...diners)<=1)
assert.ok(draw(120).includes(actors.meals.bag))
action('dineIn-0')
assert(inBookRoom(game.venueRooms.find(v=>v.id===0).room,game.pos))
action('menus-0')
for(const name of signs(lot))assert.ok(panel.innerHTML.includes(name))
const crew=lot.tenants[0].staff,room=game.venueRooms.find(v=>v.id===0).room
assert.ok(crew.length>=3)
for(const [n,id] of crew.entries()){
 const {start,finish}=kitchenShift(restaurant('drive'),n)
 const day=itinerary(s,roster(s).get(id),coords)
 assert.ok(day.every((a,j)=>!j||a.t>day[j-1].t))
 assert.ok(day.find(a=>a.task==='serve'&&a.t===start))
 assert.ok(day.some(a=>a.label==='Meal break'))
 assert.ok(day.some(a=>a.t===finish))
 const frame=game.frame(id,start+1)
 assert.ok(frame.props.includes(actors.work.serve))
 assert.ok(inBookRoom(room,frame.camera))
 assert.equal(frame.neighbors.filter(q=>q.id===id&&q.room).length,1)
}
const visits=diningDay(s,0).bySite.get(0)
assert.deepEqual(new Set(visits.map(v=>v.meal)),new Set(['Lunch','Dinner','Late bite']))
for(const {id,time,b,chair} of visits){
 assert.ok(panel.innerHTML.includes('ps-'+id+'"'))
 const day=itinerary(s,roster(s).get(id),coords)
 assert.ok(day.every((a,j)=>!j||a.t>day[j-1].t))
 assert.ok(day.some(a=>a.seat?.chair===chair&&a.t===time&&a.to.label===b.name))
 const frame=game.frame(id,time+1)
 assert.ok(frame.props.includes(actors.work.lunch))
 assert.ok(inBookRoom(room,frame.camera))
 assert.equal(frame.neighbors.filter(q=>q.id===id&&q.chair===chair).length,1)
 assert.ok(frame.neighbors.some(q=>q.counter&&q.chair==null))
}
s.housing.cycle++
settle(s,coords)
for(const b of lot.tenants){
 assert.ok(b.jobs>0&&b.jobs<=restaurant(b.cuisine).jobs&&b.revenue>0)
 for(const id of b.staff){
  const schedule=itinerary(s,roster(s).get(id),coords)
  for(const step of schedule)if(step.task==='serve'&&step.site===0)assert.ok(service(restaurant(b.cuisine),step.t))
 }
}
const stall={...preset(8),x:95,z:60,r:1,w:8,d:8,layout:3,vacancy:1}
s.region.plots[3]=[stall]
assert(!act('diner',0,2,3))
assert(act('vadapav',0,2,3))
const saved=JSON.parse(JSON.stringify(s))
initEconomy(saved)
assert.deepEqual(menusAt(saved.lots[0]).map(q=>q.id),['drive','ethiopian','thai'])
assert.deepEqual(menusAt(saved.region.plots[3][0]),[restaurant('vadapav')])
game.visit(3)
assert.ok(draw(600).includes(actors.meals.tray))
// An existing bookshop or bar keeps its room when a neighboring stall opens.
stall.tenants[0]={uid:999,k:1,name:'Books',opening:0,staff:[]}
game.build()
assert.ok(game.bookRooms.find(v=>v.id===0).menus.some(q=>q.id==='vadapav'))
action('menus-0')
action('dineIn-0')
assert(inBookRoom(game.bookRooms.find(v=>v.id===0).room,game.pos))
stall.tenants[0]={uid:999,k:28,name:'Bar',opening:0,staff:[]}
game.build()
assert.ok(game.venueRooms.find(v=>v.id===0).bar)
assert.ok(draw(30).length>0)
assert.ok(draw(600).includes(actors.meals.tray))
console.log('67 restaurant menus, direct leases, hours, food hall traffic, shifts, visits, regional counters and save round trips passed')

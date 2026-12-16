import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {portsNorth,routesNorth,northName,nextNorth,nowNorth,northDay,northFreight,restoreNorth,serviceDays} from '../public/after-the-rain/northernRoutes.js'
import {villages,northernSites} from '../public/after-the-rain/northernScene.js'
import {northernPanel} from '../public/after-the-rain/northernPanel.js'
import {northernChart} from '../public/after-the-rain/northernChart.js'
import {surveyForest} from '../public/after-the-rain/longwater.js'
import {dateOf} from '../public/after-the-rain/calendar.js'
import {mapBoards} from '../public/after-the-rain/mapBoards.js'
import {ports} from '../public/after-the-rain/passage.js'
import {encodeCity} from '../public/after-the-rain/save.js'

const g=await loadGame(`
 export {action,state,pos,moveActors,blocked,btn,row,parseCity,restoreCity,validCity,northRun,status,watchCameraBow,visitDock,message,marineAction,roadTrip,currentTown}
 export function start(id=5){town=state.location=id;build()}
 export function checkActors(){
  for(const [model,x,y,z,angle] of moving){
   if(!model?.n||![x,y,z,angle].every(Number.isFinite))throw Error('Invalid model or transform')
  }
 }
`)
// The headless fixture supplies nodes even for optional, hidden controls.
const select=document.querySelector
document.querySelector=q=>['#buildingName','#leaseInfo'].includes(q)?null:select(q)
const s=g.state
const cases=mapBoards(()=>0,()=>{})
const ray=(x,z,dx,dz)=>({origin:{x,y:1.67,z},direction:{x:dx,y:0,z:dz}})
for(const [id,port] of Object.entries(ports))for(let bays=2;bays<=5;bays++){
 const x=port.hall-(bays-1)*1.68,z=port.berth[1]
 assert.equal(cases.hitHall(port,bays,ray(x,z,0,-1)),id==='5'?'longwater':'sound')
 assert.equal(cases.hitHall(port,bays,ray(x,z,0,1)),undefined)
 assert.equal(cases.hitHall(port,bays,ray(x,z+12,0,-1)),undefined)
}
assert.equal(cases.hit({at:5},ray(45,-154,1,0)),'longwater')
assert.equal(cases.hit({trip:{}},ray(-4,4,0,1)),'sound')
for(const at of [8,9,10]){
 assert.equal(cases.hit({at},ray(-79,0,0,-1)),'longwater')
 assert.equal(cases.hit({at},ray([14,24,3][at-8],-130,1,0)),'sound')
}
const chart=northernChart(5)
for(const {id,x,z,name,pop} of portsNorth){
 assert.ok(surveyForest().height(x,z)>0)
 assert.equal(villages[id].pop,pop)
 assert.equal(s.north.towns[id].count,pop)
 assert.ok(chart.includes(name))
 for(const [kind,counts] of [['church',[11,14,1]],['bar',[4,9,1]]])
  assert.equal(villages[id].sites.filter(q=>q.kind===kind).length,counts[id-8])
}
const locals=villages[10].locals
assert.equal(new Set(locals.map(p=>p.name)).size,113)
assert.equal(locals.filter(p=>p.job==='Student').length,11)
assert.equal(new Set(locals.map(p=>p.house)).size,50)
assert.equal(routesNorth.length,20)
assert.ok(chart.includes("Spruce Narrows"))
assert.equal(routesNorth.filter(r=>r.from===5&&r.to===10&&!r.sea).length,0)
for(const r of routesNorth){
 assert.ok(routesNorth.some(q=>q.from===r.to&&q.to===r.from&&q.sea===r.sea))
 for(let d=0;d<365;d++){
  const now=d*1440+1050
  const q=nextNorth(r,now),day=Math.floor(q.scheduled/1440)
  assert.ok(q.depart>=now&&q.depart-now<15*1440)
  assert.equal(q.arrive-q.depart,r.minutes)
  assert.ok(serviceDays(r,day).includes(dateOf(day).getUTCDay()))
 }
}
const old={day:0}
restoreNorth(old)
assert.equal(old.north.at,5)
const delivery=nextNorth(routesNorth[0],0).arrive
old.day=Math.floor(delivery/1440)
old.minute=delivery%1440-1
northFreight(old,0)
assert.equal(old.north.towns[8].freight,0)
old.minute++
northFreight(old,old.minute-1)
assert.equal(old.north.towns[8].last,delivery)
northFreight(old,old.minute-1)
assert.equal(old.north.towns[8].freight,1)
for(let i=1;i<366;i++){
 old.day=i;old.minute=1439;northDay(old);northFreight(old,0)
}
for(const p of Object.values(old.north.towns))assert.ok(p.missed&&p.freight)
function roundtrip(){
 const copy=g.parseCity(encodeCity(s))
 assert.ok(g.validCity(copy))
 g.restoreCity(copy)
 assert.deepEqual(copy.north,s.north)
}
g.start()
for(const id of [0,10,12,13,9,4,5,2,11,1,6,7,8,3]){
 const r=routesNorth[id],n=s.north
 assert.equal(n.at,r.from)
 const q=nextNorth(r,nowNorth(s))
 const ticket=northernPanel(s,5,'ticket',id,g.btn,g.row)
 assert.ok(ticket.includes('Wait & board'))
 g.action('north-'+(id===0?'cargo':'board')+id)
 assert.equal(n.trip.id,id)
 assert.equal(nowNorth(s),q.depart)
 g.northRun(.1);g.moveActors(.1);g.checkActors()
 if(id===0||id===12)roundtrip()
 g.action('north-arrive')
 assert.equal(s.log[0].s,'Arrived in '+northName(r.to)+(r.sea?' aboard M/V Fireweed.':' by air.'))
 assert.equal(n.at,r.to)
 assert.equal(n.trip,null)
 assert.equal(nowNorth(s),q.arrive)
 assert.ok(!g.blocked(g.pos.x,g.pos.z))
 assert.equal(g.currentTown(),r.to)
 if(n.at===5)continue
 g.marineAction({op:'sail',from:5,to:6})
 assert.equal(g.roadTrip,null)
 if(id===0){
  for(let i=0;i<3;i++)g.action('north-meet'+i)
  g.action('north-crew')
  g.action('north-help')
  assert.equal(n.towns[8].volunteers,2)
  roundtrip()
 }
 if([0,10,12].includes(id))for(const [i,p] of northernSites(n).entries()){
  g.action('north-visit'+i)
  assert.ok(!g.blocked(p.x,p.z),p.name)
  g.moveActors(.1);g.checkActors()
 }
}
assert.equal(s.north.at,5)
g.start(7)
g.visitDock()
for(const id of [14,15,16,17,18,19]){
 const r=routesNorth[id],n=s.north
 const ticket=northernPanel(s,s.location,'ticket',id,g.btn,g.row)
 assert.ok(ticket.includes('Spruce Narrows')&&ticket.includes('Kittiwake'))
 const next=nextNorth(r,nowNorth(s))
 g.action('north-watch'+id)
 assert.equal(n.at,r.from)
 assert.equal(n.trip.guided,true)
 g.northRun(.2);roundtrip()
 if(id===14){
  g.action('north-visit5')
  assert.ok(!n.trip.guided)
  assert.ok(g.pos.y<0)
  g.action('north-watch')
  assert.ok(n.trip.guided)
 }
 if(id===15||id===18){
  for(let i=0;i<1500&&n.trip;i++){
   g.northRun(.2)
   if(!n.trip)break
   g.watchCameraBow(.2);g.moveActors(.2);g.checkActors()
  }
  assert.ok(!n.trip)
  assert.equal(n.views,id===15?15:255)
 }else g.action('north-arrive')
 if(id===14)assert.equal(n.views,0,'Skipping should not award sightings')
 assert.equal(nowNorth(s),next.arrive)
 assert.equal(s.log[0].s,'Arrived in '+northName(r.to)+' aboard M/V Kittiwake.')
 assert.ok(g.message.textContent.startsWith('Welcome to '+northName(r.to)))
 assert.equal(s.location,r.to===7?7:5)
 assert.equal(n.at,r.to===7?5:r.to)
 assert.ok(!g.blocked(g.pos.x,g.pos.z))
 roundtrip()
}
console.log('Northern towns, 20 directional routes, all local stops, seasonal timetable, transfers, food and mid-crossing saves passed')

// Run with Node 20+ from any directory. Play the real game for five years with
// two rail extensions: months of works, daily draws, a pause when the treasury
// runs dry, then stations that keep growing their towns after opening.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {towns} from '../public/after-the-rain/region.js'
import {settlement} from '../public/after-the-rain/growth.js'
import {railDays,keepOpen} from '../public/after-the-rain/rail.js'

const assets=new URL('../public/after-the-rain/',import.meta.url)
const read=name=>readFile(new URL(name,assets))

// No canvas output or continuous animation in this test. Allow the one-shot
// loading callbacks to run, and use the game's normal software fallback.
const noop=()=>{}
const pixels=(w,h)=>({data:new Uint8ClampedArray(w*h*4)})
const ctx=new Proxy({
 createImageData:pixels,getImageData:(x,y,w,h)=>pixels(w,h),
 createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),
 measureText:()=>({width:40})
},{get:(obj,key)=>obj[key]??noop})
const element=()=>({
 setAttribute:noop,append:noop,querySelector:element,dataset:{},querySelectorAll:()=>[element(),element()],
 style:{setProperty:noop},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},
 addEventListener:noop,getContext:type=>type==='2d'?ctx:null
})
const storage=new Map()
Object.assign(globalThis,{
 window:globalThis,onkeydown:null,onkeyup:null,onblur:null,onresize:null,innerWidth:960,innerHeight:540,devicePixelRatio:1,
 addEventListener:noop,ImageData:class {},
 document:{getElementById:element,createElement:element,querySelector:element,querySelectorAll:()=>[],addEventListener:noop,body:element()},
 localStorage:{
  get length(){return storage.size},key:i=>[...storage.keys()][i],
  getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)
 },
 requestAnimationFrame:fn=>{if(fn.name!=='loop')queueMicrotask(fn)},
 fetch:async name=>new Response(await read(name))
})

// Keep the public game free of test hooks. Resolve relative imports for the
// in-memory module and expose the same functions the player uses.
const source=(await read('game.js')).toString().replaceAll("from './","from '"+assets)
const api='const __metrics=()=>metrics;export {__metrics,regionChange,state,restoreCity,parseCity,validCity,simulate,advanceDays,history,save,saveKey,saveStatus}'
const game=await import('data:text/javascript;base64,'+Buffer.from(source+'\n'+api+'\n//# sourceURL=game.js').toString('base64'))
const s=game.state,r=s.region
const years=5,days=365*years
const start=s.cash
// Alder Flats closes Main Street. Foxglove keeps it open. Stillwater and
// Port Ellis stay on the coach so the towns can be compared.
assert.match(game.regionChange('rail',2),/Full closure/)
assert.match(game.regionChange('railOpen',3),/Main Street stays open/)
assert.equal(s.cash,start-towns[2][5]-towns[3][5])
assert.ok(game.regionChange('rail',2).includes('already'))

const opened={},penalty={2:0,3:0},pauses=new Set(),resumed=new Set()
let held={2:0,3:0}
for(let day=1;day<=days;day++){
 game.advanceDays(1)
 for(const i of [2,3]){
  if(r.rail[i]&&opened[i]==null)opened[i]=day
  if(r.railHold[i]){pauses.add(i);held[i]++}
  else if(pauses.has(i)&&r.railWork[i]!=null)resumed.add(i)
 }
 const m=game.__metrics()
 if(r.railWork[2]!=null)penalty[2]=Math.max(penalty[2],m.railPenalty)
 if(r.railWork[3]!=null&&r.railWork[2]==null)penalty[3]=Math.max(penalty[3],m.railPenalty)
 assert.ok(s.cash>=0,'Treasury went negative on day '+day)
 if(day===60){
  // A save in the middle of construction keeps progress and any pause.
  assert.ok(game.save())
  const copy=game.parseCity(storage.get(game.saveKey))
  assert.ok(game.validCity(copy))
  game.restoreCity(copy)
  assert.deepEqual(copy.region.railWork,JSON.parse(JSON.stringify(r.railWork)))
  assert.deepEqual(copy.region.railHold,r.railHold)
  assert.deepEqual(copy.region.railMode,r.railMode)
 }
}
const history=s.log.map(e=>e.s).concat(s.timeline.years.flatMap(y=>[...y.projects,...y.moments]))
// Works take months, and keeping Main Street open takes longer.
assert.ok(opened[2]>=railDays[2],'Alder Flats opened after '+opened[2]+' days')
assert.ok(opened[3]>=Math.round(railDays[3]*keepOpen.time),'Foxglove opened after '+opened[3]+' days')
// An early-game treasury cannot carry two lines at once without pausing.
assert.ok(pauses.size>0,'Expected at least one paused line')
for(const i of pauses)assert.ok(resumed.has(i)||r.rail[i],'Line '+i+' never resumed')
// Full closure hurts satisfaction more than keeping Main Street open.
assert.ok(penalty[2]>0,'No disruption from full closure')
assert.ok(penalty[3]>0&&penalty[3]<penalty[2],'Main Street option should halve disruption ('+penalty[3]+' vs '+penalty[2]+')')
// Station towns keep growing after opening. Towns on the coach do not.
for(const i of [2,3]){
 assert.ok(r.rail[i])
 const t=settlement(r,i)
 assert.equal(t.stage,3)
 assert.ok(t.units>=16+8,'Station quarter in town '+i+' has only '+t.units+' homes')
 assert.ok(r.life[i].riders>0)
}
for(const i of [4,5]){assert.equal(r.rail[i],false);assert.equal(settlement(r,i).units,0)}
assert.ok(settlement(r,2).people>settlement(r,4).people)
assert.ok(history.some(t=>/Alder Flats · Station opens/.test(t)))
assert.ok(history.some(t=>/daily riders/.test(t)),'No ridership milestone recorded')
assert.ok(history.some(t=>/Rail works paused/.test(t)))
console.log(`Alder Flats opened on day ${opened[2]} · Foxglove on day ${opened[3]} · paused days ${held[2]}/${held[3]} · `+
 `riders ${r.life[2].riders}/${r.life[3].riders} · station homes ${settlement(r,2).units}/${settlement(r,3).units} · disruption −${penalty[2]} vs −${penalty[3]}`)

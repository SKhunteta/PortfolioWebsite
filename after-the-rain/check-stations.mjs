import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'
import {nameHTML,nameText,options,presets,standard,stationDesign} from '../public/after-the-rain/stationDesign.js'
import {railDuration} from '../public/after-the-rain/rail.js'
import {normalizeRegion,towns} from '../public/after-the-rain/region.js'

const old={region:{rail:[true,true,true]}}
normalizeRegion(old)
assert.deepEqual(old.region.stations,Array(6).fill(null))
assert.deepEqual(stationDesign({sub:23,paint:'red',board:'#00ff00;',trim:'#bad',extra:true}),standard)
for(const [key,list] of Object.entries(options)){
 for(const value of [-1,.5,list.length,'0',null])assert.deepEqual(stationDesign({[key]:value}),standard)
}
assert.equal(stationDesign({name:'🌲'.repeat(60)}).name,'🌲'.repeat(24))
for(const d of Object.values(presets))assert.deepEqual(stationDesign(d),d)

const game=await loadGame(`
 export {regionChange,state,restoreCity,parseCity,validCity,save,saveKey,previewStation,planFor}
 export function visit(i){town=i;build()}
 export function sceneState(){return [ptr,signMem,texId,seed,world.length,marks,Array.from(liveSigns)]}
 export function signNames(){return [...signs].filter(([,id])=>liveSigns.has(id)).map(([key])=>JSON.parse(key)[0])}
 export function place(){pos.set(-6.7,1.67,12);return localName()}
 export function travel(i){travelTo=i;return timetable()}
`)
const s=game.state,r=s.region
const funds=s.cash
for(const i of [-1,0,1,2.5,6,7])assert.match(game.regionChange('stationDesign',i,standard),/No regional/)
const canvas={width:320,height:180,getContext:()=>({putImageData(){}})}
const before=game.sceneState()
for(const d of Object.values(presets))for(let v=0;v<4;v++)game.previewStation(canvas,'Test',d,v,v%2)
assert.deepEqual(game.sceneState(),before,'Preview modified the current district or sign atlas')

for(const i of [2,3,4,5]){
 const title='Quay & Pine <'+i+'>'
 const design={...Object.values(presets)[i-1],name:nameHTML(title),sub:nameHTML('Sound & Sky'),type:0}
 game.regionChange('stationDesign',i,design)
 assert.deepEqual(r.stations[i],design)
 assert.equal(r.railWork[i],null)
}
assert.equal(s.cash,funds)
assert.deepEqual(r.stations.slice(0,2),[null,null])
assert.ok(game.save())
function reload(){
 const copy=game.parseCity(storage.get(game.saveKey))
 assert.ok(game.validCity(copy))
 game.restoreCity(copy)
 assert.deepEqual(copy.region.stations,r.stations)
}
reload()
s.cash=20000
for(const i of [2,3,4,5]){
 const label=r.stations[i].name,text=nameText(label)
 const price=s.cash
 game.regionChange(i%2?'railOpen':'rail',i)
 assert.equal(s.cash,price-towns[i][5])
 assert.equal(r.railWork[i],0)
 assert.ok(game.save())
 reload()
 r.railWork[i]=.6*railDuration(r,i)
 game.visit(i)
 assert.ok(game.signNames().includes(text),'Missing platform during construction')
 assert.ok(game.planFor(i).marks.some(m=>m.name==='Coach stop'))
 r.railWork[i]=null
 r.rail[i]=true
 game.visit(i)
 assert.ok(game.signNames().includes('Sound & Sky'))
 assert.ok(game.planFor(i).marks.some(m=>m.station&&m.name===text))
 assert.ok(game.place().includes(label))
 const cash=s.cash
 game.regionChange('stationDesign',i,{...r.stations[i],name:'New '+i})
 assert.ok(game.signNames().includes('New '+i))
 assert.ok(!game.signNames().includes(text))
 assert.equal(s.cash,cash)
 reload()
}
game.visit(0)
assert.ok(game.travel(4).includes('New 4'))
console.log('Station presets, preview isolation, funding, signs, maps, renovations and save restoration passed')

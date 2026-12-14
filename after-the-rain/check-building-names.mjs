import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'

const g=await loadGame(`
 export {state,editor,draft,editName,renameBuilding,closePanel,build,submit,simulate,
  startLot,plotAction,plotInput,sample,saveKey,parseCity,restoreCity}
 export function visit(id){town=id;build()}
 // Only read textures used by the actual mesh. Old signs can remain in the atlas.
 export function lettering(i,mesh=world.find(o=>(town?o.plot:o.site)===i)){
  const a=new Float32Array(mem,mesh.p,mesh.n*20),ids=new Set()
  for(let j=19;j<a.length;j+=20)ids.add(a[j])
  return [...signs].filter(([,id])=>ids.has(id)).map(([key])=>JSON.parse(key)[0]).sort()
 }
`)
const query=document.querySelector
document.querySelector=k=>k==='#buildingName'?null:query(k)
function rename(value){
 g.editName({value})
 g.renameBuilding()
}

const initial=g.lettering(0),cash=g.state.cash
g.editor(0)
rename(' Rain & Pine <Quay> ')
assert.equal(g.state.lots[0].customName,'Rain &amp; Pine &lt;Quay&gt;')
assert.ok(g.lettering(0).includes('Rain & Pine <Quay>'))
rename('Meridian & 雨')
g.closePanel()
g.build()
assert.ok(g.lettering(0).includes('Meridian & 雨'))
assert.ok(!g.lettering(0).includes('Rain & Pine <Quay>'))
g.editor(0)
rename('  ')
assert.deepEqual(g.lettering(0),initial)
assert.equal(g.state.cash,cash)
g.closePanel()

// Name a project during commissioning, then rename while under construction.
g.editor(2)
Object.assign(g.draft,{style:0,h:2,layout:1,trees:0})
g.editName({value:'Harbor Arcade'})
g.submit()
assert.ok(g.lettering(2).includes('Harbor Arcade'))
g.editor(2)
rename('Pier 2')
g.closePanel()
g.simulate(60)
assert.equal(g.state.lots[2].customName,'Pier 2')
assert.ok(g.lettering(2).includes('Pier 2'))
assert.ok(g.lettering(2).includes('FOR LEASE'))

// A new rotated house and its edit preview use the same sign as the street.
g.visit(2)
g.startLot({x:125,z:10})
g.plotInput('style',7)
g.plotAction('turn')
g.editName({value:'Windward'})
g.plotAction('apply')
assert.ok(g.lettering(0).includes('Windward'))
g.startLot(null,0)
rename('Kali & Alelo')
assert.ok(g.lettering(0,g.sample).includes('Kali & Alelo'))
g.closePanel()
assert.ok(g.lettering(0).includes('Kali & Alelo'))
const saved=g.parseCity(storage.get(g.saveKey))
g.restoreCity(saved)
assert.equal(saved.region.plots[2][0].customName,'Kali &amp; Alelo')
g.visit(0)
assert.ok(g.lettering(2).includes('Pier 2'))
console.log('Building signs passed for rename, reset, construction, vacancies, rotated homes, previews and saves')

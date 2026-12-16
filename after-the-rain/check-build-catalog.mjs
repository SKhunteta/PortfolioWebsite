import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {designPicker} from '../public/after-the-rain/buildCatalog.js'
import {designs,preset} from '../public/after-the-rain/plots.js'

const query=document.querySelector,panel=query('#panel')
document.querySelector=k=>k==='#panel'?panel:k==='#buildingName'?null:query(k)
const game=await loadGame(`
 export {styles,state,action,selected,draft,drawing,closePanel}
 export function visit(id){town=id;build()}
`)
for(const [regional,catalog] of [[false,game.styles],[true,designs]]){
 const school=regional?18:11
 const html=designPicker({style:school,plan:{}},regional,catalog)
 const ids=Array.from(html.matchAll(/<option value="(\d+)"/g),m=>Number(m[1]))
 assert.deepEqual(ids.sort((a,b)=>a-b),Array.from({length:catalog.length+1},(_,i)=>i))
 assert.match(html,/selected>Custom · Elementary school/)
 assert.equal((html.match(/<optgroup /g)||[]).length,4)
 assert.match(html,/<optgroup label="Civic buildings">.*?Elementary school/)
}
assert.doesNotMatch(designPicker({style:1,plan:{}},false,game.styles,true),/Public park/)
const menu=()=>{
 game.action('buildMenu')
 for(const id of ['grid','bikes','buses','community-0','green-4','green-5','category-3'])
  assert.ok(panel.innerHTML.includes('data-act="'+id+'"'),id)
}
menu()
const cash=game.state.cash
game.action('newBuilding')
assert.equal(game.draft.style,1)
assert.equal(game.state.lots[game.selected].style,6)
game.closePanel()
menu()
game.action('green-4')
assert.equal(game.draft.style,4)
assert.equal(game.state.lots[game.selected].style,6)
assert.equal(game.state.cash,cash)
assert.match(panel.innerHTML,/id="style"/)
game.closePanel()
menu()
game.action('property-2')
assert.equal(game.selected,2)
assert.equal(game.draft.style,game.state.lots[2].style)
game.closePanel()
game.state.region.plots[2]=[{...preset(18),x:94,z:76}]
game.visit(2)
menu()
assert.match(panel.innerHTML,/data-act="property-0"[^>]*>[^<]*Elementary school/)
game.action('property-0')
assert.equal(game.drawing.index,0)
assert.equal(game.drawing.p.style,18)
assert.match(panel.innerHTML,/id="lot-style"/)
game.closePanel()
menu()
game.action('green-5')
assert.equal(game.drawing.p.style,5)
assert.equal(game.drawing.index,-1)
assert.equal(game.state.cash,cash)
console.log('Build categories, stable design IDs, project editing and public space previews passed')

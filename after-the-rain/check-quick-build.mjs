import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'
import {buildingStarters,buildingSizes,quickDesign} from '../public/after-the-rain/quickBuild.js'
import {preset,restore} from '../public/after-the-rain/plots.js'
import {capacity} from '../public/after-the-rain/housing.js'

const query=document.querySelector,panel=query('#panel')
document.querySelector=k=>k==='#buildingName'?null:k==='#panel'?panel:query(k)
panel.querySelector=()=>null
const g=await loadGame(`
 export {state,action,draft,drawing,selected,quickBuild,closePanel,simulate,save,saveKey,parseCity,validCity,show,plotInput,issue,startLot,price,commissionIssue}
 export function visit(id){closePanel();town=id;build()}
`,{playerDefaults:true})

// Every shortcut produces a constructible city project and a reloadable save.
// Switching templates only edits the preview, even when the site is changed.
for(const type of Object.keys(buildingStarters))for(const size of buildingSizes.keys()){
 g.action('buildMenu');g.action('newBuilding')
 const before=structuredClone(g.state.lots),cash=g.state.cash
 assert.ok(g.quickBuild&&!g.quickBuild.advanced)
 assert.match(panel.innerHTML,/class="quickBuilder"/)
 assert.doesNotMatch(panel.innerHTML,/id="style"|id="designer"|Draw custom architecture/)
 g.action('buildingType-'+type);g.action('buildingSize-'+size)
 if(type==='house')assert.ok(g.draft.w>=11)
 const first=g.selected
 g.action('buildingSite')
 assert.notEqual(g.selected,first)
 assert.deepEqual(g.state.lots,before)
 assert.equal(g.state.cash,cash)
 assert.equal(capacity(g.draft,0)>0,type!=='offices')
 const selected=g.selected,design=structuredClone(g.draft)
 g.action('buildingDetails')
 assert.match(panel.innerHTML,/id="style"/)
 assert.match(panel.innerHTML,/Back to simple builder/)
 g.action('buildingDetails')
 assert.deepEqual(g.draft,design)
 assert.equal(g.quickBuild.custom,false)
 g.action('submit')
 assert.equal(g.state.jobs.length,1,type+' '+size)
 g.simulate(8)
 assert.equal(g.state.lots[selected].style,design.style)
 assert.equal(g.state.lots[selected].h,design.h)
 assert.ok(g.save())
 assert.ok(g.validCity(g.parseCity(storage.get(g.saveKey))),type+' '+size+' saved')
}

// Site identity and unavailable sites must not leak through the preview.
g.state.lots[2].customName='Original yard'
g.action('buildMenu');g.action('newBuilding')
assert.equal(g.draft.customName,'Original yard')
g.action('buildingSite')
assert.equal(g.draft.customName,g.state.lots[g.selected].customName)
g.draft.customName='Player choice'
g.action('buildingSite')
assert.equal(g.draft.customName,'Player choice')
g.state.speed=0
assert.match(g.commissionIssue(g.price()),/paused/)
g.action('submit')
assert.equal(g.state.jobs.length,0)
g.action('resumeDesk')
g.closePanel()
delete g.state.lots[2].customName

// The full editor can alter a starter and return without silently replacing it.
g.action('buildMenu');g.action('newBuilding');g.action('buildingDetails')
g.draft.h=7;g.draft.customName='The test building'
g.action('buildingDetails')
assert.equal(g.draft.h,7)
assert.equal(g.draft.customName,'The test building')
assert.ok(g.quickBuild.custom)
assert.match(panel.innerHTML,/Custom design/)
assert.doesNotMatch(panel.innerHTML,/data-act="buildingSite"/)
g.action('buildingSize-0')
assert.equal(g.draft.customName,'The test building')
assert.equal(g.quickBuild.custom,false)
g.closePanel()

// Regional placement uses the same starters and existing collision/permit checks.
for(const type of Object.keys(buildingStarters))for(const size of buildingSizes.keys()){
 const p={...quickDesign(preset(1),type,size),x:94,z:76}
 assert.equal(restore([p]).length,1,type+' '+size+' regional save')
}
g.visit(3)
g.action('buildMenu');g.action('newBuilding')
assert.match(panel.innerHTML,/class="quickBuilder"/)
assert.doesNotMatch(panel.innerHTML,/id="lot-style"|Dimensions/)
const plots=structuredClone(g.state.region.plots[3])
g.action('buildingType-offices');g.action('buildingSize-2')
assert.deepEqual(g.state.region.plots[3],plots)
assert.equal(g.issue(),'')
g.action('buildingDetails');g.plotInput('h',6);g.action('buildingDetails')
assert.equal(g.drawing.p.h,6)
assert.equal(g.quickBuild.custom,true)
g.action('lot-apply')
assert.equal(g.state.region.plots[3].length,plots.length+1)
assert.equal(g.quickBuild,null)
assert.ok(g.save())
assert.ok(g.validCity(g.parseCity(storage.get(g.saveKey))))
g.action('buildMenu');g.action('newBuilding')
g.startLot(null,0)
assert.equal(g.quickBuild,null)
assert.match(panel.innerHTML,/id="lot-style"/)
g.closePanel()
g.action('buildMenu');g.action('newBuilding');g.action('buildingDetails')
g.plotInput('style',10)
assert.equal(g.quickBuild,null)
assert.match(panel.innerHTML,/id="bedReport"/)
assert.doesNotMatch(panel.innerHTML,/Back to simple builder/)
console.log('Quick building starters, real construction, customization, free sites, regional placement and reloadable saves passed')

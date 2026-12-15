import assert from 'node:assert/strict'
import {projectPlanner} from '../public/after-the-rain/atlasProjects.js'
import {newRegion,towns} from '../public/after-the-rain/region.js'
import {restoreForest,surveyForest,centre,checkSite} from '../public/after-the-rain/longwater.js'
import {forestDay,impact,regionalQuote} from '../public/after-the-rain/forestIndustry.js'
import {outlook} from '../public/after-the-rain/atlasSettlement.js'
import {roads} from '../public/after-the-rain/highways.js'

const state={day:0,weather:0,cash:2000,trust:80,region:newRegion()}
const f=restoreForest(state)
const logs=[],review=[]
let frame,closed=0
const hooks={commit:m=>logs.push(m),refresh(){},end:()=>closed++,fit:p=>frame=p,regional:(...args)=>review.push(args)}
const draft=projectPlanner(state,hooks)
draft.tap({x:-1,z:100})
assert.match(draft.panel(),/boundary/)
const {land,zone}=surveyForest()
const reserve=centre(land.find(k=>zone[k]===0))
draft.click('type:trail')
draft.tap(reserve)
draft.tap({...reserve,x:reserve.x+60})
assert.match(draft.panel(),/protected land/)
draft.click('review')
draft.click('fund')
assert.equal(f.works.length,0)
draft.click('reset')
draft.click('type:road')
draft.click('example')
assert.equal(frame.length,3)
assert.match(draft.panel(),/trees/)
assert.match(draft.panel(),/Erosion/)
draft.click('review')
assert.match(draft.panel(),/Fund for/)
draft.click('undo')
draft.click('fund')
assert.equal(f.works.length,0)
draft.tap(frame.at(-1))
draft.click('review')
state.cash=0
draft.click('fund')
assert.match(draft.panel(),/Insufficient funds/)
assert.equal(f.works.length,0)
state.cash=2000
draft.click('review')
draft.click('fund')
draft.click('fund')
assert.equal(f.works.length,1)
assert.equal(logs.length,1)
assert.equal(closed,1)
const road=f.works[0]
assert.deepEqual(road.points,frame)
assert.equal(state.cash,2000-road.cost)
assert.equal(road.open,false)
while(state.day<road.due){state.day++;forestDay(state)}
assert.ok(road.open&&impact(state).upkeep>0&&f.timber.cut>0)
assert.deepEqual(restoreForest(structuredClone(state)).works,f.works)

const saved=structuredClone(state)
const survey=projectPlanner(state,hooks)
survey.click('connection:h1')
survey.tap({x:103000,z:404000})
survey.click('end')
assert.deepEqual(state,saved)
const planner=projectPlanner(state,hooks)
planner.click('connection:r2')
planner.tap({x:100000,z:398000})
assert.match(planner.panel(),/Save bends/)
assert.ok(!f.design.r2)
planner.click('regional')
assert.deepEqual(review,[['r2',5]])
assert.deepEqual(f.design.r2,[{x:100000,z:398000}])
assert.equal(state.cash,saved.cash)
assert.deepEqual(restoreForest(structuredClone(state)).design,f.design)
const reload=projectPlanner(state,hooks)
reload.click('connection:r2')
assert.deepEqual(frame,regionalQuote(state,'r2',5).points)
assert.match(reload.panel(),/Drawn bends/)
reload.click('style:2')
reload.click('regional')
assert.deepEqual(review.at(-1),['r2',2])
assert.equal(f.works.length,1)
console.log('Atlas route drafts, approval, protected land, treasury, timber, opening and survey persistence passed')

// A legacy village and an unrelated local approach still need scheduled access.
const villageState={day:0,cash:2000,region:newRegion()}
const vf=restoreForest(villageState)
const site=centre(land.find(k=>!checkSite(vf,centre(k),4)))
vf.projects.push({...site,use:4,name:'Eagle Creek',village:{population:12}})
const village=projectPlanner(villageState,hooks,site)
assert.match(village.panel(),/Preview a village approach/)
village.click('approach')
assert.match(village.panel(),/Local works alone cannot restore supplies/)
village.click('review')
village.click('fund')
assert.equal(outlook(vf,vf.projects[0]).target,0)
while(villageState.day<vf.works[0].due){villageState.day++;forestDay(villageState)}
assert.equal(outlook(vf,vf.projects[0]).target,0)

// Exercise the live approval path. Entering the regional planner saves the
// geometry alone. Committing charges the full deposit plus its quoted premium.
const {loadGame}=await import('./headless-game.mjs')
const game=await loadGame('export {state,regionChange}')
const s=game.state
s.cash=10000
for(const [link,bend] of [['r2',{x:100000,z:398000}],['h1',{x:103000,z:404000}]]){
 const p=projectPlanner(s,hooks)
 const cash=s.cash
 p.click('connection:'+link)
 p.tap(bend)
 p.click('regional')
 assert.equal(s.cash,cash)
 assert.deepEqual(review.at(-1),[link,5])
 const q=regionalQuote(s,link,5),id=+link[1],train=link[0]==='r'
 const deposit=q.cost+(train?towns[id][5]:roads[id].cost)
 assert.ok(p.panel().includes('$'+deposit.toLocaleString('en-US')+'k'))
 game.regionChange(train?'rail':'fundHighway',id,5)
 assert.equal(s.cash,cash-deposit)
 assert.deepEqual(s.longwater.works.at(-1).points,q.points)
}
console.log('Atlas rail and highway funding matches the displayed quote and route')

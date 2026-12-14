import assert from 'node:assert/strict'
import {dailyBudget} from '../public/after-the-rain/budget.js'
import {newRegion} from '../public/after-the-rain/region.js'
import {fleetStats,lineStats} from '../public/after-the-rain/passage.js'
import {preset} from '../public/after-the-rain/plots.js'

const state={cash:1860,transit:0,lots:[preset(6)],region:newRegion(),longwater:{projects:[]}}
const r=state.region
const budget=(operations=60,lots=state.lots)=>dailyBudget(state,lots,operations,fleetStats(r))
const first=budget()
assert.equal(first.ferries,lineStats(r,3).upkeep)
assert.equal(first.receipts-first.ferries,60+lineStats(r,3).net)
assert.equal(first.sites,0)
assert.equal(first.rail,3)
const tower={...preset(3),h:24}
assert.ok(budget(60,[tower]).sites>budget(60,[preset(0)]).sites)
assert.equal(first.sites,budget().sites) // preview never changes the city
const towerCost=budget(60,[tower]).sites
r.plots[6].push(tower)
assert.equal(budget().sites,towerCost)
r.railWork[2]=25
assert.equal(budget().rail,first.rail)
r.rail[2]=true
r.railWork[2]=null
assert.ok(budget().rail>first.rail)
r.sea.levels[1]=2
assert.equal(budget().ferries,first.ferries+lineStats(r,1).upkeep)
state.longwater.projects.push({use:4})
assert.equal(budget().forest,10)
assert.equal(budget().sites,towerCost+2)

for(let n=0;n<3650;n++)state.cash+=budget().income
const atLimit=budget()
assert.equal(state.cash,atLimit.reserve)
assert.ok(atLimit.reserve>first.reserve&&atLimit.reserve<=6000)
assert.equal(atLimit.income,0)
assert.ok(atLimit.rebate>0)
state.cash+=500
assert.equal(budget().income,0) // keep one-off grants, even above the limit
state.cash-=700
assert.ok(budget().income>0) // spending opens headroom again
assert.ok(budget(-100).income<0)
state.cash=20
assert.equal(budget(-100).income,-20)
assert.ok(budget(-100).shortfall>0)
state.cash=0
assert.equal(budget(-100).income,0)
assert.ok(budget().income>0)
console.log('Daily upkeep, ferry accounting, reserve, resident rebates and deficit recovery passed')

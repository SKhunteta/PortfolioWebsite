import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {blueprint,blueprints} from '../public/after-the-rain/layerModules.js'
import {capacity} from '../public/after-the-rain/housing.js'

const query=document.querySelector
document.querySelector=k=>k==='#buildingName'?null:query(k)
const game=await loadGame(`
 export {state,validCity,restoreCity,skyways}
 export function previewFormer(p){
  previous={i:2,p}
  action('previous')
  return draft
 }
 export function quote(plan){
  selected=2
  draft={...state.lots[2],style:1,shop:0,mat:1,h:plan.layers.length,plan}
  return commissionIssue(price())
 }
 export function construct(){
  submit()
  if(review)submit()
  if(state.jobs.length){finishJob(state.jobs.shift());build()}
 }
`)
const save=()=>JSON.parse(JSON.stringify(game.state))
for(const key of Object.keys(blueprints)){
 const plan=blueprint(key)
 assert.equal(game.quote(plan),'',key)
 const site={...game.state.lots[2],style:1,shop:0,mat:1,h:plan.layers.length,plan}
 const data=save()
 data.lots[2]=site
 assert.ok(game.validCity(data),key)
 assert.equal(capacity(site,0)>0,!['market','orchard'].includes(key),key)
}
const plan=blueprint('gardens')
plan.link={level:4,style:0,target:-1}
assert.equal(game.quote(plan),'')
game.construct()
assert.deepEqual(game.state.lots[2].plan,plan)
const data=save()
assert.ok(game.validCity(data))
game.restoreCity(data)
assert.deepEqual(game.state.lots[2].plan,plan)
assert.equal(game.skyways.length,1)
const bad=save()
bad.lots[2].plan.layers[0].angle=null
assert.ok(!game.validCity(bad))
// Previewing an old design must not bring back a tenant who has moved out.
const old={...game.state.lots[2],shop:1,tenants:[{k:1,name:'Former bookseller',uid:9001}]}
const current=structuredClone(game.state.lots[2])
const preview=game.previewFormer(old)
assert.equal(preview.tenants,undefined)
assert.equal(preview.vacancy,1)
assert.equal(old.tenants[0].uid,9001)
assert.deepEqual(game.state.lots[2],current)
console.log('Editable designs quote, commission, complete and reload with a working station connection')

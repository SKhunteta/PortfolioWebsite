import assert from 'node:assert/strict'
import {drawLayers,layers,inspectLand} from '../public/after-the-rain/atlasLayers.js'
import {places} from '../public/after-the-rain/atlasGeo.js'
import {newRegion} from '../public/after-the-rain/region.js'
import {restoreNorth} from '../public/after-the-rain/northernRoutes.js'
import {centre,restoreForest,surveyForest} from '../public/after-the-rain/longwater.js'
import {valuation} from '../public/after-the-rain/landValue.js'
import {populations} from '../public/after-the-rain/census.js'
import {preset} from '../public/after-the-rain/plots.js'
import {employment} from '../public/after-the-rain/employment.js'
import {projectPlanner} from '../public/after-the-rain/atlasProjects.js'
import './headless-game.mjs'

const s={day:0,weather:1,minute:20,cash:2000,transit:1,seconds:0,
 region:newRegion(),lots:[preset(0)],jobs:[],
 housing:{areas:Array.from({length:8},()=>({sites:[{leases:[]}]}))}}
restoreNorth(s)
restoreForest(s)
const coords=[{x:19,z:32}]
const ctx=document.createElement('canvas').getContext('2d')
const all=layers.map(p=>p.id),country={x:102000,z:255000}
const draw=(ids,center=country,scale=.001)=>{
 const {x,z}=center
 const v={w:960,h:540,x,z,coords,scale,project:(u,w)=>[(u-x)*scale+480,(w-z)*scale+270]}
 const result=drawLayers(ctx,v,s,new Set(ids),places(s))
 for(const p of result){
  assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.z)&&p.name)
  assert.doesNotMatch(p.detail,/NaN|undefined|Infinity/)
 }
 return result
}
const towns=places(s).filter(p=>p.kind==='town')
const before=structuredClone(s)
assert.equal(new Set(all).size,11)
assert.deepEqual(draw([]),[])
for(const id of all)draw([id])
for(const p of towns)draw(all,p,1)
const countryData=draw(all)
assert.ok(countryData.some(p=>p.detail.includes('Ferry')&&p.name.includes('Mercy Harbor')))
const ald=countryData.find(p=>p.placeId==='town-0')
assert.ok(ald.detail.includes(populations(s)[0].toLocaleString('en-US')+' residents'))
assert.ok(ald.detail.includes(employment(s,0).jobs.toLocaleString('en-US')+' jobs'))
assert.match(ald.detail,/No open transit petitions/)
assert.doesNotMatch(ald.detail,/trust/i)
const scenario=structuredClone(s)
scenario.roadCouncil=[{share:[20,70,10],pledge:{kind:2,missed:true,due:0}}]
scenario.housing.areas[0].sites[0].signers=10
const opinion=drawLayers(ctx,{...country,w:960,h:540,coords,scale:.001,project:()=>[480,270]},scenario,new Set(['opinion']),places(scenario))
const note=opinion.find(p=>p.placeId==='town-0').detail
assert.match(note,/1 transit petition.*Quieter streets 70%.*Car-free access.*Overdue promise/)
const parcel=draw(['values','accessibility'],towns[0],2).find(p=>p.lot===0)
assert.ok(parcel.detail.includes('$'+valuation(s,0,coords).parcels[0].rate+'/m²'))
assert.match(parcel.detail,/Transit \d+ m/)
assert.deepEqual(s,before)
s.region.sea.levels[1]=0
const local=()=>draw(['transport'],towns[0],.005).some(p=>p.name==='Alderton – Spruce Narrows')
assert.equal(local(),false)
s.region.sea.levels[1]=2
assert.equal(local(),true)
s.region.industry.plant=true
assert.ok(draw(['energy']).some(p=>p.detail.includes('7 MW generated')))
s.region.railWork[2]=10
assert.ok(draw(['transport'],towns[0],.005).some(p=>p.detail.includes('complete')))
s.north.towns[8].count=999
assert.ok(draw(['population']).some(p=>p.detail==='999 residents'))
const {land,zone}=surveyForest()
const reserve=centre(land.find(k=>zone[k]===0))
assert.match(inspectLand(s,new Set(['conservation']),reserve.x,reserve.z),/Protected/)
const site=surveyForest().sites[0]
assert.match(inspectLand(s,new Set(['forestry']),site.x,site.z),/canopy/)
let path
const draft=projectPlanner(s,{refresh(){},end(){},commit(){},fit:p=>path=p})
draft.click('example')
draft.click('review')
draft.click('fund')
assert.equal(s.longwater.works.length,1)
assert.ok(draw(['transport'],path[0],.15).some(p=>p.work===0&&p.detail.includes('Under construction')))
console.log('Atlas layers reflect survey, works, routes, treasury assessments and residents without modifying the save')

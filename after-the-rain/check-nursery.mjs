import assert from 'node:assert/strict'
import {fresh,growGardens,outlook,siteClimate,plant,species,stage} from '../public/after-the-rain/nursery.js'
import {gardenSites,gardenSpace,gardenConflict} from '../public/after-the-rain/gardenSites.js'
import {costOf,preset,restore} from '../public/after-the-rain/plots.js'
import {plantMesh} from '../public/after-the-rain/nurseryScene.js'
import {newRegion,normalizeRegion} from '../public/after-the-rain/region.js'

const bed=(n,x=70,z=12)=>({...preset(10),x,z,...fresh(n)})
const s={region:newRegion(),gardens:[bed(0,-45,10)],weather:3}
const alder=bed(2),lavender=bed(7,74),fern=bed(4,79)
s.region.plots[4]=[alder,lavender,fern]
for(let i=0;i<6;i++)growGardens(s)
assert.ok(alder.growth>0&&alder.health>76)
assert.equal(stage(lavender),'Lost')
assert.ok(fern.health>76)
assert.ok(s.gardens[0].growth>0)
const copy=structuredClone(s)
normalizeRegion(copy)
assert.deepEqual(copy.region.plots,s.region.plots)
const mature=bed(0),shade=bed(4,73)
mature.growth=50
const report=(id,p,weather,others=[])=>outlook(p,siteClimate(id,p,others,weather))
assert.ok(report(2,shade,2,[mature]).delta>report(2,shade,2).delta)
assert.ok(report(5,bed(1,-60),0).delta<report(5,bed(1,50),0).delta)
assert.ok(report(4,bed(2,23),2).delta>report(4,bed(2,86),2).delta)
assert.ok(report(0,{...bed(7),raised:true},0).delta>report(0,bed(7),0).delta)
assert.equal(costOf({...bed(4),raised:true}),costOf(bed(4))+2)
s.weather=4
const prior=alder.growth
growGardens(s)
assert.equal(alder.growth,prior)
s.weather=2
for(let i=0;i<20;i++)growGardens(s)
assert.equal(stage(lavender),'Lost')
assert.equal(stage(s.gardens[0]),'Mature')
const legacy=preset(10)
assert.deepEqual(restore([legacy]),[legacy])
for(const invalid of [{species:99},{species:-1},{health:500},{growth:'2'}])
 assert.equal(plant(restore([{...bed(1),...invalid}])[0]),false)
const coords=[{x:-46,z:15,angle:-Math.PI/2}]
const city={lots:[{...preset(4),set:0}],jobs:[]}
const sites=gardenSites(city,coords),center=bed(1,-46,15)
assert.ok(gardenConflict(center,sites,[]))
const first=gardenSpace(center,sites,[])
assert.equal(gardenConflict(first,sites,[]),'')
assert.ok(gardenConflict(first,sites,[first]))
assert.equal(gardenConflict(first,sites,[first],0),'')
city.jobs.push({i:0})
assert.equal(gardenSites(city,coords).length,0)
for(const n of species.keys())for(const health of [0,30,80]){
 let rendered=0
 function check(...args){rendered++;assert.ok(args.flat().every(Number.isFinite))}
 plantMesh({...bed(n),health,growth:100},{tri:check,box:check,pole:check,quad:check,leaves:[9,10,11],snow:false})
 assert.ok(rendered>1)
}
console.log('Nursery habitats, weather, survival, placement, saves and geometry passed')

import assert from 'node:assert/strict'
import {sources,lightField,fieldSize,fieldSpan} from '../public/after-the-rain/districtLight.js'
import {quayWorks} from '../public/after-the-rain/quayWorks.js'

function face(x,z,m=1,y=3){
 return [x,y,z,0,0,x+1,y,z,1,0,x,y,z+1,0,1,245,193,155,m,0]
}
const source=face(-36,-133),canopy=face(-36,-133,4)
const samples=sources([...source,...source,...canopy,...face(0,12,0),...face(1,0,1,85),...face(0,750)])
assert.deepEqual(samples,[[-36,-133,0],[-36,-133,2]])
const field=lightField([samples],[[-60,4,-125]],5,5)
const pixel=(x,z)=>{
 const px=n=>Math.floor((n/fieldSpan+.5)*fieldSize)
 const start=4*(px(z)*fieldSize+px(x))
 return field.slice(start,start+4)
}
assert.ok(pixel(-36,-133)[0]>0&&pixel(-36,-133)[2]>0)
assert.ok(pixel(-60,-125)[3]>0)
// Reuse the texture, never the old district's emitters or shelter.
assert.equal(lightField([],[],7,5,field),field)
assert.ok(!field.some(Boolean))
lightField([],[],0,5,field)
assert.ok(pixel(-8,12)[2]&&pixel(-8,-65)[2])
lightField([],[],3,5,field)
assert.equal(pixel(-8,-65)[2],0)

const placements=[],signs=[]
let origin=0
const kit=quayWorks({
 box(){},wall(){},quad(){},end:()=>({}),flat(){},label:()=>1,
 sign:(x,y,z,w,h,text)=>signs.push([text,origin+z]),
 facade(x,z,a,draw){origin=z;draw();origin=0},
 stampMesh:(id,p,sx,sz,sy,x,z,y=0)=>placements.push([id,x,y,z+origin])
})
kit.station();kit.station(-77)
assert.deepEqual(signs.map(([name])=>name),['QUAY · 01','QUAY · 01','BASIN · 02','BASIN · 02'])
assert.ok(signs[0][1]-signs[2][1]===77)
for(const rail of [true,false])for(let id=2;id<=5;id++)kit.stationApproach(rail,id)
assert.ok(placements.every(([,x,y,z])=>[x,y,z].every(Number.isFinite)))
assert.ok(placements.some(([id,x,y,z])=>id==='sedge'&&z< -50))
console.log('District light isolation and station variants passed')

import assert from 'node:assert/strict'
import {action,observations,panel,draw,kit} from '../public/after-the-rain/individuals.js'
const date=(year,month)=>({day:(Date.UTC(year,month-1,13)-Date.UTC(2042,10,13))/86400000,minute:1010,people:{cast:[1,2,3,4,5,6]}})
let count=0
const models=kit({
 tri(a,b,c){assert.ok([...a,...b,...c].every(Number.isFinite));count++},
 end(x,y,z,r,stat){assert.equal(stat,false);assert.ok(count);const n=count;count=0;return n}
})
function visit(s,d,key,neighbors){
 let pos,note
 action(s,d,key,{t:0,walkAt(x,z,yaw,slope){assert.ok([x,z,yaw,slope].every(Number.isFinite));pos={x,y:1.67,z}},note(v){note=v}})
 if(!pos)return null
 const items=observations(s,d,pos,0,neighbors)
 assert.equal(items.length,1)
 assert.ok(note.startsWith(items[0].title))
 assert.match(panel(s,d,x=>x,pos,0),new RegExp('nature-individuals-'+key))
 assert.deepEqual(observations(s,d,{x:0,z:0},0),[])
 let drawCount=0
 draw({s,d,t:0,pos,models,neighbors,push(mesh,...pose){
  assert.ok(mesh>0&&pose.every(Number.isFinite));drawCount++
 }})
 assert.ok(drawCount>=2)
 return {...items[0],drawCount}
}
const fall=date(2043,9),summer=date(2043,7),winter=date(2043,12)
const family=visit(fall,2,'bear'),river=visit(summer,4,'bear')
assert.match(family.text,/Two cubs/)
assert.equal(family.drawCount,7)
assert.equal(family.id,river.id)
assert.notEqual(family.phase,river.phase)
assert.equal(visit(summer,2,'bear'),null)
assert.equal(visit(winter,2,'bear'),null)
assert.equal(visit(winter,4,'bear'),null)
assert.equal(visit(date(2044,9),2,'bear').drawCount,3)
assert.equal(visit(winter,2,'toad'),null)
const toad=visit(fall,2,'toad')
assert.deepEqual(visit(JSON.parse(JSON.stringify(fall)),2,'toad'),toad)
assert.equal(visit(date(2048,6),2,'toad').id,toad.id)
assert.equal(visit(date(2050,6),2,'toad'),null)
const next=visit(date(2051,6),2,'toad')
assert.notEqual(next.id,toad.id)
assert.match(next.text,/Triangle .*left/)
assert.match(toad.text,/Triangle .*right/)
assert.equal(visit({...winter,sound:{view:4}},2,'toad').id,toad.id)
assert.match(visit(winter,4,'dipper').text,/winter/)
assert.match(visit(winter,0,'crow',[{id:6,x:-59,z:12}]).text,/Arthur/)
assert.match(visit(winter,6,'otter').text,/whisker/)
console.log('Marked individuals, lifetimes, preview, seasonal migration, visits and meshes passed')

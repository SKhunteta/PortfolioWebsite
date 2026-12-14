import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'

const g=await loadGame(`
 export {signs,liveSigns,textures,permanentSigns,label,typeSheet}
 export function visit(d){town=d;build()}
 export function stageDestination(){
  roadTrip={to:4}
  prepareStation(roadTrip)
 }
 export function glyphs(){
  sign(0,0,0,4,1,'SHOP')
  const triangles=data;data=[]
  return triangles.filter((_,i)=>i%20===19)
 }
 export function scene(){
  const ids=new Set()
  for(const o of world){
   const a=new Float32Array(mem,o.p,o.n*20)
   for(let i=19;i<a.length;i+=20)if(a[i]>=fixedStart)ids.add(a[i])
  }
  return [...signs].filter(([,id])=>ids.has(id)).map(([key])=>key).sort()
 }
 export function memory(){return [texId,signMem]}
`)
const pinned=g.permanentSigns.map(id=>g.textures[id])
const quay=g.scene()
assert.ok(quay.length>30)
const fill=(name)=>{
 for(let i=0;i<200;i++)if(!g.label(name+i))return i
 assert.fail('Sign atlas exceeded its bounds')
}
assert.ok(fill('Old tenant ')>0)
const full=g.memory()
assert.deepEqual(g.glyphs(),Array(8).fill(g.typeSheet))
g.visit(5)
const airport=g.scene()
assert.ok(airport.length>30)
assert.ok(fill('New tenant ')>0)
g.visit(0)
assert.deepEqual(g.scene(),quay,'Restored chunks must still reference their own signs')
const origin=[...g.liveSigns].map(id=>[id,g.textures[id]])
g.stageDestination()
assert.ok(g.liveSigns.size>origin.length)
const both=[...g.liveSigns].map(id=>[id,g.textures[id]])
assert.ok(fill('Approach ')>0)
for(const [id,texture] of [...origin,...both])assert.equal(g.textures[id],texture)
g.visit(5)
assert.deepEqual(g.scene(),airport)
assert.deepEqual(g.memory(),full)
g.permanentSigns.forEach((id,i)=>assert.equal(g.textures[id],pinned[i]))
console.log('Sign slot reuse, cached districts, staged stations, overflow and permanent textures passed')

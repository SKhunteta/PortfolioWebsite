import assert from 'node:assert/strict'
import {apartment} from '../public/after-the-rain/apartment.js'
import {catAt,catKit,showCat} from '../public/after-the-rain/cats.js'

const site={id:0,x:19,z:-15,angle:-Math.PI/2}
const p={style:0,w:17,d:17,bays:5,set:0}
const noop=()=>{}
const kit=catKit({tri:noop,ball:noop,end:()=>({})})
const eye={x:0,z:0}
function pose(room,t){
 const parts=new Map()
 showCat(room,kit,t,(part,...args)=>{
  assert.ok(part&&args.every(Number.isFinite))
  parts.set(part,args)
 },eye)
 return parts
}

// The first apartment tour opens on the black cat. Changing a design or
// revisiting the address must not reroll the cat or change the city.
const room=apartment(p,site,2,0)
assert.equal(room.cat.coat,0)
assert.ok(room.cat.perched)
assert.deepEqual(room.cat,apartment({...p,customName:'Quay'},site,2,0).cat)
const cat=kit[0],atRest=pose(room,0),awake=pose(room,1)
assert.ok(atRest.has(cat.blink)&&awake.has(cat.eyes))
assert.deepEqual(atRest.get(cat.sitting),awake.get(cat.sitting))
assert.notDeepEqual(atRest.get(cat.curl),awake.get(cat.curl))
assert.equal(pose(apartment(p,site,2,1),0).size,0)

const coats=new Set()
for(let floor=1;floor<=16;floor++){
 const homes=[0,1,2,3].map(side=>catAt(site,floor,side)).filter(Boolean)
 assert.equal(homes.filter(c=>c.perched).length,1)
 assert.ok(homes.length<=2)
 homes.forEach(c=>coats.add(c.coat))
}
assert.equal(coats.size,4)

// Sample a round trip in each orientation. The clear lane runs between
// the coffee table and work table, ending before the window and entry.
for(let side=0;side<4;side++){
 const floor=Array.from({length:60},(_,i)=>i+1).find(i=>catAt(site,i,side)?.perched===false)
 const r=apartment(p,site,floor,side),m=kit[r.cat.coat],positions=[]
 for(let i=0;i<=200;i++){
  const [x,,z]=pose(r,i/10).get(m.body)
  const u=(x-r.x)*Math.cos(r.a)-(z-r.z)*Math.sin(r.a)
  const v=(x-r.x)*Math.sin(r.a)+(z-r.z)*Math.cos(r.a)
  assert.ok(u>-.2&&u<.5&&v>-r.Z+2&&v<r.Z-1)
  positions.push(v)
 }
 assert.ok(Math.max(...positions)-Math.min(...positions)>4.9)
 assert.ok(Math.abs(positions[0]-positions.at(-1))<1e-6)
 const small=apartment({...p,x:7,z:1,r:0,w:9,d:10,cover:true,id:0},null,floor,side)
 assert.ok(small.cat.perched)
 small.draw({facade:(x,z,a,fn)=>fn(),box:noop,pole:noop,ball:noop,flat:noop,end:()=>({})})
 const [x,z]=small.world(.14,-small.Z+1.33),pos={x,z}
 for(let i=0;i<90;i++)small.step(pos,.1*Math.sin(small.a),.1*Math.cos(small.a))
 assert.ok((pos.x-small.x)*Math.sin(small.a)+(pos.z-small.z)*Math.cos(small.a)>small.Z-.5)
}
console.log('Apartment cats, coat assignments, window seats and roaming routes passed')

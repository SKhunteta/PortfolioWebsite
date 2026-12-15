import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {regionalFood} from '../public/after-the-rain/regionalFood.js'
import {restaurant,menusAt} from '../public/after-the-rain/restaurants.js'
import {byWalk} from '../public/after-the-rain/sound.js'
import {streetObjects} from '../public/after-the-rain/streetObjects.js'
import {nearby} from '../public/after-the-rain/fieldBook.js'
import {groceryScene} from '../public/after-the-rain/groceryScene.js'
import {preset} from '../public/after-the-rain/plots.js'
import {venueActors} from '../public/after-the-rain/venue.js'

const query=document.querySelector,panel=query('#panel'),label=query('#kitchenLabel')
document.querySelector=k=>k==='#buildingName'?null:k==='#panel'?panel:k==='#kitchenLabel'?label:query(k)
const g=await loadGame(`
 stick.firstChild={style:{}}
 export {state,action,build,pos,actors,venueRooms,restoreCity,viewing}
 export function visit(d){closePanel();town=d;mode=0;build()}
 export function visitKitchen(){enterFlat({p:state.lots[0],index:0,level:1,side:0,bay:2})}
`)
const {state:s,action}=g
const check=text=>assert(panel.innerHTML.includes(text),text)
const signs=new Set(),noop=()=>{}
const api={box:noop,flat:noop,quad:noop,wall:noop,pole:noop,block:noop,end:noop,
 facade:(x,z,a,draw)=>draw(),sign:(x,y,z,w,h,text)=>signs.add(text)}
assert.equal(new Set(regionalFood.map(r=>r.walk)).size,7)
for(const style of [15,16]){
 signs.clear()
 groceryScene({...preset(style),x:0,z:0,r:0},2,api)
 for(const r of regionalFood)assert(signs.has(r.name),r.name)
}
action('explore')
check('data-act="foodGuide"')
for(const r of regionalFood){
 const spot=byWalk[r.walk]
 g.visit(spot.d)
 signs.clear()
 streetObjects(s,spot.d,api)
 assert(signs.has(r.name))
 action('foodGuide')
 check(spot.go)
 check(r.product)
 action(spot.go)
 assert.equal(nearby(spot.d,g.pos.x,g.pos.z)?.key,spot.key,r.name)
 action('notice-'+spot.key)
 check(r.story)
 assert(s.found.includes('sound-'+spot.key))
}
g.visit(0)
g.visitKitchen()
action('flatKitchen')
assert(label.textContent.includes(g.viewing.room.food.product))
action('flatDoor')
assert.equal(label.textContent,'')
action('flatBack')
const lot=s.lots[0]
Object.assign(lot,{layout:11,vacancy:1,tenants:[]})
g.build()
for(const r of regionalFood){
 action('foodGuide')
 check('7 / 7')
 check('data-act="dining-'+r.id+'"')
 action('dining-'+r.id)
 check(r.menu)
 check('eco-kitchen-'+r.id+'-0-0')
}
for(const [i,id] of ['rainshadow','ellis','narrows'].entries()){
 action('eco-kitchen-'+id+'-0-'+i)
 check(restaurant(id).name)
 action('foodGuide')
 check('menus-0')
 action('menus-0')
 check(restaurant(id).menu)
}
const saved=JSON.parse(JSON.stringify(s))
g.restoreCity(saved)
assert.deepEqual(menusAt(saved.lots[0]).map(r=>r.id),['rainshadow','ellis','narrows'])
assert(regionalFood.every(r=>saved.found.includes('sound-'+r.walk)))
// An orchard taproom on its own closes before the ordinary bar curfew.
lot.tenants.length=1
g.build()
const v=g.venueRooms.find(q=>q.id===0)
assert(v.taproom&&v.bar)
const count=hour=>{
 let n=0
 venueActors(v,hour*60,0,15,{x:v.room.x,y:1.67,z:v.room.z},g.actors,()=>n++,false)
 return n
}
assert(count(12)>0)
assert.equal(count(22),0)
console.log('Regional groceries, kitchen view, street ads, seven walks, branch menus, taproom hours and saves passed')

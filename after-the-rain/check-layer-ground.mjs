import assert from 'node:assert/strict'
import {drawGround,drawGroundGarage,groundArea,groundPreset,groundSheltered,groundWalls,validGround} from '../public/after-the-rain/layerGround.js'
import {blueprint} from '../public/after-the-rain/layerModules.js'
import {layerFrame,pointInLayer} from '../public/after-the-rain/layerTransform.js'
import {newLayer} from '../public/after-the-rain/layers.js'
import {doorSpan} from '../public/after-the-rain/garages.js'
import {validPlan,turnPlan} from '../public/after-the-rain/architecture.js'
import {siteX,siteZ} from '../public/after-the-rain/quay.js'
import {loadGame} from './headless-game.mjs'

const g=groundPreset('passage')
const lot={w:12,d:12,plan:{ground:g}}
const blocked=(p,u,v)=>groundWalls(p).some(([x,z,w,d])=>Math.abs(u-x)<w+.24&&Math.abs(v-z)<d+.24)
for(const bad of [null,undefined,[],g.slice(1),Array(36),[...g,2],...[6,-1,1.5,'2',null].map(v=>[v,...g.slice(1)])])assert.equal(validGround(bad),false)
for(const id of ['market','passage','arcade','plaza','garden']){
 const a=groundPreset(id)
 assert.ok(validGround(a))
 a[12]=9
 assert.ok(validGround(groundPreset(id)))
}
assert.equal(groundArea({w:8,d:10}),80)
assert.equal(groundArea(lot),64)
assert.equal(groundArea({...lot,plan:{ground:groundPreset('plaza')}}),0)
for(const w of [8,12,18]){
 const p={...lot,w}
 for(let z=-6;z<=6;z+=.125)assert.ok(!blocked(p,0,z),'Clear center line from street to lane')
}
assert.ok(blocked(lot,-5,-5.6)) // Shop counter
assert.ok(!blocked(lot,-5,.4)) // Approach through open shop frontage
assert.ok(blocked(lot,-5,5)) // Planter
assert.ok(groundSheltered(lot,0,5))
assert.ok(groundSheltered(lot,-5,0))
assert.ok(!groundSheltered(lot,-5,5))
assert.ok(!groundSheltered(lot,0,6.05))
const store={...lot,plan:{ground:groundPreset('arcade')}}
for(const x of [-3,3]){
 for(let z=6;z>=-4;z-=.125)assert.ok(!blocked(store,x,z),'Both entrances reach the shop')
}
const market={...lot,plan:blueprint('market',lot)}
assert.ok(groundSheltered(market,0,3))
assert.ok(validPlan(market.plan,1,false,market))
for(let i=0;i<4;i++)market.plan=turnPlan(market.plan)
assert.deepEqual(market.plan.ground,groundPreset('market'))
const layer=market.plan.layers[0]
layer.angle=23
layer.x=2
const f=layerFrame(market,layer)
assert.ok(blocked(market,...f.point(f.w*.42,f.d*.39)),'Canopy posts move with roof')
assert.ok(!groundSheltered(market,-5.8,5.8))
// Rotate a canopy corner directly over the center line of a painted route.
// Its column should stop at the ceiling above the passage.
const narrow={w:8,d:10,plan:blueprint('market')}
narrow.plan.ground=groundPreset('passage')
narrow.plan.layers[0].angle=Math.atan2(.42*narrow.w,.39*narrow.d)*180/Math.PI
for(let z=-5;z<=5;z+=.1)assert.ok(!blocked(narrow,0,z),'Canopy post blocked the path at '+z)
for(const shape of ['curve','diagonal','square']){
 for(const angle of [0,35,175]){
  const first={...newLayer(1),shape,angle,x:angle?6:0,z:angle?-6:0}
  const site={w:8,d:10,plan:{layers:[first],ground:groundPreset('plaza')}}
  assert.equal(groundWalls(site).length,4)
  for(const [x,z,w,d] of groundWalls(site)){
   assert.ok(pointInLayer(first,site,x,z),'Detached pier under '+shape)
   assert.ok(Math.abs(x)+w<=4+1e-7&&Math.abs(z)+d<=5+1e-7)
  }
 }
}
const wings=newLayer()
wings.cells[0]=wings.cells[35]=1
const mixed={w:8,d:10,plan:{layers:[wings],ground:groundPreset('plaza')}}
mixed.plan.ground[0]=2
assert.equal(groundWalls(mixed).filter(([x,z])=>x>0&&z>0).length,4,'Second wing has piers')
assert.ok(!groundSheltered(mixed,0,0),'Open space between wings sees the sky')
const leases=new Set(),names=[]
function finite(...numbers){assert.ok(numbers.every(Number.isFinite))}
const kit={flat:finite,box:finite,tree:finite,wood:1,paving:2,warm:3,labels:['FOR LEASE','SPRING','FOR LEASE','FOR LEASE'],
 signLease(j,...args){leases.add(j);this.sign(...args)},
 sign(x,y,z,w,h,text){finite(x,y,z,w,h);names.push(text)}}
drawGround({...market,tenants:[null,{name:'Spring'}]},kit)
assert.deepEqual(leases,new Set([0,2,3]))
assert.ok(names.includes('SPRING'))
for(const id of ['market','passage','arcade','plaza','garden']){
 const p={...market,plan:{...market.plan,ground:groundPreset(id)}}
 drawGround(p,kit)
 groundWalls(p).forEach(w=>finite(...w))
}
// A narrow frontage can have four leases sharing a single physical bay.
const kiosk={w:8,d:10,plan:{ground:groundPreset('plaza')}}
kiosk.plan.ground[35]=2
leases.clear()
drawGround(kiosk,kit)
assert.deepEqual(leases,new Set([0,1,2,3]))
for(const code of [1,2,3,4,5]){
 const site={w:8,d:10,plan:{ground:Array(36).fill(code)}}
 const inside=(x,z,w,d)=>assert.ok(Math.abs(x)+w/2<=4.00001&&Math.abs(z)+d/2<=5.00001)
 drawGround(site,{...kit,
  tree(x,z,h,t){const span=h*(t?.82:.48);inside(x,z,span,span)},
  box(x,y,z,w,h,d){inside(x,z,w,d)},
  flat(x,y,z,w,d){inside(x,z,w,d)},
  sign(x,y,z,w){inside(x,z,w,0)}
 })
}
for(const garage of [1,2]){
 const site={...narrow,garage,style:1},span=doorSpan(site,8)
 let signs=0
 drawGroundGarage(site,{
  box(x,y,z,w,h){assert.ok(y+h/2<.2||y-h/2>2.3,'Garage blocks a street entrance')},
  sign(x,y,z,w,h,text){
   assert.equal(x,4-span/2-.16)
   assert.equal(z,5.62)
   assert.ok(w<span&&y+h/2<3.2)
   assert.equal(text,garage===1?'P 4 / GROUND':'P 8 / LIFT')
   signs++
  }
 })
 assert.equal(signs,1)
}
// Check both street orientations, including after cached facade reuse.
const game=await loadGame('export {state,build,coords,blocked,indoorProgress}')
for(const i of [1,game.coords.findIndex(c=>c.angle>0)]){
 const p=game.state.lots[i],site=game.coords[i],plan=blueprint('gardens')
 Object.assign(p,{w:16,d:12,style:1,plan,h:plan.layers.length})
 game.build()
 game.build()
 const side=Math.sin(site.angle)
 const world=(u,v)=>[siteX(site,p)+side*v,siteZ(site,p)-side*u]
 for(let v=-5.9;v<=5.9;v+=.1){
  assert.equal(game.blocked(...world(0,v)),false,'Walking path blocked at '+v)
  assert.equal(game.indoorProgress(...world(0,v),1.6),1,'Passage leaks at '+v)
 }
 assert.equal(game.blocked(...world(-p.w*2.5/6,-5.6)),true,'Solid shop counter')
 assert.equal(game.blocked(...world(-p.w*2.5/6,0)),false,'Walk-in shop')
}
console.log('Custom ground • paint validation, leases, passages, gates, footprints and rain shadows passed')

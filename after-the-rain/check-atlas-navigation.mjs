import assert from 'node:assert/strict'
import {viewport} from '../public/after-the-rain/atlas.js'
import {localToWorld,places} from '../public/after-the-rain/atlasGeo.js'
import {coastAddress} from '../public/after-the-rain/atlasDetail.js'
import * as coast from '../public/after-the-rain/coastRoad.js'
import './headless-game.mjs'

const towns=places().filter(p=>p.town<8)
for(const [w,h] of [[390,410],[1024,800],[330,320]]){
 const v=Object.assign(viewport(),{w,h})
 v.fit(towns)
 for(const p of towns){
  const [u,y]=v.project(p.x,p.z)
  assert.ok(u>0&&u<w&&y>0&&y<h)
  const back=v.point(u,y)
  assert.ok(Math.hypot(back.x-p.x,back.z-p.z)<1e-6)
  v.zoom(1.7,u,y)
  const [a,b]=v.project(p.x,p.z)
  assert.ok(Math.hypot(u-a,y-b)<1e-6)
  v.zoom(1/1.7,u,y)
 }
}
const a=localToWorld(0,0,0),b=localToWorld(5,0,0)
for(let i=0;i<coast.blocks*8;i++){
 const d=coast.first+12+24*Math.floor(i/2)
 const t=d/coast.length
 const x=a.x+(b.x-a.x)*t+coast.center(d)+(i%2?22:-22)
 assert.equal(coastAddress(x,a.z+(b.z-a.z)*t),i)
}
assert.equal(coastAddress(a.x,a.z),null)
console.log('Atlas fits, zoom anchors, and all 224 coast addresses passed')

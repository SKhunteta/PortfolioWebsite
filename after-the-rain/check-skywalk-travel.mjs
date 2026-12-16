import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {blueprint} from '../public/after-the-rain/layerModules.js'
import {arcadePosts} from '../public/after-the-rain/grounds.js'
import {siteX,siteZ} from '../public/after-the-rain/quay.js'

const g=await loadGame(`
 export {state,build,coords,action,walkAt,platform,skyways,ride,blocked,timetable,prepareStation,enterStation,town}
 export function samplePostcards(){
  t+=2
  postcardTick()
 }
`)
const site=g.state.lots[2],c=g.coords[2],plan=blueprint('gardens')
plan.link={level:4,target:-1,style:0}
Object.assign(site,{style:1,plan,h:plan.layers.length,cover:true,arcade:true})
g.build()
for(const u of arcadePosts(site.w)){
 const side=Math.sin(c.angle)
 assert.ok(g.blocked(siteX(c,site)+side*(site.d/2+3.38),siteZ(c,site)-side*u),'Arcade posts need matching collision on a hand-drawn street')
}
assert.equal(g.skyways.length,1)
// A staged destination must never borrow or erase another town's lift network.
const outgoing={to:2,train:true}
g.prepareStation(outgoing)
assert.equal(g.skyways.length,1)
g.enterStation(outgoing,2)
assert.equal(g.skyways.length,0)
const inbound={to:0,train:true}
g.prepareStation(inbound)
assert.equal(g.skyways.length,0)
g.enterStation(inbound,0)
assert.equal(g.skyways.length,1)

const {a,bx,bz}=g.skyways[0]
g.walkAt(a.door.x,a.door.z)
g.action('sky-enter-2')
assert.equal(g.platform,1002)
g.samplePostcards()
assert.ok(!g.state.found.includes('platform'),'Skywalks are not Sound Line platforms')
assert.doesNotMatch(g.timetable(),/data-act="board"/)
assert.match(g.timetable(),/data-act="sky-leave"/)
g.action('board')
assert.ok(!g.ride)
g.action('sky-leave')
assert.equal(g.platform,0)
g.walkAt(bx,bz)
g.action('lift')
g.samplePostcards()
assert.ok(g.state.found.includes('platform'))
console.log('Skywalk lifts, rail shortcuts, discovery, covered frontage and inter-district trips passed')

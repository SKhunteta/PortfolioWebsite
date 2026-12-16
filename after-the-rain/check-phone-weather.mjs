import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
globalThis.matchMedia=()=>({matches:true})
const game=await loadGame(`
 export function weatherFrame(snow,profile,capture,active=true){
  phoneSettings.performance=profile
  pos.set(-6.38,1.67,10.4)
  state.weather=snow?4:3
  lastActive=active?t:t-1
  photo=capture
  wet=1
  let mirror,streaks=[],flakes=[]
  gpu={draw(...args){mirror=args.at(-1)}}
  W=800;H=1280;f=focalLength()
  ctx.lineTo=(x,y)=>streaks.push([x,y])
  ctx.arc=(x,y,r)=>flakes.push([x,y,r])
  render()
  return {mirror,particles:snow?flakes:streaks}
 }
`)
for(const snow of [false,true]){
 const full=game.weatherFrame(snow,'saver',true)
 const balanced=game.weatherFrame(snow,'balanced',false)
 const saver=game.weatherFrame(snow,'saver',false)
 assert.equal(full.mirror,false)
 assert.equal(balanced.mirror,true)
 assert.equal(game.weatherFrame(snow,'balanced',false,false).mirror,false)
 assert.ok(full.particles.length>balanced.particles.length&&balanced.particles.length>saver.particles.length)
 // The same frame keeps its foreground and deterministic placement in saver mode.
 const detail=new Set(full.particles.map(p=>p.join()))
 for(const p of saver.particles)assert.ok(detail.has(p.join()))
 if(snow)assert.deepEqual(saver.particles.slice(-120),full.particles.slice(-120))
 else assert.equal(full.particles.length,640)
}
console.log('Phone weather density, stable particles and moving reflections passed')

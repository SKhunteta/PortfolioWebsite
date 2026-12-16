import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import * as links from '../public/after-the-rain/buildingLinks.js'
import {newLayer,syncLayers} from '../public/after-the-rain/layers.js'
import {blueprint} from '../public/after-the-rain/layerModules.js'

const game=await loadGame(`
 export {state,coords,build,pos,platform,skyways,walkAt,action,moveActors,camera,keys}
`)
const {state,coords}=game
const p=state.lots[2]
const context={index:2,coords,state}
Object.assign(p,{style:1,h:6,plan:syncLayers({trim:'#438594',layers:Array.from({length:6},()=>newLayer(7))})})
const station={target:-1,level:4,style:0}
p.plan.link=station
assert.ok(links.validLink(station))
for(const x of [null,{},[],{...station,style:3},{...station,level:1.5},{...station,target:96},{...station,target:-3},{...station,level:25}]){
 assert.equal(links.validLink(x),false)
}
assert.equal(links.linkCost(p),92)
const routes=links.choices(context,p)
assert.deepEqual(routes.find(o=>o.target===-1).levels.map(l=>l.level),[4,5,6])
assert.deepEqual(routes.find(o=>o.target===0).levels.map(l=>l.level),[2,3,4])
assert.equal(links.linkIssue(context,p),'')
for(const target of [2,-2,8,42])assert.ok(links.linkIssue(context,{...p,plan:{...p.plan,link:{...station,target}}}))
const check=(a,b)=>assert.ok(Math.abs(a-b)<1e-4)
game.build()
assert.equal(game.skyways.length,1)
const [s]=game.skyways
check(s.ax,10.5)
check(s.bx,-15.1)
check(s.y,13.74)
game.walkAt(s.a.door.x,s.a.door.z)
game.action('sky-enter-2')
assert.equal(game.platform,1002)
check(game.pos.y,s.y+1.67)
game.keys.KeyW=true
for(let i=0;i<150;i++)game.camera(.1)
game.keys.KeyW=false
check(game.pos.x,s.bx+.61)
game.moveActors(.033)
game.action('sky-leave')
assert.equal(game.platform,12)
check(game.pos.y,9.43)
check(game.pos.z,s.liftZ)
assert.equal(Math.abs(s.liftZ-s.b.z)%4,2) // clear the canopy posts
game.action('sky-enter-2')
assert.equal(game.platform,1002)
assert.ok(links.step(game.skyways,game.platform,game.pos,50,50))
check(game.pos.x,s.ax-.61)
check(game.pos.z,s.az+.91)
game.action('sky-leave')
assert.equal(game.platform,0)
check(game.pos.y,1.67)
for(let style=0;style<3;style++){
 p.plan.link={target:0,level:2,style}
 game.build()
 const [l]=game.skyways
 assert.equal(l.target,0)
 assert.equal(l.style,style)
 assert.equal(l.length,13)
 assert.equal(links.travel('sky-enter-2',game.skyways,{x:100,z:100},0),undefined)
 const from=links.travel('sky-enter-2',game.skyways,l.b.door,0)
 assert.equal(from.platform,1002)
 check(from.z,l.bz+1)
 assert.ok(links.step(game.skyways,from.platform,from,l.ax,l.az))
 const exit=links.travel('sky-leave',game.skyways,from,from.platform)
 check(exit.x,l.a.door.x)
 check(exit.z,l.a.door.z)
 const crowd=[]
 links.walkers(game.skyways,5,(...v)=>crowd.push(v))
 assert.ok(crowd.length&&crowd.every(v=>v.every(Number.isFinite)))
}
const old=state.lots[0]
state.lots[0]={...old,style:6}
game.build()
assert.deepEqual(game.skyways,[])
assert.equal(links.step(game.skyways,1002,game.pos,1,2),false)
state.lots[0]=old
state.jobs.push({i:0})
assert.ok(links.linkIssue(context,p))
state.jobs.pop()
game.build()
assert.equal(game.skyways.length,1)
assert.equal(links.linkIssue(context,p),'')
const prev=old.customName
old.customName='<tag>'
const html=links.prompt(links.buildLinks(state,coords),s.a.door,0,(id,label)=>label,'')
assert.ok(html.includes('&lt;tag&gt;')&&!html.includes('<tag>'))
old.customName=prev
const turning=blueprint('twist',p)
Object.assign(p,{h:turning.layers.length,plan:turning})
p.plan.link=station
game.build()
assert.equal(game.skyways.length,1)
assert.ok(game.skyways[0].ax>=10.5-.001)
p.plan.layers[3].cells.fill(0)
assert.ok(links.linkIssue(context,p))
// A pair of perpendicular crossings. Adjacent floors still overlap by
// 17 cm between the roof and the next deck slab. Two floors clear it.
const crossroads=[[30,0],[60,0],[45,-15],[45,15]].map(([x,z],id)=>({x,z,id,angle:Math.PI/2}))
const lots=crossroads.map(()=>({w:8,d:14,h:6,style:1,plan:syncLayers({
 trim:'#438594',layers:Array.from({length:6},()=>newLayer(7))
})}))
const city={lots,jobs:[]},ctx={state:city,coords:crossroads,index:2}
const spans=()=>links.buildLinks(city,crossroads)
lots[0].plan.link={target:1,level:2,style:1}
lots[2].plan.link={target:3,level:3,style:0}
assert.equal(spans().length,1)
assert.ok(links.linkIssue(ctx,lots[2]))
assert.ok(links.linkIssue({...ctx,index:0},lots[0]))
lots[2].plan.link.level=4
assert.equal(spans().length,2)
assert.equal(links.linkIssue(ctx,lots[2]),'')
lots[0].protected=lots[1].protected=true
assert.equal(spans().length,2) // preservation doesn't close an existing lift
lots[0].protected=lots[1].protected=false
city.jobs.push({i:0,p:lots[0]})
assert.deepEqual(spans().map(s=>s.index),[2])
assert.deepEqual(links.choices({...ctx,index:0},lots[0]),[])
lots[2].plan.link.level=3
assert.ok(links.linkIssue(ctx,lots[2])) // space reserved for the commissioned span
city.jobs.pop()
delete lots[2].plan.link
const narrow=lots[0].plan.layers[1]
narrow.cells=narrow.cells.map((code,i)=>i%6===3?code:0)
assert.equal(spans().length,0) // 1.33 m is narrower than a 2.25 m lift
lots[0].w=lots[1].w=14
assert.equal(spans().length,1) // a single 2.33 m bay just fits the lift
narrow.cells.fill(7)
assert.equal(spans().length,1)
narrow.kind='canopy'
assert.equal(spans().length,0)

const demo=state.lots.slice()
for(const [index,name,target] of [[0,'twist',6],[2,'gardens',-1],[6,'village',null]]){
 const plan=blueprint(name)
 if(target!=null)plan.link={target,level:4,style:0}
 demo[index]={...demo[index],style:1,h:plan.layers.length,plan}
}
const open=links.buildLinks({lots:demo},coords)
assert.deepEqual(open.map(s=>[s.index,s.target]),[[0,6],[2,-1]])
const lift=open[1]
assert.notEqual(lift.liftZ,lift.bz)
const entrance=links.travel('sky-enter-2',open,{x:-14.76,z:lift.liftZ},12)
assert.equal(entrance.platform,1002)
check(links.travel('sky-leave',open,entrance,1002).z,lift.liftZ)

console.log('Alderton skywalks · landings, station transfers, crossings, crowds, rotated floors and closure passed')

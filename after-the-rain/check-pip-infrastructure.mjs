import assert from 'node:assert/strict'
import {restore,stations,draw,near,panel,action,scene,kit,trim} from '../public/after-the-rain/pipInfrastructure.js'
import {streetFleet} from '../public/after-the-rain/fleet.js'
import {crewKit} from '../public/after-the-rain/robotCulture.js'
import {preset,restore as read,priceOf} from '../public/after-the-rain/plots.js'
import {edgeScene,edges} from '../public/after-the-rain/frontages.js'

const s={minute:740,cash:3,pipWorks:{owned:[1,3,3,-1,42,'2'],trim:2},lots:[]}
restore(s)
assert.deepEqual(s.pipWorks,{owned:[3],trim:-1})
const noop=()=>{}
const meshes=[]
const primitive=(...args)=>assert(args.every(Number.isFinite))
const sign=(x,y,z,w,h,label)=>{assert(label);primitive(x,y,z,w,h)}
const api={
 facade:(x,z,a,fn)=>{primitive(x,z,a);fn()},box:primitive,ball:primitive,pole:primitive,wood:2,
 sign,end:()=>({}),walls:[],save:noop,show:noop,note:noop,
 walkAt:(x,z,a,pitch)=>{primitive(x,z,a,pitch);api.pos={x,y:1.67,z}},pos:{x:0,y:1.67,z:0}
}
const actors={pipTrim:kit(api),people:Array(33).fill({body:{},leg:{},height:1}),fleet:streetFleet(api),crew:crewKit({...api,tri:noop})}
const push=(o,...args)=>{primitive(...args);meshes.push(o)}
const button=(id,title)=>id+' '+title
for(const d of [0,2,3,4,5,6,7]){
 scene(s,d,api)
 const pads=stations(s,d)
 assert(pads.length>=3)
 assert(pads.every(p=>p.kind==='charger'&&p.height>0))
 assert(panel(s,d,api.pos,button).includes('pipWorks-visit'))
 action(s,d,'pipWorks-visit',api)
 assert(near(d,api.pos))
 assert(pads.every(p=>!api.walls.some(([x,z,w,h])=>Math.abs(p.x-x)<w+.24&&Math.abs(p.z-z)<h+.24)))
 const before=meshes.length
 draw(s,d,13,api.pos,actors,push)
 assert(meshes.length>before)
 const open=meshes.length
 s.minute=0
 draw(s,d,13,api.pos,actors,push)
 assert.equal(meshes.length,open)
 assert(!panel(s,d,api.pos,button).includes('pipWorks-buy-'))
 action(s,d,'pipWorks-buy-'+d,api)
 assert.equal(s.cash,3)
 s.minute=740
 api.walls=[]
}
action(s,7,'pipWorks-bronze',api)
action(s,7,'pipWorks-buy-7',api)
assert.equal(s.cash,3)
action(s,7,'pipWorks-visit',api)
action(s,7,'pipWorks-buy-7',api)
action(s,7,'pipWorks-buy-7',api)
assert.equal(s.cash,2)
const saved=structuredClone(s)
restore(saved)
assert.deepEqual(saved.pipWorks,{owned:[3,7],trim:7})
trim(saved,push,actors,1,1,1,.1)
assert.equal(meshes.at(-1),actors.pipTrim[7])
action(saved,7,'pipWorks-fit-3',api)
assert.equal(saved.pipWorks.trim,3)
action(saved,7,'pipWorks-reset',api)
assert.equal(saved.pipWorks.trim,-1)
const p={...preset(1),set:4,edge:4,x:18,z:40,r:1}
assert.match(edges[p.edge],/Pip/)
assert.deepEqual(read([p]),[p])
assert(Number.isFinite(priceOf(p)))
let benches=0
edgeScene(p,6,14,4,{box:primitive,flat:noop,bench:()=>benches++})
assert.equal(benches,1)
s.region={plots:{2:[p]}}
const pad=stations(s,2).at(-1)
assert(pad.x>p.x&&pad.z>p.z)
s.lots.push(p)
const q=stations(s,0,[{x:19,z:35,angle:-Math.PI/2}]).at(-1)
assert(q.x<19&&q.z<35)
console.log('Pip counters, schedules, trim purchases, charging pads and player-designed benches passed')

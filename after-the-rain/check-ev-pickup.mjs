import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {evPose,roadside,planEV} from '../public/after-the-rain/evRoute.js'
import {models} from '../public/after-the-rain/ownership.js'

const g=await loadGame(`
 export {roadTrip,journeyStep,action,pos,town,walls,changing}
 export function district(d,width=5,wide=false){
  town=d;roadTrip=null;state.street=streetWidth=width
  state.region.highways.fill(wide?0:null)
  build()
 }
 export function call(to,z=12,airport=false){
  pos.set(19,1.67,z);travelTo=to;action(airport?'airportCar':'orderCar')
 }
 export function car(){
  let result
  journeyActors((mesh,x,y,z,a,id)=>{
   if(id===pipCar.id)result={x,z,a}
  })
  return result
 }
 export function treeAt(x,z){tree(x,z,6,0);end()}
 export function scene(){return {world,walls,mem}}
`)
const {length,width}=models[1]
function verify(p,route,obstacles){
 const {x,z,a}=p
 assert(Number.isFinite(x+z+a))
 const s=route.west?-x:z,offset=(route.west?57-z:-x)*route.dir
 const angle=route.west?a+route.dir*Math.PI/2:a
 const c=Math.abs(Math.cos(angle)),b=Math.abs(Math.sin(angle))
 const dx=(width*c+length*b)/2,dz=(length*c+width*b)/2
 assert(offset>dx&&offset+dx<=5)
 for(const [l,r,u,v] of obstacles){
  assert(s+dz<l||s-dz>r||offset+dx<u||offset-dx>v,
   'Car overlaps '+JSON.stringify({p,route,obstacle:[l,r,u,v]}))
 }
}
function approach(){
 const j=g.roadTrip
 assert(j?.boarding,'No EV dispatched in '+g.town)
 const q=j.ev,obstacles=roadside(g.scene(),q.west,q.dir,q.river)
 for(let n=0;n<=50;n++){
  verify(g.car(),q,obstacles)
  g.journeyStep(.05)
 }
 return g.car()
}
function leg(){
 const q=g.roadTrip.ev
 const obstacles=roadside(g.scene(),q.west,q.dir,q.river)
 for(let s=q.start;s<=q.end;s+=.25)verify(evPose(q,s),q,obstacles)
}

// A conservative tree envelope must still leave the narrowest Quay
// driveable. Sweep both directions and every half metre of pickup range.
for(const curb of [6,5,4]){
 g.district(0,curb)
 for(const dir of [-1,1]){
  const obstacles=roadside(g.scene(),false,dir,false)
  for(let stop=-88;stop<=(dir<0?41:18);stop+=.5){
   const q=planEV({town:0,width:curb,dir,stop,exit:dir<0?-111:62},obstacles)
   assert(q,'No pickup at '+stop+' with curb '+curb+' and direction '+dir)
   for(let s=q.start;s<=q.end;s+=.5){
    const {x,a}=evPose(q,s)
    assert(Math.abs(x)+(width*Math.abs(Math.cos(a))+length*Math.abs(Math.sin(a)))/2<curb)
   }
  }
 }
}

// Narrow Quay, a tree on the curb, a wall along the default approach,
// and a completely obstructed departure. Use real generated tree meshes.
g.call(2,-60)
const narrow=approach()
assert(narrow.x+width/2<4)
g.action('cancelCar')
g.district(0)
g.call(2,10.4)
assert(Math.abs(g.roadTrip.stop-10.4)<=1)
g.action('cancelCar')
g.treeAt(4.5,-60)
g.call(2,-60)
assert(approach().x<2.5)
g.action('cancelCar')
g.district(0)
g.walls.push([2.5,-42,2.5,.1])
g.call(2,-60)
assert(g.roadTrip.stop< -64)
approach()
g.action('cancelCar')
g.walls.push([0,-97,5,1])
g.call(2,-60)
assert.equal(g.roadTrip,null)
assert.equal(g.pos.x,19)

// A fixed station can use a shorter clear approach without moving the stop.
g.district(3)
g.walls.push([-2.5,-5,2.5,.25])
g.call(0)
assert.equal(g.roadTrip.ev.stop,12)
assert(g.roadTrip.ev.approach> -2)
approach()
g.action('cancelCar')

// Check both sides of the centreline, the bridge, highway merges and
// scenic station handoffs. Exercise actual booking, boarding and arrival.
for(const [from,to,wide,airport] of [[0,5,false,true],[0,2],[2,1,true],[0,3,true],[3,5],[5,4,true],[4,5],[5,0],[0,4],[4,0,true]]){
 g.district(from,5,wide)
 g.call(to,0,airport)
 if(airport)assert(g.roadTrip.airport)
 const parked=approach()
 leg()
 g.action('enterCar')
 assert(g.roadTrip&&!g.roadTrip.boarding)
 g.journeyStep(0)
 const boarded=g.car()
 assert(Math.hypot(boarded.x-parked.x,boarded.z-parked.z)<.001)
 if(!g.roadTrip.river){
  leg()
  g.journeyStep(1000)
  for(let k=0;k<1000&&g.changing;k++)await new Promise(done=>setTimeout(done,10))
  assert.equal(g.roadTrip?.leg,1)
  leg()
  g.journeyStep(1000)
 }else{
  g.roadTrip.fast=3
  for(let i=0;i<1000&&g.roadTrip;i++)g.journeyStep(.2)
 }
 assert.equal(g.roadTrip,null)
 assert.equal(g.town,to===1?0:to)
}
console.log('Autonomous pickups, narrow streets, obstructions, boarding, bridge and station arrivals passed')

import assert from 'node:assert/strict'
import {terminalScene,airportZone,places,covered,outsidePublicArea,concourseTraffic} from '../public/after-the-rain/airport.js'
import {period,boarding,airliner,service,airportModels,bagPose} from '../public/after-the-rain/ellisair.js'
const {hypot,abs,round}=Math
const walls=[]
const finite=(...v)=>assert.ok(v.flat().every(Number.isFinite))
const noop=()=>{}
const kit={
 box:finite,pole:finite,ball:finite,flat:finite,tri:finite,quad:finite,
 tree:finite,bench:finite,lamp:finite,table:finite,end:()=>({}),sign:noop,
 facade:(x,z,a,f)=>f(),block:(...v)=>walls.push(v),
 concrete:1,wood:2,asphalt:3,paving:4
}
terminalScene(kit)
const model=airportModels(kit)
assert.equal(model.bags.length,5)
assert.equal(model.rotors.length,8)
const clear=(x,z)=>!outsidePublicArea(x,z)&&!walls.some(([u,v,a,b])=>abs(x-u)<a+.24&&abs(z-v)<b+.24)
// One-metre search with a half-step clearance check, from the town sidewalk.
const q=[[-7,-111]],seen=new Set()
for(const [x,z] of q){
 for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]){
  const a=x+dx,b=z+dz,key=a+','+b
  if(a>50||a< -106||b> -95||seen.has(key)||!clear(a,b)||!clear(x+dx/2,z+dz/2))continue
  seen.add(key);q.push([a,b])
 }
}
for(const [name,[x,z]] of Object.entries(places)){
 if(name==='deck')continue // The upper level uses the east lift.
 assert.ok(clear(x,z),name)
 assert.ok(seen.has(round(x)+','+round(z)),name)
 assert.ok(airportZone(x,z),name)
}
assert.ok(covered({x:-36,z:-148,y:1.67}))
assert.ok(!covered({x:-36,z:-148,y:10.39}))
assert.equal(airportZone(-36,-148,true),'Observation deck')
assert.ok(clear(-36,-136)&&clear(-28,-166)&&clear(-62,-151))
assert.ok(!clear(-36,-166)&&!clear(-28,-185)&&!clear(10,-264))
// The east wing nearly doubles indoor floor space. Require a continuous
// covered route from the original departures hall to both new gates.
for(const [name,zone] of [['gate3','Gate 3 · Mercy Harbor'],['gate4','Gate 4 · Black Bear'],['longwater','Longwater concourse']]){
 const [x,z]=places[name]
 assert.equal(airportZone(x,z),zone)
 assert.ok(covered({x,z,y:1.67})&&!covered({x,z,y:9}))
 assert.ok(!clear(x,-167))
}
for(let x=-33;x<40;x+=.25){
 const z=x<-11?-150:x<-9?-150-(x+11)*2.2:-154.4
 assert.ok(clear(x,z)&&covered({x,z,y:1.67}),'Transfer at '+x)
}
function eastTraffic(t,minute){
 const planes=[]
 concourseTraffic((part,...pose)=>{
  finite(pose)
  if(part===model.plane)planes.push(pose[0])
 },(i,x,z,a,walking,speed,y,seated)=>{
  finite(i,x,z,a,speed,y)
  if(!seated)assert.ok(clear(x,z),'Staff or passenger in fixture '+[x,z])
 },model,t,minute)
 return planes
}
assert.deepEqual(eastTraffic(0,30),[])
assert.deepEqual(eastTraffic(0,330),[36])
assert.deepEqual(eastTraffic(0,390),[4])
for(let t=0;t<81;t+=.5)eastTraffic(t,358)
assert.equal(service(0),'Boarding')
assert.equal(service(boarding),'Taxiing')
assert.deepEqual(airliner(0),airliner(period))
const distance=(a,b)=>hypot(...a.slice(0,3).map((v,i)=>v-b[i]))
for(let k=0;k<period*20;k++){
 const t=k/20,p=airliner(t),next=airliner(t+.05)
 finite(p)
 assert.ok(p[1]>=0&&p[1]<110)
 assert.ok(distance(p,next)<3.1,'Flight jumped at '+t)
 if(t<boarding)assert.deepEqual(p,airliner(0))
 if(t>45&&t<98)assert.ok(p[1]>0)
 if(t>33&&t<48||t>92&&t<120)assert.equal(p[2],-264)
 for(let j=0;j<5;j++){
  const b=bagPose(t,j)
  assert.ok(distance(b,bagPose(t+.05,j))<.041)
  assert.ok(abs(b[0]+18)<4.8&&abs(b[2]+143)<1.59)
 }
}
console.log('Port Ellis terminal routes, apron limits, lift, weather cover, baggage and the full EA 21 circuit passed')

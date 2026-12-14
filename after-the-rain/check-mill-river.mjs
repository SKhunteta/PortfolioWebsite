import assert from 'node:assert/strict'
import {discover} from '../public/after-the-rain/postcards.js'
import {length,span,onBridge,connects,sections,section,view,district,center,track,frame,elapsedDistance} from '../public/after-the-rain/millRiver.js'

assert.ok(connects(0,4)&&connects(4,0))
for(const [a,b] of [[4,5],[5,4],[4,4],[0,1],[0,2],[3,0],[6,4]])assert.ok(!connects(a,b))
for(const [id,s] of [[0,0],[4,length]]){
 assert.deepEqual(frame(id,track(s),s),[-11,12])
 assert.equal(Math.abs(frame(id,center(s),s)[0]),0)
 assert.equal(district(s),id?'Stillwater':'Alderton Quay')
}
for(const duration of [90,150]){
 let last=0
 for(let i=0;i<=duration*60;i++){
  const s=elapsedDistance(i/60,duration)
  assert.ok(s>=last&&s-last<=.5)
  assert.ok(Math.abs(s+elapsedDistance(duration-i/60,duration)-length)<1e-6)
  last=s
 }
 assert.equal(last,length)
 assert.equal(elapsedDistance(duration+10,duration),length)
}
let peak=0
for(let s=0;s<=length;s++){
 const window=sections(s)
 const keys=new Set(window.map(o=>o.key))
 assert.equal(window.length,keys.size)
 peak=Math.max(peak,window.length)
 assert.ok(window.every(o=>o.i>=0&&o.i<length/span))
 assert.ok(keys.has(Math.min(length/span-1,Math.floor(s/span))*3+2))
 for(const fn of [center,track]){
  const x=fn(s)
  const [u,z]=frame(0,x,s),[v,w]=frame(4,x,s)
  assert.ok(Math.abs(u+v)<1e-7&&Math.abs(z+w-length-24)<1e-7)
  assert.ok(Math.abs(fn(s+1)-x)<.5)
 }
 for(const dir of [-1,1])assert.ok(Math.abs(view(s,dir).yaw-view(s+1,dir).yaw)<.03)
}
assert.ok(peak<=25)
assert.equal(Math.abs(view(length,1).yaw),0)
assert.equal(Math.abs(view(0,-1).yaw),0)

// Capture full-resolution strips. Both sidewalks and the track must be
// continuous even at tile seams and across the river. Repeat in snow.
function capture(rail,snow){
 const paths=[[],[],[]],water=[],signature=[]
 for(let i=0;i<length/span;i++)for(let layer=0;layer<3;layer++){
  let n=0,sum=0
  const check=(...values)=>{
   for(const v of values.flat())if(typeof v==='number'){
    assert.ok(Number.isFinite(v))
    sum+=v*(1+n++%31)
   }
  }
  const api={rail,snow,win:[4,5],leaves:[6,7,8],paving:1,asphalt:2,wood:3,concrete:9,
   box:check,wall:check,flat:check,sign:check,tri:check,
   facade(x,z,a,make){check(x,z,a);make()},
   quad(a,b,c,d,color,m,t,...rest){
    check(a,b,c,d,color,m,t,...rest)
    if(layer!==0)return
    const lo=a[2]-12,hi=c[2]-12
    if(m===7)water.push([lo,hi])
    const which=m===5?(a[0]<center(lo)?0:1):a[1]===7.23&&b[1]===7.23&&a[2]===b[2]?2:-1
    if(which<0)return
    const fn=which===2?track:center,dx=[-6.5,6.5,0][which]
    assert.ok(Math.abs((a[0]+b[0])/2-fn(lo)-dx)<1e-6)
    assert.ok(Math.abs((c[0]+d[0])/2-fn(hi)-dx)<1e-6)
    paths[which].push([lo,hi])
   }
  }
  section(api,i,layer)
  signature.push([i,layer,n,sum])
 }
 for(let i=0;i<3;i++){
  if(i===2&&!rail){assert.equal(paths[i].length,0);continue}
  let cursor=i===2?172:60
  for(const [a,b] of paths[i]){
   assert.equal(a,cursor)
   assert.ok(b>a)
   cursor=b
  }
  assert.equal(cursor,length-120)
 }
 assert.ok(water.some(([a,b])=>a<=1860&&b>1860))
 return signature
}
const first=capture(true,false)
assert.notDeepEqual(first,capture(true,true))
assert.notDeepEqual(first,capture(false,false))
assert.deepEqual(first,capture(true,false))
console.log('Mill River station frames, ramps, camera, track, paths, weather and deterministic scenery passed. Peak layers',peak)

const city={found:[]}
for(const s of [0,1787,1944,length])assert.deepEqual(discover(city,{town:4,platform:0,crossing:onBridge(s)}),[])
assert.deepEqual(discover(city,{town:4,platform:0,crossing:onBridge(1860)}).map(p=>p.id),['raven'])
assert.deepEqual(discover(city,{town:4,platform:0,crossing:onBridge(1861)}),[])

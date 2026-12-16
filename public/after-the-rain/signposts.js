// The signs and the Explore shortcuts use the same street destinations.
import {localWalks} from './sound.js'
import {ports} from './passage.js'
import {northernSites} from './northernScene.js'
import {places} from './airport.js'

export const symbols={
 pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 rail:'M5 14V6q0-4 7-4t7 4v8q0 3-3 3H8q-3 0-3-3ZM5 10h14M8 14h1m6 0h1M9 17l-4 5m10-5 4 5M7 20h10',
 boat:'M3 13l9-4 9 4-3 5M3 13l3 5M6 11V6h12v5M10 6V3h4v3M12 9v7M2 20q3 3 6 0 4 3 8 0 3 3 6 0',
 plane:'M10 10V4q2-5 4 0v6l8 5v2l-8-2v4l2 2v1l-4-1-4 1v-1l2-2v-4l-8 2v-2Z',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 park:'M12 2l7 9h-3l5 7H3l5-7H5ZM12 18v4',
 shop:'M3 10l2-7h14l2 7Q19 14 15 10q-3 4-6 0-4 4-6 0ZM5 12v9h14v-9M10 21v-6h4v6',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 building:'M2 21h20M5 21V3h10v18m0-12h5v12M8 7h1m2 0h1m-4 4h1m2 0h1m-4 4h1m2 0h1',
 pace:'M4 6l6 6-6 6m9-12 6 6-6 6',
 low:'M16 5a2 2 0 1 0 0-.1M3 21h18m-9-3-6-5 5-5 4 5h5M6 13l8 1 3 4',
 street:'M7 3 2 21m15-18 5 18M12 3v3m0 4v4m0 4v3',
 bus:'M4 17V6q0-3 3-3h10q3 0 3 3v11q0 2-2 2H6q-2 0-2-2ZM4 12h16M8 16h1m6 0h1M7 19v3m10-3v3',
 home:'M2 11l10-9 10 9M5 9v12h14V9M10 21v-7h4v7',
 music:'M9 17V5l11-2v12M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0m11-2a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 9l11-2',
 coffee:'M3 9h14v4q0 6-7 6t-7-6ZM17 10h2a3 3 0 0 1 0 6h-3M3 22h16M6 3v2m4-3v3m4-2v2'
}
const kinds={stacks:'book',chair:'book',porch:'book',market:'shop',green:'coffee',clock:'clock',
 music:'music',arcade:'music',pier:'boat',wings:'plane',hotel:'building',debate:'design',
 berry:'park',cream:'shop',exchange:'coffee',supper:'coffee',ferry:'boat',airport:'plane',dock:'boat',store:'shop',bar:'music',school:'book'}

export function destinations(town,north){
 if(town>=8)return northernSites(north).map((p,i)=>({
  x:p.x,z:p.z,name:p.name,go:'north-visit'+i,symbol:kinds[p.kind]||'pin'
 }))
 const result=localWalks[town].map(p=>({
  x:p.x,z:p.z,name:p.name.split(' · ')[0],go:p.go,symbol:kinds[p.key]||'pin'
 }))
 if(town===0)result.push({x:-6.38,z:10.4,name:'Quay station',go:'station',symbol:'rail'})
 if(town===5)result.push({x:places.entry[0],z:places.entry[1],name:'Airport',go:'airport',symbol:'plane'})
 if(ports[town]){
  const [x,z]=ports[town].berth
  result.push({x:x+4,z,name:'Ferry terminal',go:'dock',symbol:'boat'})
 }
 return result
}

// Screen space is in CSS pixels, independent of the renderer's adaptive resolution.
// Favor the nearest visible bearings. Leave the sight line and control areas clear.
export function bearings(points,pos,project,width,height,aerial){
 const out=[],choices=[]
 const narrow=width<620,half=narrow?71:81
 const top=height<420?86:135,bottom=height-(height<420?154:195)
 if(bottom<top)return out
 for(const p of points){
  const distance=Math.hypot(pos.x-p.x,pos.z-p.z)
  if(!aerial&&distance<8)continue
  const [x,y,depth]=project(p.x,aerial?2:pos.y+distance*.24,p.z)
  if(depth<=0||!Number.isFinite(x+y)||x<8||x>width-8||y<0||y>height)continue
  const left=Math.max(half+8,Math.min(width-half-8,x))
  const center=Math.min(bottom,Math.max(top,y))
  if(aerial&&(Math.abs(y-center)>50||center<156&&left>width-half-148))continue
  choices.push({point:p,x:Math.round(left),y:Math.round(center),distance:Math.round(distance)})
 }
 choices.sort((a,b)=>a.distance-b.distance)
 for(const c of choices){
  if(out.some(q=>Math.abs(c.x-q.x)<half*2+8&&Math.abs(c.y-q.y)<66))continue
  out.push(c)
  if(out.length===(aerial?(narrow?3:5):(narrow?1:2)))break
 }
 return out
}

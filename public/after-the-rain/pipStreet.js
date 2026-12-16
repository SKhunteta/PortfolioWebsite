// Named residents and background walkers share a single, bounded street sample.
// World state holds their histories. Poses and camera choices stay out of saves.
import * as identity from './pips.js'
import * as friends from './pipSocial.js'
import * as power from './pipBattery.js'
import * as interests from './pipInterests.js'
import * as life from './pipLife.js'
import * as surprise from './pipSurprises.js'
import {drawFriend} from './fleet.js'
import {step} from './pipBehavior.js'
import {stations} from './pipInfrastructure.js'
import {person as memory} from './pipMemory.js'
import {roster,placeName,dayLabel} from './people.js'
import {bookseller,bookRoom} from './bookshop.js'
import {venueType} from './workplaces.js'

const {abs,hypot,min,cos,sin,atan2,round}=Math
const text=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const bodies=new Map(),extras=new Map()
let watching,city,district,selected=0,units=[],seen=new Set(),nextScan=0,points=[],pads=[],lastEye
export function restore(s,addresses){
 for(const m of [identity,power,friends,interests,life])m.restore(s,addresses)
}
export function daily(s,coords){life.daily(s,coords)}
export function begin(s,d){
 if(city!==s||district!==d){
  bodies.clear();extras.clear();watching=null;selected=0;nextScan=0;lastEye=null
  city=s;district=d
 }
 units=[];seen.clear()
}
export function add(p,x,y,z,a,inside,task,steps=false,history){
 if(seen.has(p.id))return
 seen.add(p.id)
 const loc=bodies.get(p.id)||{}
 bodies.set(p.id,loc)
 units.push({p,profile:identity.profile(city,p),loc,x,y,z,a,inside,task,steps,history})
}
// Reserve IDs beyond lease and cottage ranges. Each extra belongs to one
// recurring street route, never to a newly chosen person in the directory.
export function extra(route,i,color,x,y,z,a,inside=false){
 const id=4100000000+district*10000+route*1000+(i+500)
 let p=extras.get(id)
 if(!p){
  p={id,name:['A local walker','A commuter','A ferry passenger','A passerby'][route],pip:(color%6+6)%6,role:-1,job:'Visitor',d:district}
  extras.set(id,p)
 }
 add(p,x,y,z,a,inside,'walk')
}
function scan({s,d,pos,coords,parcels,t}){
 pads=stations(s,d,coords)
 points=pads.slice()
 nextScan=t+.75
 lastEye={x:pos.x,z:pos.z}
 const point=(x,z,kind,label)=>points.push({x,z,kind,label})
 if(!d||s.region.rail[d])point(-9,12,'station','the station')
 if(!d)point(-9,-65,'station','North Basin station')
 if(!d||d>=5)point(d>=6?-55:-69,d>=6?0:d===5?-23:-41,'ferry','the ferry landing')
 if(d<6)point(6.6,-6.8,'crossing','the crossing')
 const stock=d?parcels:s.lots
 for(let i=0;i<stock.length;i++){
  const p=stock[i],c=d?undefined:coords[i]
  if(distance(c||p,pos)>64)continue
  if(!d&&s.jobs.some(j=>j.i===i))continue
  const r=bookRoom(p,c),v=r.d*r.sz/2+1.48
  const x=r.x+sin(r.angle)*v,z=r.z+cos(r.angle)*v
  if(p.cover)point(x,z,'shelter','the awning')
  if(p.style===4||p.style===5)point(x,z,'park','the green')
  else if(bookseller(p,d))point(x,z,'bookshop','the bookshop')
  else if(venueType(p,d)==='bar')point(x,z,'music','the bar')
  else if(p.tenants?.length)point(x,z,'shop','a shop window')
 }
}
export function draw(ctx,actors,push){
 const {s,d,t,pos}=ctx
 if(t>=nextScan||!lastEye||distance(pos,lastEye)>8||t<nextScan-1)scan(ctx)
 Object.assign(ctx,{units,stations:pads,actors,push})
 for(const v of life.survivors(ctx))add(v.p,v.x,v.y,v.z,v.a,v.inside,v.task,false,v.history)
 for(const id of bodies.keys())if(!seen.has(id))bodies.delete(id)
 ctx.targets=points.concat(surprise.targets(ctx))
 for(const u of units)u.charging=power.charge(ctx,u)
 const pairs=friends.socialize(ctx)
 for(const u of units){
  const intent=u.charging||pairs.get(u.p.id)||surprise.surprise(ctx,u)||interests.interest(ctx,u)
  const q=step(ctx,u,intent)
  if(u.history&&q.kind==='follow')q.label=u.history
  drawFriend(actors.fleet,push,u.profile.k,q.x,q.y,q.z,q.a,t,(u.p.id%47)*.12,intent?.tilt)
  interests.drawInterest(u,actors,push)
 }
}
const nearby=pos=>units.filter(u=>Number.isFinite(u.loc.x)&&abs(u.loc.y-pos.y)<3.2).sort((a,b)=>distance(a.loc,pos)-distance(b.loc,pos))
export function prompt(pos,btn){
 const u=nearby(pos)[0]
 return u&&distance(u.loc,pos)<3.5?btn('pipLife-'+u.p.id,'Meet Pip · '+text(u.profile.name)):''
}
const center=u=>u.loc.y+(u.profile.flying?0:.52)
export function hit(ray,pos,V,blocked){
 let found,nearest=24
 for(const u of units){
  const q=u.loc,r=hypot(pos.x-q.x,pos.z-q.z,pos.y-center(u))
  if(!(r<nearest)||ray.distanceToPoint(new V(q.x,center(u),q.z))>.35+r*.011)continue
  let visible=true
  for(let k=.55;k<r-.35;k+=.4){
   if(blocked(pos.x+(q.x-pos.x)*k/r,pos.z+(q.z-pos.z)*k/r)){visible=false;break}
  }
  if(visible){nearest=r;found=u.p.id}
 }
 return found
}
const find=(s,id)=>roster(s)?.get(id)||extras.get(id)||life.archives(s).find(p=>p.id===id)
const paint=['#f1bd54','#76d7bd','#f68b69','#bd9cf0','#6cb9ed','#ea96ba']
function portrait(f){
 return '<svg aria-hidden="true" viewBox="0 0 58 58" width="48" height="48" style="fill:'+paint[f.k]+'">'+
 (f.flying?'<ellipse cx="29" cy="49" rx="12" ry="2" opacity=".55"/>':'<rect x="12" y="37" width="34" height="11" rx="5"/><circle cx="16" cy="47" r="6"/><circle cx="42" cy="47" r="6"/>')+
 '<path d="M28 16l4-10" stroke="'+paint[f.k]+'" stroke-width="2"/><circle cx="32" cy="6" r="3"/><rect x="5" y="13" width="48" height="30" rx="14"/><rect x="10" y="17" width="38" height="21" rx="10" fill="#10262e"/><g fill="#abffea"><rect x="20" y="22" width="4" height="10" rx="2"/><rect x="34" y="22" width="4" height="10" rx="2"/></g></svg>'
}
function card(s,p,label,btn){
 const f=identity.profile(s,p)
 return btn('pipLife-'+p.id,portrait(f)+'<span><b>'+text(f.name)+'</b> · '+f.model+'<br>'+text(label)+'</span>','action pipCard')
}
function guide(s,d,pos,btn){
 let out='<small>'+text(placeName(d))+' · Street guide</small><h2>Meet the Pips</h2>'+
  '<p>Tap a Pip on the street or choose one here. Watch where it goes when its person stops.</p>'
 const list=nearby(pos).slice(0,8)
 if(!list.length)out+='<p>Walk near the station or ferry landing to spot a Pip. Every resident’s Day page also links to their companion.</p>'
 for(const u of list)out+=card(s,u.p,round(distance(pos,u.loc))+' m · '+u.loc.label,btn)
 out+=btn('pipLives','Refresh nearby','action')+btn('ps-all','Find a resident’s Pip','action')+btn('pipWorks','Workshops, museum & charging','action')
 const past=life.archives(s)
 if(past.length){
  out+='<hr><small>After a lifetime together</small>'
  for(const p of past.slice(0,8))out+=card(s,p,life.legacy(s,p.id),btn)
 }
 return out+'<details><summary>What to watch for</summary>'+
  '<p>Watch the aerials tip in turn as two Pips chirp hello. Pips who meet again on another day can introduce their people.</p>'+
  '<p>Watch for the same two tiny lifts in a Pip’s hover, a postal walker’s shoulders and a ranger’s pack. Look for shark teeth on the orange construction drones.</p>'+
  '<p>Visit the Quay Pip Museum at noon for the crews’ break, Orchard Repairs for the flower planter, or Spruce Narrows for the island post.</p>'+
  '<p>Look for indoor cats behind Alderton’s apartment windows. Come back under clear winter skies to watch the lights.</p>'+
  '<p>Flight, bad weather and older cells use more power. Pips find their own sockets. Add a Pip charging bench to a building with a 4 m setback.</p>'+
  '<p>After someone dies, look for their Pip with family, on public duties or back at a familiar address.</p></details>'+btn('pip','Back to Pip’s notebook','action')
}
export function panel(s,d,pos,btn,row){
 const p=selected&&find(s,selected)
 if(!p)return guide(s,d,pos,btn)
 const f=identity.profile(s,p),u=units.find(v=>v.p.id===p.id)
 const learned=interests.learned(s,p.id),past=life.legacy(s,p.id)
 let out='<div class="pipHead">'+portrait(f)+'<div><small>'+f.model+' · '+(f.flying?'Flying':'Wheels')+'</small><h2>'+text(f.name)+'</h2></div></div>'
 if(u){
  out+='<p class="quote" id="pipActivity">'+text(u.loc.label)+'</p>'
  if(!u.inside&&u.y<1)out+=btn('pipLife-watch','Watch on the street','primary')
 }
 out+='<p>'+text(identity.bio(s,p))+'</p>'+row(past?'First companion':'With',text(p.name))+row('Built',f.year+' · '+text(f.hometown))+
  row('Battery','<span id="pipCharge">'+round(100*power.level(s,f))+'%</span>')+
  '<p>Enjoys '+text(f.interests.join(', '))+'.</p>'
 if(learned.length)out+='<p>Picked up along the way · '+text(learned.join(', '))+'</p>'
 if(past)out+='<p>'+text(past)+'</p>'
 out+=memory(s,p.id)
 const links=friends.friends(s,p.id)
 out+='<hr><small>Friends</small>'
 if(!links.length)out+='<p>Watch for a greeting on the street. Pips remember who stops to say hello.</p>'
 for(const link of links.slice(0,5)){
  const q=find(s,link.id),label=link.count+' '+(link.count===1?'day':'days')+' together · '+dayLabel(link.day)
  out+=q?card(s,q,label,btn):row(text(link.name),label)
 }
 out+='<details><summary>Give this Pip a nickname</summary><div class="buildingName"><input type="text" autocomplete="off" id="pipName" aria-label="Pip nickname" placeholder="'+text(f.name)+'" value="'+text(s.pipNames[p.id])+'" maxlength="24">'+btn('pipLife-name','Save')+'</div><p>Clear the name and save to restore the original.</p></details>'
 if(roster(s).has(p.id))out+=btn('ps-'+p.id,'Visit '+text(p.name)+'’s journal','action')
 return out+btn('pipLives','All nearby Pips','action')
}
export function update(s,activity,charge){
 if(!selected||!activity)return
 const u=units.find(u=>u.p.id===selected)
 const label=u?.loc.label||'Out of sight'
 if(activity.textContent!==label)activity.textContent=label
 if(u&&charge)charge.textContent=round(100*power.level(s,u.profile))+'%'
}
// Sample sight lines before moving the player. Favor a side view of the
// sidewalk and leave enough room for both the Pip and its person.
function viewpoint(u,blocked){
 const q=u.loc
 for(const r of [3.6,2.6,1.9])for(const turn of [1.3,-1.3,0,2.1,-2.1,Math.PI,.65,-.65]){
  const a=q.a+turn,x=q.x-r*sin(a),z=q.z-r*cos(a)
  if(distance({x,z},u)<1.55||blocked(x,z))continue
  let clear=true
  for(let k=.25;k<r;k+=.24){
   if(blocked(x+k*sin(a),z+k*cos(a))){clear=false;break}
  }
  if(clear)return {x,z}
 }
}
export function focus(pos,t,yaw,pitch,active){
 if(!watching)return
 const u=units.find(u=>u.p.id===watching.id)
 if(!active||!u||u.inside||t>watching.until||distance(pos,watching)>.35||
  abs(yaw-watching.yaw)+abs(pitch-watching.pitch)>.008){
  watching=null;return
 }
 const q=u.loc,r=distance(q,pos)
 if(r<1||r>9){watching=null;return}
 watching.yaw=atan2(q.x-pos.x,pos.z-q.z)
 watching.pitch=atan2(center(u)-pos.y,r)
 return watching
}
export function action(s,d,id,api){
 if(id==='pipLife-name'){
  const p=find(s,selected)
  if(!p||!identity.rename(s,p,api.input()))return api.note('Choose another name or clear a previous nickname.')
  const saved=api.save()
  api.show();api.note(saved?'Pip’s name updated.':'Name changed for this session only.')
  return
 }
 if(id==='pipLife-watch'){
  const u=units.find(u=>u.p.id===selected)
  if(!u||u.inside||u.y>1)return api.note('This Pip has moved on. Refresh nearby to find another.')
  const q=u.loc
  const view=viewpoint(u,api.blocked)
  if(!view)return api.note('No clear view here. Try again when this Pip is in the open.')
  const yaw=atan2(q.x-view.x,view.z-q.z),pitch=atan2(center(u)-1.67,distance(view,q))
  api.walkAt(view.x,view.z,yaw,pitch)
  watching={...view,id:u.p.id,until:api.t+10,yaw,pitch}
  api.note(u.profile.name+' · '+q.label+' · Drag to look away')
  return
 }
 selected=id==='pipLives'?0:Number(id.slice(8))
 if(selected&&!find(s,selected))return api.note('This Pip has left the street.')
 api.show()
}
export const observing=()=>!!watching

// This file owns the case. No scene, timer or prompt starts on load.
import * as evidence from './machineHistory.js'
import * as signal from './machineSignal.js'
import * as region from './machineRegion.js'
import * as mine from './machineMine.js'
import * as contact from './machineContact.js'
import * as policy from './machinePolicy.js'
import * as wider from './machineWider.js'
import {byId} from './chanceArchive.js'
import {insideLot,traceAt,chain,inTown} from './lastChance.js'
import {range} from './listening.js'

export {companion,met} from './machineContact.js'
export {daily} from './machinePolicy.js'
export {kit,draw} from './machineWider.js'

const pages={history:evidence,signal,region,contact,policy,wider}
const titles={home:'The First Machine',history:'The 1901 photograph',signal:'A disconnected line',region:'The missing expedition',
 mine:'Shaft No. 2',contact:'First contact',policy:'The council table',wider:'Beyond the valley'}
const stops={plates:'Photographer’s studio',survey:'Survey notes',school:'Schoolhouse',press:'Gazette',mill:'Stamp mill',plaque3:'Brass plaque',
 telegraph:'Telegraph office',station:'Listening station',observatory:'Ridge observatory',hoist:'No. 2 headframe'}
const recordKey=id=>({telegraph:'wire',observatory:'ridge'})[id]||id
export function restore(s){
 const raw=s.firstMachine||{}
 const m=s.firstMachine={
  enabled:raw.enabled===true,started:raw.started===true||raw.enabled===true,
  history:evidence.ids.filter(id=>Array.isArray(raw.history)&&raw.history.includes(id)),
  signal:signal.restore(raw.signal),region:region.restore(raw.region),
  access:raw.access===true,mine:mine.restore(raw.access===true?raw.mine:null)
 }
 m.heart=m.access&&raw.heart===true&&m.mine.visited.includes('heart')
 m.contact=contact.restore(m.heart?raw.contact:null)
 m.policy=policy.restore(contact.met(m)?raw.policy:null)
 m.wider=wider.restore(contact.met(m)?raw.wider:null)
 if(m.enabled)evidence.sync(s,m)
 return m
}
export function location(p){
 if(range(p)<=25)return 'station'
 if(!inTown(p.x,p.z))return ''
 if(traceAt(p.x,p.z)?.id==='hoist')return 'hoist'
 const lot=insideLot(p)
 for(const id of [...evidence.ids,'telegraph','observatory']){
  const q=byId[recordKey(id)]
  if(q.lot?lot?.id===q.lot:Math.hypot(p.x-q.x,p.z-q.z)<5.2)return id
 }
 return Math.abs(chain(p)-279)<15?'cemetery':''
}
export function label(s){
 return s.firstMachine?.enabled?'The First Machine · Casebook':'The First Machine · Optional mystery'
}
// All three paths work independently, including an archive-only route.
export const located=m=>m.access||signal.solved(m)||region.count(m)>=2||
 m.history.includes('survey')||m.history.includes('plates')&&evidence.count(m)>=2
const sections=m=>[
 ['history',evidence.count(m)+' / 6','Follow a set of glass negatives and miners’ notes.'],
 ['signal',signal.solved(m)?'Located':signal.count(m)+' / 3','Compare three instruments in the Longwater.'],
 ['region',region.count(m)+' / 5','Trace a lost expedition across five towns.'],
 ['mine',m.access?m.mine.visited.length+' / 8':located(m)?'Located':'Lead','Find a way below the freight road.'],
 ...(m.heart?[['contact',contact.met(m)?'Recorded':'Listen','Two machines and one familiar sound.']]:[]),
 ...(contact.met(m)?[['policy',m.policy.active?'Review':'Optional','Decide what happens to the site, or leave it alone.'],
  ['wider',wider.count(m)+' / 3','Look for the same material elsewhere in the Sound.']]:[])
]
const button=(id,label,cls='action')=>'<button type="button" class="'+cls+'" data-fm="'+id+'">'+label+'</button>'
const route=(dest,word='Walk to ' )=>button('go-'+dest,word+stops[dest])
function home(m,place){
 if(!m.enabled)return '<p class="fm-lead">A photograph from 1901 shows eight miners and a face you know.</p>'+
  '<p>Pip’s companion model went on sale in 2028. What was it doing in a mining camp?</p>'+
  '<p>Investigate at your pace. There is no deadline or effect on your city unless you choose a policy. Pause here at any time.</p>'+
  button('start',m.started?'Resume the investigation':'Open the casebook','primary')+button('close','Maybe later')
 let h='<p>Start with any lead. Your notes travel with your city save.</p>'
 if(stops[place])h+=button('here','Investigate here · '+stops[place],'primary')
 if(!m.history.length&&!signal.count(m)&&!region.count(m))h+=route('plates','Start at Last Chance · ')
 if(m.access)h+=button('enter','Return underground · '+m.mine.visited.length+' of 8 rooms','primary')
 for(const [page,status,desc] of sections(m)){
  h+=button('page-'+page,'<small>'+status+'</small><b>'+titles[page]+'</b><span>'+desc+'</span>','fm-route')
 }
 return h+'<details><summary>Pause this investigation</summary><p>Hide the leads and suspend any site policy. Your records and choices stay saved.</p>'+button('pause','Pause and close')+'</details>'
}
function shaft(m,place){
 let h='<p>In 1898, a crew drove the last cut six hundred feet below the valley. The lift has been idle for over a century.</p>'
 if(m.access)return h+button('enter','Descend · Resume at last position','primary')+
  mine.rooms.map(r=>'<p>'+(m.mine.visited.includes(r.id)?'<b>'+r.name+'</b>':'Unsurveyed room')+(m.mine.read.includes(r.id)?'<br>'+r.text:'')+'</p>').join('')
 if(!located(m))return h+'<p>Find the survey notes, pair the photograph with another historical find, triangulate the signal, or match two regional records. Any one route gives you the shaft location.</p>'+button('page-history','See historical leads')+button('page-signal','Compare signals')+button('page-region','Check the ports')
 if(place!=='hoist')return h+'<p>The records point to the No. 2 hoist, 400 m north of the gate. Inspect it on foot.</p>'+route('hoist')
 return h+'<p>The ore cable is gone. Pip tests the independent service cage. Its counterweight still works. You can reconnect the lift without using city funds.</p>'+button('repair','Restore access to the service cage','primary')
}
export function render(ctx,page){
 const {m,place}=ctx
 if(!m.enabled||page==='home')return home(m,place)
 if(!sections(m).some(r=>r[0]===page))return home(m,place)
 if(page==='mine')return shaft(m,place)
 let h=pages[page].render(ctx)
 if(page==='history'&&!m.historyPage){
  h+='<h3>Visit the valley</h3>'+evidence.ids.filter(id=>!m.history.includes(id)&&place!==id).map(id=>route(id)).join('')
 }
 if(page==='signal'&&!signal.solved(m))h+=['telegraph','station','observatory'].filter(id=>!m.signal[id]&&place!==id).map(id=>route(id)).join('')
 if(['history','signal','region'].includes(page)&&located(m))h+=button('page-mine','Follow the lead · Shaft No. 2','primary')
 if(page==='contact'&&contact.met(m))h+=button('page-policy','Consider the site’s future')+button('page-wider','Look beyond Last Chance')
 return h
}
export function open(s,opts){
 if(document.getElementById('firstMachine'))return
 const m=s.firstMachine||restore(s)
 if(m.enabled)evidence.sync(s,m)
 const root=document.createElement('dialog')
 root.id='firstMachine';root.setAttribute('aria-label','The First Machine')
 document.body.append(root)
 let cleanup=null,page='home',failed=false
 const ctx={s,m,unmuted:opts.unmuted,weather:opts.weather??s.weather,place:opts.place||'',town:opts.town??-1,near:opts.near,
  get met(){return contact.met(m)},
  btn:(id,label,cls)=>button('act-'+id,label,cls),
  walk:opts.walk?(key,label)=>button('walk-'+key,label):undefined}
 const persist=()=>{failed=opts.save()===false}
 function stop(){
  signal.stopSignal();contact.stopContact();delete m.policy.review
  if(cleanup){const end=cleanup;cleanup=null;end()}
  root.classList.remove('fm-underground')
 }
 function leave(){
  stop();persist();root.close();root.remove();opts.done?.(failed)
 }
 function show(next=page){
  if(next!==page)stop()
  page=m.enabled&&sections(m).some(r=>r[0]===next)?next:'home'
  root.innerHTML='<div class="fm-bar">'+(page!=='home'?button('home','‹ Casebook','fm-back'):'<small>PIP &nbsp; / &nbsp; OPTIONAL STORY</small>')+button('close','Close ×','fm-close')+'</div>'+
   '<div class="fm-body"><h2 tabindex="-1">'+titles[page]+'</h2>'+
   (failed?'<p role="alert">Save failed. Export your city before leaving the game.</p>':'')+render(ctx,page)+'</div>'
  root.scrollTop=0;root.querySelector('h2').focus({preventScroll:true})
 }
 function here(){
  if(evidence.ids.includes(ctx.place)){
   const archive=s.longwater?.chance
   if(archive&&!archive.found.includes(ctx.place))archive.found.push(ctx.place)
   evidence.act(ctx,ctx.place);persist();show('history')
  }
  else show(ctx.place==='hoist'?'mine':['station','telegraph','observatory'].includes(ctx.place)?'signal':opts.page)
 }
 function descend(){
  if(!m.enabled||!m.access||cleanup)return
  stop();root.replaceChildren();root.classList.add('fm-underground')
  const box=document.createElement('div')
  box.className='fm-mine';root.append(box)
  cleanup=mine.enter(box,{s,m,unmuted:ctx.unmuted,save:opts.save,
   exit(){stop();persist();show('mine')},
   contact(){stop();m.heart=true;persist();show('contact')}})
 }
 root.onclick=e=>{
  e.stopPropagation()
  const id=e.target.closest('[data-fm]')?.dataset.fm
  if(!id||cleanup)return
  if(id==='close')return leave()
  if(id==='start'){
   m.enabled=m.started=true;evidence.sync(s,m);persist()
   return here()
  }
  if(!m.enabled)return
  if(id==='pause'){m.enabled=false;return leave()}
  if(id==='home')return show('home')
  if(id==='here')return here()
  if(id.startsWith('page-')){delete m.historyPage;return show(id.slice(5))}
  if(id.startsWith('walk-')&&opts.walk){leave();return opts.walk(id.slice(5))}
  if(id.startsWith('go-')&&Object.hasOwn(stops,id.slice(3))){leave();return opts.go(recordKey(id.slice(3)))}
  if(id==='repair'&&page==='mine'&&ctx.place==='hoist'&&located(m)){m.access=true;persist();return show()}
  if(id==='enter')return descend()
  if(id.startsWith('act-')&&pages[page]?.act(ctx,id.slice(4))){persist();show()}
 }
 root.onkeydown=e=>e.stopPropagation()
 root.onkeyup=e=>e.stopPropagation()
 root.oncancel=e=>{e.preventDefault();if(cleanup){stop();persist();show('mine')}else leave()}
 root.showModal()
 if(m.enabled&&opts.page==='here')here()
 else show(opts.page||'home')
}

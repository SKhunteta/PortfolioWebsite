import {christmas,print} from './lanternArt.js'
import {items} from './lantern.js'
import {at,bunker,onStairs,chain,buildings,insideLot,districts,mileposts,lots,traceAt,spruceSpan,lastChance} from './lastChance.js'
import {byId,records,papers,graves,evidence,families,timeline} from './chanceArchive.js'
import {species} from './lastChanceWildlife.js'
import {plate} from './chancePlates.js'
import {chanceSound} from './chanceSound.js'
const dist=(p,q)=>Math.hypot(q.x-p.x,q.z-p.z)
const destinations=[spruceSpan,...districts,...mileposts]
const tab=(id,name,style='')=>'<button type="button" class="'+style+'" data-lw="lc:'+id+'">'+name+'</button>'
const block=(title,html)=>'<section><h3>'+title+'</h3>'+html+'</section>'
const route=r=>tab('go:'+r.id,r.kind+' · '+r.name,'lcroute')
const names={lotE94:'Pike household',lotE147:'Telegraph stables',lotW33:'Cobbler',lotW132:'Fire hall',lotE212:'East cottages',lotW254:'Garden shed',lotE325:'Gold camp'}
const place=b=>names[b.id]||b.sign||'Cabin '+b.m
function plat(c){
 const core=buildings.filter(b=>b.m>=-110&&b.m<=400).sort((a,b)=>b.m-a.m)
 const scale=1.56
 const visible=b=>c.visits.includes(b.id)||c.found.includes('census')&&families.some(f=>'lot'+f[4]===b.id)
 return `<div class="lcmap"><svg viewBox="0 0 420 892" role="img" aria-label="1901 plat. Labelled buildings are reconstructed. North is up.">
 <path fill="#eadcb7" d="M0 0h420v892H0z"/><path fill="none" stroke="#927c56" d="M8 8H412V884H8Z M194 41V834M226 41V834"/>
 <text x="24" y="31">N ↑</text><text x="210" y="32" text-anchor="middle">NO. 2   •   FREIGHT ROAD</text>
 <path d="M0 548L102 570L215 567L400 583L420 564" fill="none" stroke="#95b0ac" stroke-width="8"/>
 ${core.map(b=>{
  const y=45+scale*(400-b.m),s=b.side,label=place(b)
  return `<g><rect x="${s>0?229:163}" y="${y-b.w*scale/2}" width="28" height="${b.w*scale-.68}" fill="${visible(b)?'#8c492d':'#c8b68e'}" stroke="#775f41" stroke-width=".6"/>
   <text x="${210+s*53}" y="${y+4}" text-anchor="${s>0?'start':'end'}">${visible(b)?label:'·'}</text></g>`
 }).join('')}<text x="210" y="869" text-anchor="middle">↓  STEAMER LANDING</text></svg></div>
 <p>West and east lots, central sheet. Enter a building or examine a foundation to ink in its name. The census locates household plots.</p>`
}
export function localChoices(p,animals){
 const lot=insideLot(p),choices=[],t=traceAt(p.x,p.z)
 if(lot===bunker){
  const locker=dist(p,byId.crawler)<2.3
  return [locker?tab('find:crawler','Read the service tag'):tab('find:bunker','Read the watch log'),
   locker?tab('desk','Back to the desk'):tab('locker','Look in the open locker'),tab('out','Climb out')]
 }
 if(onStairs(p))return [tab('in:'+bunker.id,'Continue down'),tab('out','Climb out')]
 if(lot)return [tab('find:'+records.find(r=>r.lot===lot.id).id,lot.m===84?'Open box 17':lot.m===303?'Watch the relay':lot.m===299?'Pull the bell rope':lot.m===-85?'Play piano':'Open drawer','primary'),tab('out','Step outside')]
 const porch=buildings.find(b=>b===bunker?
  p.x>=b.x+12&&p.x<=b.x+20&&Math.abs(p.z-b.z)<4:
  b.floors&&Math.abs(p.z-b.z)<=b.w/2+.1&&Math.abs(p.x-b.x)<=11.1)
 if(porch)choices.push(tab('in:'+porch.id,(porch===bunker?'Descend into ':'Enter ')+place(porch)))
 for(const r of records){
  if(r.lot&&lots[r.lot].floors)continue
  if(dist(p,r)>(r.kind==='Grave'?4.4:r.lot?6.9:5.2))continue
  choices.push(tab('find:'+r.id,r.kind==='Grave'?r.name:r.kind==='1974 plaque'?'Read plaque':r.lot?'Inspect ruins':r.name))
 }
 if(Math.abs(chain(p)-279)<15&&Math.abs(p.x-lastChance.x)<17)choices.push(tab('go:grave0','Path to graves'))
 if(animals.some(a=>a.kind==='dog'&&a.variant===0&&a.distance<9))choices.push(tab('birch','Sit with Birch'))
 if(t)choices.unshift('<button type="button" data-lw="inspect">Inspect · '+t.name+'</button>')
 return choices
}
export function journal(field,f,{go,move,reset,resume,save,hour,say,today,unmuted,showCase=()=>true}){
 const c=f.chance,sound=chanceSound()
 const modal=document.createElement('div')
 modal.className='lcbook';modal.hidden=true;modal.setAttribute('role','dialog');modal.setAttribute('aria-label','Last Chance field journal')
 field.append(modal)
 let spent=false,lastSignal=0,alarm=0,notice='',lastVisit=false
 const has=id=>c.found.includes(id)
 const enter=(list,value)=>{if(!list.includes(value)){list.push(value);save()}}
 function close(){
  modal.hidden=true;modal.replaceChildren();notice='';resume()
 }
 function page(title,html,year=1901){
  reset();modal.hidden=false
  modal.innerHTML='<header><small>LAST CHANCE &nbsp; / &nbsp; '+year+'</small>'+tab('close','Back to town ×')+'</header>'+
   '<nav>'+[['route','Travel'],['plat','Plat'],['history','Timeline'],['families','Families'],['gazette','Gazette'],['finds','Objects'],['wild','Wildlife']].map(([id,label])=>tab(id,label)).join('')+'</nav>'+
   '<main><h2>'+title+'</h2>'+html+'</main>'
  modal.scrollTop=0
  modal.querySelector('button').focus({preventScroll:true})
 }
 function toRecord(r){
  const b=lots[r.lot]
  if(b===bunker)return go(at(b.m,3.8),-Math.PI/2)
  if(b)return go(at(b.m,b.side*(b.floors?4.75:8.55)),b.side*Math.PI/2)
  go({x:r.x,z:r.z+(r.kind==='Grave'?2.6:2.1)},0)
 }
 function showRecord(r){
  let h='<small>'+r.kind+' &nbsp; / &nbsp; '+(r.lot?place(lots[r.lot]):'North Reach')+'</small><p>'+r.text+'</p>'
  if(r.id==='home')h+=tab('christmas:wide','Unfold a Christmas print · 1898')
  if(r.id==='grave2')h+='<p>On the back of the 1911 stone, cut in a finer hand. “To the little friend who stayed with him until the end. Our family will never forget your kindness.”</p>'
  if(r.id==='school')h+='<details><summary>Turn to winter 1904</summary><p>January through March. An extra row marked Visitor. A tick on every day marked rain, a blank on every dry day. In the margin, a small sketch.</p>'+print('visitor')+'</details>'
  if(r.id==='mill')h+='<details><summary>Read the slip tucked behind it · 1903</summary><p>'+items.miner[2]+'</p></details>'
  if(r.id==='wire')h+='<details><summary>Unpin the clipping · 1908</summary><p>'+items.wire[2]+'</p></details>'
  if(r.id==='register')h+=c.signatures.map(s=>'<p>'+s+'</p>').join('')+'<input id="lcname" maxlength="30" placeholder="Sign the register" aria-label="Your signature">'+tab('sign','Sign')
  if(r.id==='press')h+=tab('gazette','Open the newspaper archive','primary')
  if(showCase()&&['plates','wire','ridge','survey','school','press','mill','plaque3'].includes(r.id))h+='<button type="button" data-lw="machine">The First Machine · Optional casebook</button>'
  if(r.id==='plates')h+=plate(0)+tab('plate:0','Study plates & compare views','primary')
  if(r.id==='census')h+=tab('families','Turn over household slips')+tab('plat','Unfold the 1901 plat')
  if(r.id==='school')h+='<div class="lcslate">17 + 26 = __<br>Pacific Ocean 〰 Longwater 〰 The Carry<br>⚓ &nbsp; ⌂ &nbsp; ♫ &nbsp; ⛵</div>'
  if(r.id==='wire')h+='<div class="lcwire"><i></i><output aria-live="polite">'+(c.signal?'Last strip ·· — ··':'Paper still')+'</output></div>'
  if(r.id==='keys')h+='<div class="lckeys">'+[262,294,0,330,0,392,440,0].map((f,i)=>f?tab('key:'+f,'CDEFGABC'[i]):'<button disabled>×</button>').join('')+'</div>'
  if(r.id==='church')h+=tab('ring','Ring bell & scatter ravens')
  if(['keys','church','wire'].includes(r.id))h+=tab('sound',sound.on?'Mute sound':'Enable sound')
  if(r.id==='crawler')h+=block('Pip','<p>Pip tilts its aerial beside the little machine’s. Both have the same nick in the hinge.</p>')+tab('go:bunker','Return to the watch log')
  if(r.id==='ridge')h+=tab('go:bunker','Follow the path 14 m north to Bunker 06')
  if(r.id==='bunker')h+=block('Field tape 06 · Side B',
   '<p>Boots crunch in the snow, then stop. Under the hiss, five tones. Two short, one long, two short.</p>'+
   tab('tape','Play field tape with sound','primary')+tab('sound',sound.on?'Mute sound':'Enable sound')+
   '<output class="lctape" aria-live="polite"></output>')+
   tab('go:ridge','Visit the ridge observatory')+tab('go:wire','Compare the telegraph strip')
  if(r.id==='dogs')h+=tab('wild','Meet the Chance Dogs')
  if(r.kind==='Grave')h+=tab('families','Check the household rolls')+tab('cemetery','Browse grave plots')
  if(['bell','home','hall','ledger','poster','survey','shares','discovery'].includes(r.id))h+=tab('families','Find related records')
  if(r.id==='river')h+=tab('go:discovery','Follow the Carry to the forks')
  h+=tab('go:'+r.id,'Return to this site')
  page(r.name,h,r.id==='bunker'?1969:r.id==='crawler'?1966:undefined)
 }
 function adoption(){
  return block('Birch · '+c.trust+' / 3','<p>'+ (notice||'Visit the livery on separate outings. Stay close to the white-blazed dog and choose Sit with Birch. Come back from the atlas to visit again.')+'</p>'+
   (c.trust===3?'<p>'+(c.dog==='home'?'Walking with you back in town.':c.dog==='follow'?'Following you on the freight road.':'With the pack.')+'</p>'+tab('dog:follow','Walk together')+tab('dog:home','Take Birch home')+tab('dog:pack','Rejoin the pack'):tab('go:dogs','Visit the livery')))
 }
 function signal(){
  c.signal=true;sound.click();save()
  const strip=modal.querySelector('.lcwire')
  if(strip){
   strip.classList.remove('pulse');void strip.offsetWidth;strip.classList.add('pulse')
   strip.querySelector('output').textContent='Incoming ·· — ··   /   Line open'
  }else if(modal.hidden)say('Click, click. The disconnected relay just moved.')
 }
 function click(id,p,animals){
  const [,cmd,key,mod]=id.split(':')
  const r=byId[key]
  if(cmd==='christmas'&&has('home')){
   const zoom=key==='glass'
   return page('Broadway · December 1898','<figure class="lcplate">'+christmas(zoom)+'<figcaption>R. Pike · After the carols</figcaption></figure>'+tab('christmas:'+(zoom?'wide':'glass'),zoom?'Whole print':'Magnify the shop window')+tab('read:home','Back to the doorstep'))
  }
  if(cmd==='close')return close()
  if(cmd==='to'){close();return go(destinations[+key],0)}
  if(cmd==='go'){close();return toRecord(r)}
  if(cmd==='locker'&&insideLot(p)===bunker)return move({x:bunker.x-.4,z:bunker.z-3},0,-.31)
  if(cmd==='desk'&&insideLot(p)===bunker)return move(bunker,-Math.PI/2,-.12)
  if(cmd==='in'||cmd==='out'){
   const b=cmd==='in'?lots[key]:onStairs(p)?bunker:insideLot(p)
   if(!b)return
   if(cmd==='in')enter(c.visits,b.id)
   if(b===bunker)return move(cmd==='in'?{x:b.x+2,z:b.z}:at(b.m,3.8),-Math.PI/2)
   return move(at(b.m,b.side*(cmd==='in'?8.55:5)),b.side*Math.PI/2)
  }
  if(cmd==='find'){
   if(!r||(r.lot===bunker.id?insideLot(p)!==bunker:dist(p,r)>7.1))return
   if(r.id==='crawler'&&dist(p,r)>=2.3)return
   enter(c.found,r.id)
   if(r.lot)enter(c.visits,r.lot)
   if(r.id==='wire')lastSignal=performance.now()+2400
   return showRecord(r)
  }
  if(cmd==='read'&&has(key))return showRecord(r)
  if(cmd==='sign'){
   const name=modal.querySelector('input').value.replace(/[<>&"]/g,'').trim()
   if(!name)return
   c.signatures.push(name+' · '+today());c.signatures=c.signatures.slice(-12);save()
   return showRecord(byId.register)
  }
  if(cmd==='tape'&&has('bunker')){
   const strip=modal.querySelector('.lctape')
   if(!strip)return
   if(!sound.on)sound.enable()
   strip.textContent=sound.on?'  ♪  ·· — ··':'Audio unavailable ·· — ··'
   sound.tape()
   modal.querySelector('[data-lw="lc:sound"]').textContent=sound.on?'Mute sound':'Enable sound'
   return
  }
  if(cmd==='sound'){
   const wire=modal.querySelector('.lcwire'),keys=modal.querySelector('.lckeys')
   sound.enable()
   if(!modal.hidden)showRecord(byId[modal.querySelector('.lctape')?'bunker':wire?'wire':keys?'keys':'church'])
   else say(sound.on?'Local sounds on.':'Local sounds off.')
   return
  }
  if(cmd==='key'){
   if(!sound.on)sound.enable()
   sound.play(+key)
   modal.querySelector('[data-lw="lc:sound"]').textContent=sound.on?'Mute sound':'Enable sound'
   return
  }
  if(cmd==='ring'){
   if(insideLot(p)?.m!==299){close();return toRecord(byId.church)}
   if(!sound.on)sound.enable()
   sound.play(196,true);alarm=performance.now()+8500;close()
   move(at(293,3),.83,.51);return say('Ravens lift off the eaves.')
  }
  if(cmd==='birch'){
   if(!animals.some(a=>a.kind==='dog'&&a.variant===0&&a.distance<9))return
   if(!spent&&c.trust<3){
    spent=true;c.trust++;save()
    notice=['','Birch stops pacing and watches from the edge of the road.','This time Birch lies down within arm’s reach.','A cold nose touches your wrist. Birch waits when you stand.'][c.trust]
   }else notice=c.trust<3?'Birch is resting. Return from the atlas on another outing.':'Birch has learned your step.'
   return page('The mail team',adoption())
  }
  if(cmd==='dog'&&c.trust===3){c.dog=key;notice='';save();return page('The mail team',adoption())}
  if(cmd==='history')return page('A town on the Carry',timeline.map(([year,entry])=>block(year,'<p>'+entry+'</p>')).join('')+route(byId.river))
  if(cmd==='cemetery')return page('Saint Agnes plots','<p>Pass the post office on the east side. Walk up to each marker to read it.</p>'+graves.map(route).join(''))
  if(cmd==='route')return page('Twelve miles north',
   '<p>Travel to a stop, then walk. Use E or tap a nearby doorway, drawer or marker. Press J to reopen this journal. Try Night for owls and Autumn for salmon.</p>'+
   [byId.dogs,byId.press,byId.plates,byId.census,byId.keys,byId.church,byId.wire,byId.ridge,byId.bunker].map(route).join('')+tab('cemetery','Cemetery plots')+
   destinations.map((d,i)=>tab('to:'+i,'<b>'+d.name+'</b><span>'+(d.tip||'Relay barns and road house')+'</span>', 'lcroute')).join(''))
  if(cmd==='plat')return page('Reconstruct the valley',plat(c)+block('Parcel index',buildings.filter(b=>b.m>=-110&&b.m<400).sort((a,b)=>a.m-b.m).map(b=>tab('go:'+records.find(r=>r.lot===b.id).id,(c.visits.includes(b.id)?'✓ ':'')+place(b))).join('')))
  if(cmd==='families')return page('Five households',families.map(f=>{
   const [name,first,second,story,lot,a,b,k]=f
   const ids=evidence(f),n=ids.filter(has).length
   return block(name+' · '+n+' / 4','<p>'+(has('census')?first+'<br>'+second+'<br>Home · '+place(lots['lot'+lot]):'Visit Town Hall for the census slip.')+'</p>'+
    (n===4?'<p>'+story+'</p>':'')+ids.map(i=>has(i)?tab('read:'+i,'✓ '+byId[i].name):route(byId[i])).join('')+tab('go:'+records.find(r=>r.lot==='lot'+lot).id,'Visit home'))
  }).join(''))
  if(cmd==='gazette'){
   if(!has('press'))return page('The Gazette','<p>Look inside the newspaper office at Civic Square. Open the type drawer to recover the surviving issues.</p>'+route(byId.press))
   return page('The Last Chance Gazette','<p>Ten surviving one-sheet editions · '+c.issues.length+' read</p>'+papers.map(([date,title],i)=>tab('issue:'+i,(c.issues.includes(i)?'✓ ':'')+date+'<span>'+title+'</span>','lcroute')).join(''))
  }
  if(cmd==='issue'&&has('press')){
   const i=+key,[date,title,lead,sub,body,ad]=papers[i]
   enter(c.issues,i)
   return page('The Last Chance Gazette','<article><small>'+date+' &nbsp; / &nbsp; Two cents</small><h3>'+title+'</h3><p>'+lead+'</p><h4>'+sub+'</h4><p>'+body+'</p><footer>'+ad+'</footer></article>'+tab('issue:'+((i+9)%10),'← Earlier')+tab('issue:'+((i+1)%10),'Later →'))
  }
  if(cmd==='plate'&&has('plates'))return page('Glass negatives',plate(+key,!!mod)+tab('plate:'+key+(mod?'':':now'),mod?'Show 1901':'Show today')+tab('plate:'+((+key+1)%3),'Next plate')+tab('go:'+['mill','hotel','census'][key],'Visit the view'))
  if(cmd==='wild')return page('Wildlife album',adoption()+Object.entries(species).map(([k,[name,text]])=>block((f.sightings.includes(k)?'✓ ':'')+name,(c.album[k]?'<img alt="'+name+'" src="'+c.album[k]+'">':'')+'<p>'+text+'</p>')).join(''))
  if(cmd==='finds')return page('Objects · '+c.found.length+' / '+records.length,'<p>Read a find again or travel to its source.</p>'+[true,false].map(found=>records.filter(o=>has(o.id)===found).map(o=>found?tab('read:'+o.id,'✓ '+o.name,'lcroute'):route(o)).join('')).join(''))
 }
 function tick(p,animals,weather,active){
  const room=insideLot(p)
  if(room)enter(c.visits,room.id)
  if(unmuted&&!lastVisit){lastVisit=true;sound.enable()}
  if(nearWire(p)&&performance.now()>lastSignal){
   if(lastSignal)signal()
   lastSignal=performance.now()+4500+Math.random()*13500
  }
  if(active)sound.field(chain(p),weather,!!room,animals)
 }
 const nearWire=p=>dist(p,byId.wire)<8
 return {click,tick,close,silence:sound.stop,stop(){sound.stop();spent=lastVisit=false;lastSignal=alarm=0;modal.hidden=true;modal.replaceChildren()},
  get open(){return !modal.hidden},get alarm(){return Math.max(0,(alarm-performance.now())/1000)},get audible(){return sound.on}}
}

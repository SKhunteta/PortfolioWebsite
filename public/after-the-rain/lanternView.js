import {items,pages,sites,toys,credit,buy,restorePark} from './lantern.js'
import {print,souvenir,frame} from './lanternArt.js'
import {start,step,directions,screen,canFinish,levels,crewTotal,rescued} from './lanternRescue.js'

const button=(id,text,cls='')=>'<button type="button" class="'+cls+'" data-ll="'+id+'">'+text+'</button>'
const p=text=>'<p>'+text+'</p>'
const directionsUI=[['Up','↑'],['Left','←'],['Down','↓'],['Right','→']].map(([d,c])=>'<button aria-label="Move '+d+'" data-ll="Arrow'+d+'">'+c+'</button>').join('')
export function open(s,key,{save,rebuild,tone,muted,home,done}){
 const site=sites[key],l=s.lantern
 if(!site||document.getElementById('lantern'))return
 const dlg=document.createElement('dialog')
 dlg.id='lantern'
 dlg.setAttribute('aria-label',site.title)
 dlg.innerHTML='<header>'+site.title+button('close','×')+'</header><section></section>'
 document.body.append(dlg)
 const area=dlg.querySelector('section')
 dlg.querySelector('button').setAttribute('aria-label','Close')
 let current='',leaf=0,game,timer,film=0,changed=false
 const history=[]
 let cutoff=false
 let reading=false
 const stop=()=>{
  clearInterval(timer);timer=null
  if(reading){speechSynthesis.cancel();reading=false}
 }
 const write=()=>{changed=true;save()}
 const sound=()=>[0,.19,.44,1.02,1.21].forEach((at,i)=>tone(658,.06,i===2?.42:.14,at))
 function page(date,title,body,actions=''){
  stop()
  area.innerHTML='<small>'+date+'</small><h2>'+title+'</h2>'+body+'<footer>'+actions+
   (current?button('back','Back'):'')+'</footer>'
  dlg.scrollTop=0
  if(dlg.open)dlg.focus({preventScroll:true})
 }
 function browse(){
  current='';game=null;leaf=0;film=0
  history.length=0
  const shelf=key==='shelf'
  const stock=shelf?l.owned:site.stock
  let html=(site.items||[]).map(id=>button(id,items[id][1]+'<span>'+items[id][0]+'</span>','entry')).join('')
  if(stock){
   html+=p(shelf?'Choose one keepsake for this window. Moving it clears its previous shelf.':'Personal market voucher · $'+credit(l)+' left. Purchases stay with you.')
   html+=stock.map(id=>button(id,toys[id].name+'<span>'+(l.owned.includes(id)?l.home===home&&l.shelf===id?'On display':'Unpack':'$'+toys[id].price)+'</span>','entry')).join('')
  }
  if(key==='chair')html+=p('“Lantern, mind the tea.” Su slides your companion a few inches down the counter.')
  if(key==='general')html+=p('“There you are, Lantern. We saved a place by the radio.”')
  if(key==='salt')html+=p('The clerk taps the postcard. “The old sign is still up. Take Coast Road out of Port Ellis after dark.”')
  if(key==='museum')html+=p('“First production run of this model was 2028.” The docent straightens the label under your Pip.')
  page('Local collection',site.label,html)
 }
 function movie(){
  const id=current,cartoon=id!=='lake'
  page(items[id][0],items[id][1],'<div class="film '+id+'"><div id="llScreen"></div><output></output><input type="range" min="0" max="143" value="0" aria-label="Film frame"></div>'+
   button('play','Play')+' '+button('prev','−1 frame')+' '+button('next','+1 frame')+p(items[id][2]||'Spruce Television · One of three surviving reels.'))
  const slider=area.querySelector('input')
  slider.oninput=()=>{pause();film=+slider.value;paint()}
  function paint(){
   area.querySelector('#llScreen').innerHTML=frame(id,film)
   slider.value=film
   area.querySelector('output').textContent='FRAME '+(film+1)+' / 144   ·   12 FPS'
  }
  const play=area.querySelector('[data-ll=play]')
  function pause(){stop();play.textContent=film===143?'Replay':'Play'}
  play.onclick=()=>{
   if(timer)return pause()
   if(film===143){film=0;paint()}
   play.textContent='Pause'
   timer=setInterval(()=>{
    film++;paint()
    if(cartoon&&[45,50,63,68].includes(film))tone(film%2?760:950,.04,.21)
    if(film===143)pause()
   },1000/12)
  }
  for(const d of [-1,1])area.querySelector(d<0?'[data-ll=prev]':'[data-ll=next]').onclick=()=>{
   pause();film=Math.max(0,Math.min(143,film+d));paint()
  }
  paint()
 }
 function cabinet(i){
  game=start(i)
  history.length=0
  cutoff=false
  page(i?'Lantern Rescue · 1986':'Back of the box',game.title,
   '<div class="pixel"><div class="board"></div><div role="status" aria-atomic="true"></div></div>'+
   '<div class="pad">'+directionsUI+'</div>'+
   '<div class="controls">'+(i?button('undo','Undo'):'')+button('reset','Retry')+'</div>'+
   p(i?'Guide Lantern to each yellow helmet to call a rescue lift. Cracked tunnels cave in behind you. Leave through the green gate.':'Help Lantern reach Last Chance. Follow the green arrow.'),'')
  redraw()
 }
 function redraw(){
  area.querySelector('.board').innerHTML=screen(game)
  const status=area.querySelector('[role=status]')
  const final=game.i===levels.length-1
  const undo=area.querySelector('[data-ll=undo]')
  if(undo)undo.disabled=!history.length||game.won
  for(const b of area.querySelectorAll('.pad button'))b.disabled=cutoff||game.won
  const moves='MOVES '+game.moves
  if(!game.i)status.textContent=game.won?'HOME BEFORE DARK':moves
  else if(cutoff)status.textContent='ROUTE CUT OFF · UNDO'
  else if(game.won)status.textContent=(final?'ALL CREWS HOME':'DRIFT CLEAR')+' · '+rescued(game)+'/'+crewTotal+' SAFE'
  else status.textContent='SAFE '+(game.total-game.left)+'/'+game.total+' · GATE '+(game.left?'LOCKED':'OPEN')+' · '+moves
  if(game.won){
   tone(880,.05,.2);tone(1175,.06,.34,.18)
   if(game.i&&!final)area.querySelector('.controls').insertAdjacentHTML('afterbegin',button('advance','Next level'))
  }
 }
 function show(id){
  current=id
  if(id==='game')return cabinet(1)
  if(['bird','seal','storm','lake'].includes(id))return movie()
  const toy=toys[id]
  if(toy){
   const owned=l.owned.includes(id),here=l.home===home&&l.shelf===id
   page(toy.year,toy.name,souvenir(toy)+p(!owned?'Personal voucher · $'+credit(l)+' available.':home!=null?
    here?'On this window shelf.':'In your bag.':'In your bag. Visit an apartment and choose Souvenirs to display it.'),
    (!owned?button('buy','Buy · $'+toy.price):home!=null?button('place',here?'Pack away':'Place on shelf'):'')+
    (owned&&id==='wood'&&(l.letter||home!=null||s.day%3===0)?button('lining',l.letter?'Read letter':'Lift the lining'):''))
   return
  }
  const [date,title,body]=items[id]
  let html=print(id,leaf)+p(body),actions=''
  if(id==='keeper'||id==='bow'||id==='designer'||id==='fare'||id==='ranger')html='<div class="manuscript">'+html+'</div>'
  if(id==='book'){
   html=print(id,leaf)+p(pages[leaf])
   actions=(leaf?button('earlier','Previous'):'')+(leaf<pages.length-1?button('later','Turn page'):'')
  }
  if(id==='bow'&&window.speechSynthesis&&window.SpeechSynthesisUtterance&&!muted)actions=button('listen','Read aloud')
  if(id==='survey')html='<div class="film lake">'+frame(id,89)+'</div>'+p(body)
  if(id==='box')actions=button('maze','Turn over · Play maze')
  if(id==='call'||id==='wire')actions=muted?'<small>·· — ··   /   Sound muted</small>':button('signal','Play signal')
  if(id==='letter')html='<p class="letter">'+body+'</p>'
  if(id==='park'){
   if(l.restored)html=p('Reopened. The boatyard left the original handprints under the new paint.')
   else if(s.cash>=4)actions=button('repair','Restore · $4,000 from treasury')
   else html+=p('Requires $4,000 in the treasury.')
  }
  page(date,title,html,actions)
 }
 function move(k){
  if(!game||cutoff||game.won)return
  const next={...game,cells:game.cells.slice()}
  if(!step(next,k))return
  if(game.i){
   history.push(game)
   if(history.length>100)history.shift()
   if(game.cells[game.pos]==='!'||next.cells[next.pos]==='!')cutoff=!canFinish(next)
  }
  if(cutoff)tone(128,.05,.24)
  else if(next.left<game.left){tone(660,.05,.12);tone(990,.04,.16,.12)}
  else tone(240,.025,.07)
  game=next
  redraw()
 }
 function undo(){
  if(!game||game.won||!history.length)return
  game=history.pop()
  cutoff=false
  redraw()
 }
 dlg.onkeydown=e=>{
  e.stopPropagation()
  if(game&&e.key==='z'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();if(!e.repeat)undo();return}
  if(game&&Object.hasOwn(directions,e.key)){e.preventDefault();move(e.key)}
 }
 dlg.onclick=e=>{
  e.stopPropagation()
  const id=e.target.closest('button')?.dataset.ll
  if(!id)return
  if(id==='close')return dlg.close()
  if(id==='back')return browse()
  if(Object.hasOwn(directions,id))return move(id)
  if(id==='undo')return undo()
  if(id==='reset')return cabinet(game.i)
  if(id==='advance'&&game.won&&game.i>0&&game.i<levels.length-1)return cabinet(game.i+1)
  if(id==='maze')return cabinet(0)
  if(id==='listen'&&current==='bow'){
   if(reading)return
   const voice=new SpeechSynthesisUtterance(items.bow[2].split('\n')[0])
   voice.lang='en-US';voice.rate=.87
   reading=true;voice.onend=()=>{reading=false}
   speechSynthesis.speak(voice)
   return
  }
  if(id==='signal')return sound()
  if(id==='earlier'||id==='later'){leaf+=id==='later'?1:-1;return show('book')}
  if(id==='repair'&&key==='park'&&restorePark(s)){write();rebuild();return show('park')}
  if(id==='buy'&&buy(s,key,current)){write();return show(current)}
  if(id==='lining'&&l.owned.includes('wood')){l.letter=true;write();return show('letter')}
  if(id==='place'&&home!=null&&l.owned.includes(current)){
   l.shelf=l.shelf===current&&l.home===home?'':current
   l.home=l.shelf?home:null
   write();rebuild();return show(current)
  }
  if(site.items?.includes(id)||(key==='shelf'?l.owned:site.stock)?.includes(id))show(id)
 }
 dlg.onclose=()=>{stop();dlg.remove();done(changed)}
 browse()
 if(site.items?.length===1&&!site.stock)show(site.items[0])
 dlg.showModal()
}

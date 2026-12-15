// The Heart is a stop on the walk. Opening the journal, returning from a save
// and revisiting the chamber must never start a conversation or play audio.
const paths=['echo','wait']
export function restore(raw){
 const first=paths.includes(raw?.first)?raw.first:''
 const reply=paths.includes(raw?.reply)?raw.reply:''
 const stage=first&&raw.stage==='record'?'record':reply&&raw.stage==='reply'?'reply':
  raw?.stage==='listen'?'listen':first?'record':'sleep'
 return {first,stage,reply:stage==='reply'?reply:'',quiet:!!first&&raw.quiet===true,
  sample:first&&['cart','ranger','crew'].includes(raw.sample)?raw.sample:''}
}
export const met=m=>m?.heart===true&&paths.includes(m.contact?.first)

// A pure animation sample. The caller gates these hints on participation, and
// normal blinks and reactions retain priority over a sampled expression.
export function companion(m,place,seconds){
 if(!m||!Number.isFinite(seconds))return null
 const city=place==='city'
 if(city&&(!met(m)||m.contact.quiet))return null
 if(!city&&!['telegraph','wire','station','observatory','ridge','hoist','cemetery','plates'].includes(place))return null
 const t=seconds%(city?89:9)
 if(city&&t>2.1)return null
 const lift=.038*Math.sin(t*5.2)*(city?Math.sin(t*Math.PI/2.1):1)
 const amber=(city||place==='telegraph'||place==='wire'||place==='hoist')&&(t<.35||t>.63&&t<1.2)
 const mood=place==='cemetery'||place==='plates'?'watch':city&&t>1.2?'pleased':'curious'
 return {amber,mood,lift}
}

const family={
 cart:['Medicine cart · 2018','The Quay Pip Museum calls this the delivery receipt. Slow it down and the pause between the notes is exactly as long as the pause under the mountain.'],
 ranger:['Forest ranger','The ranger lowers its head beside the injured fawn. Its eyes briefly go dim, one after the other. The old machine did that before it let Pip approach.'],
 crew:['Construction crew','The crew’s lift controller makes two tiny corrections just before the load settles. The same corrections keep the old machine level over the water.']
}
// [speaker, onset in seconds, frequency, length]. Both the luminous rings
// and the synthesizer use this score. Full captions work with audio disabled.
const call=[['old',0,330,.27],['old',.41,495,.4]]
const answer=[['pip',0,660,.19],['pip',.41,990,.31]]
const after=(notes,t)=>notes.map(([who,at,f,d])=>[who,at+t,f,d])
const together=[...call,...after(answer,.92),...after(call,1.91),...after(answer,1.91)]
function score(c){
 if(c.stage==='listen')return call
 if(c.stage==='reply')return c.reply==='echo'?[...answer,...after(call,.92)]:[...call,...after(answer,1.54)]
 if(c.stage!=='record')return []
 if(c.sample==='cart')return [...call,...after(answer,.94)]
 if(c.sample==='crew')return [['old',0,165,.2],['old',.22,220,.31],['pip',.74,330,.2],['pip',.96,440,.31]]
 if(c.sample==='ranger')return [['old',0,495,.35],['old',.42,330,.3],['pip',1,990,.35],['pip',1.42,660,.3]]
 return together
}
let audio
export function stopContact(){
 const ctx=audio
 audio=null
 if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{})
}
function play(notes){
 stopContact()
 const Context=globalThis.AudioContext||globalThis.webkitAudioContext
 if(!Context||!notes.length)return
 try{
  const ctx=audio=new Context()
  ctx.resume().catch(()=>{if(ctx===audio)stopContact()})
  const start=ctx.currentTime+.035
  let last,finish=0
  for(const [who,delay,f,d] of notes){
   const osc=ctx.createOscillator(),gain=ctx.createGain(),at=start+delay
   osc.type=who==='old'?'triangle':'sine'
   osc.frequency.setValueAtTime(f*.979,at)
   osc.frequency.exponentialRampToValueAtTime(f,at+.053)
   gain.gain.setValueAtTime(.0001,at)
   gain.gain.exponentialRampToValueAtTime(.072,at+.025)
   gain.gain.exponentialRampToValueAtTime(.0001,at+d)
   osc.connect(gain).connect(ctx.destination)
   osc.start(at);osc.stop(at+d+.01)
   if(at+d>finish){last=osc;finish=at+d}
  }
  last.onended=()=>{if(ctx===audio)stopContact()}
 }catch{stopContact()}
}
export function act({m,unmuted},id){
 if(m?.heart!==true||!m.contact)return false
 const c=m.contact
 if(id==='wake'&&c.stage==='sleep'||id==='again'&&c.stage==='record'){
  c.stage='listen';c.sample=''
 }else if(c.stage==='listen'&&paths.includes(id)){
  c.reply=id;c.stage='reply'
 }else if(c.stage==='reply'&&id==='join'){
  // The journal can replay both paths without rewriting the first visit.
  c.first||=c.reply;c.reply='';c.stage='record'
 }else if(c.first&&id==='return'&&c.stage!=='record'){
  c.reply='';c.stage='record';stopContact();return true
 }else if(c.stage==='record'&&id==='quiet'){
  c.quiet=!c.quiet;stopContact();return true
 }else if(c.stage==='record'&&Object.hasOwn(family,id)){
  c.sample=id
 }else if(id!=='repeat'||c.stage==='sleep')return false
 if(unmuted)play(score(c))
 else stopContact()
 return true
}

function robot(old,awake,linked){
 const light=old?'#ffbd60':'#83f5ff'
 const color=old?'#d5bc8c':'#e4f2ec'
 const edge=old?'#92613b':'#76979e'
 const eyes=awake?light:'#46473c'
 const dx=old?6:-6
 return `<g transform="translate(${old?92:268} 88)">
 <ellipse cy="48" rx="36" ry="5" fill="${light}" opacity="${awake?.18:.03}"/>
 <g class="${awake?(linked?'mc-pair':old?'mc-drift':'mc-hover'):''}">
 <path d="M0 -26l${old?-4:3} -25" stroke="${edge}" stroke-width="3"/>
 <circle cx="${old?-4:3}" cy="-51" r="4" fill="${awake?'#ffcf75':edge}"/>
 <path d="M-41 1q-7 15 3 21l6 -18M41 1q7 15 -3 21l-6 -18" fill="${edge}"/>
 <circle r="35" fill="${edge}"/><circle cy="-2" r="34" fill="${color}"/>
 <path d="M-26 -18Q-18 -31 3 -31" fill="none" stroke="#fffcec" stroke-width="3" opacity=".72"/>
 ${old?'<path d="M-28 -19l5 3-2 3 6 2M-17 22l-2 3 6 3M8 -31l6 2" stroke="#856e50" fill="none" stroke-width="2"/>':''}
 <rect x="-40" y="-6" width="80" height="14" rx="6" fill="${edge}"/>
 <g transform="translate(${dx} 1)">
 <rect x="-28" y="-21" width="56" height="44" rx="19" fill="#06171f" stroke="${edge}" stroke-width="2"/>
 <path d="M-20 -11Q-15 -17 -4 -17" stroke="#a1b7bd" opacity=".58" stroke-width="1.5"/>
 <g class="${awake?'mc-eyes':''}" stroke="${eyes}" stroke-width="5" stroke-linecap="round">
 <path d="${linked?'M-14 3q4 -9 8 0M6 3q4 -9 8 0':'M-9 -7v15M9 -7v15'}"/></g>
 </g></g></g>`
}
function scene(c){
 const linked=c.stage==='record'
 const notes=score(c)
 const caption=c.stage==='sleep'?'An unlit ivory shell faces Pip.':c.stage==='listen'?'Amber · two rising tones':
  c.stage==='reply'?(c.reply==='echo'?'Cyan calls · amber answers':'Amber calls · Pip waits, then answers'):
  c.sample==='ranger'?'Two falling notes · one eye dims at a time':c.sample==='crew'?'Two quick corrections · low, then high':
  c.sample==='cart'?'Amber · the cart replies an octave higher':'Amber · cyan · both together'
 return `<figure class="mc-contact">
 <svg viewBox="0 0 360 154" role="img" aria-label="Ivory machine on the left, modern Pip on the right. ${caption}">
 <path d="M0 0h360v154H0Z" fill="#08181e"/>
 <path d="M0 0h59L22 133H0M360 0h-59l37 133h22M114 0l-9 42H84l9-42M246 0l9 42h21l-9-42" fill="#18343a"/>
 <path d="M180 6l36 59-36 58-36-58Z" stroke="#367578" fill="#0c262c"/>
 <path d="M180 29l21 36-21 35-21-35Z" stroke="#517373" fill="none"/>
 <path d="M0 128h360v26H0Z" fill="#153239"/>
 <path d="M0 128h360M115 142h58m17 -6h15m-63 12h73" stroke="#35696e"/>
 ${notes.map(([who,t,,d])=>`<circle class="mc-wave" cx="${who==='old'?92:268}" cy="88" r="39" fill="none" stroke="${who==='old'?'#ffbf68':'#8df5ff'}" stroke-width="2.4" style="animation-delay:${t}s;animation-duration:${d+.32}s"/>`).join('')}
 ${robot(true,c.stage!=='sleep',linked)}${robot(false,true,linked)}
 </svg><figcaption>${caption}</figcaption></figure>`
}
export function render({m,btn,unmuted}){
 if(m?.heart!==true)return '<p>Reach the Heart below Shaft No. 2 to investigate the source of the signal.</p>'
 const c=m.contact
 let body
 if(c.stage==='sleep'){
  body='<p>In a recess above the water sits a round machine. One of its brass arms is patched with copper wire. Pip hovers at the edge of the pool.</p>'+btn('wake','Sit beside Pip','primary')
 }else if(c.stage==='listen'){
  body='<p>The machine opens its eyes. Two notes climb the walls. Pip raises one arm and looks at you.</p>'+btn('echo','Tap the rhythm for Pip','primary')+btn('wait','Stay still and listen')
 }else if(c.stage==='reply'){
  body=(c.reply==='echo'?'<p>Pip follows your fingers. The machine echoes both notes an octave lower and leans in until its antenna touches Pip’s.</p>':'<p>The machine blinks one eye, then the other. After a long pause, Pip answers. Both drift sideways together, leaving a place beside them for you.</p>')+btn('join','Watch them synchronize','primary')
 }else{
  body='<p>Their eyes turn the same shade of amber. For a breath they hold perfectly level. You ask Pip what the other machine said.</p><p class="quote">“I’d like to keep that one.”</p>'+
   '<small>First meeting · '+(c.first==='echo'?'You tapped the rhythm':'You gave them time')+'</small>'+
   btn('again','Replay the meeting')+btn('quiet',c.quiet?'Allow amber echoes in town':'Keep Pip’s eyes cyan in town')+
   '<h3>The family resemblance</h3><p>Engineers copied the old machine’s sensors and lift system. The paired eyes, the tilt before a turn and even the little receipt tone passed down to the Sound’s working robots.</p>'+
   Object.entries(family).map(([id,[name,detail]])=>btn(id,name,c.sample===id?'primary':'action')+(c.sample===id?'<p>'+detail+'</p>':'')).join('')
 }
 const replay=c.stage==='sleep'?'':btn('repeat',unmuted?'Replay tones and light':'Replay lights · sound off')
 const back=c.first&&c.stage!=='record'?btn('return','Return to first meeting notes'):''
 return '<section class="mc-encounter"><small>The Heart · Shaft No. 2</small>'+scene(c)+body+replay+back+'</section>'
}

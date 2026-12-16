// A protected watershed cell in Cathedral Groves, separate from the eight trails.
export const station={x:125500,z:180500,label:'Longwater Listening Station',
 tip:'Two dishes still turn above the old cedar receiver house. The public tape deck is under the eaves. Try noon for the lunch shift or dusk for the walk home.'}
export const range=p=>Math.hypot(p.x-station.x,p.z-station.z)
export function solid(x,z){
 const u=x-station.x,v=z-station.z
 return (Math.abs(u)<4.7&&v> -7.2&&v< -.75)||
  (Math.abs(Math.abs(u)-9)<2.1&&Math.abs(v+8-Math.sign(u)*2)<2.1)
}
export function shift(hour){
 return hour<390||hour>=1140?'night':hour<480?'arrival':hour>=1080?'departure':hour>=720&&hour<780?'lunch':'work'
}
const notes={
 night:'Night watch · The recorder runs unattended. Please leave the porch light on.',
 arrival:'Morning shift · The crew walks in from the forestry shuttle at the bend.',
 work:'Day shift · Jo is checking the receiver. Inez is measuring drift at the west dish.',
 lunch:'Lunch break · Inez brought soup. Jo has the key to the biscuit tin.',
 departure:'Evening shift · The crew is heading down to the last shuttle. Both dishes will track overnight.'
}
export const tapes=[
 {id:'17',title:'West dish',at:'02:16',pattern:'Three short pulses, then one long low tone.',
  log:'“I checked the drive belt. It makes that squeak every forty seconds. This comes around every three.” — Jo',
  pulses:[[.15,.16,620],[.49,.16,620],[.83,.16,620],[1.56,.85,310]]},
 {id:'26',title:'Rain on the feed',at:'04:51',pattern:'Two rising whistles, an empty beat, then two more.',
  log:'“Same spacing on the east reel. We had the west one under a tarp all night.” — Inez',
  pulses:[[.1,.35,350,760],[.54,.35,350,760],[1.61,.35,350,760],[2.05,.35,350,760]]},
 {id:'41',title:'Return pass',at:'23:08',pattern:'The low note first. Three short pulses answer it.',
  log:'“Play 17 after this one. Leave the gap in. Also, whoever took the blue thermos, bring it back.” — Jo',
  pulses:[[.12,.85,310],[1.7,.16,620],[2.04,.16,620],[2.38,.16,620]]}
]
// Each archived clip repeats three times. Integrate the frequency sweep so
// the pitches and pulse times match the printed strip even on a silent device.
export function reel(tape,rate){
 const data=new Float32Array(rate*9)
 let seed=Number(tape.id),hiss=0
 for(let i=0;i<data.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  hiss=hiss*.83+(seed/4294967296-.5)*.012
  data[i]=hiss*Math.min(1,i/(rate*.05),(data.length-i)/(rate*.08))
 }
 for(let cycle=0;cycle<3;cycle++)for(const [start,length,from,to=from] of tape.pulses){
  const index=Math.round((cycle*3+start)*rate)
  for(let i=0;i<length*rate;i++){
   const t=i/rate,phase=t*(from+(to-from)*t/(2*length))
   data[index+i]+=.115*Math.sin(2*Math.PI*phase)*Math.min(1,t*38,(length-t)*16)
  }
 }
 return data
}

export function receiver(field,btn){
 const el=document.createElement('section')
 el.className='lwreceiver';el.hidden=true
 el.setAttribute('aria-label','Listening station archive')
 field.append(el)
 let audio,source,selected=0
 function stop(){
  if(source){source.onended=null;source.stop();source.disconnect();source=null}
  const b=el.querySelector('[data-lw=play]')
  if(b)b.textContent='Play tape · 9 s'
 }
 function close(){
  stop();el.hidden=true
  document.removeEventListener('visibilitychange',stop)
  if(audio){audio.close();audio=null}
 }
 function show(hour){
  stop()
  const tape=tapes[selected]
  const bars=tape.pulses.map(([at,len,f,g=f])=>'<path d="M'+(at*100)+' '+(54-f/17)+' l'+(len*100)+' '+((f-g)/17)+'"/>').join('')
  el.innerHTML='<small>Cathedral Groves &nbsp; / &nbsp; Receiver house</small><h2>Listening station</h2><p>'+notes[shift(hour)]+'</p>'+
   "<details><summary>Incoming · 2042</summary><p>Last Chance bearing. Two short, one long, two short. Both operators heard the return with the west feed down. Check the old Radio Room reels at Widow’s Inlet.</p></details>"+
   '<div class="lwbar">'+tapes.map((a,i)=>btn('tape'+i,'Reel '+a.id,i===selected?'current':'')).join('')+'</div>'+
   '<div aria-live="polite"><h3>'+tape.at+' · '+tape.title+'</h3>'+
   '<svg viewBox="0 0 300 56" aria-hidden="true"><path stroke="#335856" stroke-dasharray="2 3" d="M0 15H300M0 30H300M0 45H300M100 0V56M200 0V56"/><g stroke="#98e5c0" stroke-width="4">'+bars+'</g></svg>'+
   '<p>'+tape.pattern+' Repeats every 3 seconds.</p><p class="lwlog">'+tape.log+'</p></div>'+
   '<div class="lwbar">'+btn('play','Play tape · 9 s','primary')+btn('leaveDeck','Back outside','')+'</div><div role="status"></div>'
  el.hidden=false
  document.addEventListener('visibilitychange',stop)
  el.querySelector('[data-lw=tape'+selected+']').focus()
 }
 async function play(){
  if(source)return stop()
  try{
   const ctx=audio??=new AudioContext()
   const clip=ctx.createBuffer(1,ctx.sampleRate*9,ctx.sampleRate)
   clip.copyToChannel(reel(tapes[selected],ctx.sampleRate),0)
   const node=source=ctx.createBufferSource()
   node.buffer=clip;node.connect(ctx.destination)
   node.onended=()=>{if(source===node)stop()}
   node.start()
   el.querySelector('[data-lw=play]').textContent='Stop tape'
   await ctx.resume()
  }catch{
   stop()
   el.querySelector('[role=status]').textContent='Audio unavailable. Read the pulse strip above.'
  }
 }
 return {show,close,get open(){return !el.hidden},click(id,hour){
  if(id==='play')play()
  if(/^tape[0-2]$/.test(id)){selected=Number(id[4]);show(hour)}
 }}
}

// Three independent field readings. Only the observations belong in the save.
// A reader can solve the entire puzzle with game audio disabled.
const sites=[
 {
  id:'telegraph',name:'Telegraph',where:'Last Chance · West side of the road, 303 m north of the freight gate.',
  prompt:'Both ends of the copper wire hang loose. The relay punches two short marks, a dash and two more short marks. Which strip matches?',
  answer:'strip',choices:[['burst','Three dots, dash'],['fade','Dash, three dots'],['strip','Two dots, dash, two dots']],
  hint:'Pip taps twice on each side of the long stroke. Try the strip with five marks.',
  note:'The relay points uphill. The echo returns from 97 m farther north along the road.',
  pip:'Pip’s eyes turn amber for a beat. The arm keeps moving after you lift the battery out.'
 },
 {
  id:'station',name:'Longwater Listening Station',where:'Cathedral Groves · At the public deck between the dishes.',
  prompt:'Inez found a second voice under the static. On reel 17 the west dish recorded three short pulses at 620 Hz and a long note one octave lower. Tune to that low note.',
  answer:'west',choices:[['west','310 Hz'],['east','620 Hz'],['drift','930 Hz']],
  hint:'One octave down means half the frequency. Divide 620 by two.',
  note:'Bearing 006° from Cathedral Groves. The line runs through the old freight road in Last Chance.',
  pip:'Pip tilts toward the north before the dishes turn. Jo crosses out “geological noise” in the log.'
 },
 {
  id:'observatory',name:'Ridge observatory',where:'Last Chance · East of the road in the Headwaters, 584 m north of the gate.',
  prompt:'The rain cups hum one after another. The pulse reaches the southernmost cup first. Which way should Pip point the pickup to face the source?',
  answer:'south',choices:[['north','North, into the ridge'],['south','South, down the road'],['sky','Straight up']],
  hint:'The pulse reaches the nearest cup first. Aim toward the southern cup.',
  note:'The source lies 184 m south of the ridge along the road.',
  pip:'Pip steadies the cracked gauge with both hands. All twelve cups suddenly fall silent.'
 }
]
const targets=[['mill','Stamp mill',374],['hoist','No. 2 headframe',400],['trestle','Broken trestle',451]]
const weatherNotes=[
 'Rain bridges the copper contacts. The signal comes through strongly.',
 'Cloud cover steadies the reading.',
 'A faint signal in clear air. Pip boosts the gain.',
 'The storm doubles the signal. Pip filters out the thunder.',
 'Snow softens the clicks. Pip uses the paper trace.'
]
const feedback=new WeakMap()
export const count=m=>sites.filter(site=>m?.signal?.[site.id]===true).length
export const solved=m=>m?.signal?.solved===true&&count(m)===3
export function restore(raw){
 const signal=Object.fromEntries(sites.map(({id})=>[id,raw?.[id]===true]))
 signal.solved=raw?.solved===true&&count({signal})===3
 return signal
}

// The printed marks, text alternative and keyed tones share a timing table.
const code=['.--.','..','.--.']
const marks=[]
let clock=0
for(const letter of code){
 for(const mark of letter){
  const length=mark==='.'?1:3
  marks.push([clock,length]);clock+=length+1
 }
 clock+=2
}
function transmission(){
 return '<svg viewBox="0 0 320 42" style="width:100%;height:auto;display:block" role="img" aria-label="P, I, P in Morse code. Dot dash dash dot, dot dot, dot dash dash dot.">'+
  '<rect width="320" height="42" rx="5" fill="#092628"/><g stroke="#9be3cd" stroke-width="7" stroke-linecap="round">'+
  marks.map(([start,length])=>'<path d="M'+(10+10*start)+' 21h'+(length*10-5)+'"/>').join('')+
  '</g></svg>'
}
let audio=null
export function stopSignal(){
 const last=audio
 audio=null
 if(last)last.close().catch(()=>{})
}
function play(){
 stopSignal()
 const Context=globalThis.AudioContext||globalThis.webkitAudioContext
 if(!Context)return
 try{
  const ctx=audio=new Context()
  const finish=()=>{if(ctx===audio)stopSignal()}
  ctx.resume().catch(finish)
  for(const [start,length] of marks){
   const at=ctx.currentTime+.02+start*.1,end=at+length*.1-.012
   const osc=ctx.createOscillator(),vol=ctx.createGain()
   osc.frequency.value=740
   vol.gain.setValueAtTime(0,at)
   vol.gain.linearRampToValueAtTime(.065,at+.008)
   vol.gain.setValueAtTime(.065,end-.012)
   vol.gain.linearRampToValueAtTime(0,end)
   osc.connect(vol).connect(ctx.destination)
   if(start===marks.at(-1)[0])osc.onended=finish
   osc.start(at);osc.stop(end+.002)
  }
 }catch{stopSignal()}
}

export function act({m,place,unmuted},id){
 if(id==='replay'){
  if(unmuted&&solved(m))play()
  return false
 }
 if(solved(m))return false
 if(count(m)===3){
  if(!targets.some(([key])=>key===id))return false
  if(id!=='hoist'){
   feedback.set(m,{place,text:'Check both distances. Add 97 m to the telegraph’s 303 m, or subtract 184 m from the ridge’s 584 m.'})
   return true
  }
  m.signal.solved=true
  feedback.delete(m)
  if(unmuted)play()
  return true
 }
 const site=sites.find(q=>q.id===place)
 if(!site||m.signal?.[place]===true||!site.choices.some(([key])=>key===id))return false
 if(site.answer!==id){
  feedback.set(m,{place,text:site.hint})
  return true
 }
 m.signal??=restore()
 m.signal[place]=true
 feedback.delete(m)
 return true
}

export function render({s,m,place,weather,btn,unmuted}){
 const found=count(m),here=sites.find(q=>q.id===place),hint=feedback.get(m)
 let h='<h3>Three readings · '+found+' / 3</h3>'
 if(solved(m)){
  h+='<p class="quote">No. 2 headframe · 400 m north of the gate</p>'+transmission()+
   '<p><b>P · I · P</b> &nbsp; The transmission repeats a name. Pip reads it twice, then turns toward the shaft.</p>'+
   (unmuted?btn('replay','Replay the three letters'):'<p>Sound is off. The marks above spell Pip’s name.</p>')
 }else{
  if(hint&&hint.place===place)h+='<p role="status">'+hint.text+'</p>'
  if(found===3){
   h+='<p>The dish points to Last Chance. Along the freight road, measure 97 m north from the telegraph at 303 m and 184 m south from the ridge at 584 m. Where do the readings meet?</p>'+
    targets.map(([key,name,d])=>btn(key,name+' · '+d+' m')).join('')
  }else if(here&&!m.signal?.[place]){
   h+='<small>'+here.name+'</small><p>'+(weatherNotes[weather??s?.weather]||weatherNotes[1])+'</p><p>'+here.prompt+'</p>'+
    here.choices.map(([key,label])=>btn(key,label)).join('')
  }else if(!here){
   h+='<p>The disconnected telegraph still clicks. Try any of these three instruments in person. Each reading works in any weather, even with sound off.</p>'
  }
 }
 if(here&&m.signal?.[place])h+='<p class="quote">'+here.pip+'</p>'
 for(const {id,name,where,note} of sites){
  const done=m.signal?.[id]===true
  h+='<p><b>'+(done?'Recorded · ':'')+name+'</b><br>'+(done?note:where)+'</p>'
 }
 return h
}

// A local, opt-in mix. Stop the whole graph when the outing ends.
export function chanceSound(){
 let ctx,master,bed,next=0,noise,tapeEnd=0
 function enable(){
  if(ctx){stop();return}
  const Context=window.AudioContext||window.webkitAudioContext
  if(!Context)return
  ctx=new Context()
  ctx.resume().catch(()=>{})
  master=ctx.createGain();master.gain.value=.43;master.connect(ctx.destination)
  noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
  const data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  const src=ctx.createBufferSource(),cut=ctx.createBiquadFilter()
  bed=ctx.createGain();bed.gain.value=0;cut.frequency.value=2800
  src.buffer=noise;src.loop=true;src.connect(cut).connect(bed).connect(master);src.start()
 }
 function stop(){if(ctx)ctx.close().catch(()=>{});ctx=null;next=0;tapeEnd=0}
 function note(f,d=.4,vol=.15,delay=0,to=f,type='sine'){
  if(!ctx)return
  const at=ctx.currentTime+delay,n=ctx.createGain(),src=f?ctx.createOscillator():ctx.createBufferSource()
  if(f){src.type=type;src.frequency.setValueAtTime(f,at);src.frequency.exponentialRampToValueAtTime(to,at+d)}
  else src.buffer=noise
  n.gain.setValueAtTime(.0001,at);n.gain.exponentialRampToValueAtTime(vol,at+.011)
  n.gain.exponentialRampToValueAtTime(.0001,at+d)
  src.connect(n).connect(master);src.start(at);src.stop(at+d+.02)
 }
 function play(f,bell=false){
  for(const k of [1,2.012,3.01,4.196,5.44])note(f*k,(bell?5:2.25)/Math.sqrt(k),.33/k**1.3)
 }
 function click(){for(const d of [0,.09,.39,.68,.77]){note(980,.048,.23,d,248,'triangle');note(0,.039,.09,d)}}
 function tape(){
  if(!ctx||ctx.currentTime<tapeEnd)return
  tapeEnd=ctx.currentTime+4.8
  for(const d of [0,1.6,3.2])note(0,2.8,.048,d)
  for(const d of [.2,.76,1.32,1.88]){
   note(98,.28,.21,d,49,'triangle')
   note(0,.29,.19,d+.04)
  }
  for(const d of [2.44,2.72,3,3.84,4.12]){
   const duration=d===3?.78:.24
   note(620,duration,.24,d,606)
   note(1240,duration,.049,d,1212)
  }
 }
 function field(m,weather,indoors,animals){
  if(!ctx)return
  bed.gain.setTargetAtTime((weather===3?.18:weather===0?.091:.023)*(indoors?.33:1),ctx.currentTime,.25)
  if(ctx.currentTime<next)return
  next=ctx.currentTime+2+Math.random()*5
  const has=k=>animals.some(a=>a.kind===k&&a.distance<22)
  if(has('dog')&&Math.random()<.6)for(const d of [0,.39])note(287,.28,.19,d,88,'triangle')
  else if(has('hen'))for(const d of [0,.12,.29])note(790,.115,.08,d,430,'triangle')
  else if(has('raven')&&Math.random()<.53)note(710,.53,.058,0,322,'sawtooth')
  else if(indoors||Math.random()<.34){
   note(894,.41,.09,0,708);note(89,1.52,.12,.13,68,'triangle')
   note(0,.19,.035,.4);note(116,.28,.081,.55,71)
  }else if(Math.random()<.076){
   for(let j=0;j<9;j++){note(65+j*4,1.3,.065,.14*j,32);note(0,.52,.038,.14*j)}
  }else if(weather===0||weather===3){
   for(let i=0;i<18;i++)note(670+Math.random()*780,.12,.03,i*.089,540)
  }else note(347,1.75,.054,0,234,'triangle')
 }
 return {enable,stop,play,click,tape,field,get on(){return !!ctx}}
}

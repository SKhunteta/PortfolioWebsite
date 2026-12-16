import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'

const game=await loadGame(`
 export const phrases=Object.keys(pipPhrases)
 export function play(phrase,time,minute=720,silent=false,skip=false){
  const notes=[]
  audio={
   currentTime:time,
   createBuffer(ch,n,hz){
    const pcm=new Float32Array(n)
    return {duration:n/hz,getChannelData:()=>pcm}
   },
   createGain:()=>({gain:{},connect(){}}),
   createBufferSource:()=>({
    playbackRate:{
     setValueAtTime(value,start){Object.assign(this,{value,start})},
     linearRampToValueAtTime(endRate,end){Object.assign(this,{endRate,end})}
    },
    connect(gain){this.volume=gain.gain;return gain},
    start(at){notes.push([at-time,this.buffer,this.playbackRate.value,this.volume.value,this.playbackRate])}
   })
  }
  muted=silent
  skipping=skip
  state.minute=minute
  pipCall(phrase)
  return notes
 }
`)
assert.deepEqual(game.play('hello',0,720,true),[])
assert.deepEqual(game.play('proud',0,720,false,true),[])
assert.deepEqual(game.phrases.sort(),['content','curious','excited','hello','proud'])
const calls=new Set(),samples=new Set()
for(const [i,name] of ['hello','curious','excited','content','proud'].entries()){
 const notes=game.play(name,i)
 assert.ok(notes.length>=2)
 if(!i)assert.deepEqual(notes.map(([at,,rate])=>[at,rate]),[[0,1],[.156,1],[.372,1]])
 assert.deepEqual(game.play(name,i+.2),[])
 calls.add(JSON.stringify(notes.map(([at,buffer,rate])=>[+at.toFixed(3),buffer.duration,rate])))
 const bends=notes.filter(n=>n[4].endRate)
 assert.equal(bends.length,({curious:1})[name]??0)
 for(const [at,buffer,rate,volume,ramp] of notes){
  samples.add(buffer)
  assert.ok(rate>=.8&&rate<=1.16)
  if(ramp.endRate){
   assert.equal(ramp.start-i,at)
   assert.ok(ramp.endRate>rate)
   assert.ok(Math.abs((ramp.end-ramp.start)*(rate+ramp.endRate)/2-buffer.duration)<1e-6)
   assert.ok(ramp.end-i<.9)
  }else assert.ok(at+buffer.duration/rate<.9)
  const peak=Math.max(...buffer.getChannelData(0).map(Math.abs))
  assert.ok(peak*volume>.005&&peak*volume<.05)
 }
}
assert.equal(calls.size,5)
assert.equal(samples.size,3)
assert.ok(game.play('hello',6,1350)[0][3]<game.play('hello',7)[0][3])
console.log('Pip trailer samples, greeting timing, variants, cooldown, mute, skipping and night volume passed')

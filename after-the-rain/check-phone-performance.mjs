import assert from 'node:assert/strict'
import {phoneProfiles,framePacer} from '../public/after-the-rain/phonePerformance.js'

for(const [name,fps] of Object.entries({saver:24,balanced:30,high:60})){
 const profile=phoneProfiles[name]
 assert.equal(profile.fps,fps)
 for(const {min,start,max} of [profile.gpu,profile.software])assert.ok(min<=start&&start<=max)
 for(const hz of [30,60,90,120,144]){
  const due=framePacer(fps)
  let frames=0
  for(let i=0;i<hz*10;i++)if(due(Math.round(i*1000/hz)))frames++
  assert.equal(frames,Math.min(hz,fps)*10,name+' at '+hz+' Hz')
  assert.ok(due(30000))
  assert.ok(!due(30001),'No burst after a stall')
 }
}
console.log('Phone frame pacing passed at 30, 60, 90, 120 and 144 Hz')

import assert from 'node:assert/strict'
import {decline,leavesTown} from '../public/after-the-rain/decline.js'

function run(jobs,days,prev,base=1050){
 for(let i=0;i<days;i++)prev=decline(prev,jobs,base)
 return prev
}
const high=run(1150,30)
assert.equal(high.severity,0)
assert.equal(run(1144,100,high).severity,0)
const shock=run(1070,30,high)
assert.ok(shock.severity>.75,'Losing 80 jobs hurts even above the original baseline')
assert.ok(run(1070,1,high).severity<.1,'A one-day closure does not provoke instant flight')
assert.ok(run(1150,1,shock).severity>.5)
assert.ok(run(1150,150,shock).severity<.01,'New hiring speeds recovery')
assert.ok(run(1070,800,shock).severity<.01,'Chronic unemployment stops generating new shocks')
assert.ok(run(48,30,undefined,78).severity>run(3310,30,undefined,3340).severity)
assert.deepEqual(run(1070,30,JSON.parse(JSON.stringify(shock))),run(1070,60,high))
assert.deepEqual(decline({peak:Infinity,severity:'bad'},NaN,1050),{peak:1050,severity:0})
const s={day:0}
let departures=0,rooted=0
for(let id=1;id<=3000;id++){
 const h={id,tenure:500}
 for(s.day=1;s.day<=365;s.day++){
  assert.equal(leavesTown(s,h,2,0,0),false)
  if(leavesTown(s,h,2,1,0)){
   assert.equal(leavesTown({...s},{...h},2,1,0),true)
   assert.equal(leavesTown(s,{...h,tenure:12},2,1,0),false)
   departures++
   if(leavesTown(s,h,2,1,1))rooted++
   break
  }
 }
}
assert.ok(departures>420&&departures<600)
assert.ok(rooted>0&&rooted<departures/4)
console.log('Payroll shocks, gradual recovery, town size, deterministic departures and local ties passed')

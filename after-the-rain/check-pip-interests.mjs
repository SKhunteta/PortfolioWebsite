import assert from 'node:assert/strict'
import {interest,learned,restore,drawInterest} from '../public/after-the-rain/pipInterests.js'
import {profile} from '../public/after-the-rain/pips.js'
import {step} from '../public/after-the-rain/pipBehavior.js'

const s={day:5}
restore(s)
const see=(p,targets=[],task='stay',inside=false)=>{
 const ctx={s,t:0,d:0,dt:.1,targets:targets.map((kind,i)=>({kind,x:2+i,z:0,label:kind}))}
 const u={profile:profile(s,p),p,task,inside,x:0,z:0,y:.05,a:0,loc:{}}
 const events=[],props=[]
 for(let i=0;i<110;i++){
  ctx.t=i/10
  const g=interest(ctx,u)
  step(ctx,u,g)
  if(g)events.push(g)
  drawInterest(u,{book:'book'},(...prop)=>props.push(prop))
 }
 return {events,props,u}
}
const arthur=see({id:2,role:5,pip:0,job:'Retired surveyor'},['shop','bird'])
assert.match(arthur.events[0].label,/Counting birds/)
assert.equal(arthur.events[0].lookX,3)
assert.equal(arthur.u.loc.kind,'follow')
const nell=see({id:1,role:2,pip:3,job:'Bookseller'},[],'books',true)
assert(nell.props.length>0)
assert(nell.props.every(([mesh,...xyz])=>mesh==='book'&&xyz.every(Number.isFinite)))
assert.match(see({id:35,role:7,pip:2,job:'Sound technician'},['station']).events[0].label,/chime/)
assert.match(see({id:52,role:3,pip:4,job:'Baker'},[],'serve',true).events[0].label,/batch/)
assert.equal(see({id:27,role:0,pip:4,job:'Marine engineer'}).events.length,0)
assert.deepEqual(learned(s,1),[]) // books already a lifelong favorite
const teacher={id:4100000001,pip:5,role:-1,job:'Teacher'}
see(teacher,['crossing'])
assert.deepEqual(learned(s,teacher.id),['walking'])
const after=JSON.parse(JSON.stringify(s))
restore(after)
assert.deepEqual(after.pipInterests,s.pipInterests)
teacher.job='Retired nurse'
assert.match(see(teacher,['crossing']).events[0].label,/Watching/)
const bad={pipInterests:{1:['tools','tools','<bad>'],2:null,'4.1':['trains']}}
restore(bad)
assert.deepEqual(bad.pipInterests,{1:['tools']})
console.log('Pip occupations, shared routines, real targets, carried books and learned interests passed')

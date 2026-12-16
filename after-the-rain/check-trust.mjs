// Keep the existing check entry point for CI and saved-city regressions.
import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'
import {demolitionWarning,losesLandmark,losesSpace,recordLoss,characterLoss} from '../public/after-the-rain/civicImpact.js'
const old={age:20,value:8,style:1},park={style:4},plaza={style:5},lot={style:6}
assert.ok(losesLandmark(old,lot))
assert.match(demolitionWarning(old,lot),/permanently reduces neighborhood character/)
assert.equal(demolitionWarning({...old,age:19},lot),'')
assert.equal(demolitionWarning({...old,value:7},lot),'')
assert.equal(demolitionWarning(old,{...old,reserve:6}),'')
assert.equal(losesSpace(park,plaza),false)
assert.equal(losesSpace(plaza,null),true)
assert.match(demolitionWarning(park,lot),/lose this public space/)

const query=document.querySelector,panel=query('#panel')
document.querySelector=k=>k==='#panel'?panel:k==='#buildingName'?null:query(k)
const api='export {state,save,saveKey,validCity,survey,briefs,metrics,award,action,finishJob,advanceDays,restoreCity}'
const g=await loadGame(api),s=g.state
assert.ok(!('trust' in s))
const initial=g.survey().joy
const {profilesFor}=await import('../public/after-the-rain/migration.js')
const low=profilesFor(s,{...g.survey(),joy:0}),high=profilesFor(s,{...g.survey(),joy:100})
assert.ok(low[0].pull<high[0].pull)
for(const d of [2,3,4,5,6,7])assert.equal(low[d].pull,high[d].pull)
for(const legacy of [0,100]){
 s.trust=legacy
 assert.equal(g.survey().joy,initial)
}
s.lots[2].recognized=true
s.timeline.current.trust=100
s.log.unshift({s:'Alderton · Quieter streets promise kept · +2 trust',when:'13 Nov 2042'})
s.log.push({s:'A custom journal entry',when:'13 Nov 2042'})
assert.ok(g.save())
const h=await loadGame(api+' // legacy import'),city=h.state
assert.equal(city.cash,s.cash)
assert.equal(city.log[0].s,'Alderton · Quieter streets promise kept')
assert.equal(city.log.at(-1).s,'A custom journal entry')
assert.ok(!('trust' in city)&&!('trust' in city.timeline.current)&&!('recognized' in city.lots[2]))
assert.ok(h.validCity(city))
h.action('economy')
assert.doesNotMatch(panel.innerHTML,/public trust/i)
h.action('close')
const i=city.lots.findIndex(p=>p.style<4)
Object.assign(city.lots[i],old)
const replacement={...city.lots[i],style:6,value:5,age:0,newWork:true}
const list=city.lots.slice()
list[i]=replacement
assert.equal(characterLoss(city,list),1)
assert.deepEqual(city.lostLandmarks,[])
h.finishJob({p:replacement,i})
assert.deepEqual(city.lostLandmarks,[i])
const charm=h.survey().charm
city.lostLandmarks=[]
assert.equal(h.survey().charm,charm+1)
recordLoss(city,i)
recordLoss(city,i)
assert.equal(h.survey().charm,charm)
assert.ok(h.save())
const again=await loadGame(api+' // next load')
assert.deepEqual(again.state.lostLandmarks,[i])
assert.ok(!('trust' in JSON.parse(storage.get(h.saveKey))))
const a=again.state
a.awards=again.briefs.slice(0,4).map(b=>b[0])
Object.assign(again.metrics,{beauty:76,walk:73,joy:64})
const balance=a.cash
again.award()
assert.equal(a.cash,balance)
again.metrics.joy=65
again.award()
again.award()
assert.equal(a.cash,balance+750)
assert.equal(a.awards.length,5)
console.log('Legacy saves, public space, permanent landmark loss and the satisfaction grant passed')

import assert from 'node:assert/strict'
import {surveyForest,restoreForest,commission,income,centre} from '../public/after-the-rain/longwater.js'
import {corridorQuote,startWork,forestDay,retireWork} from '../public/after-the-rain/forestIndustry.js'
import {settlementPanel,settlementAction,advanceSettlements,outlook,settlementPlaces} from '../public/after-the-rain/atlasSettlement.js'
import {settlementBuildings,villageSolid,civicCost} from '../public/after-the-rain/atlasSettlementModel.js'
import {modes,fundLink,quoteLink,accessLimit,serviceCost,origins} from '../public/after-the-rain/settlementLinks.js'
import {linkAction} from '../public/after-the-rain/settlementPanel.js'
import {forestLot} from '../public/after-the-rain/longwater.js'
import {places} from '../public/after-the-rain/atlasGeo.js'

const {land,zone,sites,gates}=surveyForest()
const fresh=()=>{
 const state={day:0,cash:2000,weather:0,trust:90,region:{rail:[],highways:[]}}
 restoreForest(state)
 return state
}
const s=fresh(),f=s.longwater,events=[]
const act=(p,id,name='Big Creek')=>settlementAction(s,p,id,{querySelector:()=>({value:name})})
const tick=n=>{
 for(let i=0;i<n;i++){
  s.day++
  forestDay(s)
  advanceSettlements(s,text=>events.push(text))
 }
}
const protectedLand=centre(land.find(k=>zone[k]===1))
assert.equal(act(protectedLand,'found').changed,false)
assert.equal(s.cash,2000)
assert.equal(settlementPlaces({}).length,0)
const site=act(sites[0],'find').point
assert.match(settlementPanel(s,site),/Connect this site/)
assert.equal(act(site,'found').changed,false)
assert.equal(fundLink(s,site,gates[0],'river'),'')
assert.equal(act(site,'found').changed,false)
assert.equal(serviceCost(f),0)
assert.ok(places(s).some(q=>q.kind==='landing'))
tick(f.links[0].due)
assert.equal(serviceCost(f),1)
assert.match(settlementPanel(s,site),/Found village/)
s.cash=394
assert.equal(act(site,'found').changed,false)
s.cash=2000
assert.equal(act(site,'found','').changed,false)
const village=act(site,'found').point
assert.equal(s.cash,1605)
assert.equal(act(site,'found').changed,false)
assert.equal(places(s).filter(q=>q.x===site.x&&q.z===site.z).length,1)
const town=f.projects[0],v=town.village
assert.equal(v.population,12)
assert.equal(income(f),10)
assert.equal(villageSolid(f,town.x,town.z),false)
for(const b of settlementBuildings(town))assert.ok(villageSolid(f,b.x,b.z))
assert.equal(act(village,'rename','Elm "><Creek').point.name,'Elm Creek')
assert.equal(act(village,'school').changed,true)
assert.equal(act(village,'school').changed,false)
assert.equal(act(village,'market').changed,true)
assert.equal(civicCost(town),3)
assert.equal(s.cash,1435)
assert.deepEqual(settlementBuildings(town).filter(q=>q.label).map(q=>q.label),['General store','School'])
assert.ok(linkAction(s,town,'pause-0').changed)
assert.equal(serviceCost(f),0)
tick(3)
assert.equal(v.population,11)
assert.ok(forestLot(s,site,3).cost>220)
assert.match(settlementPanel(s,site),/Groceries \+30%/)
advanceSettlements(s)
assert.equal(v.population,11)
tick(14)
assert.equal(s.trust,88)
assert.ok(events.some(t=>t.includes("protest")))
assert.equal(v.population,0)
assert.equal(income(f),0)
assert.match(settlementPanel(s,village),/Abandoned/)
assert.ok(events.some(t=>t.includes('Abandoned')))
const road=corridorQuote(f,'road',[{x:site.x+300,z:site.z-160},{x:site.x+300,z:site.z+160}])
assert.equal(startWork(s,road),'')
assert.equal(outlook(f,town).access,false)
tick(road.due-s.day+1)
assert.equal(v.population,0)
assert.equal(outlook(f,town).access,false)
assert.ok(linkAction(s,town,'resume-0').changed)
tick(1)
assert.ok(v.population>0)
assert.ok(outlook(f,town).access)
assert.equal(retireWork(s,f.works[0]),'')
assert.equal(outlook(f,town).access,true)
for(const id of ['add-1','add-5','add-3'])assert.equal(act(village,id).changed,true)
assert.equal(outlook(f,town).work,12)
tick(50)
assert.equal(v.population,42)
assert.equal(income(f),12+3+2+6)
assert.deepEqual(restoreForest(structuredClone(s)).projects,f.projects)
const broken=structuredClone(s)
broken.longwater.projects[0].village={population:1e20,school:'yes',market:1,last:Infinity}
assert.deepEqual(restoreForest(broken).projects[0].village,{founded:s.day,last:s.day,isolated:0,population:12,school:false,market:false})
const legacy=structuredClone(s)
delete legacy.longwater.projects[0].village
assert.equal(restoreForest(legacy).projects[0].village.population,12)

// Housing and an existing workplace can seed a town without buying a centre.
const camp=fresh()
assert.equal(commission(camp,site,3,'Pine Lane'),'')
assert.equal(commission(camp,{x:site.x+150,z:site.z},1,'The mill'),'')
assert.equal(commission(camp,{x:site.x-150,z:site.z},3,'Second Lane'),'')
camp.day++
advanceSettlements(camp)
assert.equal(settlementPlaces(camp).length,0)
forestDay(camp)
assert.equal(fundLink(camp,site,gates[0],'river'),'')
while(camp.day<camp.longwater.links[0].due){camp.day++;forestDay(camp);advanceSettlements(camp)}
assert.equal(settlementPlaces(camp).length,1)
assert.equal(settlementPlaces(camp)[0].name,'Pine Lane')
assert.equal(outlook(camp.longwater,camp.longwater.projects[0]).beds,36)
assert.deepEqual(restoreForest(structuredClone(camp)).projects,camp.longwater.projects)
console.log('Atlas settlements · founding, jobs, services, access, decline, resettlement, treasury, collision and save migration passed')

const {loadGame,storage}=await import('./headless-game.mjs')
const {demographics}=await import('../public/after-the-rain/demographics.js')
const g=await loadGame('export {state,advanceDays,save,saveKey,parseCity,restoreCity}')
const state=g.state
assert.equal(fundLink(state,site,gates[0],'river'),'')
g.advanceDays(state.longwater.links[0].due-state.day)
assert.equal(commission(state,site,4,'Moss Bay'),'')
assert.equal(commission(state,{x:site.x+150,z:site.z},5,'Sawmill'),'')
g.advanceDays(2)
const residents=state.longwater.projects[0].village.population
assert.equal(residents,14)
const census=demographics(state,null,{town:-1,tab:0},()=>'',(name,n)=>name+' '+n)
assert.match(census,/Moss Bay 14/)
assert.ok(g.save())
const copy=g.parseCity(storage.get(g.saveKey))
g.restoreCity(copy)
assert.deepEqual(copy.longwater,state.longwater)
console.log('Atlas settlement daily ticks, demographics and city save round-trip passed')

// Build, restore mid-construction and open every type of service.
for(const mode of Object.keys(modes)){
 const t=fresh(),p={x:98500,z:409500}
 const q=quoteLink(t.longwater,p,gates[0],mode)
 assert.ok(q.link,q.error)
 t.cash=q.link.cost-1
 assert.match(fundLink(t,p,gates[0],mode),/Insufficient/)
 assert.equal(t.longwater.links.length,0)
 t.cash=2000
 assert.equal(fundLink(t,p,gates[0],mode),'')
 assert.equal(t.cash,2000-q.link.cost)
 assert.ok(fundLink(t,p,gates[0],mode))
 assert.ok(commission(t,p,4,'Too soon'))
 const forest=restoreForest(t)
 assert.equal(forest.links.length,1)
 while(t.day<q.link.due){t.day++;forestDay(t)}
 assert.equal(accessLimit(forest,p),modes[mode].limit)
 assert.equal(commission(t,p,4,'Creek'),'')
 if(mode==='ferry'){
  assert.ok(linkAction(t,p,'frequency-0').changed)
  assert.equal(serviceCost(forest),5)
  assert.equal(accessLimit(forest,p),1600)
 }
 if(q.work){
  assert.equal(retireWork(t,forest.works[0]),'')
  assert.equal(accessLimit(forest,p),0)
 }
}
const chain=fresh(),a={x:98500,z:409500},b={x:99500,z:409500}
const cf=chain.longwater
assert.ok(quoteLink(cf,site,gates[0],'ferry').error)
assert.ok(quoteLink(cf,a,b,'road').error)
for(const [from,to,mode] of [[gates[0],a,'trail'],[a,b,'road'],[b,a,'rail']]){
 assert.equal(fundLink(chain,to,from,mode),'')
 while(chain.day<cf.links.at(-1).due){chain.day++;forestDay(chain)}
 if(!cf.projects.some(q=>q.x===to.x))assert.equal(commission(chain,to,4,'Village '+to.x),'')
 assert.equal(accessLimit(cf,to),18)
}
linkAction(chain,a,'pause-0')
assert.equal(accessLimit(cf,b),0)
assert.equal(accessLimit(cf,a),0)
assert.equal(origins(cf,site).some(q=>q.village),false)
linkAction(chain,a,'resume-0')
assert.equal(accessLimit(cf,b),18)
cf.projects[0].village.population=0
assert.equal(accessLimit(cf,b),0)
cf.links.push(null,{...cf.links[0],mode:'__proto__'},{...cf.links[0],work:900})
assert.equal(restoreForest(chain).links.length,3)
console.log('Seven settlement services, bottlenecks, cycles and interrupted access passed')

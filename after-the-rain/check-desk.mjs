import assert from 'node:assert/strict'
import {matchesSite,varyConcept} from '../public/after-the-rain/commission.js'
import {detailLimit,detailUsage,preset,restore,weight} from '../public/after-the-rain/plots.js'

const building={...preset(2),bays:4,set:0,layout:0,offices:0}
assert.ok(matchesSite({...building,customName:'Other',age:20,tenants:[]},building))
for(const key of ['h','d','w','reserve','layout','offices','set','bays','mat','shop','trees','roof','art','cover','light','fountain']){
 assert.ok(!matchesSite({...building,[key]:Number(building[key])+1},building),key)
}
assert.ok(!matchesSite({...building,plan:{cells:[]}},building))
assert.ok(matchesSite({...preset(4),h:12,mat:2},preset(4)))
// A favorite matching the last preview and/or the built site must vary visibly.
for(let style=0;style<=9;style++){
 for(let mat=0;mat<=3;mat++)for(let trees=0;trees<=6;trees++){
  const site={...building,style,mat,trees},prev={...site}
  varyConcept(prev,site,site)
  for(const source of [site,prev]){
   const next={...source}
   varyConcept(next,site,prev)
   assert.ok(!matchesSite(next,site)&&!matchesSite(next,prev))
   assert.ok(next.mat>=0&&next.mat<=3&&next.trees>=0&&next.trees<=6)
  }
 }
}
const store=preset(15)
const list=Array.from({length:20},(_,i)=>({...store,x:i%5*30,z:Math.floor(i/5)*30}))
assert.equal(weight(store),22)
assert.equal(restore(list).length,list.length)
assert.deepEqual(detailUsage(list),{used:detailLimit,projected:detailLimit,remaining:0})
assert.equal(detailUsage(list,store,2).remaining,0)
assert.equal(detailUsage(list,preset(16)).remaining,-35)
assert.equal(detailUsage(list,preset(11),0).remaining,21)
assert.equal(detailUsage(list,{...preset(1),h:10},1).remaining,-1)
assert.equal(detailUsage(Array(50).fill({...preset(0),h:2})).remaining,10)
console.log('Pip alternatives, commissioning design comparison and detail capacity passed')

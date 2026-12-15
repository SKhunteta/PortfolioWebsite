import assert from 'node:assert/strict'
import {act,render,count,restore} from '../public/after-the-rain/machineRegion.js'
import {byWalk} from '../public/after-the-rain/sound.js'

const btn=(id,title)=>'<button data-act="'+id+'">'+title+'</button>'
const walk=(key,label)=>btn('walk-'+key,label)
const stops=[['lift',6,2],['stacks',0,1],['wings',5,2],['iceprint',4,1],['light',7,0]]
const ctx={m:{region:restore()},town:-1,near:null,walk,btn}
assert.equal(count(ctx.m),0)
assert.deepEqual(restore({found:['wings','wings',{},'<svg>'],opened:['wings','lift','unknown'],retry:'bad'}),{found:['wings'],opened:['lift'],retry:''})
assert.deepEqual(restore(null),restore({found:'stacks',opened:{},retry:[]}))
assert.equal(act(ctx,'read-stacks'),false)
assert.match(render(ctx),/The Stacks/)
for(const [i,[key,d,answer]] of stops.entries()){
 const read='read-'+key,solve='solve-'+key+'-'
 assert.equal(byWalk[key].d,d)
 ctx.town=d
 ctx.near=null
 assert.ok(render(ctx).includes('walk-'+key))
 assert.equal(act(ctx,read),false)
 ctx.near=key
 assert.ok(render(ctx).includes(read))
 assert.equal(act(ctx,solve+answer),false)
 assert.equal(act(ctx,read),true)
 assert.equal(act(ctx,read),false)
 assert.ok(render(ctx).includes(solve+answer))
 assert.equal(act(ctx,solve+'99'),false)
 assert.equal(act(ctx,solve+((answer+1)%3)),true)
 ctx.m.region=restore(JSON.parse(JSON.stringify(ctx.m.region)))
 assert.match(render(ctx),/Check again/)
 assert.equal(count(ctx.m),i)
 ctx.town=2
 assert.equal(act(ctx,solve+answer),false)
 ctx.town=d
 ctx.near='other'
 assert.equal(act(ctx,solve+answer),false)
 ctx.near=key
 assert.equal(act(ctx,solve+answer),true)
 assert.equal(act(ctx,solve+answer),false)
 assert.equal(count(ctx.m),i+1)
 assert.equal(render(ctx).includes('The same two eyes'),i===4)
}
ctx.town=3
ctx.m.region=restore(JSON.parse(JSON.stringify(ctx.m.region)))
assert.equal(count(ctx.m),5)
for(const label of ['1938','1991','2018','2028','optical','ranger','companion','Shaft No. 2'])assert.ok(render(ctx).includes(label))
console.log('First Machine regional leads, walking gates, clue recovery and lineage OK')

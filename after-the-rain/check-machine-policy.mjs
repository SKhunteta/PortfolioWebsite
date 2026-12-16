import assert from 'node:assert/strict'
import {act,render,restore,daily,hire,drawPolicy} from '../public/after-the-rain/machinePolicy.js'
const m={enabled:true,heart:true,policy:restore()}
const s={day:14,cash:2000,firstMachine:m,north:{towns:{10:{stock:18}}}}
const ctx={m,s,met:true,btn:(id,label)=>'['+id+']'+label}
const advance=(n=1)=>{for(let i=0;i<n;i++){s.day++;daily(s)}}
const choose=id=>{
 assert.equal(act(ctx,'set'+id),false)
 assert.equal(act(ctx,'ask'+id),true)
 assert.ok(render(ctx).includes('[set'+id+']'))
 assert.equal(act(ctx,'set'+id),true)
 assert.equal(act(ctx,'set'+id),false)
}
const initial=JSON.stringify(s)
assert.equal(act({...ctx,met:false},'askmuseum'),false)
assert.equal(daily(s),'')
assert.equal(JSON.stringify(s),initial)
assert.equal(daily({}),'')
assert.deepEqual(hire({},0),[0])
assert.equal(restore({active:'__proto__',study:Infinity,days:{museum:-20}}).active,'')
assert.equal(restore({study:-1,days:{museum:-20}}).days.museum,0)
assert.equal(restore({visits:'<img>'}).visits,0)
assert.match(render(ctx),/No charter/)
assert.equal(render(ctx).split('[ask').length,8)
act(ctx,'askmuseum')
m.policy=restore(JSON.parse(JSON.stringify(m.policy)))
assert.equal(act(ctx,'setmuseum'),false) // review never restored from disk
act(ctx,'askmuseum');act(ctx,'cancel')
assert.equal(act(ctx,'setmuseum'),false)
s.cash=90
act(ctx,'askmuseum')
assert.equal(act(ctx,'setmuseum'),false)
assert.equal(s.cash,90)
act(ctx,'cancel')
s.cash=2000
choose('museum')
assert.equal(s.cash,1890)
assert.match(render(ctx),/at TOWN HALL, 109/)
daily(s);assert.equal(s.cash,1890)
assert.equal(hire(s,5)[0],14)
assert.equal(hire(s,6)[0],0)
advance(7)
assert.equal(hire(s,5)[0],15)
assert.equal(m.policy.visits,336)
assert.equal(s.cash,1897)
m.policy=restore(JSON.parse(JSON.stringify(m.policy)))
daily(s);assert.equal(s.cash,1897)
assert.match(render(ctx),/1 of 6/)
let blocks=0
const scene={height:()=>0,cube:{},put:(shape,ink,...a)=>{blocks++;assert.ok(a.every(Number.isFinite))}}
drawPolicy(m,scene,0,0,100)
assert.equal(blocks,0)
drawPolicy(m,scene,144400,9050,256)
assert.ok(blocks>15) // gallery and the newly occupied boarding house
m.enabled=false
const old=JSON.stringify(m)
assert.deepEqual(hire(s,5),[0])
advance(22)
assert.equal(JSON.stringify(m),old)
m.enabled=true
choose('institute')
assert.equal(hire(s,6)[0],26)
assert.equal(hire(s,5)[0],0)
advance(6)
assert.equal(m.policy.study,31)
let cash=s.cash
advance()
assert.equal(s.cash,cash-2)
s.cash=101
advance()
assert.equal(m.policy.held,true)
assert.equal(s.cash,101)
assert.equal(hire(s,6)[0],0)
assert.equal(act(ctx,'resume'),false)
s.cash=1000
assert.equal(act(ctx,'resume'),true)
advance(4)
assert.equal(m.policy.study,48)
choose('publish')
cash=s.cash
advance(5)
assert.equal(s.cash,cash)
choose('license')
cash=s.cash
advance(5)
assert.equal(s.cash,cash+20)
assert.equal(hire(s,5)[0],34)
choose('reserve')
advance(7)
assert.equal(s.north.towns[10].stock,20)
choose('restrict')
advance(7)
assert.equal(s.north.towns[10].stock,21)
choose('museum')
advance(90)
assert.equal(hire(s,5)[0],20)
choose('quiet')
cash=s.cash
advance(100)
assert.equal(s.cash,cash)
assert.deepEqual(hire(s,5),[0])
assert.equal(m.policy.study,48)
console.log('Machine policy · all seven charters, finances, jobs, exhibits and continuity passed')

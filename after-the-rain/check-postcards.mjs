import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {postcards,postcard,initFound,discover,nextHint,progress} from '../public/after-the-rain/postcards.js'

const dir=new URL('../public/after-the-rain/',import.meta.url)
const source=readdirSync(dir).filter(f=>f.endsWith('.js')&&f!=='three.js').map(f=>readFileSync(new URL(f,dir),'utf8')).join('\n')
const towns=[0,2,3,4,5,6,7]

// Catalog: unique ids, every action exists in the game, every card is reachable from somewhere.
assert.equal(new Set(postcards.map(p=>p.id)).size,postcards.length)
for(const p of postcards){
 for(const key of [p.go,...(p.acts||[])])assert.ok(source.includes("'"+key),p.id+' uses unknown action '+key)
 assert.ok(p.acts||p.seen,p.id+' can never be found')
 assert.ok(towns.some(t=>p.here(t)),p.id+' is not reachable from any district')
 if(p.dest!==undefined)assert.ok(p.here(p.dest),p.id+' destination does not reach it')
 else assert.ok(p.here(0)||p.here(5),p.id+' needs a destination')
 for(const k of ['title','place','how','pip'])assert.ok(p[k]?.length>3,p.id+' needs '+k)
}

// Saves: older cities gain an empty list, junk and duplicates are dropped.
const old={}
assert.deepEqual(initFound(old),[])
const messy={found:['orca','orca','nope','snow']}
assert.deepEqual(initFound(messy),['orca','snow'])

// Actions count only where the card lives.
const s={}
assert.deepEqual(discover(s,{act:'orca',town:4}),[])
assert.deepEqual(discover(s,{act:'orca',town:0}).map(p=>p.id),['orca'])
assert.deepEqual(discover(s,{act:'orca',town:0}),[],'cards are found once')
assert.deepEqual(discover(s,{act:'worksWalk',town:6}),[],'the shipyard pier is not the spillway')
assert.deepEqual(discover(s,{act:'worksWalk',town:4}).map(p=>p.id),['spillway'])
assert.deepEqual(discover(s,{act:'food-visit3',town:2}).map(p=>p.id),['grocery'])
assert.deepEqual(discover(s,{act:'airportCar',town:0}),[])

// Live checks.
const live={town:0,platform:0,ride:false,mode:0,photo:false,x:0,viewing:false,car:false,sailing:false,airport:false,minute:1067,weather:0}
assert.deepEqual(discover(s,live),[])
assert.deepEqual(discover(s,{...live,ride:true}).map(p=>p.id),['train'])
assert.deepEqual(discover(s,{...live,town:6}).map(p=>p.id),['island'])
assert.deepEqual(discover(s,{...live,minute:1320,weather:4}).map(p=>p.id),['night','snow'])
assert.ok(s.found.every(id=>postcard(id)))
assert.deepEqual(progress(s),{found:s.found.length,total:postcards.length})

// Hints prefer what is reachable here, skip recent ones and stop when complete.
const h={found:[]}
const first=nextHint(h,4)
assert.ok(first.here(4))
assert.notEqual(nextHint(h,4,[first.id]).id,first.id)
assert.ok(!nextHint(h,6).here(2)||nextHint(h,6).here(6))
h.found=postcards.map(p=>p.id)
assert.equal(nextHint(h,0),null)
console.log('postcards ok · '+postcards.length+' cards')

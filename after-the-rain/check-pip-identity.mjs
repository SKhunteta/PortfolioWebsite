import assert from 'node:assert/strict'
import {restore,profile,bio,rename} from '../public/after-the-rain/pips.js'
import {locals} from '../public/after-the-rain/locals.js'
const s={day:0}
restore(s)
assert.deepEqual(s.pipNames,{})
const nell={id:1,pip:3,role:2}
const folio=profile(s,nell)
assert.equal(folio.name,'Folio')
assert.equal(folio.model,'Lavender')
assert.equal(folio.flying,true)
assert.match(bio(s,nell),/bookseller/)
assert.equal(folio.interests[0],'books')
assert.equal(profile(s,nell),folio)
const cottage={...locals.at(-1),pip:2,role:-1}
assert(rename(s,cottage,'   Poppy   雨 '))
assert.equal(profile(s,cottage).name,'Poppy 雨')
assert(rename(s,nell,'☂'.repeat(30)))
assert.equal(profile(s,nell).name.length,24)
const loaded=JSON.parse(JSON.stringify(s))
restore(loaded)
assert.deepEqual(profile(loaded,{...cottage}),profile(s,cottage))
assert(rename(loaded,nell,''))
assert.deepEqual(profile(loaded,nell),folio)
assert(!rename(loaded,nell,'<>'))
assert(!rename(loaded,nell,3))
assert.equal(profile(s,nell).name.length,24)
const dirty=JSON.parse('{"pipNames":{"__proto__":"bad","-1":"bad","03":"bad","4":{},"5":"<img>","6":true}}')
restore(dirty)
assert.deepEqual(dirty.pipNames,{5:'img'})
for(let id=1;id<=1000;id++){
 const p={id,pip:id%6,role:-1,origin:0}
 const a=profile(s,p)
 assert.equal(a.flying,id%2===1)
 assert.equal(a.k,p.pip)
 assert(a.year>=(a.flying?2026:2018)&&a.year<=2042)
 assert.equal(new Set(a.interests).size,3)
 for(const n of Object.values(a.personality))assert(n>=0&&n<=1)
 assert.deepEqual(a,profile({...s,day:30000},{...p,d:3,age:78,job:'Retired'}))
 assert(bio(s,p).length>25)
}
const child={id:7,pip:2,born:36525}
assert(profile(s,child).year>2100)
console.log('Pip identities, family models, names, biographies and old saves passed')

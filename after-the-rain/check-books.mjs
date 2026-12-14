// Every section must be reachable even if the player has replaced all the shops.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {titles,parseBook,shelves,reading,favorite,byResident,tenantShelf} from '../public/after-the-rain/editions.js'
import {illustration,cover} from '../public/after-the-rain/bookArt.js'
import {roster} from '../public/after-the-rain/people.js'
import {loadGame} from './headless-game.mjs'

const read=file=>readFile(new URL('../public/after-the-rain/books/'+file,import.meta.url))
assert.equal(new Set(titles.map(b=>b.title)).size,20)
assert.deepEqual(shelves.library.slice(1),titles.map(b=>b.id))
const counts={3:12,15:10,16:10,18:8,19:17,20:12}
let total=0,chapters=0
for(const b of titles){
  assert.ok(cover(b).includes(b.title))
  assert.ok(Object.keys(shelves).some(k=>k!=='library'&&shelves[k].includes(b.id)))
  const raw=String(await read(String(b.id).padStart(2,'0')+'.md'))
  const sections=parseBook(raw)
  if(counts[b.id])assert.equal(sections.length,counts[b.id],b.title)
  assert.ok(sections.length>=5&&new Set(sections.map(c=>c.name)).size===sections.length,b.title)
  const words=raw.trim().split(/\s+/).length
  assert.ok(words>=({16:900,19:1000,20:600}[b.id]||2200),b.title)
  assert.doesNotMatch(raw,/\b(TODO|TBD|lorem ipsum)\b|^##/im)
  total+=words
  chapters+=sections.length
  for(const [i,c] of sections.entries()){
    const art=illustration(b.id,i,c.name)
    if([15,16,20].includes(b.id))assert.match(art,/<figure>/)
    assert.doesNotMatch(art,/undefined|NaN/)
    const filename=art.match(/src="\.\/books\/(.+?\.jpg)"/)?.[1]
    if(filename)assert.ok((await read(filename)).byteLength>10000)
    assert.ok(c.paragraphs.every(s=>s.trim().length))
  }
}
for(const [, ...stock] of Object.values(shelves)){
  assert.equal(stock.length,new Set(stock).size)
  assert.ok(stock.every(id=>titles[id-1]))
}
assert.throws(()=>parseBook('<html>Missing book</html>'))
assert.throws(()=>parseBook('# Chapter\n\n'))
assert.equal(tenantShelf('The Rain Check',0,1),'used')
assert.equal(tenantShelf('Tidepool Books',3,4),'tidepool')

const g=await loadGame('export {state,readingSpot,walkAt,tripHud};export function travel(d){town=d;build()}')
const residents=[...roster(g.state).values()]
assert.equal(residents.filter(byResident).length,9)
const favorites=new Set()
for(const p of residents){
  const pick=favorite(p)
  assert.equal(pick.id,favorite(p).id)
  assert.ok(pick.review)
  favorites.add(pick.id)
}
assert.equal(favorites.size,20)
for(let day=0;day<15;day++){
  const e=reading(day)
  assert.ok(e.day>=day&&e.day<day+3)
  assert.ok(shelves[e.venue].includes(e.id))
  assert.ok(residents.some(p=>byResident(p)===e.id))
}
for(const [d,x,z,key] of [[0,19,-35,'rainier'],[0,9,-31,'library'],[2,10,9,'flats'],[3,17,34,'fox'],
 [4,30,-61,'print'],[5,-82,-98,'air'],[6,-36,15,'tin'],[7,-25,-14,'spruce']]){
  g.travel(d)
  g.walkAt(x,z)
  assert.equal(g.readingSpot()?.venue,key)
}
console.log(titles.length+' books, '+chapters+' sections, '+total+' words including headings, all shelves, signatures and resident recommendations passed')

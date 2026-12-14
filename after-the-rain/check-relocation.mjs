import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'

const game=await loadGame('export {state,editor,action,capacity,relocationTarget,restoreCity,validCity}')
const s=game.state,books=s.housing.areas[0].sites
// Capture the actual Studio options without simulating a focused text input.
const query=document.querySelector,panel=query('#panel')
document.querySelector=k=>k==='#panel'?panel:k==='#buildingName'?null:query(k)
const northlight=4,yard=2
const original=structuredClone(s.lots[northlight]),cash=s.cash
const ids=book=>book.leases.map(h=>h.id)
const households=ids(books[northlight])
assert.equal(original.d,17)
assert.equal(households.length,92)
game.editor(northlight)
game.action('page2')
assert.match(panel.innerHTML,/Relocate original to Terminal Yard/)
assert.equal(game.relocationTarget(northlight),yard)

// A stale offer or an undersized site must never charge or move the building.
s.lots[yard].protected=true
game.action('page2')
assert.match(panel.innerHTML,/at least 17 m deep/)
assert.doesNotMatch(panel.innerHTML,/Relocate original to/)
game.action('move2')
game.action('move19')
assert.equal(s.cash,cash)
assert.deepEqual(s.lots[northlight],original)
assert.deepEqual(ids(books[northlight]),households)

// Shallower buildings can still use the 14 m surface lots.
assert.equal(game.relocationTarget(6),19)
s.lots[yard].protected=false
game.action('page2')
game.action('move2')
assert.equal(s.cash,cash-160)
assert.deepEqual(s.lots[yard],original)
assert.equal(game.capacity(s.lots[yard],0),98)
assert.equal(s.lots[northlight].style,6)
assert.deepEqual(ids(books[yard]),households)
assert.equal(books[northlight].leases.length,0)
assert.equal(s.housing.queue.length,0)
const copy=JSON.parse(JSON.stringify(s))
assert(game.validCity(copy))
game.restoreCity(copy)
assert.deepEqual(ids(copy.housing.areas[0].sites[yard]),households)
assert.equal(copy.housing.queue.length,0)
console.log('Relocation preserves the original building and households, rejects incompatible moves and survives reload')

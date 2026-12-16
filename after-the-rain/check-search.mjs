import assert from 'node:assert/strict'
import {indexEntry,matches} from '../public/after-the-rain/finder.js'
const entries=[
 indexEntry('Ferry Green','Go to · Alderton'),
 indexEntry('Ferries','Explore','boat',null,'passage'),
 indexEntry('Treasury','Manage','treasury',null,'economy'),
 indexEntry('Businesses','Manage','shop',null,'commerce'),
 indexEntry('Bus routes','Build','bus',null,'buses'),
 indexEntry('St. Agnes Catholic Church','Go to · Mercy Harbor'),
 indexEntry('Pip and the Two Black Cats','Book · Nell Ward'),
 indexEntry('Inés Vega','Resident · Archivist'),
 indexEntry('Port Ellis Airport','Explore'),
 indexEntry('Port Ellis','Go to town'),
 indexEntry('Widow’s Inlet','Go to town')
]
const names=q=>matches(entries,q).map(x=>x.name)
assert.deepEqual(names('  MONEY  '),['Treasury'])
assert.equal(names('ferry')[0],'Ferries')
assert.deepEqual(names('bus'),['Bus routes'])
assert.deepEqual(names('cat'),['Pip and the Two Black Cats'])
assert.deepEqual(names('nell cats'),['Pip and the Two Black Cats'])
assert.deepEqual(names('Ines'),['Inés Vega'])
assert.deepEqual(names("widow's inlet"),['Widow’s Inlet'])
assert.deepEqual(names('port ellis'),['Port Ellis','Port Ellis Airport'])
assert.deepEqual(names('ellipsis'),[])
assert.deepEqual(names('   '),[])
console.log('Cross-category search, aliases, word boundaries, accents and exact names passed')

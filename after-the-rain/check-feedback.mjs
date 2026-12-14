import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {loadGame} from './headless-game.mjs'

const source=await readFile(new URL('../public/after-the-rain/game.js',import.meta.url),'utf8')
assert.doesNotMatch(source,/mailto:|@gmail\.com|@dotmail\.com|copyFeedbackEmail|email feedback/i)
const panel=document.querySelector('#panel'),query=document.querySelector
panel.querySelector=()=>({remove(){}})
document.querySelector=x=>x==='#panel'?panel:x==='#buildingName'?null:query(x)
const {settings}=await loadGame(`
 export function settings(d){town=d;panel='office';show()}
`)
for(const d of [0,2,3,4,5,6,7]){
 settings(d)
 const href=panel.innerHTML.match(/<a href="([^"]+)" target="_blank" rel="noopener noreferrer">[^]*?Send feedback<\/a>/)
 assert.equal(href?.[1],'https://after-the-rain-feedback.coatedcycle1.chatgpt.site/','Feedback form in district '+d)
 assert.doesNotMatch(panel.innerHTML,/mailto:|@gmail\.com|@dotmail\.com/i)
}
console.log('Public form link without personal addresses verified in all seven playable areas')

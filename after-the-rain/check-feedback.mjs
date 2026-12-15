import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {feedbackButton,feedbackTarget} from '../public/after-the-rain/feedback.js'
import {loadGame} from './headless-game.mjs'

const source=await readFile(new URL('../public/after-the-rain/game.js',import.meta.url),'utf8')
assert.doesNotMatch(source,/mailto:|@gmail\.com|@dotmail\.com|copyFeedbackEmail|email feedback/i)
const html=await readFile(new URL('../public/after-the-rain/index.html',import.meta.url),'utf8')
assert.ok(html.includes(feedbackButton.replace('<a ','<a id="giveFeedback" ')),'Loading and gameplay use the same link')
let welcome=''
const letter=document.querySelector('#letter')
letter.insertAdjacentHTML=(_,markup)=>{welcome+=markup}
const panel=document.querySelector('#panel'),query=document.querySelector
panel.querySelector=()=>({remove(){}})
document.querySelector=x=>x==='#letter'?letter:x==='#panel'?panel:x==='#buildingName'?null:query(x)
const {settings}=await loadGame(`
 export function settings(d){town=d;panel='office';show()}
`)
assert.ok(welcome.includes('<a class="pipFeedback" '+feedbackTarget),'Pip opens the form directly')
for(const d of [0,2,3,4,5,6,7]){
 settings(d)
 const href=panel.innerHTML.match(/<a href="([^"]+)" target="_blank" rel="noopener noreferrer">[^]*?Send feedback<\/a>/)
 assert.equal(href?.[1],'https://after-the-rain-feedback.coatedcycle1.chatgpt.site/','Feedback form in district '+d)
 assert.doesNotMatch(panel.innerHTML,/mailto:|@gmail\.com|@dotmail\.com/i)
}
console.log('Public form link without personal addresses verified in all seven playable areas')

import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'

let onInput
document.addEventListener=(event,fn)=>{if(event==='input')onInput=fn}
const {feedbackLink,feedbackLinks,feedbackTopics,copyFeedbackEmail}=await loadGame(
 'export {feedbackLink,feedbackLinks,feedbackTopics,copyFeedbackEmail}')
const address='Shreyans.khunteta@gmail.com'
assert.ok(feedbackLinks.includes('href="'+feedbackLink()+'"')&&feedbackLinks.includes('>'+address+'<'))
const anchor={},query=document.querySelector
document.querySelector=selector=>selector==='.feedback a'?anchor:query(selector)
for(const [i,topic] of feedbackTopics.entries()){
 onInput({target:{id:'feedbackTopic',value:String(i)}})
 const link=new URL(anchor.href)
 assert.equal(link.protocol,'mailto:')
 assert.equal(link.pathname,address)
 assert.equal(link.searchParams.get('subject'),'After the Rain feedback'+(i?' - '+topic:''))
 assert.deepEqual([...link.searchParams.keys()],topic==='Bug'?['subject','body']:['subject'])
 if(topic==='Bug')assert.match(link.searchParams.get('body'),/Steps to repeat/)
}
let copied
Object.defineProperty(globalThis,'navigator',{value:{clipboard:{writeText:text=>{copied=text}}}})
await copyFeedbackEmail()
assert.equal(copied,address)
console.log('Feedback recipient, subject categories, bug template and clipboard passed')

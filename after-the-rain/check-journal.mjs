import assert from 'node:assert/strict'
import {action,panel,record,restore,visitBerry} from '../public/after-the-rain/journal.js'
import {observations} from '../public/after-the-rain/tides.js'
import {decodeCity,encodeCity} from '../public/after-the-rain/save.js'

const s={day:0,minute:0,sound:{view:0},gardens:[]}
const reload=s=>restore(decodeCity(encodeCity(s)))
const pos={x:-66,z:13.6}
const api={pos,yaw:-.4,pitch:.02,onFoot:true,note:()=>{},snapshot:()=> 'data:image/jpeg;base64,/9j/2Q=='}
const btn=(id,text)=>'<button data-act="'+id+'">'+text+'</button>'
const html=()=>panel(s,0,btn,pos,0,observations(s,0,pos))
const j=restore(s)
assert.deepEqual(j,{pages:[],pins:[]})
const look=()=>record(s,0,observations(s,0,pos))
for(let i=0;i<1000;i++)look()
assert.equal(j.pages.length,1)
assert.equal(j.pages[0].entries.length,1)
action(s,0,'photo',api)
assert.equal(j.pins.length,1)
s.minute=360
look()
assert.equal(j.pages[0].entries.length,2)
s.gardens.push({x:-52,z:12,w:2,d:2,r:0,style:10})
action(s,0,'photo',{...api,yaw:1})
assert.equal(j.pins[0].last,undefined)
action(s,0,'photo',api)
assert.equal(j.pins[0].first.minute,0)
assert.equal(j.pins[0].last.minute,360)
assert.match(html(),/Local tideline/)
assert.match(html(),/Garden plots/)
assert.match(html(),/data-act="nature-journal-mark"/)
action(s,2,'photo',{...api,crouched:true})
action(s,2,'photo',api)
assert.equal(j.pins[0].last,undefined)
let crouch
action(s,2,'mark',{...api,walkAt:()=>{},setCrouch:value=>{crouch=value}})
assert.equal(crouch,true)
assert.equal(reload(s).pins[0].crouched,true)
j.pins.shift()
let mark
action(s,0,'mark',{...api,walkAt:(...args)=>{mark=args}})
assert.deepEqual(mark,[pos.x,pos.z,api.yaw,api.pitch])
assert.deepEqual(reload(s),j)
s.day=1
s.sound.view=1
look()
assert.equal(j.pages[0].entries.length,2)
action(s,0,'note',api,observations(s,0,pos))
assert.equal(j.pages[0].entries[0].view,1)
assert.match(html(),/Preview · Spring/)
visitBerry(s)
assert.equal(j.berry,undefined)
s.sound.view=0
visitBerry(s)
const checkStage=(day,wind,phase)=>{
 s.day=day
 visitBerry(s,wind)
 assert.equal(j.pages[0].entries[0].phase,phase)
}
checkStage(360,undefined,'ring')
checkStage(1100,undefined,'five')
checkStage(2200,2199,'opening')
checkStage(3000,2199,'canes')
const august=(Date.UTC(2051,7,20)-Date.UTC(2042,10,13))/86400000
checkStage(august,2199,'fruit')
assert.equal(j.pages[0].entries.length,6)
for(let i=0;i<5;i++){
 checkStage(august+i*365+120,2199,'canes')
 checkStage(august+(i+1)*365,2199,'fruit')
}
assert.equal(j.pages[0].entries.length,8)
assert.equal(j.pages[0].entries.at(-1).phase,'seeds')
const lastDay=s.day
assert.deepEqual(reload(s),j)
const alternate={day:0,minute:600}
visitBerry(alternate,0)
alternate.day=1045
assert.match(visitBerry(alternate,0),/clearing/)
for(let i=0;i<600;i++){
 s.day++
 action(s,0,'note',api,[{id:'same',phase:'adult',text:'Living.',title:'Thrush'}])
}
assert.equal(j.pages[0].entries.length,8)
assert.equal(j.pages[0].entries.at(-1).day,lastDay+1)
for(let i=0;i<1000;i++)record(s,0,[{id:'id'+i,title:'Old tree',text:'Alive.'}])
assert.equal(j.pages.length,96)
assert(j.pages.some(p=>p.d===8))
j.pins[0].first.img='data:image/jpeg;base64," onload="bad()'
j.pages[0].kind='toString'
j.pages[0].title='<img onclick="bad()">'
j.pages[0].entries[0].text='<script>bad()</script>'
j.pages.push(null)
restore(s)
assert.equal(s.journal.pins.length,0)
assert.doesNotMatch(html(),/<script>|<img onclick/)
console.log('Pip’s journal passed · tides, marked preview, camera position, archive, survey, blueberry histories and safe imports')

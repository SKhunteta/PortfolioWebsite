import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'
import {sideGaps,placeSide,validShift} from '../public/after-the-rain/frontages.js'
import {siteZ,drivewayX} from '../public/after-the-rain/quay.js'
import {envelope} from '../public/after-the-rain/apartmentEntry.js'
import {bookRoom} from '../public/after-the-rain/bookshop.js'
import {matchesSite} from '../public/after-the-rain/commission.js'
for(const span of [8,9,10,18])for(const style of [1,7]){
 if(style===7&&span<11)continue
 const min=style===7?11:8
 for(let w=min;w<=span;w++){
  const p={style,w}
  for(const edge of ['alignLeft','alignRight','alignCenter','leftGap','rightGap','w']){
   for(let value=0;value<=18;value+=.5){
    if(edge==='w'&&!Number.isInteger(value))continue
    placeSide(p,span,edge,value)
    const [l,r]=sideGaps(p,span)
    assert(l>=0&&r>=0&&l+r+p.w===span)
    assert(p.w>=min&&Number.isInteger(p.w)&&validShift(p,span))
   }
  }
 }
}
for(const side of [-1,1]){
 const site={angle:side*Math.PI/2,x:19,z:15}
 const p={style:1,w:12,d:11}
 assert.equal(siteZ(site,p),15)
 placeSide(p,18,'alignRight')
 assert.deepEqual(sideGaps(p,18),[6,0])
 assert.equal(siteZ(site,p),15-3*side)
 assert.equal(envelope(p,site,0).z,siteZ(site,p))
 assert.equal(bookRoom(p,site).z,siteZ(site,p))
 assert(!matchesSite(p,{...p,sideShift:0}))
 placeSide(p,18,'w',10)
 assert.deepEqual(sideGaps(p,18),[8,0])
 placeSide(p,18,'alignCenter')
 assert.equal(p.sideShift,undefined)
}
const query=document.querySelector,panel=query('#panel')
document.querySelector=k=>k==='#buildingName'?null:k==='#panel'?panel:query(k)
let input
document.addEventListener=(event,fn)=>{if(event==='input')input=fn}
const g=await loadGame(`
 export {state,action,editor,build,coords,draft,review,submit,simulate,validCity,parseCity,saveKey,save,blocked}
`)
const change=(id,value)=>input({target:{id,value:String(value),type:'range',nextElementSibling:{}}})
g.editor(24)
change('style',1)
assert.match(panel.innerHTML,/id="leftGap"/)
change('w',12)
change('leftGap',4)
assert.deepEqual(sideGaps(g.draft,18),[4,3])
change('rightGap',5)
assert.deepEqual(sideGaps(g.draft,18),[4,5])
assert.equal(g.draft.w,9)
g.action('alignLeft')
const {x,z}=g.coords[24]
assert.equal(siteZ(g.coords[24],g.draft),z-4.5)
assert(g.blocked(x+6.7,z-7)&&!g.blocked(x+6.7,z+7))
g.action('alignRight')
g.build() // Check the cached walls too.
assert(!g.blocked(x+6.7,z-7)&&g.blocked(x+6.7,z+7))
g.action('split')
assert.equal(g.draft.sideShift,undefined)
assert.equal(siteZ(g.coords[24],g.draft),z-4.5)
g.action('split')
g.action('alignRight')
g.submit()
if(g.review)g.action('hProceed')
assert(g.validCity(g.state))
assert.equal(g.state.jobs[0].p.sideShift,4.5)
g.simulate(8)
assert(g.save())
const s=g.parseCity(storage.get(g.saveKey))
assert(g.validCity(s))
assert.equal(s.lots[24].sideShift,4.5)
for(const invalid of [5,.25,'1',null]){
 s.lots[24].sideShift=invalid
 assert(!g.validCity(s))
}
g.editor(24)
change('style',7)
assert.equal(g.draft.sideShift,undefined)
g.action('alignRight')
assert(drivewayX(g.draft)<0)
change('style',4)
assert.equal(g.draft.sideShift,undefined)
const reload=await loadGame('export {state,coords,resumed}')
assert(reload.resumed)
assert.equal(siteZ(reload.coords[24],reload.state.lots[24]),z+4.5)
console.log('Independent setbacks, opposite frontages, picking geometry, construction and reload passed')

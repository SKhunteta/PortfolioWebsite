import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'

// Use the normal recommendation timer and the same actions as a player.
const query=document.querySelector
const letter=query('#letter'),pip=query('nav [data-act=pip]'),classes=new Set()
letter.classList.contains=name=>name==='hide'
pip.classList=classes
pip.classList.remove=name=>classes.delete(name)
document.querySelector=s=>s==='#letter'?letter:s==='nav [data-act=pip]'?pip:s==='#buildingName'?null:query(s)
const game=await loadGame(`
 export {action,shownIdea,tip,state,panel}
 export function suggest(){
  observeButton.hidden=true
  t=60;cardCheck=t
  tipSeen=[recommend(state,town).id]
  postcardTick()
 }
 export function menu(id,district){
  town=district
  panel=id
  return hubPanel()
 }
`)

game.suggest()
assert.equal(game.panel,'')
assert.ok(classes.has('hasHint'))
const suggested=game.tip.id
game.action('pip')
assert.equal(game.shownIdea.id,suggested)
assert.ok(!classes.has('hasHint'))
game.action('deferIdea')
assert.equal(game.state.guide.later,suggested)
const next=game.shownIdea.id
assert.notEqual(next,suggested)
game.action('dismissIdea')
assert.ok(game.state.guide.muted.includes(next))
game.action('close')

for(const district of [0,2,3,4,5,6,7]){
 const check=(id,actions)=>{
  const html=game.menu(id,district)
  if(id!=='views')assert.ok(html.includes('id="toolFilter"'))
  for(const action of actions)assert.ok(html.includes('data-act="'+action+'"'),district+' '+id+' '+action)
  return html
 }
 check('explore',['walkPace','crouch','books','foodGuide','worldMap','longwater','firstMachine','airport','passage','field','fisheries',district>=6?'airHome':'ride'])
 check('buildMenu',[district?'newLot':'design','newSettlement','grid','nursery','dining','groceries'])
 const manage=check('manage',['economy','population','fisheries','journal','housing','mail','commerce','hydro','yard'])
 assert.equal(manage.includes('data-act="buses"'),district<6)
 check('views',['walk','plan','orbit','film','camera','shareView','walkLoops','screensaver'])
}
console.log('Pip suggestion handoff, deferral, dismissal and tool access in seven districts passed')

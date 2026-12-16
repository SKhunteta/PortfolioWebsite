// A single clock for the district, its shore, its residents and the field book.
// Only daily() may advance a generation or settle a year's growth. Views can
// borrow a different season without spending that time in the saved world.
import * as tides from './tides.js'
import * as forestLife from './forestLife.js'
import * as salmon from './salmon.js'
import * as individuals from './individuals.js'
import * as rainLife from './rainLife.js'
import * as glacierLife from './glacierLife.js'
import * as habitats from './habitats.js'
import {watchGuide} from './whaleWatch.js'
import * as encounters from './encounters.js'
import * as journal from './journal.js'
import {season} from './seasons.js'

const guides={encounters,rainLife,individuals,tides,habitats,salmon,glacierLife,forestLife}
const modules={...guides,journal}
const all=Object.values(modules)
const drawings=all.filter(m=>m.draw)
const visits=all.filter(m=>m.walk)
const observers=all.filter(m=>m.observations)

export function restore(s){
 for(const m of all)m.restore?.(s)
}
export function daily(s){
 let changed=false
 for(const m of all)if(m.daily?.(s))changed=true
 return changed
}
export function kit(parts){
 const models=new Map()
 for(const m of all)if(m.kit)models.set(m,m.kit(parts))
 return models
}
export function draw(models,scene){
 for(const m of drawings){
  scene.models=models.get(m)
  m.draw(scene)
 }
}
export function walk(scene){
 for(const m of visits)m.walk(scene)
}
export function sights(s,d,pos,t,neighbors){
 return observers.flatMap(m=>m.observations(s,d,pos,t,neighbors))
}
export function record(s,d,seen){return journal.record(s,d,seen)}
export function panel(s,d,btn,pos,t,seen,book){
 if(book)return journal.panel(s,d,btn,pos,t,seen)
 const here=Object.values(guides).map(m=>m.panel?.(s,d,btn,pos,t)).filter(Boolean)
 const f=season(s)
 return '<section class="fieldBook soundLife"><small>Field walks &nbsp; / &nbsp; '+f.name+'</small><h2>Natural history</h2>'+
  (f.view?'<p>Season preview · Return to the calendar to keep a record of passing days.</p>':'')+
  btn('naturalist',seen.length?'Pip’s field journal · '+seen.length+' nearby':'Pip’s field journal','primary')+
  watchGuide(d,btn)+
  '<p>On foot, open Explore and tap <b>Crouch</b> (C) for a lower view. Near a find, tap <b>Inspect</b> (E). Watch for <b>Observe</b> when animals appear.</p>'+
  '<details><summary>Where to watch animals together</summary><p>Alderton Quay · Watch the seals before the first fin appears.<br>Foxglove · Listen for a hawk at the feeder, then check who gets the food.<br>Bellhaven · Keep an eye on the fish and the birds above the pier.</p></details>'+
  here.map(section=>'<article>'+section+'</article>').join('')+
  btn('field','All field walks','action')+btn('weather','Season, hour & weather','action')+
  '<p class="credits">Inspired by Richard Carstensen, Robert H. Armstrong and Rita M. O’Clair, <i>The Nature of Southeast Alaska</i> (2014). The Sound and its field records are fictional.</p></section>'
}
export function action(id,s,d,api,seen){
 const [,name,...key]=id.split('-')
 if(Object.hasOwn(modules,name))return modules[name].action?.(s,d,key.join('-'),api,seen)
}

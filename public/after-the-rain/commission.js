import {lotUse} from './fuel.js'
// A name, lease, age or an unused slider from a previous style is not a redesign.
export function matchesSite(p,site){
 if(p.split||p.edge!==site.edge||p.style!==site.style)return false
 if(p.style>=8)return true // fixed grocery formats
 const keys=['trees','art','fountain','light']
 if(p.style<4)keys.push('garage','stalls','layout','offices','reserve','w','h','d','bays','mat','set','roof','roofUse','cover','overArcade')
 if(p.style<4&&!p.layout)keys.push('shop')
 if(p.style<4&&p.cover&&site.cover&&!!p.arcade!==!!site.arcade)return false
 if(p.style===6&&lotUse(p)!==lotUse(site))return false
 if(p.style===7)keys.push('w','d','mat','reserve')
 if(p.style===5)keys.push('cover') // Terminal Yard shelter
 return keys.every(k=>(p[k]??0)===(site[k]??0))&&JSON.stringify(p.plan)===JSON.stringify(site.plan)
}

// Repeated requests can draw the same favorite. Preserve the broad intent,
// but offer a visible alternative to both the built site and the last draft.
export function varyConcept(p,site,previous){
 const repeats=()=>matchesSite(p,site)||matchesSite(p,previous)
 if(!repeats())return
 if(p.style>=8){
  p.style=p.style===8?9:8
  if(!repeats())return
  p.style=4
 }
 const cladding=p.style<4||p.style===7
 const key=cladding?'mat':'trees'
 const step=p[key]>(cladding?1:4)?-1:1
 for(let i=0;i<2&&repeats();i++)p[key]+=step
}

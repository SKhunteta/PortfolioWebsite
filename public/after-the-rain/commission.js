import {lotUse} from './fuel.js'
const authors={Self:'Chief Architect',Studio:'Eider Architects',Artist:'Alderton Arts Trust',Pip:'Pip',Robotics:'Robotics bureau'}
const startingValue=5
export function commissionRecord(design,team){
 return {...design,author:authors[team],original:team,age:0,newWork:true,value:startingValue}
}

// Older saves bundled attribution with a project score and a possible exposure.
// Keep the earned day-five bonus. The shared city trust and disruption totals
// also include unrelated events, so leave those and the journal intact.
export function restoreCommissions(s){
 for(const p of [...s.lots,...s.jobs.map(j=>j.p),s.previous?.p,...s.taste.built]){
  if(p?.risk===undefined)continue
  // Delegated projects inherited the old site's original designer.
  const delegated=p.author==='Autonomous works'&&p.risk===0&&(p.value===2||p.value===8)
  if(delegated||p.original==='Pip'||p.original==='Robotics'){
   const base=delegated?2:[1,4,2,8,12][p.risk]
   // A project could earn six points for trees and lose ten on exposure.
   // Check the score because renovations sometimes inherited an exposed flag.
   const treeBonus=p.value===base+6||p.value===base+6-10
   if(delegated)p.original='Robotics'
   p.author=authors[p.original]
   p.value=startingValue+(treeBonus?6:0)
  }
  delete p.risk
  delete p.exposed
 }
}

// A name, lease, age or an unused slider from a previous style is not a redesign.
export function matchesSite(p,site){
 if((p.sideShift||0)!==(site.sideShift||0)||p.split||p.edge!==site.edge||p.style!==site.style)return false
 if(p.style>=8)return JSON.stringify(p.plan)===JSON.stringify(site.plan)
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

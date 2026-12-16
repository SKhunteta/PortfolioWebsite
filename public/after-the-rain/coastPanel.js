import {walkHint} from './walkControls.js'
import {blocks,first,span,frontage,plans,proposal,district} from './coastRoad.js'

export function coastPanel(state,town,p,travelling,{btn,row,choose,money}){
 const r=state.region,all=frontage(r),q=proposal(r,p),s=first+span*p.block
 const endpoint=town===0||town===5
 const select=(id,label,values)=>'<label>'+label+choose('coast-'+id,values,p[id])+'</label>'
 const strip=Array.from({length:blocks},(_,b)=>{
  const amount=r.coast.slice(8*b,8*b+8).filter(Boolean).length
  return btn('front-'+b,b+1,p.block===b?'selected':'','aria-label="Block '+(b+1)+', '+amount+' sites built" style="--built:'+amount*12.5+'%"')
 }).join('')
 const signed=n=>n>0?'+'+n:String(n)
 const sites=Array.from({length:4},(_,k)=>String.fromCharCode(65+k)+' · '+
  [0,1].filter(i=>p.side===2||i===p.side).map(i=>plans[r.coast[8*p.block+2*k+i]].name.replace('Restore meadow','Meadow')).join(' / '))
 return '<small>Route 1 · 3.07 km</small><h2>Coast Road</h2>'+
  (travelling?btn('close','Back to the road','action'):endpoint?
   '<div class="buttons">'+btn('coastWalk','Walk to '+(town?'Alderton':'Port Ellis'))+btn('coastDrive','Drive there','primary')+'</div><p>Walk on the grass or pavement. Rural sections have no sidewalk. Drive with '+walkHint()+', arrows or the stick. Cruise follows the road.</p>':
   '<p>Start a walk or drive from Alderton or Port Ellis.</p>')+
  row('Developed sites',all.sites+' / '+blocks*8)+row('Gaps in the street',all.gaps?all.gaps*24+' m':'Towns linked')+
  '<p>From Alderton (1) to Port Ellis (28). Each block has four sites on either side. Fill at least one side of every 24 m stretch to join the towns.</p>'+
  '<div class="coastStrip">'+strip+'</div><h3>'+district(s)+' · Block '+(p.block+1)+'</h3>'+
  row('From the Quay',s+'–'+(s+span)+' m')+
  select('scope','Extent',['One address','Vacant sites in block','Vacant sites in next '+Math.min(blocks-p.block,4)+' blocks, including this one','All vacant sites along route'])+
  select('side','Frontage',['Inland','Bay side','Both sides'])+
  (!p.scope?select('lot','Address · inland first',sites):'')+
  select('kind','Development',plans.map(a=>a.name+' · '+money(a.cost)))+
  (p.scope?'<p>Existing buildings stay. Select one address to replace a building or restore grass.</p>':'')+
  row('Residents / jobs',signed(q.people)+' / '+signed(q.jobs))+row('Treasury',money(state.cash))+
  btn('coastApply',!q.ids.length?'No eligible sites':(q.cost>state.cash?'Need '+money(q.cost-state.cash)+' more':'Apply to '+q.ids.length+' · '+money(q.cost)),'primary',!q.ids.length||q.cost>state.cash?'disabled':'')+
  '<p>New residents and jobs count toward the nearest town. Replacing a building costs an extra $4k. Restoring land removes its population and jobs.</p>'+
  row('Road residents',all.people.toLocaleString())+row('Road jobs',all.jobs.toLocaleString())
}

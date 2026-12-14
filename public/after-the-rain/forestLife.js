// A stand is a little over an acre (64 × 64 m). Read its history only
// when it enters the view. Even a long-running city needs no tree ledger.
// The contrasting paths on till and alluvium follow the paired drawings
// in The Nature of Southeast Alaska, pp. 40 and 51. Timings are game rules.
import {footprint,isCut,appearance,methods} from './forestFootprint.js'
import {surveyForest} from './longwater.js'
import {dateOf} from './calendar.js'

const {min,max,floor,round}=Math
const yearOf=day=>dateOf(day).getUTCFullYear()||2042
const cohort=day=>{
 const date=dateOf(day)
 return yearOf(day)-2042-(date.getUTCMonth()<9?1:0)
}
const interval=384
export function restoreStands(f,old,day,valid){
 f.day=day||0
 f.storms={}
 for(const stamp of Object.values(old.storms||{}).slice(-interval)){
  if(!Number.isSafeInteger(stamp)||stamp<0||stamp>f.day)continue
  const slot=cohort(stamp)%interval
  f.storms[slot]=max(stamp,f.storms[slot]??0)
 }
 f.returning=[]
 if(Array.isArray(old.returning))for(const p of old.returning.slice(-200)){
  if(valid(p)&&Number.isSafeInteger(p.day)&&p.day>=0&&p.day<=f.day)
   f.returning.push({x:p.x,z:p.z,day:p.day})
 }
}
// One exposed cohort of stands per storm winter. Previewing a season or
// changing the weather inside the atlas cannot trigger a blowdown.
export function daily(s){
 const f=s.longwater
 if(!f)return
 f.day=s.day
 if(s.weather!==3||s.sound?.view)return
 const m=dateOf(s.day).getUTCMonth()
 if(m>1&&m<10)return
 const year=cohort(s.day),slot=year%interval
 if(f.storms[slot]===undefined||cohort(f.storms[slot])!==year)f.storms[slot]=s.day
}
export function reclaim(f,p){
 f.returning.push({x:p.x,z:p.z,day:f.day})
 if(f.returning.length>200)f.returning.shift()
}

// Keep the seed independent of age. A particular spruce keeps its place
// as it grows, and the two directions of a train trip see the same stand.
function sample(i,j,seed){
 let v=(Math.imul(i,377771)+Math.imul(j,1777331)+seed)|0
 v=Math.imul(v^(v>>>16),0x7feb352d)
 v=Math.imul(v^(v>>>15),0x846ca68b)
 return ((v^(v>>>16))>>>0)/4294967296
}
function profile(age,flood,origin,windDay,site){
 const old=age>=300
 const closure=round(25+site*42)
 const closed=!flood&&age>=closure&&age<150
 const open=age<9
 const alder=flood&&age<110
 const growth=min(1,age/closure)
 const height=old?38:alder?min(21,.7+age*.54):min(35,1+16*growth+age*.1)
 const canopy=old?.68:closed?.97:open?.12+age*.029:alder?.59:flood?.65:age>=150?.81:.35+.54*growth
 const light=1-canopy
 const browse=closed?.035:open?min(.93,.23+age*.24):old?.77:flood?.91:age>=150?.33:light
 const down=origin==='Windthrow'&&age<95
 const label=old?'Old growth':closed?'Closed hemlock':open?'Young clearing':alder?'Red alder':flood?'Open spruce':age>=150?'Mixed crowns':'Young hemlock'
 return {age,flood,origin,windDay,height,canopy,light,browse,closed,alder,old,open,down,label,
  density:closed?1:old?.64:open?.24+age*.046:alder?.76:flood?.59:.83,
  logs:down?.32*(1-age/112):old?.115:closed?.002:.034,
  floor:closed?0x403e2c:open?0x96a152:old?0x466438:flood?0x719846:0x526735}
}
export function standReader(f){
 // Index reclaimed footprints once. Each may overlap up to four stands.
 const returns=new Map(),cache=new Map(),find=footprint(f)
 const cell=x=>floor((x+32)/64)
 for(const p of f?.returning||[]){
  for(let i=cell(p.x-32);i<=cell(p.x+32);i++)for(let j=cell(p.z-32);j<=cell(p.z+32);j++){
   const k=j*10000+i
   if(!returns.has(k))returns.set(k,[])
   returns.get(k).push({...p,stand:profile(floor(((f.day||0)-p.day)/365.2425),sample(i,j,5)<.36,'Restoration',undefined,sample(i,j,7))})
  }
 }
 const now=f?.day||0
 function read(i,j,lower,grove){
  const k=j*10000+i
  if(cache.has(k))return cache.get(k)
  // A paired sample straddles the Mill River trail. The first stand
  // north is exposed in the first winter, the trailhead six years later.
  const trial=lower&&Math.abs(i)<=1&&Math.abs(j)<=1
  const flood=trial?i>0:!grove&&sample(i,j,5)<(lower?.44:.23)
  const managed=trial||lower&&sample(i,j,20)<.66
  const slot=trial?(i===0?(j===-1?0:j===0?6:28):182):floor(sample(i,j,3)*interval)
  const base=trial?55:grove?360+floor(sample(i,j,9)*420):managed?floor(sample(i,j,8)*122):floor(94+sample(i,j,9)*430)
  const windDay=f?.storms?.[slot]
  const age=windDay==null?base+floor(now/365.2425):floor((now-windDay)/365.2425)
  const stand=profile(age,flood,windDay!=null?'Windthrow':managed?'Logged':'Established',windDay,trial?.2:sample(i,j,7))
  // Readers can live for an entire flight. Bound the memoization window.
  if(cache.size>=2048)cache.clear()
  cache.set(k,stand)
  return stand
 }
 function affected(x,z,a){
  const site=find(x,z)
  if(!site)return a
  const w=site.w,origin=appearance(f,w)
  if(!isCut(w)&&w.retired==null)return {...a,origin,label:origin,age:0,logs:0,down:false,browse:0,density:0,height:0,old:false,closed:false,canopy:0,light:1,floor:w.open?0x625d51:0x936f4c}
  const age=max(0,now-(w.retired??w.day))/365.2425
  const years=floor(age+(w.planted==null?0:min(14,max(0,now-w.planted)/600)))
  if(w.retired==null&&w.type!=='clear'){
   const loss=methods[w.type][1]*max(0,1-years/32)
   const canopy=a.canopy*(1-loss)
   return {...a,origin,label:origin,canopy,light:1-canopy,logs:w.type==='salvage'?0:a.logs,
    down:w.type!=='salvage'&&a.down,density:a.density*(1-loss),browse:min(1,a.browse+loss)}
  }
  const next=profile(years,a.flood,origin,undefined,.35)
  if(age<300)next.old=false
  return {...next,age:floor(age),label:years<4?origin:next.old?'Old growth':years>=150?'Mixed crowns':next.label}
 }
 return {
  // The rail scene compresses the valley. Preserve the order of the plots.
  rail(x,s){
   const a=read(round(x/64),round((1200-s)/64),true,false)
   if(!f?.works?.length)return a
   const p=surveyForest().sites[0]
   return affected(p.x+x,p.z+1200-s,a)
  },
  // Offsets for the indices below are relative to the surveyed trailhead.
  at(x,z,r,y,trail){
   if(y<2||y>=1070||r===5||r===7)return null
   const replanted=returns.get(cell(z)*10000+cell(x))
   if(replanted)for(let n=replanted.length-1;n>=0;n--){
    const p=replanted[n]
    if((x-p.x)**2+(z-p.z)**2<=32**2){
     const work=find(x,z)?.w
     return work&&work.day>p.day?affected(x,z,p.stand):p.stand
    }
   }
   return affected(x,z,read(cell(x-trail.x),cell(z-trail.z),r===0,r===1))
  }
 }
}
export function describe(a){
 if(!a)return ''
 const history=a.origin==='Established'?'Stand age ~'+a.age+' years':a.origin+' · '+a.age+(a.age===1?' year':' years')+' ago'
 const forage=a.closed?'Little grows under the unbroken shade.':a.old?'Look for seedlings along the backs of rotting logs.':
  a.down&&a.open?'Broken trunks admit light. Blueberries can spread here.':
  a.alder?'Alders leave room for young spruce and deer forage.':
  a.browse>.6?'Light reaches the shrubs. Watch for browsing deer.':'The crowns are knitting together overhead.'
 return a.label+' · '+(a.flood?'river silt':'draining till')+'. '+history+' · '+round(100*a.canopy)+'% canopy. '+forage
}
export function panel(s,d,btn){
 if(d!==0&&d!==4)return ''
 const reader=standReader(s.longwater),stand=reader.rail(0,1264)
 return '<p><b>Mill River trail</b> · '+(stand.down?'Look for windfall 64 m north of the sign. ':'')+
  'Walk west from the sign into hemlock, then east to the alder flats. Both sides were logged in the same year.</p>'+btn('longwater','Compare the stands','action')
}

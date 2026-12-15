// Atlas coordinates are Longwater survey metres east and south. Local scenes
// have the same axes, including Stillwater (the old river diagram rotated it).
import {surveyForest,centre,width} from './longwater.js'
import {ports} from './passage.js'
import {portsNorth} from './northernRoutes.js'
import {station} from './listening.js'
import {proposals} from './settlementPanel.js'
import {settlementPlaces} from './atlasSettlement.js'
export {drawTerrain} from './atlasTerrain.js'

function origin(town){
 // North Basin and the Quay share the same streets and camera coordinates.
 return town>=8?portsNorth.find(p=>p.id===town):surveyForest().gates[town===1?0:town]
}
export function localToWorld(town,x,z){
 const p=origin(town)
 return {x:p.x+x,z:p.z+z}
}
export function worldToLocal(town,x,z){
 const p=origin(town)
 return {x:x-p.x,z:z-p.z}
}

export function places(s={}){
 const {gates,sites}=surveyForest()
 const list=[]
 for(const town of [...gates.keys(),...portsNorth.map(p=>p.id)]){
  const p=town===1?{...localToWorld(0,-11,-65),name:'North Basin'}:origin(town)
  const place={...p,id:'town-'+town,kind:'town',town}
  if(town===0||town>=5)place.port=town
  list.push(place)
 }
 sites.forEach((p,site)=>list.push({...p,id:'site-'+site,kind:'site',site}))
 list.push({...station,name:station.label,id:'listening',kind:'site'})
 const f=s.longwater
 f?.pins?.forEach((p,i)=>list.push({...p,id:'pin-'+i,kind:'pin'}))
 f?.projects?.forEach((p,i)=>{
  if(!p.village)list.push({...p,id:'project-'+i,kind:'project',project:i})
 })
 if(f?.projects?.length)list.push(...settlementPlaces(s))
 list.push(...proposals(f).filter(q=>!list.some(p=>p.x===q.x&&p.z===q.z)))
 return list
}

// Survey cell waypoints between the harbours. Reuse the same fairway past
// the northern skerries for both services. These paths don't create routes
// or alter service frequencies; callers check the live timetable.
const inlet=[[53,82],[44,76],[42,66],[45,64],[46,64]]
const channels={
 '0-5':[[96,409],[98,426],[100,429]],
 '0-6':[[96,409],[54,403]],
 '0-7':[[96,409],[54,418],[53,416]],
 '5-6':[[100,429],[56,403],[54,403]],
 '5-7':[[100,429],[53,417],[53,416]],
 '5-8':[[100,429],[48,318],[48,316]],
 '5-9':[[100,429],[70,365],[78,183],[79,182]],
 '5-10':[[100,429],[67,359],[59,152],...inlet],
 '6-7':[[54,403],[59,404],[62,408],[55,418],[53,417],[53,416]],
 '7-8':[[53,416],[54,418],[62,411],[51,323],[48,316]],
 '7-9':[[53,416],[54,418],[65,408],[78,183],[79,182]],
 '7-10':[[53,416],[54,418],[65,408],[60,155],[56,123],...inlet]
}
// The three northern districts share a standard Marine Highway landing.
const berth=id=>localToWorld(id,...(ports[id]?.berth||[-81,0]))
export function seaPath(a,b){
 if(a>b)return seaPath(b,a).reverse()
 const cells=channels[a+'-'+b]
 if(!cells)return []
 return [berth(a),...cells.map(([x,z])=>centre(z*width+x)),berth(b)]
}

import {streets,editableBlocks,additions,same} from './streetGrid.js'
import {parcelDepth} from './quay.js'
import {section,surfaces} from './streetSection.js'

// Match the two independently drawn curbs at the tapped point, including
// addresses created by subdivision. Custom blocks own their entire section.
function curbWidths(s,coords,grid,x,z){
 const widths=[s.street,s.street]
 for(const c of coords){
  const width=s.frontWidths?.[c.id]
  if(width==null)continue
  const front=frontageRoad(c,grid)
  if(front?.x!==x||z<c.z-front.length/2||z>=c.z+front.length/2)continue
  widths[front.side<0?0:1]=width
 }
 return widths
}
export function streetAt(d,grid,x,z,s,coords){
 const editable=editableBlocks(d,grid)
 let nearest=null
 for(const link of editable.concat(streets(d),d?[]:additions(d,grid))){
  const [l,t,r,b]=link
  const gap=Math.hypot(Math.max(l-x,0,x-r),Math.max(t-z,0,z-b))
  const road=grid.find(a=>same(a,link))||[l,t,r,b,d>=6?'walk':'road']
  if(nearest&&gap>=nearest.gap)continue
  const widths=!d&&s&&l===r&&[0,51,103,155].includes(l)&&!road[5]&&road[4]==='road'
   ?curbWidths(s,coords,grid,l,z):null
  const limit=widths?widths[x<l?0:1]:road[5]?road[5][0]/2:road[4]==='walk'?2:5
  if(gap<=limit)nearest={gap,link,road,widths,island:d>=6,editable:editable.includes(link)&&d<6}
 }
 return nearest
}
// Match lots by legal boundaries, including setback space and subdivided lots.
export function parcelAt(coords,x,z){
 return coords.findIndex(c=>Math.abs(x-c.x)<=parcelDepth(c)/2&&Math.abs(z-c.z)<=(c.frontage||18)/2)
}
export function streetReport({road,editable,widths,island},width,row,btn){
 const [l,t,r,b,kind]=road
 const [,lane,walk,mat,trees]=section(road,12)
 return '<small>Street inspection</small><h2>'+(kind==='walk'?'Pedestrian path':'Street')+' · '+(r-l+b-t)+' m</h2>'+
  row('Alignment',r===l?'North–south':'East–west')+row('Surface',surfaces[mat])+
  row('Centre width',(widths?widths[0]+widths[1]:road[5]||kind==='walk'?lane:l===r?width*2:10)+' m')+
  (widths&&widths.some(w=>w!==width)?row('West / east of centre',widths.join(' m / ')+' m'):'')+
  (road[5]?row('Each sidewalk',walk+' m')+row('Tree cover',trees+' / 4'):'')+
  (editable?btn('editStreet','Edit this block','primary')+'<p>Adjust sidewalks, surface and trees, or make this block pedestrian only. Review the price before building.</p>':
  island?'<p>The islands use public paths. Add a boardwalk or remove a path you built.</p>'+btn('grid','Paths & boardwalks','action'):
  kind==='walk'?'<p>Use Passage to remove this shortcut or add another.</p>'+btn('grid','Open street planner','action'):
  '<p>This route stays open for regional access. Choose a white dot in the planner to edit a local block.</p>'+btn('grid','Edit nearby streets','action'))
}

// Address IDs are stable even after subdivision. Only the curb on the
// selected side moves. The central rail reservation and piers stay clear.
export function frontageRoad(c,grid){
 const x=({19:0,37:51,68:51,86:103,120:103,138:155})[c.x]
 if(x===undefined)return null
 const block=grid.find(([a,b,u,v])=>a===x&&u===x&&b<=c.z&&v>=c.z)
 if(block?.[4]==='walk'||block?.[5])return null
 return {x,side:Math.sign(c.x-x),length:c.frontage||18}
}
export function drawCurbs(s,coords,{flat,asphalt,paving,white,end},selected=-1,preview){
 let drew=false
 for(const c of coords){
  const width=c.id===selected?preview:s.frontWidths?.[c.id]
  if(![4,5,6].includes(width)||width===s.street)continue
  const road=frontageRoad(c,s.region.grid[0])
  if(!road)continue
  const {x,side,length}=road
  // Cover the former kerb, then draw the new lane edge and sidewalk.
  const band=(a,b,h,color,m,tex)=>flat(x+side*(a+b)/2,h,c.z,b-a,length,color,m,tex,(b-a)/3,length/4)
  band(.08,width,.091,white,6,asphalt)
  band(width,6.46,.098,0xe1d8bc,5,paving)
  band(width-.38,width-.24,.104,0xf5ebcc,0,0)
  drew=true
 }
 if(drew)end()
}

// Stored edits are [west,north,east,south,surface,optional section] in whole street metres.
// A block matching a civic right of way overrides it. Other links reserve land.
import {maxRow,sectionIssue,sectionRate,renderSection} from './streetSection.js'
import {footprint,overlap,protectedLand} from './plots.js'

export const emptyGrid=()=>Array.from({length:8},()=>[])
export const same=(a,b)=>a.slice(0,4).every((v,i)=>v===b[i])
export const length=([x,z,u,v])=>u-x+v-z
export const vertical=r=>r[0]===r[2]
export function streets(id){
 if(id>=6)return [[8,-103,8,103],[126,-103,126,103],...[-44,0,46].map(z=>[-33,z,192,z])]
 const north=id?-103:-100,south=id?103:50
 const start=id===5?-63:id?-110:-56
 return [
  ...(id?[0,156]:[0,51,103,155]).map(x=>[x,north,x,south]),
  ...(id?[-21,57]:[-100,-50,0,50]).map(z=>[id===4&&z===57?-213:start,z,id?190:155,z])
 ]
}
// Keep the regional car approaches, coach route, bridges and station in service.
export function blocks(id){
 if(id>=6)return []
 const out=[]
 function runs(xs,make){
  for(let i=1;i<xs.length;i++)out.push(make(xs[i-1],xs[i]))
 }
 if(!id){
  for(const x of [51,103,155])runs([-100,-50,0,50],(a,b)=>[x,a,x,b])
  for(const z of [-100,-50,0,50])runs([-56,0,51,103,155],(a,b)=>[a,z,b,z])
 }else{
  runs([-103,-21,57,103],(a,b)=>[156,a,156,b])
  for(const z of [-21,57])if(id!==4)out.push([0,z,156,z])
 }
 return out
}
// The city keeps permanent addresses. The gaps between pairs of 18 m
// frontages leave two metres for public pedestrian passages.
export const passages=[-75,-25,25].flatMap(z=>[[0,z,51,z],[51,z,103,z],[103,z,155,z]])
export function additions(id,edits=[]){
 const fixed=blocks(id)
 return edits.filter(r=>!fixed.some(b=>same(b,r)))
}
// The 3D picker and the street planner must agree on the editable links.
// Alderton passages can be removed with the Passage tool, never widened.
export const editableBlocks=(d,grid,fixed=blocks(d))=>fixed.concat(d?additions(d,grid):[])
const orient=r=>vertical(r)?[r[1],r[0],r[3],r[2]]:r.slice(0,4)
const parallel=(a,b)=>vertical(a)===vertical(b)&&orient(a)[1]===orient(b)[1]
export function networkRoads(id,edits=[]){
 let roads=streets(id)
 for(const r of edits){
  if(r[4]==='road'){roads.push(r.slice(0,4));continue}
  const [a,,b]=orient(r)
  roads=roads.flatMap(s=>{
   const [x,z,u]=orient(s)
   if(!parallel(s,r)||a>=u||b<=x)return [s]
   const part=(l,h)=>vertical(s)?[z,l,z,h]:[l,z,h,z]
   return [...(x<a?[part(x,a)]:[]),...(b<u?[part(b,u)]:[])]
  })
 }
 // A road extended in several projects is one continuous bus/bike corridor.
 for(let i=0;i<roads.length;i++)for(let j=roads.length-1;j>i;j--){
  const a=roads[i],b=roads[j]
  if(!parallel(a,b)||!touch(a,b))continue
  roads[i]=a.map((v,k)=>k<2?Math.min(v,b[k]):Math.max(v,b[k]))
  roads.splice(j,1);j=roads.length
 }
 return roads
}
const touch=([x,z,u,v],[a,b,c,d])=>x<=c&&a<=u&&z<=d&&b<=v
export function reserve([x,z,u,v,type,design]){
 const h=design?design[0]/2:type==='road'?6.5:2
 return [(x+u)/2,(z+v)/2,(u-x)/2+h,(v-z)/2+h,'Street project']
}
export function corridors(id,edits){
 const other=additions(id,edits)
 return edits.filter(r=>other.includes(r)||r[5]).map(reserve)
}
const publicWays=['Street project','Cross street','Main street','East road','Forest walk','Cedar walk','Pier trail','Lantern walk','Crossing']
export function obstacles(land,plots){
 return [...land.filter(r=>!publicWays.includes(r[4])),...plots.map(p=>[...footprint(p),'Occupied parcel'])]
}
function connected(orig,extra){
 const reached=orig.slice(),pending=new Set(extra)
 for(const a of reached)for(const b of pending)if(touch(a,b)){
  reached.push(b);pending.delete(b)
 }
 return !pending.size
}
export function checkGrid(id,edits,areas=[]){
 if(!Array.isArray(edits)||edits.length>36)return 'Keep the district within 36 street edits.'
 const fixed=blocks(id),extra=[],original=streets(id)
 for(const r of edits){
  if(!Array.isArray(r)||![5,6].includes(r.length)||!r.slice(0,4).every(Number.isInteger)||!['road','walk'].includes(r[4]))return 'Invalid street.'
  const existing=fixed.some(b=>same(b,r))
  if(r.length===6){
   const issue=sectionIssue(r,maxRow(id,existing,vertical(r)))
   if(issue)return issue
   if(id>=6||!id&&!existing)return 'Choose a street block.'
   if(existing&&id&&areas.some(a=>overlap(a,reserve(r))))return 'Narrow the right of way to clear neighbouring plots.'
  }
  if(existing||!id&&passages.some(b=>same(b,r))){
   if(r[4]==='road'&&!r[5])return 'Already a street.'
   continue
  }
  const [x,z,u,v,kind]=r
  if(!id||id===1)return 'Use an existing block in Alderton.'
  if(id>=6&&kind==='road')return 'The islands use walking paths.'
  if(x>u||z>v||x!==u&&z!==v||length(r)<10)return 'Draw a straight link at least 10 m long.'
  const rect=reserve(r)
  if(x<(id>=6?-26:id===5?-62:-110)||u>189||z< -103||v>103)return 'Stay inside the town boundary.'
  const conflict=areas.find(b=>overlap(b,rect))
  if(conflict)return (conflict[4]||'Building')+' in the way. Try a different alignment.'
  for(const s of [...original,...extra]){
   if(vertical(s)!==vertical(r))continue
   const [l,t,h]=orient(r),[a,b,c]=orient(s)
   const gap=Math.max(l-c,a-h)
   if(t===b&&gap===0)continue
   if(gap<=0&&Math.abs(t-b)<(r[5]?r[5][0]/2:kind==='road'?6:2)+(s[5]?s[5][0]/2:s[4]==='walk'||id>=6?2:6))
    return 'Too close to a parallel street or path.'
  }
  extra.push(r)
 }
 if(edits.some((r,i)=>edits.slice(i+1).some(s=>same(s,r))))return 'Duplicate block.'
 if(!connected(original,extra))return 'Connect each link to the existing grid.'
 const roads=extra.filter(r=>r[4]==='road')
 if(!connected(networkRoads(id,edits.filter(r=>r[4]==='walk')),roads))return 'Keep new roads connected to an open street.'
 return ''
}
export function restoreGrid(grid,plots){
 return emptyGrid().map((_,id)=>{
  const e=grid?.[id]
  if(id===1||!Array.isArray(e)||!e.length)return []
  const land=id>1&&id<6?protectedLand(id,[]):[]
  if(checkGrid(id,e,obstacles(land,plots[id])))return []
  return e.map(r=>r.slice())
 })
}
// Charge only for final differences. Planning, erasing drafts and undo are free.
export const identical=(a,b)=>same(a,b)&&a[4]===b[4]&&JSON.stringify(a[5])===JSON.stringify(b[5])
export function quote(before,after){
 let cost=0,count=0
 for(const r of after)if(!before.some(b=>identical(r,b))){
  cost+=Math.ceil(length(r)*sectionRate(r))+4;count++
 }
 for(const b of before)if(!after.some(r=>same(r,b))){
  cost+=Math.ceil(length(b)*.16)+2;count++
 }
 return {cost,count}
}
export function streetScene(id,edits,kit,width=5){
 const {flat,box,end,white,asphalt,paving,wood}=kit
 const fixed=blocks(id)
 for(const r of edits){
  const [x,z,,,kind]=r,ns=vertical(r),old=fixed.some(b=>same(b,r))
  if(r[5]){renderSection(r,kit,old);continue}
  const offset=old?6:!id?width:0,n=length(r)-2*offset
  const xy=(s,k)=>ns?[x+k,z+offset+s]:[x+offset+s,z+k]
  function stripe(s,k,len,w,y,color,m=0,mat=0){
   const [u,v]=xy(s,k)
   flat(u,y,v,ns?w:len,ns?len:w,color,m,mat,(ns?w:len)/4,(ns?len:w)/4)
  }
  if(kind==='road'){
   stripe(n/2,0,n+10,9,.086,white,6,asphalt)
   if(n>10)for(const side of [-1,1])stripe(n/2,side*5.45,n-10,1.9,.09,white,5,paving)
   for(let i=8;i<n-6;i+=6)stripe(i,0,2.7,.13,.092,0xf4ce77)
  }else{
   const half=old?(id?5:ns?width:5):(id?1.85:.94)
   stripe(n/2,0,n,half*2,.101,id>=6?0xae8567:0xd6bd98,5,id>=6?wood:paving)
   for(const side of [-1,1]){
    stripe(n/2,side*(half-.22),n,.17,.108,0x537969)
    if(old)for(const i of [1,n-1]){
     const [u,v]=xy(i,side*2.2)
     box(u,.49,v,.24,.8,.24,0x25474b)
     box(u,.8,v,.25,.07,.25,0xffde9d)
    }
   }
  }
  end()
 }
}

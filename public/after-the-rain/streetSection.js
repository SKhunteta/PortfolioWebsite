// Cross-section in metres. The right of way includes two equal sidewalks.
// Any spare width goes to planted verges. Keep the centre clear for movement.
export const surfaces=['Asphalt','Red brick','Stone','Timber']
export const maxRow=(id,fixed,ns)=>!fixed?18:!id&&ns?14:12
export const section=(r,limit)=>r[5]||[Math.min(limit,12),r[4]==='road'?8:4,2,r[4]==='road'?0:2,0,0,0,0]
export function sectionIssue(r,limit){
 const a=r[5]
 if(!Array.isArray(a)||a.length!==8||!a.every(Number.isInteger))return 'Invalid block design.'
 const [row,road,walk,mat,trees,power,park,vendors]=a
 if(row<8||row>limit||road<(r[4]==='road'?5:2)||road>12||walk<1||walk>5||road+2*walk>row)
  return 'Fit the centre and both sidewalks inside the right of way.'
 if(!surfaces[mat]||trees<0||trees>4||![power,park,vendors].every(v=>v===0||v===1))return 'Invalid street features.'
 if(park&&r[4]!=='walk')return 'Choose a pedestrian block for a linear park.'
 if(vendors&&row-road<4)return 'Allow 2 m on each side for market stalls.'
 return ''
}
export function sectionRate(r){
 if(!r[5])return r[4]==='road'?.68:.29
 const [row,road,walk,mat,trees,buried,park,vendors]=r[5]
 return .11+row*.02+road*.03+walk*.04+[.02,.18,.23,.15][mat]+trees*.04+buried*.37+park*.09+vendors*.14
}
export function renderSection(r,kit,old){
 const {flat,box,end,tree,quad,asphalt,paving,wood,block}=kit
 const [x,z,u,v,kind,[row,road,walk,mat,trees,buried,park,vendors]]=r
 const ns=x===u,span=u-x+v-z,inset=old?6:Math.min(5,span/4),len=span-2*inset
 const xy=(s,k)=>ns?[x+k,z+s+inset]:[x+s+inset,z+k]
 function band(k,w,y,col,m=0,texture=0,n=len,s=len/2){
  const [a,b]=xy(s,k)
  flat(a,y,b,ns?w:n,ns?n:w,col,m,texture,(ns?w:n)/3,(ns?n:w)/3)
 }
 function solid(s,k,y,l,w,h,color){
  const [a,b]=xy(s,k)
  box(a,y,b,ns?w:l,h,ns?l:w,color)
 }
 // A narrow retrofit also covers the old lane paint beyond the new curb.
 band(0,old?Math.max(row,12):row,.128,0xa7aca3,5,paving)
 band(0,row,.133,0x799260)
 band(0,road,.141,[0x90989e,0xb26a50,0xc5c1b4,0xbc996c][mat],mat?5:6,[asphalt,paving,paving,wood][mat],old?len:span)
 if(kind==='road')for(let s=2;s<len-1;s+=5)band(0,.1,.158,0xf2d37c,0,0,2.2,s)
 for(const side of [-1,1]){
  const k=side*(row/2-walk/2)
  band(k,walk,.143,park?0x88a366:0xe5d5bc,park?0:5,paving)
  band(side*road/2,.14,.152,kind==='road'?0xe3dbc8:0x537969)
  if(kind==='walk')for(const s of [.5,len-.5])solid(s,side*(road/2-.3),.59,.22,.22,.94,0x25474b)
  if(trees||park){
   const n=Math.max(1,Math.floor(len*(trees||1)/32))
   for(let j=0;j<n;j++){
    const s=len*(j+.5)/n
    if(vendors&&side<0&&Math.abs(s-len/2)<2.6)continue
    const t=side*(row/2-.64)
    solid(s,t,.25,1.12,1.12,.23,0x617c4c)
    tree?.(...xy(s,t),3.3+(j%3)*.45,1,.34)
   }
  }
 }
 if(vendors){
  const s=len/2,k=-(row+road)/4
  solid(s,k,.61,2.7,1.28,.97,0x925c37)
  for(const i of [-1,1])solid(s+i*1.23,k,1.56,.09,.09,2.68,0x4f4439)
  for(let i=-3;i<=3;i++){
   solid(s+i*.44,k,2.65,.45,1.86,.19,i%2?0xffdfab:0xb34e37)
   solid(s+i*.32,k,1.21,.29,.65,.25,i%2?0xe4ad41:0x8aab54)
  }
  block?.(...xy(s,k),ns?.64:1.35,ns?1.35:.64)
 }
 if(!buried){
  const k=row/2-.3
  const posts=Math.max(1,Math.ceil(len/23))
  for(let j=0;j<=posts;j++){
   const s=1+j*(len-2)/posts
   solid(s,k,3.65,.18,.18,7.2,0x644738)
   solid(s,k,7.04,.13,1.14,.15,0x544336)
   if(!j||!quad)continue
   for(const offset of [-.42,.42]){
    function point(t,h){
     const [a,b]=xy(s-(len-2)*t/posts,k+offset)
     return [a,7.14-1.4*t*(1-t)+h,b]
    }
    for(let i=0;i<5;i++){
     const a=i/5,b=(i+1)/5
     quad(point(a,0),point(b,0),point(b,.065),point(a,.065),0x252b31)
    }
   }
  }
 }
 end()
}

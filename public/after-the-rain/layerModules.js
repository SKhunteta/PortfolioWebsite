import {moduleBounds} from './layerTransform.js'
import {moduleBlocks} from './modulePlots.js'
import {cellCode,material,glass,newLayer,syncLayers} from './layers.js'
import {groundPreset} from './layerGround.js'

export const kinds={
 rooms:'Rooms',cottages:'Cottages',deck:'Garden deck',greenhouse:'Greenhouse',
 shops:'Shops',bridge:'Covered bridge',canopy:'Wave roof'
}
export const blueprints={
 village:'Vertical village',gardens:'Hanging gardens',twist:'Turning tower',
 market:'Wave market',orchard:'Glass orchard',loom:'The loom',
 orbit:'Orbit House',helix:'Double helix'
}
export const blueprintNotes={
 village:'Five streets of cottages with shared decks and trees between them.',
 gardens:'Three planted crossings span a passage between two wings.',
 twist:'Each floor turns 15° around a common center.',
 market:'A rolling cedar canopy shelters the market stalls.',
 orchard:'Step back the growing houses to make sunny terraces.',
 loom:'Slide interlocking wings past one another around an open core.',
 orbit:'Stack round observation galleries on a slender shaft above the plaza.',
 helix:'Twin wings spiral around a shared core, turning 24° at each level.'
}

// These are ordinary, editable floor plans. The renderer never needs to know
// which blueprint a player started with.
export function blueprint(key){
 if(!Object.hasOwn(blueprints,key))throw new RangeError('Unknown architecture blueprint')
 const layers=[]
 const add=(kind,code,options={})=>{
  const layer={...newLayer(),kind,...options}
  layer.cells=layer.cells.map((_,i)=>typeof code==='function'?code(i%6,Math.floor(i/6)):code)
  layers.push(layer)
 }
 const steel=cellCode(3,3),cedar=cellCode(1,1),stone=cellCode(2,2)
 let trim='#dea562',ground='arcade'
 if(key==='village'){
  ground='passage'
  for(let j=0;j<5;j++){
   const garden=[1,0,2,1,0][j]
   add('cottages',(x,z)=>{
    const lot=Math.floor(x/2)
    if(lot===garden&&z<5)return 0
    return cellCode((lot+3*j)%4,(j+lot)%4)
   },{slope:2})
   if(j<4)add('deck',cedar)
  }
 }
 if(key==='gardens'){
  ground='passage'
  const wings=x=>x===0||x===5?steel:0
  for(let j=0;j<3;j++){
   const band=(x,z)=>(wings(x)||(j===1?z<3:z>2))?cedar:0
   add('rooms',wings)
   add('bridge',band)
   add('deck',band)
   add('rooms',wings)
  }
 }
 if(key==='twist'){
  trim='#ffc370'
  for(let j=0;j<12;j++){
   add('rooms',(x,z)=>z>0&&z<5?steel:0,{angle:j*15})
  }
  add('deck',(x,z)=>z>0&&z<5?stone:0,{angle:165})
 }
 if(key==='market'){
  ground='market'
  add('canopy',cedar,{slope:3})
 }
 if(key==='orchard'){
  ground='garden'
  trim='#97c9bd'
  add('shops',cedar)
  for(let j=0;j<3;j++){
   add('greenhouse',(x,z)=>z<6-j?steel:0,{slope:2})
   add('deck',(x,z)=>z<6-j?stone:0)
  }
 }
 if(key==='loom'){
  trim='#f5d9b4'
  for(let j=0;j<12;j++){
   const offset=j%4<2?1:-1
   add('rooms',(x,z)=>j%2?(x<2||x>3?cedar:0):(z<2||z>3?stone:0),
    {x:j%2?0:offset*1.3,z:j%2?offset*1.3:0})
  }
 }
 if(key==='orbit'){
  ground='plaza'
  trim='#f4ce84'
  const disk=(n,code)=>add('rooms',(x,z)=>Math.abs(x-2.5)<n&&Math.abs(z-2.5)<n?code:0,{shape:'curve'})
  disk(2,stone)
  for(let j=0;j<2;j++){
   for(let i=0;i<3;i++)disk(1,cellCode(3,1))
   disk(2,steel)
   disk(3,steel)
   disk(3,cellCode(2,3))
   disk(2,stone)
  }
  add('greenhouse',(x,z)=>Math.abs(x-2.5)<2&&Math.abs(z-2.5)<2?steel:0,{slope:3})
 }
 if(key==='helix'){
  ground='plaza'
  trim='#6cddec'
  for(let j=0;j<15;j++){
   add('rooms',(x,z)=>{
    if(x<2)return z<=2?steel:0
    if(x>3)return z>=3?cellCode(2,3):0
    return z===2||z===3?cellCode(3,1):0
   },{angle:j*24,shape:'diagonal'})
  }
 }
 return syncLayers({layers,trim,ground:groundPreset(ground)})
}

const {min,max,sin,PI,ceil}=Math
const ink=0x17333c,oak=0xb46c3d,ivory=0xffedce,gold=0xffca78
const finishes=[0xb44e34,0xdb8c43,0xd2d8c9,0x337e83]
const decks=[0xad6548,oak,0xc5c2ae,0x334b5d]
const bridges=[0xc4674e,ivory,0xd1cec4,0x356176]
const glassTints=[0xd2997e,0xb7c68c,0xc7dfe7,0x74b6b5]

// Draw in the floor's own rotated, translated and parcel-fitted frame.
// Work in metres, reserving the front edge for the shared outdoor walk.
export function drawModule(p,layer,k,y,height,j){
 const {turn,box,wall,quad,tri,tree,wood,win}=k
 const {kind,slope}=layer,dx=p.w/6,dz=p.d/6
 const blocks=moduleBlocks(layer,p)
 const above=j+1<p.plan.layers.length
 const trim=parseInt(p.plan.trim.slice(1),16)
 const rail=(x,z,w)=>{
  box(x,y+1.12,z,w,.065,.06,ink)
  for(let a of [-1,1])box(x+a*(w/2-.06),y+.65,z,.056,.96,.06,ink)
  if(w>3)for(let a=1;a<ceil(w/1.6);a++)box(x+w*(a/ceil(w/1.6)-.5),y+.65,z,.045,.96,.045,ink)
 }
 for(const {u,v,nx,nz,code,w,d,detail,walk} of blocks){
  const W=w/2,D=d/2
  const m=material(code),color=finishes[m]
  const x=(u+nx/2-3)*dx,z=(v+nz/2-3)*dz
  turn(x,z,0,()=>{
   if(kind==='canopy'){
    wave(k,w,d,x,z,p.w,p.d,y,height,slope,color,blocks.length<=8,above)
    return
   }
   box(0,y+.10,0,w,.20,d,kind==='bridge'?bridges[m]:kind==='deck'?decks[m]:oak,0,wood)
   if(detail&&w>1&&d>1)box(0,y+.115,D-.02,w,.06,.04,gold,1)
   if(!detail){
    // A checkerboard of isolated cells should not multiply trim and
    // lantern meshes by the building height.
    if(kind!=='deck'&&!walk){
     const top=above?height:height-.225
     box(0,y+(top+.2)/2,0,w*.87,top-.2,d*.8,color)
     wall(0,y+height/2,d*.405,w*.74,height*.55,0xffffff,2,win[glass(code)%2],.124,.124,u/8,v/8)
    }else if(above){
     const size=min(.15,w*.22,d*.22)
     for(const a of [-1,1])box(a*w*.33,y+height/2,-d*.33,size,height,size,ink)
    }
    return
   }
   if(kind==='deck'||walk){
    if(v+nz===6||!layer.cells[(v+nz)*6+u])rail(0,D-.055,w)
    if(above)for(const a of [-1,1])for(const b of [-1,1])
     box(a*(W-.15),y+height/2,b*(D-.15),.16,height,.16,ink)
    if(kind==='deck'){
     const n=min(4,max(1,Math.round(w/4)))
     for(let r=0;r<n;r++){
      const xx=w*((r+.5)/n-.5),zz=D-min(1.5,D)
      box(xx,y+.40,zz,min(1.3,w*.78),.4,min(1.12,d*.8),trim)
      const size=above?2.4:3.4
      tree(xx,zz,min(size,w*1.1,d*1.2),((j+r+u)%3),y+.60)
     }
    }
    return
   }
   const crossing=kind==='bridge',house=kind==='cottages',plants=kind==='greenhouse'
   const {front,back,face,width}=moduleBounds(w,d,house)
   const peak=height-.06,h=house||plants?peak-.54-.19*slope:above&&!crossing?height:peak-.15
   const facade=plants&&m===3?0x285860:crossing&&m===1?ink:color
   box(0,y+.10+h/2,(front+back)/2,width,h-.20,front-back,facade,0,plants||crossing?0:wood)
   const pane=(x,wid,top,bottom,depth=face)=>{
    wall(x,y+(top+bottom)/2,depth,wid,top-bottom,0xffffff,2,win[glass(code)%2],.124,.124,(j+u)%8/8,(j+v)%8/8)
   }
   if(above&&(house||plants))for(const a of [-1,1])for(const b of [-1,1]){
    box(a*(W-.15),y+height/2,b*(D-.15),.15,height,.15,ink)
   }
   if(house){
    pane(width*.123,width*.56,h-.18,.76)
    box(-width*.31,y+h/2+.16,face,width*.19,h-.31,.05,ink)
    box(-width*.32,y+h-.055,face+.06,.22,.09,.12,gold,1)
    box(width*.12,y+(h+.53)/2,face+.04,.049,h-.90,.06,ivory)
    rail(0,D-.055,w)
   }else{
    const panes=ceil(width/2.5)
    for(let n=0;n<panes;n++)pane(width*((n+.5)/panes-.5),width/panes-.105,h-.24,.46)
    if(crossing){
     box(0,y+.2,D-.05,w,.095,.08,gold,1)
     box(0,y+height-.12,0,w,.24,d,bridges[m])
    }else if(kind==='shops'){
     const c=[0xbc593c,0x38716a,0xe09c39][(u+j)%3]
     box(0,y+h-.36,face+.055,width,.17,min(.38,d*.31),c)
     box(0,y+h-.48,face+min(.20,d*.18),width*.9,.065,.09,gold,1)
     box(-width*.25,y+1.24,face+.04,width*.22,2,.05,ink)
    }
   }
   // Windows on the back and side walls let the same modules work on
   // the water side or when rotated away from the street.
   turn(0,(front+back)/2,PI,()=>pane(0,width*.76,h-.26,.68,(front-back)/2+.02))
   for(const s of [-1,1])turn(s*(width/2+.018),(front+back)/2,s*PI/2,()=>{
    wall(0,y+(h+.44)/2,0,(front-back)*.86,h-.86,0xffffff,2,win[1],ceil((front-back)/3)/8,.124,u/8,j%8/8)
   })
   if(house||plants){
    const ridge=y+peak,eave=y+h,lip=front+.1
    for(const edge of [front,back])tri([-width/2,eave,edge],[width/2,eave,edge],[0,ridge,edge],facade)
    for(let side of [-1,1]){
     const end=side*(W-.035)
     quad([0,ridge,lip],[end,eave,lip],[end,eave,back],[0,ridge,back],plants?glassTints[m]:ink,plants?3:0,0,1,1,side>0?.78:1)
     quad([0,ridge,lip],[end,eave,lip],[end,eave-.12,lip],[0,ridge-.12,lip],ivory)
     if(plants)for(let q=1;q<6;q++){
      const a=back+(lip-back)*q/6
      quad([0,ridge+.02,a],[end,eave+.02,a],[end,eave+.02,a+.055],[0,ridge+.02,a+.055],ivory)
     }
    }
   }
  })
 }
}

// Sample the same wave across the entire lot. A hole in the roof does not
// restart the curve at the cut. Adjacent patches agree along their edges.
function wave({box,quad},w,d,x,z,W,D,y,h,slope,color,detail,above){
 const nx=Math.round(w/W*6)*(detail?5:1),nz=Math.round(d/D*6)*(detail?2:1)
 const crest=(u,v)=>y+h-.06-slope*.425*(1-sin(PI*(2.5*(x+u)/W+.6*(z+v)/D)))
 const pt=(u,v,dip=0)=>[u,crest(u,v)-dip,v]
 for(let a=0;a<nx;a++){
  const l=w*(a/nx-.5),r=w*((a+1)/nx-.5)
  for(let b=0;b<nz;b++){
   const near=d*(b/nz-.5),far=d*((b+1)/nz-.5)
   quad(pt(l,near),pt(r,near),pt(r,far),pt(l,far),a%2?0x528f89:0x3d817b)
   if(detail)quad(pt(l,near),pt(l,far),pt(l,far,.34),pt(l,near,.34),color)
  }
  for(let end of [-d/2,d/2])quad(pt(l,end),pt(r,end),pt(r,end,.35),pt(l,end,.35),ivory)
  if(detail&&a%3===1&&w>1&&d>1){
   const v=d*.34,t=crest(l,v),drop=min(.78,t-y-.21)
   const bulb=min(.18,w-2*Math.abs(l))
   box(l,t-drop/2,v,.04,drop,.04,ink)
   box(l,t-drop-.04,v,bulb,.29,bulb,gold,1)
  }
 }
 for(let a of [-.42,.42])for(let b of [-.39,.39]){
  const u=w*a,v=d*b,H=above?h:crest(u,v)-y
  box(u,y+H/2,v,min(.15,w*.16),H,min(.15,d*.22),oak)
 }
}

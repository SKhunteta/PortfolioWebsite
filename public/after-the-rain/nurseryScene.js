import {species,size} from './nursery.js'

// Small beds use the same triangle budget at every growth stage. All
// variation is local so planting cannot change the town's scenery seed.
export function plantMesh(p,{box,tri,quad,pole,leaves,snow}){
 const {form}=species[p.species],height=size(p),base=p.raised?.42:.115
 const {cos,sin}=Math
 const stressed=p.health<45,dead=!p.health
 if(p.raised)box(0,.16,0,1.86,.52,1.86,0x956346)
 box(0,p.raised?base:.02,0,p.raised?1.7:1.52,p.raised?.04:.23,p.raised?1.7:1.52,snow?0xe2ecee:0x503d31)
 if(species[p.species].height>4){
  const evergreen=form!=='alder',w=height*(form==='spruce'?.24:evergreen?.18:.4)
  pole(0,base+height*.24,0,height*.034,height*.48,0x584239)
  for(let j=0;j<4;j++){
   const a=j*Math.PI/4,x=w*cos(a),z=w*sin(a)
   if(dead){
    const y=base+height*(.25+j*.05)
    tri([0,y,0],[x*.67,y+.14*height,z*.67],[0,y+.04*height,0],0x795642)
    continue
   }
   const tint=stressed?0xff9f63:form==='hemlock'?0xbfe6bb:form==='spruce'?0xe0ffff:0xe6f3aa
   quad([-x,base+height,-z],[x,base+height,z],[x,base,z],[-x,base,-z],tint,0,leaves[evergreen?0:2])
  }
  return
 }
 const berry=form==='berry',fern=form==='fern',lavender=form==='lavender'
 const green=stressed?0xb48339:fern?0x70a84a:lavender?0x749385:0x4b8545
 const bloom=berry?0xff9134:lavender?0xb599f1:form==='lupine'?0x8879fa:0xf1519c
 const h=height*(dead?.34:stressed?.73:1),count=berry?10:fern?13:15
 for(let j=0;j<count;j++){
  const a=j*2.4,r=.72*Math.sqrt(j/count),x=r*cos(a),z=r*sin(a)
  const top=base+h*(1-r*.53),lean=fern?.32:.7
  const point=t=>[x*(lean+(1-lean)*t),base+(top-base)*(fern?sin(t*2.4):t),z*(lean+(1-lean)*t)]
  const [u,y,v]=point(0),tip=point(1),stem=dead?0x805a40:0x739447
  tri([u-.024,y,v],tip,[u+.024,y,v],stem)
  tri([u,y,v-.024],tip,[u,y,v+.024],stem)
  if(dead)continue
  for(let i=0;i<6;i++){
   const t=.18+i*(fern||berry?.14:.085),[sx,sy,sz]=point(t)
   const reach=(berry?.25:fern?.18:.115)*(1.2-t*.65)*h/height
   for(const k of [-1,1]){
    const b=a+k*(fern?1.21:1.84)+i*(fern?0:.73)
    const mid=[sx+cos(b)*reach,sy+.07,sz+sin(b)*reach]
    tri([sx,sy,sz],mid,point(t+.12),green,0,0,.8+.2*sin(i+j))
   }
  }
  if(fern||stressed||snow)continue
  for(let k=0;k<3;k++){
   const [bx,by,bz]=point(1-k*(berry?.16:.065)),w=berry?.05:.035+k*.012
   const peak=[bx,by+w*1.6,bz],left=[bx-w,by,bz-w],right=[bx+w,by,bz-w],back=[bx,by-w,bz+w]
   tri(left,peak,right,bloom)
   tri(right,peak,back,bloom,0,0,.78)
   tri(back,peak,left,bloom,0,0,.9)
  }
 }
}

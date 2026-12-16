// A cutaway for the architect's desk. Narrow the interval of possible
// distances along sightlines from the eye (t=0) to the design (t=1).
// Testing a volume keeps the lower floors and corners in view, too.
export function obscuresDesign(eye,target,mesh){
 let start=0,end=1
 function overlaps(c,low,high,center,half){
  const near=center-half-.25-c,far=center+half+.25-c
  const left=low-c,right=high-c
  if(right>0)start=Math.max(start,near/right)
  else if(near>0)return false
  else if(right<0)end=Math.min(end,near/right)
  if(left<0)start=Math.max(start,far/left)
  else if(far<0)return false
  else if(left>0)end=Math.min(end,far/left)
  return start<=end
 }
 const {x,z,w,d,h}=target
 // Trim the edge of the lot so adjoining canopies don't make buildings
 // behind the design disappear when they share a property line.
 return overlaps(eye.y,1.5,h,mesh.cy,mesh.hy)&&
  overlaps(eye.x,x-w*.88,x+w*.88,mesh.cx,mesh.hx)&&
  overlaps(eye.z,z-d*.88,z+d*.88,mesh.cz,mesh.hz)
}

// A fast turn can take a shortcut through the building even if both
// ends of the orbit are safe. Correct the interpolated eye, not the drag.
export function outsideDesign(eye,target,aim,angle,tilt){
 const {x,z,w,d,h}=target
 const margin=1.1
 if(aim.y>=h+margin||Math.abs(eye.x-x)>=w+margin||Math.abs(eye.z-z)>=d+margin||eye.y>=h+margin)return
 const dx=-Math.sin(angle)*Math.cos(tilt),dz=Math.cos(angle)*Math.cos(tilt),dy=Math.sin(tilt)
 const r=Math.min((w+margin)/Math.abs(dx),(d+margin)/Math.abs(dz),(h+margin-aim.y)/dy)
 eye.x=x+dx*r
 eye.y=aim.y+dy*r
 eye.z=z+dz*r
}

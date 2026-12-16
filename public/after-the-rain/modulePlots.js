// Partition occupied cells into non-overlapping rectangles. Grow in depth
// first so each cottage gets its own front door, even on a narrow wing.
export function modulePlots(layer){
 const free=layer.cells.slice(),plots=[]
 const span={cottages:2,greenhouse:3,shops:2}[layer.kind]||6
 for(let i=0;i<36;i++){
  if(!free[i])continue
  const u=i%6,v=Math.floor(i/6)
  let nx=1,nz=1
  while(v+nz<6&&free[i+nz*6])nz++
  columns:while(nx<span&&u+nx<6){
   for(let j=0;j<nz;j++)if(!free[i+nx+j*6])break columns
   nx++
  }
  for(let j=0;j<nz;j++)free.fill(0,i+j*6,i+j*6+nx)
  plots.push({u,v,nx,nz,code:layer.cells[i+(nz-1)*6]})
 }
 return plots
}

// Window selection and the renderer must agree on the compact front-only
// model as well as the shared walks between groups of cottages.
export function moduleBlocks(layer,frame){
 const plots=modulePlots(layer)
 const shared=layer.kind==='cottages'&&plots.some(b=>b.nz>1)
 return plots.map(b=>{
  const w=b.nx*(frame.w/6),d=b.nz*(frame.d/6)
  return {...b,w,d,detail:plots.length<=8&&w>=.75&&d>=.85,walk:shared&&b.nz===1}
 })
}

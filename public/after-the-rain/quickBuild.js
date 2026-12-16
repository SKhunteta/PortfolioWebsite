// Ready-to-build starters use the same designs, permits and save format as the
// full editor. Choosing a starter replaces the preview, never the live site.
export const buildingStarters={
 apartments:{name:'Apartments',description:'Homes above a shop',style:1,heights:[2,4,6]},
 house:{name:'House',description:'One detached home',style:7,heights:[0,0,0]},
 offices:{name:'Offices',description:'Workspaces on every floor',style:3,heights:[2,4,8]},
 tower:{name:'Tower',description:'High-rise homes',style:3,heights:[8,12,18]}
}
export const buildingSizes=['Compact','Standard','Large']

export function quickDesign(base,type='apartments',size=1,maxDepth=28){
 const starter=buildingStarters[type]
 if(!starter||!Number.isInteger(size)||!buildingSizes[size])return null
 const house=type==='house',h=starter.heights[size]
 // City saves retain an unused positive height for detached houses; regional
 // saves retain zero. Keep both existing formats valid.
 const p={...base,style:starter.style,h:house&&base.r==null?1:h,
  w:(house?(base.r==null?[11,13,16]:[9,11,16]):[12,16,18])[size],d:Math.min(maxDepth,[10,13,14][size]),
  mat:house?1:starter.style,bays:5,shop:0,set:0,reserve:type==='apartments'||type==='tower'?2:0,
  trees:1,light:true,art:false,fountain:false,cover:!house,roof:false}
 for(const key of ['plan','business','tenants','vacancy','layout','offices','fuel','stack','deck',
  'garage','stalls','extraBays','requiredParking','sideShift','edge','split','arcade','overArcade','roofUse'])delete p[key]
 if(type==='offices'){p.layout=4;p.offices=h}
 return p
}

export function starterControls({type,size,custom},btn){
 return '<div class="buildingStarters" role="group" aria-label="Building type">'+
  Object.entries(buildingStarters).map(([id,s])=>btn('buildingType-'+id,
   '<b>'+s.name+'</b><span>'+s.description+'</span>','buildingStarter',
   'aria-pressed="'+(!custom&&type===id)+'"')).join('')+'</div>'+
  '<div class="buildingSizes" role="group" aria-label="Building size">'+buildingSizes.map((name,i)=>
   btn('buildingSize-'+i,name,'','aria-pressed="'+(!custom&&size===i)+'"')).join('')+'</div>'+
  (custom?'<p class="quickHint">Custom design. Choosing a starter or size replaces this preview.</p>':'')
}

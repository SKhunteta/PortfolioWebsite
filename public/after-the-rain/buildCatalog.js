import {lotUse} from './fuel.js'

// Preserve the numeric style IDs used by saves, including the two different
// starting indexes for civic facilities in Alderton and the regional towns.
const sections=['Buildings','Civic buildings','Parks & public spaces','Transit & streets']
const shortcuts=['Buildings','Civic','Parks','Transit']
function category(style,regional){
 if(style>=(regional?17:10))return 1
 if(style===4||style===5||regional&&style>=10&&style<=14)return 2
 if(style===6||regional&&style===9)return 3
 return 0
}

export function designPicker(p,regional,styles,infill=false){
 const id=regional?'lot-style':'style'
 const groups=sections.map(()=>[])
 const option=(name,value,active)=>'<option value="'+value+'"'+(active?' selected':'')+'>'+name+'</option>'
 styles.forEach((name,k)=>{
  if(!infill||k<4)groups[category(k,regional)].push(option(name,k,!p.plan&&p.style===k))
 })
 if(infill&&!p.plan&&p.style>=4)groups[0].push(option('Choose infill…',4,true))
 if(p.plan){
  const group=category(p.style,regional)
  groups[group].push(option(group===1?'Custom · '+styles[p.style]:'Custom architecture',styles.length,true))
 }
 return '<select aria-label="'+(regional?'Project type':'Design')+'" id="'+id+'">'+groups.map((items,i)=>items.length?
  '<optgroup label="'+sections[i]+'">'+items.join('')+'</optgroup>':'').join('')+'</select>'
}

export function buildCatalog({town,sites,selected,plantings,port,btn,link,bus,firms,address,designName}){
 const existing=sections.map(()=>[])
 sites.forEach((p,i)=>{
  // Vacant Eastbank and infill lots use the surface lot style until developed.
  if(!town&&i>=24&&p.style===6&&!p.newWork&&!lotUse(p))return
  const name=address(town,i)+' · '+designName(p,!!town)
  existing[category(p.style,town)].push(link('property-'+i,name))
 })
 function section(i,content){
  const list=existing[i]
  return '<section><h3 id="category-'+i+'" tabindex="-1">'+sections[i]+'</h3>'+content+
   (list.length?'<details><summary>Edit existing · '+list.length+'</summary>'+list.join('')+'</details>':'')+'</section>'
 }
 return '<div class="buildShortcuts">'+shortcuts.map((title,i)=>btn('category-'+i,title,'','aria-controls="category-'+i+'"')).join('')+'</div>'+
  link('grid',town>=6?'Paths & boardwalks':'Edit street sections')+
  (town>=6?'<p>Connect two points to add a boardwalk.</p>':'<p>Tap a white dot to edit a block.</p>')+
  section(0,btn('newBuilding','New building','primary')+
   link(town?'newLot':'design',town?'Repeat last design':'Design · '+address(0,selected))+
   link('east',town?(town>=6?'Build along Cedar Walk':'Build along East Road'):'Eastbank · 24 more sites')+
   link('dining','Restaurants & fast food')+link('groceries','Groceries & supermarkets')+firms+
   '<p>Check payback before you build. Pay in full or finance with 20% down.</p>')+
  section(1,link('community-0','Schools & childcare')+link('community-1','Accessibility')+link('community-2','Local music & venues'))+
  section(2,link('green-4','New public park')+link('green-5','New civic plaza')+link('nursery','Trees & plants')+
   (!town&&plantings?link('plantList','My plantings · '+plantings):''))+
  section(3,bus+(town<6?link('railProjects','Regional stations & rail extensions')+link('highways','Highways & exits')+
   link('parking','Street parking & garages')+link('fuel','EV charging & gas stations')+link('cars','Cars & parking'):'')+
   (port?link('wharf','Design ferry terminal'):'')+link('metro','Regional map & transport'))+
  '<hr><h3>Land & development</h3>'+link('plan','Pan across town')+(town?link('town','Town projects')+link('lots','My projects'):'')+
  link('newSettlement','Start a settlement · Connect to a town')+link('coast','Coast Road · Develop land')+
  link('forestry','Logging & forest routes')+link('forestLand','Longwater · Land use')
}

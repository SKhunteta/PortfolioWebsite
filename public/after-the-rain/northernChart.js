import {northName,portsNorth,routesNorth} from './northernRoutes.js'

// Each curve is a direct crossing, with distinct colors for the two ports.
const nodes={7:[76,291],5:[161,254],8:[118,189],9:[144,105],10:[115,30]}
const links=[
 // ports, marine service, path between markers, position of duration
 [7,10,true,'M76 291 Q8 291 8 222 V60 Q8 14 115 30',18,60],
 [7,9,true,'M76 291 Q38 275 38 228 V135 Q38 79 144 105',38,183],
 [7,8,true,'M76 291 Q71 267 71 218 Q71 178 118 189',71,265],
 [5,10,true,'M161 254 C51 277 22 242 22 178 V91 Q22 30 115 30',22,106],
 [5,9,true,'M161 254 Q55 251 55 178 Q55 105 144 105',55,148],
 [5,8,true,'M161 254 Q86 240 86 211 Q86 189 118 189',86,214],
 [9,10,false,'M144 105 L115 30',130,68],
 [8,9,false,'M118 189 L144 105',131,147],
 [5,8,false,'M161 254 L118 189',141,220],
 [5,9,false,'M161 254 C194 204 292 252 292 186 C292 126 182 170 144 105',292,183]
]
const marine='#a2ebef',island='#7ce6ab',air='#ffcb79',ink='#0a2831',paper='#fff5de'

export function northernChart(from){
 let chart='',labels='',description=[]
 for(const [a,b,sea,path,x,y] of links){
  const r=routesNorth.find(r=>r.from===a&&r.to===b&&r.sea===sea)
  if(!r)continue
  const duration=sea?r.minutes/60+' h':r.minutes+' min'
  const tone=a===7?island:sea?marine:air,width=sea?32:46
  description.push(northName(a)+' to '+northName(b)+' by '+(sea?'ferry':'air')+', '+duration)
  chart+='<path d="'+path+'" stroke="'+tone+'" stroke-width="1.9" '+(sea?'stroke-dasharray="4 4"':'')+'/>'
  labels+='<rect x="'+(x-width/2)+'" y="'+(y-9)+'" width="'+width+'" height="18" rx="5" fill="'+ink+'"/>'+
   '<text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" fill="'+tone+'">'+duration+'</text>'
 }
 let names=''
 for(const {id,code} of [{id:7,code:'ISLAND'}, {id:5,code:'SOUND'},...portsNorth]){
  const [x,y]=nodes[id],here=from===id
  names+='<g transform="translate('+x+' '+y+')">'+
   (here?'<circle r="9" fill="'+ink+'" stroke="'+paper+'" stroke-width="1.5"/>':'')+
   '<circle r="5" stroke="'+ink+'" stroke-width="2" fill="'+air+'"/>'+
   '<text x="14" y="0" style="paint-order:stroke;stroke:#183638;stroke-width:2.4" font-family="Georgia,serif" font-size="16" fill="'+paper+'">'+northName(id)+'</text>'+
   '<text x="15" y="14" style="paint-order:stroke;stroke:#183638;stroke-width:2" font-size="10" letter-spacing="1.1" fill="'+(here?air:'#c8ded2')+'">'+code+(here?'  ·  HERE':'')+'</text></g>'
 }
 return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Longwater routes. ${description.join('. ')}." viewBox="0 0 320 346"
  style="display:block;width:100%;max-width:380px;height:auto;stroke:none;margin:8px auto 12px;border-radius:5px;font:600 11px Arial,sans-serif">
  <rect width="320" height="346" fill="#0c3542"/>
  <g fill="#224b48" stroke="#6c9280" stroke-width=".9">
   <path d="M167 -2 L158 12 164 19 147 45 155 44 144 65 153 70 137 88 153 85 139 105 146 117 168 123 163 132 181 138 150 137 149 155 156 164 140 185 158 176 165 190 149 206 159 210 149 226 174 218 158 240 179 232 155 252 153 279 H321 V-2Z"/>
   <path d="M119 10 L114 17 117 23 109 37 116 36 119 47 132 27 128 19 124 24Z M110 53 L104 60 109 64 114 57Z M92 74 L100 63 98 78 85 86Z M75 64 L84 56 81 65 72 72Z"/>
   <path d="M125 165 L118 170 120 177 113 189 122 199 134 185 129 184 136 171Z M99 165 L92 178 101 176 105 167Z M115 209 L110 218 116 220 120 209Z M89 130 L84 142 90 138 94 125Z"/>
  </g>
  <path fill="#173e3e" d="M192 0 L180 36 201 27 185 65 194 74 166 105 195 123 200 144 177 160 185 181 166 214 187 214 182 232 211 228 192 278 H320 V0Z"/>
  <path fill="#315951" d="M202 84 L234 49 241 58 258 25 267 31 286 6 298 32 309 15 320 29 V76 L289 64 274 77 250 57 241 72 234 63Z"/>
  <path fill="#9fb8ad" d="M222 63 L234 49 241 58 233 55Z M247 47 L258 25 267 31 258 32 256 40 255 36Z M269 28 L286 6 296 28 286 18 284 23 283 17Z M299 31 L309 15 320 29 308 23Z"/>
  <g fill="${paper}" text-anchor="middle"><text x="20" y="19">N</text><path d="M20 23 L15 38 20 34 25 38Z"/></g>
  <g fill="none">${chart}</g>${labels}${names}
  <g transform="translate(0 41)"><path fill="${ink}" d="M0 278 H320 V305 H0Z"/>
  <path stroke="${marine}" stroke-dasharray="4 4" d="M9 291 H26"/>
  <path stroke="${island}" stroke-dasharray="4 4" d="M111 291 H128"/><path stroke="${air}" d="M222 291 H241"/>
  <g fill="${paper}" font-weight="400" font-size="12"><text x="31" y="295">Fireweed</text><text x="133" y="295">Kittiwake</text><text x="246" y="295">Flights</text></g></g>
 </svg>`
}

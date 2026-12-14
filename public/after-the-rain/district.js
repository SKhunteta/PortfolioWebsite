import {valley} from './valley.js'
import {village} from './islands.js'
import {quietScene} from './quiet.js'
import {schoolScene} from './school.js'
import {marketScene} from './market.js'
import {bakeryScene} from './bakery.js'
import {paths} from './paths.js'
import {shipyard,powerhouse} from './industryScene.js'

export const sceneSeed=id=>5308+id*953
export function settlementScene(a){
 const draw=a.id>=6?village:valley
 draw({...a,quietScene,schoolScene,marketScene,bakeryScene,paths})
}
export function industrySites(id,industry,kit){
 if(id===6&&industry.yard){
  shipyard(kit,industry)
  for(const x of [-60,-52])for(const z of [30,40])kit.block(x,z,.51,1.15)
  kit.landmark('Bellhaven Shipyard',-56,46)
 }
 if(id===4&&industry.plant){
  powerhouse(kit,industry)
  kit.landmark('Stillwater Hydro',30,-69)
 }
}

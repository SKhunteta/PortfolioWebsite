import {serviceCost} from './settlementLinks.js'
import {civicCost} from './atlasSettlementModel.js'
import {frontage} from './coastRoad.js'
import {impact} from './forestIndustry.js'
import {roadMaintenance} from './roadEnvironment.js'
import {parkingBudget} from './parking.js'
import {garage} from './garages.js'
import {fuelReport} from './fuel.js'
import {roadBudget} from './highways.js'
import {report} from './fisheries.js'
import {floorArea} from './architecture.js'
import {income as forestIncome} from './longwater.js'

// All figures are thousands of dollars per game day. Round across the region
// so several small sites can share a maintenance crew.
function siteCost(p,town){
 if(p.style<4)return .5+floorArea(p)/2500
 if(p.style===4||p.style===5)return .5
 if(p.style===7)return .25
 // Towns use style 9 for paths, Alderton uses it for supermarkets.
 if(p.style===8||(!town&&p.style===9)||p.style>=15)return .5+p.w*p.d/500
 return 0 // parking, paths, plants and street furniture
}

export function dailyBudget(state,lots,operations,fleet,books){
 const r=state.region
 let sites=lots.reduce((n,p)=>n+siteCost(p,false),0)
 for(const town of r.plots)for(const p of town)sites+=siteCost(p,true)
 const forest=forestIncome(state.longwater)
 const env=impact(state),forestCare=env.cleanup+env.upkeep+serviceCost(state.longwater)
 const villageServices=state.longwater?.projects?.reduce((n,p)=>n+civicCost(p),0)||0
 sites=Math.round(sites+villageServices+forest*.2+r.estates.reduce((n,count)=>n+count,0))
 // Two original stops share the Sound Line. New branches start paying on opening.
 const rail=3*(r.rail.filter(Boolean).length-1)+state.transit
 // Ferry operating costs are already in fleet.net. Split them out once for display.
 const ferries=fleet.upkeep
 const fish=Number.isSafeInteger(state.day)?report(state):null
 const salmon=fish?.salmon.fees??0,fishFees=fish?.fees??0
 const {upkeep:highways,fees,parking}=roadBudget(r,lots)
 const garages=[lots,...r.plots.slice(2,6)].reduce((n,sites)=>n+sites.reduce((sum,p)=>sum+garage(p).upkeep,0),0)
 const fuel=fuelReport(r,lots)
 const curb=parkingBudget(state,lots,books),roadCare=roadMaintenance(state)
 const road=frontage(r)
 const coastTax=Math.round(road.jobs*.018+road.people*.004)
 const coastCare=Math.round(road.sites*.18+road.people*.002)
 const receipts=coastTax+curb.fees+fuel.fees+fees+operations+salmon+fishFees+forest+fleet.net+ferries
 const upkeep=coastCare+forestCare+roadCare+curb.upkeep+sites+rail+ferries+highways+parking+garages+fuel.upkeep
 const surplus=receipts-upkeep
 const services=Math.floor(Math.max(0,surplus)*.75)
 const reserve=Math.min(6000,3000+20*upkeep)
 // Only new operating surpluses are rebated. Never confiscate a grant or an
 // older save's balance, and do not let a deficit compound into permanent debt.
 // Add back today's paid portion when testing reserve headroom. Then
 // reconcile only the unpaid portion, including any change in the forecast.
 const advanced=state.finance?.advanced??0
 const rebate=Math.max(0,surplus-services-Math.max(0,reserve-state.cash+advanced))
 const shortfall=Math.max(0,advanced-(surplus-services-rebate)-Math.max(0,state.cash))
 const income=surplus-services-rebate+shortfall
 return {receipts,upkeep,coastTax,coastCare,curb,forestCare,roadCare,garages,fuel,highways,fees,parking,forest,salmon,fishFees,sites,rail,ferries,services,reserve,rebate,shortfall,income}
}

import {showFinder,menuEntries,indexEntry} from './finder.js'
import {titles as bookTitles} from './editions.js'
import {symbols,destinations,bearings} from './signposts.js'
import * as lantern from './lantern.js'
import * as lanternScene from './lanternScene.js'
import {open as openCollection} from './lanternView.js'
import * as machine from './firstMachine.js'
import {cameraToAtlas,planHeight,aerialAngles,wheelFactor,revealCamera} from './atlasZoom.js'
import {dragX,dragY,dragOptions,setDragOption} from './cameraDrag.js'
import {obscuresDesign,outsideDesign} from './designView.js'
import {places as atlasPlaces,worldToLocal as atlasLocal} from './atlasGeo.js'
import {planEV,roadside,evPose,stationSeam} from './evRoute.js'
import {roadTraffic,driving as drivingTrip,crossesDrive} from './roadTraffic.js'
import {roofOptions,roofIndex,setRoof,roofDetail,arcadeFloors} from './rooftops.js'
import {streetAt,streetReport,frontageRoad,drawCurbs,parcelAt} from './siteSurvey.js'
import {districts,valuation,assessment,landReceipts} from './landValue.js'
import {portsNorth} from './northernRoutes.js'
import * as pipSurprises from './pipSurprises.js'
import {offerPhoto,sharePhoto,hasPhoto,sharingPhoto} from './photoShare.js'
import {feedbackButton,feedbackTarget} from './feedback.js'
import {mapBoards} from './mapBoards.js'
import {bearBall} from './blackBear.js'
import {showAtlas} from './atlas.js'
import {advanceSettlements} from './atlasSettlement.js'
import {openMaps,mapsOpen} from './mapViewer.js'
import {shipKit} from './marineHighway.js'
import {remoteAirKit} from './remoteAirports.js'
import {passageKit,passageWatch,watchBow} from './sprucePassage.js'
import {airportHotels,inHotel} from './airportHotels.js'
import {outsideBoard} from './outsidePorts.js'
import {outsidePanel,outsideAction} from './outsideFlights.js'
import {normalizeAirline,awardFlight,airlinePanel,redeemAir,boardingCall,boardingPass} from './airline.js'
import * as airEconomy from './airEconomy.js'
import {northernPanel} from './northernPanel.js'
import {clockNorth,northName,nowNorth,nextNorth,routesNorth,restoreNorth,northDay,northFreight,spruceRoute,departurePort} from './northernRoutes.js'
import {drawNorth,actorsNorth,northernSites,northBounds,insideNorth,closestNorth,floorNorth,flightFrame,villages,atSea,aloft} from './northernScene.js'
import {diningDay} from './dining.js'
import {foodById,packagedFood} from './regionalFood.js'
import {menusAt,menuFor,restaurant,service as restaurantService} from './restaurants.js'
import {nameHTML,nameText,stationDesign,halfSpan,standard} from './stationDesign.js'
import {stationModel} from './stationScene.js'
import {buildTravel,travelPlan} from './travelChoices.js'
import {drivingPose} from './roadRoutes.js'
import {vehicleMeshes} from './carModels.js'
import {ageCars,models,transportCost} from './ownership.js'
import {restoreCouncil,councilDay,promiseTransport} from './roadCouncil.js'
import {transportPanels,transportPanel} from './transportPanel.js'
import {curbScene,curbPoint,curbConflict,curbRider,curbWalker,parkingMinimum,minimumExample,parkingEffects,changeParking,deckSpaces} from './parking.js'
import {roadWeather,roadSound,barrierScene,toggleBarrier} from './roadEnvironment.js'
import {highwayDecision,exitAt,exitScene} from './interchanges.js'
import {garageLevels,garageRoom,parkedBays} from './garageTour.js'
import {rememberAddresses} from './sprawl.js'
import {applySplits,validSplits,validShift,sideGaps,placeSide,divideTown,edges as edgeTypes,minimumDepth,edgeCost,edgeScene} from './frontages.js'
import {garage,doorSpan,garageDoor,garageOptions,garageCost,garageQuote,setStalls} from './garages.js'
import {carRecord,registry,traffic as vehicleTraffic,pipCar,plate,spaces as carSpaces} from './vehicles.js'
import {facilities,facility,mobility,civicFloors,civicPrice} from './communitySites.js'
import {communityPanel} from './communityPanel.js'
import {restoreCommunity,localDay,communityNight,nextLineups,upgrade} from './community.js'
import {communityKit,civicBuilding,playBeat} from './communityScene.js'
import {demographics} from './demographics.js'
import {restoreCensus,openCensusDay,closeCensusDay,populations,settlementChange} from './census.js'
import {profilesFor,migrationFor} from './migration.js'
import {develop,toggleZone} from './development.js'
import {jobs as repairJobs,repairKit,repairPanel,schedule as scheduledRepairs,drawRepairs,duration as repairDuration} from './repairs.js'
import * as rainLife from './rainLife.js'
import * as encounters from './encounters.js'
import {installSheets} from './phoneSheets.js'
import {readPhoneSettings,setPhoneOption,phoneOptions} from './phoneSettings.js'
import {phoneProfiles,framePacer} from './phonePerformance.js'
import {installPhoneHud} from './phoneHud.js'
import * as nature from './naturalHistory.js'
import {shoreFloor,tideOffset} from './tides.js'
import {glacierGround} from './glacierLife.js'
import {servicePost} from './serviceShifts.js'
import {circuits,walkingLoop,reel,frameShot} from './sightseeing.js'
import {openPhoneCamera} from './phonePhoto.js'
import {walkPace,cycleWalkPace,walkSpeed} from './walking.js'
import {seedOffices,office,officeWalls,venueType,shopDoors,openShop,ellisOffice,point} from './workplaces.js'
import {officeRoom} from './officeScene.js'
import {drinks,meals,tableX,tableZ,venueActors,venueMusic,conversation,patron,pair} from './venue.js'
import {workerKit,working} from './workerScene.js'
import {streetPlanner} from './streetPlanner.js'
import {streetScene,corridors} from './streetGrid.js'
import {advanceCalendar,skipLength,civicDate,minutesPerSecond} from './calendar.js'
import {restoreImpact,demolitionWarning,losesLandmark,losesSpace,characterLoss,recordLoss} from './civicImpact.js'
import {roads,roadDay,roadImpact,tripRoad,stacked} from './highways.js'
import {advanceFleet,station,uses,lotUse,setUse,useOptions,equipment,fuelPanel,stationScene} from './fuel.js'
import {parkingRow,groundTree,parkingLifts,deckScene,arcade,arcadePosts} from './grounds.js'
import {streetObjects,streetMoment,eveningKit,liner} from './streetObjects.js'
import {foodGuide,fieldBook,nearby} from './fieldBook.js'
import {byWalk,localWalks,yardOptions} from './sound.js'
import {localRoll} from './locals.js'
import {restoreTimeline,advanceTimeline,recordDailyHighlights,recordMoment,timelinePanel} from './timeline.js'
import {cruiseKit,shoreCollision,shorePlan,shoreScene,shoreViews} from './cruise.js'
import {restoreSeason,firstDry,season,seasons,callAt,calls} from './seasons.js'
import {freightKit,portFreight} from './timberFreight.js'
import {travelFactor,forestDay,regionalQuote,capacityError,startWork,retireWork,localDiscount,useBoards} from './forestIndustry.js'
import {regions as forestRegions,restoreForest} from './longwater.js'
import {startingCash,newFinance,restoreFinance,projectQuote,issueBond,repayAll,undoCredit,advanceIncome,closingForecast,settleFinance,debt,payback} from './finance.js'
import {treasuryCard,projectCard} from './financePanel.js'
import {earnings} from './earnings.js'
import {dailyBudget} from './budget.js'
import {dogKit} from './chanceFauna.js'
import {openForest} from './longwaterView.js'
import {plant,species,skies,stage as plantStage,size as plantSize,siteClimate,outlook,growGardens,cycleSeconds,fresh} from './nursery.js'
import {gardenSites,gardenAt,gardenConflict,gardenSpace} from './gardenSites.js'
import {plantMesh} from './nurseryScene.js'
import {railPhase,railProgress,railForecast,streetWorks,disruption,workZone,trafficRestricted,dailyDraw} from './rail.js'
import {recommend,restoreGuide,record,voices,newspaper,residentName} from './discovery.js'
import {localPanel,fittings} from './economyPanel.js'
import {openingTenant,fitFront,initEconomy,settle,refresh,decide as economicDecision,balance as localBalance} from './economy.js'
import {upper,frontage,storefront,fitCost,signs as shopSigns,reconcile,tenantList,sectors} from './premises.js'
import {trade,invite,tenantFirm,firms} from './commerce.js'
import {demand} from './demand.js'
import * as river from './millRiver.js'
import * as coast from './coastRoad.js'
import {section as coastSection} from './coastScene.js'
import {coastPanel} from './coastPanel.js'
import {quay,siteX,siteZ,drivewayX,siteFront,parcelDepth,cityLimits,publicPiers} from './quay.js'
import {districtPlan} from './cartography.js'
import {settlementScene,industrySites,sceneSeed} from './district.js'
import {initPeople,syncPeople,roster,pid,former,placeName,meet,clock} from './people.js'
import {encodeCity,decodeCity,storageLow,claimCitySlot} from './save.js'
import {activity,milestones as residentMilestones} from './routines.js'
import {peoplePanel,badge,impact} from './peoplePanel.js'
import {walkGrid,pose} from './residentPaths.js'
import {drawLayers} from './layerGeometry.js'
import {drawGround,drawGroundGarage,groundWalls,groundSheltered} from './layerGround.js'
import {layerArea} from './layerTransform.js'
import * as bridges from './buildingLinks.js'
import {sculpt,validPlan,floorArea,N} from './architecture.js'
import {commissionRecord,matchesSite,restoreCommissions,varyConcept} from './commission.js'
import {openDesk} from './architectDesk.js'
import {formats,foodType,foodReport,foodForecast,foodMap,foodPrice,storeFrame} from './groceries.js'
import {libraryReader} from './bookReader.js'
import {tenantShelf,walkShelf,localShelf} from './editions.js'
import {bookshopActors,bookCounter,bookseller,bookRoom,bookWalls,inBookRoom,openBook,spruce} from './bookshop.js'
import {groceryScene,warehouseSign} from './groceryScene.js'
import {powerReport,order,advanceYard,yardPhase} from './industry.js'
import {industryPanel} from './industryPanel.js'
import {movingKit,industryMotion} from './industryScene.js'
import {windowKit,windowActors} from './windowCats.js'
import {catAt,catKit,catWindows,showCat} from './cats.js'
import {touchesCat,petCat,purr,drawPetHeart} from './catTouch.js'
import {playCat} from './catTouch.js'
import {pickFacade,apartmentBays,residentialLevels} from './apartmentEntry.js'
import {homeAt} from './home.js'
import {apartment} from './apartment.js'
import {lobbyNotes,lobbyRoom,paintHandwriting} from './lobby.js'
import {postcards,postcard,initFound,discover,progress} from './postcards.js'
import {rentCapPercent,stressDays,shares,capacity,grant,hearing,asking,rentBudget,serviceAt,initHousing,renew,totals,decide,handover} from './housing.js'
import {concourseTraffic,outsidePublicArea,airportMarks,terminalScene,airportZone,covered,places} from './airport.js'
import {airliner,airportModels,bagPose,service,period,boarding} from './ellisair.js'
import {ports,match,edges,plans,paints,rooms,lineCost,setService,fleetStats,hallCost,duration,nextBoat,berthTime,arrivalAges} from './passage.js'
import {islandLand,islandWater,terminal,boats,skerries} from './islands.js'
import * as pipStreet from './pipStreet.js'
import * as pipMemory from './pipMemory.js'
import {correction} from './robotMotion.js'
import {crewKit,shark} from './robotCulture.js'
import * as pipWorks from './pipInfrastructure.js'
import {trainCompanions} from './pipMobility.js'
import {everydayKit,together,eveningGlow,paintEvening} from './everyday.js'
import {busLifeKit,busLife} from './busLife.js'
import {streetFleet} from './fleet.js'
import * as fishery from './fisheries.js'
import * as fishing from './fishingScene.js'
import * as whales from './whaleWatch.js'
import {harbor,seaLife,spray} from './harbor.js'
import {kitOfParts,westFork,stage,erect,spanSeconds} from './works.js'
import {dispatch} from './dispatch.js'
import {bikePlanner} from './bikePlanner.js'
import {bikeKit,paintSegments,dockPose,riderAt,riderCount,docked,bikeAccess,upkeep as bikeUpkeep,network as bikeNetwork} from './bikes.js'
import {coverage,routeName,busAt,curb,stopsOf,cost as busCost} from './bus.js'
import {buildCatalog,designPicker} from './buildCatalog.js'
import {restore as restorePlots,designs,preset,limits,lotFrame,footprint,units,conflict,findSpace,protectedLand,costOf,detailUsage,detailLimit,overlap,townStats} from './plots.js'
import {splitSleeve,keepsHood} from './hoodMotion.js'
import {hoodProgress,residents,overhead,streetLife,childAt,hoodie,walkBody,usesUmbrella,cupMesh,dressWalker,errands,sidewalkBeat,sidewalkWalker,walkCycle,walkLegs} from './streetlife.js'
import {planeKit,airActors,airPose} from './portellis.js'
import {wildlifeKit,wildlifeActors} from './wildlife.js'
import {routes,dayTrips} from './valley.js'
import {settleRailDay,settlement,stageAt,milestones,events,riders,riderMilestones,stationHomes} from './growth.js'
import {pathTick,pathInfo,pathActors,sheltered} from './paths.js'
import {quietKit,quietActors,quietInfo,quietTick} from './quiet.js'
import {schoolActors,schoolInfo,schoolTick} from './school.js'
import {marketActors,marketTick,marketInfo} from './market.js'
import {bakeryActors,bakeryInfo,bakeryTick} from './bakery.js'
import {scenic} from './scenic.js'
import {fundRail,towns,dollars,housingRows,normalizeRegion,seedWarehouses,roadBetween,market,network,carShare,createMap} from './region.js'
const phoneMode=!!window.matchMedia?.('(pointer: coarse), (any-pointer: coarse) and (max-width: 1024px)').matches
const phoneSettings=readPhoneSettings()
const kitRequest=fetch('kit.json').then(r=>r.json())
import {auroraStrength,paintAurora} from './aurora.js'
import {gpuRenderer} from './gpu.js'
let textures=[],gpu=null,actorMeshes=[],revision=0,cacheKey='',cacheTime=-10
import * as T from './three.js'
const $=s=>document.querySelector(s), canvas=$('#game'),ctx=canvas.getContext('2d',{alpha:true}),V=T.Vector3
const {sin,cos,abs,max,min,round,floor,hypot,PI}=Math, clamp=(x,l=0,h=1)=>max(l,min(h,x)), cycle=(a,n)=>(a%n+n)%n
let seed=888,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[floor(rand()*a.length)]
const r=(await WebAssembly.instantiate(await(await fetch('city.wasm')).arrayBuffer())).instance.exports
r.memory.grow(2050)
loadText("After the Rain","Preparing materials",14);await painted()
let frameImage,fixedStart=512,signMem;let mem=r.memory.buffer,ptr=Number(r.__heap_base),texId=0
// Large builds grow the WASM heap in 16 MiB increments. Growth detaches
// old typed arrays, so both renderers must read the current backing store.
function reserveScene(end){
 if(end<=mem.byteLength)return
 r.memory.grow(Math.ceil((end-mem.byteLength)/16777216)*256)
 mem=r.memory.buffer
 if(frameImage)frameImage=new ImageData(new Uint8ClampedArray(mem,r.frame(),W*H*4),W,H)
}
const allocate=n=>{let p=ptr;reserveScene(ptr+n);ptr+=n;return p}
function tex(w,h,paint,mips=5,reuse){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d',{willReadFrequently:true})
 paint(c,w,h)
 const backup=ptr,id=reuse??texId++
 // Only equal-size sign textures are recycled, including their mip chains.
 if(id>=fixedStart)ptr=reuse===undefined?signMem:textures[id][0]
 const p=ptr
 mips=min(mips,Math.log2(min(w,h))-1)
 r.texture(id,p,w,h,mips);textures[id]=[p,w,h]
 c.globalCompositeOperation="copy";for(let i=0;i<=mips;i++){if(i)c.drawImage(cv,0,0,w*2,h*2,0,0,w,h)
 const target=allocate(w*h*4);new Uint8Array(mem,target,w*h*4).set(c.getImageData(0,0,w,h).data);w/=2;h/=2}
 if(id>=fixedStart){if(reuse===undefined)signMem=ptr;ptr=backup}return id
}
function fill(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
function grad(c,h,...colors){let g=c.createLinearGradient(0,0,0,h);colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g}
function noiseField(w,h,scales){
 let data=new Float32Array(w*h)
 for(let [s,a] of scales){
 let n=w/s,m=h/s,v=Float32Array.from({length:n*m},()=>rand()-.5)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 let x=floor(i/s),y=floor(j/s),u=i/s-x,b=j/s-y,x1=(x+1)%n,y1=(y+1)%m
 data[i+j*w]+=a*((v[x+y*n]*(1-u)+v[x1+y*n]*u)*(1-b)+(v[x+y1*n]*(1-u)+v[x1+y1*n]*u)*b)
 }}
 return data
}
tex(2048,512,(c,w,h)=>{
 let a=noiseField(w,h,[[256,65],[128,42],[64,26],[32,18],[16,12],[8,6],[4,4],[2,3]]),im=c.createImageData(w,h)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 let i=x+y*w,t=y/h,j=a[x+floor(y*1.8)%h*w],q=108+t*132+j
 im.data.set([q-19,q,q+18,255],i*4)
 }
 // Three ridgelines. Wind-scoured snow slips below the peaks into gullies.
 for(let x=0;x<w;x++){
 let horizon=324-abs(a[x+128*w])*1.45-31*sin(x*PI/128)*sin(x*PI/64)
 let ridge=353+16*sin(x*PI/64)-abs(a[x+260*w])*.78
 let near=383+8*cos(x*PI/128)-abs(a[x+396*w])*.58-rand()*4
 for(let y=190;y<415;y++){
 let i=x+y*w,k=i*4
 let n=a[((x+floor(.35*y))%w)+y*w],r=a[(x+w-1+floor(y*.39))%w+y*w]-n
 let mist=clamp((y-307)/92),v=im.data[k+1],tone=0
 if(y>horizon){
 let snow=clamp((294-y+n*.48+r*1.6)/10)
 tone=119+mist*56+clamp(r,-10,10)*2.3+n*.25+snow*77
 }
 if(y>ridge)tone=84+mist*74+n*.35+r*1.2
 if(y>near)tone=60+mist*38+n*.21+rand()*8
 if(tone){
 let fog=.11+.62*clamp(1-abs(343-y+a[x+floor(y*3.5)%h*w]*.38)/14)
 let g=tone*(1-fog)+fog*v
 im.data[k]=g-24;im.data[k+1]=g;im.data[k+2]=g+18
 }
 }
 }
 c.putImageData(im,0,0)
 fill(c,grad(c,425,'#a1aecc00','#ccdae500','#d5e1eb00','#cddde51c','#b6cbd85c'),0,0,w,h)
},0)
tex(512,512,(c,w,h)=>{
 let a=noiseField(w,h,[[128,100],[64,65],[16,45],[4,30],[2,20]]),im=c.createImageData(w,h)
 a.forEach((v,i)=>im.data.set([127+v,rand()*255,0,255],i*4));c.putImageData(im,0,0)
},0)
function grain(c,w,h,n){let im=c.getImageData(0,0,w,h),a=im.data;for(let i=0;i<a.length;i+=4){let q=(rand()-.5)*n;a[i]+=q;a[i+1]+=q;a[i+2]+=q}c.putImageData(im,0,0)}
const brick=tex(512,512,(c,w,h)=>{
 fill(c,'#aa9280',0,0,w,h)
 for(let y=0;y<h;y+=16)for(let x=-32;x<w;x+=64){let k=rand()*56;fill(c,'rgb('+(158+k)+','+(83+k)+','+(56+k)+')',x+(y%32),y,62,14)}
 grain(c,w,h,44)
})
const wood=tex(256,512,(c,w,h)=>{
 for(let i=0;i<256;i++){let k=rand()*26+sin(floor(i/16)*14)*23;fill(c,i%16?'rgb('+(193+k)+','+(132+k)+','+(80+k)+')':'#704832',i,0,1,h)}
 grain(c,w,h,20)
})
const concrete=tex(512,512,(c,w,h)=>{
 let a=noiseField(w,h,[[128,35],[32,23],[8,14],[2,8]]),im=c.createImageData(w,h)
 a.forEach((v,i)=>{let p=206+v+rand()*24;im.data.set([p,p,p,255],i*4)});c.putImageData(im,0,0)
 for(let i=0;i<w;i+=256){fill(c,'#26262655',i,0,2,h);fill(c,'#26262655',0,i,w,2);for(let j=18;j<h;j+=128)fill(c,'#33333399',i+20,j,5,5)}
})
const asphalt=tex(512,512,(c,w,h)=>{fill(c,'#54565a',0,0,w,h);grain(c,w,h,66);for(let i=0;i<33;i++){c.beginPath();let x=w*rand(),y=h*rand();c.moveTo(x,y);for(let j=0;j<13;j++)c.lineTo(x+=rand()*20-8,y+=rand()*15);c.strokeStyle='#15162188';c.stroke()}})
const paving=tex(512,512,(c,w,h)=>{for(let i=0;i<512;i+=128)for(let j=0;j<512;j+=64){let k=116+rand()*30;fill(c,'rgb('+k+','+k+','+(k-4)+')',i,j,126,62)}let weather=noiseField(w,h,[[128,36],[32,19],[8,12],[2,8]]),im=c.getImageData(0,0,w,h)
 for(let i=0;i<w*h;i++){
 let v=weather[i]+(rand()-.5)*28
 if(i%128==0||floor(i/w)%64==0)v+=17
 for(let k=0;k<3;k++)im.data[i*4+k]+=v
 }
 c.putImageData(im,0,0)})
function windows(style){
 return tex(1024,1024,(c,w,h)=>{
 fill(c,'#192934',0,0,w,h)
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
 c.save();c.translate(128*i,128*j)
 let on=rand()<(style?.39:.28),q=rand()*38,light=pick(['#ffe3af','#fbc57f','#ffc684','#f5dfca','#ffd78e'])
 let g=grad(c,128,...(on?['#80563b',light,'#c48655','#503b35']:['#18232d','rgb('+(47+q)+','+(66+q)+','+(77+q)+')','#283343']))
 fill(c,g,4,5,120,style?118:103)
 if(on){
 let lampX=20+rand()*51
 let pool=c.createRadialGradient(lampX+12,30,1,lampX+12,30,54)
 pool.addColorStop(0,'#fff6d9b3');pool.addColorStop(1,'#ffbd6700')
 fill(c,pool,5,6,118,97)
 fill(c,'#473220',lampX+12,5,1,19)
 fill(c,'#fff9d5',lampX,23,26,6)
 fill(c,'#5433246b',90,37,25,30);fill(c,'#ffdc9f80',92,39,21,26)
 fill(c,'#482e23aa',7,82,46,4);fill(c,'#482e23aa',16,84,3,19)
 for(let j=0;j<6;j++)fill(c,'#1b27288c',8+j*4,78-(j*7%13),3,4+j*7%13)

 for(let k=0;k<8;k++)fill(c,'#38242291',rand()*112,75+rand()*26,rand()*24+5,32)
 for(let x=6;x<rand()*76;x+=3)fill(c,'#955e4191',x,6,2,98)
 }
 if(rand()<.5)for(let y=5;y<rand()*70;y+=4)fill(c,on?'#66493680':'#16263380',4,y,119,2)
 let sheen=c.createLinearGradient(0,0,116,49)
 sheen.addColorStop(0,'#c3d2df28');sheen.addColorStop(.63,'#71879502');sheen.addColorStop(1,'#19252c44')
 fill(c,sheen,4,5,120,99)
 fill(c,'#192226',58,0,5,128);fill(c,'#192226',0,35,128,4)
 fill(c,'#bac9cd66',3,0,2,128);fill(c,'#bac9cd55',0,107,128,2)
 c.restore()
 }
 grain(c,w,h,10)
 })
}
const win=[windows(0),windows(1)]
// Pin the current scene and any prepared destination until the next full build.
// Repaint only an unused slot. Actor textures are shared for the entire game.
const signs=new Map(),liveSigns=new Set()
let chunkSigns=null
function paintSign(c,w,h,str,bg,fg,serif){
 fill(c,bg,0,0,w,h);c.font=(serif?'44px Georgia':'bold 38px Arial')
 c.fillStyle=fg
 if(serif==='hand')return paintHandwriting(c,str)
 c.textAlign='center';c.textBaseline='middle';c.fillText(str,w/2,h/2+2,475)
}
function label(str,bg='#172427',fg='#ffe3b2',serif=false){
 const key=JSON.stringify([str,bg,fg,serif])
 let id=signs.get(key)
 if(id===undefined){
  if(texId-fixedStart>=170||texId>=192){
   for(const [old,slot] of signs){
    if(liveSigns.has(slot))continue
    signs.delete(old);id=slot;break
   }
   // A single overfull scene must never display someone else's business.
   if(id===undefined)return 0
  }
  id=tex(512,64,(c,w,h)=>paintSign(c,w,h,str,bg,fg,serif),5,id)
  signs.set(key,id)
 }
 liveSigns.add(id)
 chunkSigns?.set(id,textures[id])
 return id
}
function foliage(pine,palette){
 return tex(512,1024,(c,w,h)=>{
 function branch(x,y,ang,len,n){
 let xx=x+sin(ang)*len,yy=y-cos(ang)*len
 c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.lineWidth=n*n*.25+.5;c.strokeStyle='#463831';c.stroke()
 if(n<=2)for(let k=0;k<(pine?39:21);k++){
 let a=rand()*6.28,b=rand()*(pine?22:35);fill(c,pick(palette),xx+sin(a)*b,yy+cos(a)*b,rand()*8+1,rand()*9+3)
 }
 if(n>0)for(let i=-1;i<2;i++)branch(xx,yy,ang+i*(.23+rand()*.66),len*(.53+rand()*.24),n-1)
 }
 if(pine){
 fill(c,'#372f2c',251,66,10,960)
 for(let j=0;j<76;j++){let y=74+j*11;branch(256,y,(1.64+rand()*.45)*(j%2?1:-1),7+y*.081,3)}
 }else for(let j=-2;j<=2;j++)branch(256,709,j*.248,115+rand()*32,5)
 let im=c.getImageData(0,0,w,h)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 let u=(x-256)/255,v=(y-455)/275
 let k=pine?(y*.21+12+sin(y*.124)*13-abs(x-256))/35:(1-u*u-v*v+.102*sin(y*.087)+.11*sin(x*.072))*3
 if(!pine&&y>514&&abs(x-256)<(719-y)*.45)k=1
 if(pine&&y>947&&abs(x-256)>5)k=0
 if(k<rand())im.data[(x+y*w)*4+3]=0
 }
 c.putImageData(im,0,0)
 })
}
const leaves=[foliage(true,['#183933','#345348','#426254','#2c4637','#557057']),foliage(false,['#a03e20','#cf652b','#fe9c34','#9d511c','#dd8429']),foliage(false,['#797437','#5f662d','#a48c26','#cf9a2e','#d7b234'])]
const white=0xffffff,steel=0x34434a,black=0x1c2529,gold=0xffce80,warm=0xffe2ae
let snowCover=false
let data=[],offset=0,ox=0,oz=0,rot=0,materials=[brick,wood,concrete,0],geometry=new Map(),world=[],moving=[],lots=[],walls=[],lights=[]
function tri(a,b,c,col,m=0,t=0,k=1){
 for(let p of [a,b,c])data.push(ox+p[0]*cos(rot)+p[2]*sin(rot),p[1],oz+p[2]*cos(rot)-p[0]*sin(rot),p[3]||0,p[4]||0)
 data.push((col>>16)*k,((col>>8)&255)*k,(col&255)*k,m,t)
}
function quad(a,b,c,d,col,m,t,u=1,v=1,k=1,du=0,dv=0){
 a.push(du,dv);b.push(du+u,dv);c.push(du+u,dv+v);d.push(du,dv+v);tri(a,b,c,col,m,t,k);tri(c,d,a,col,m,t,k)
}
function wall(x,y,z,w,h,col,m=0,t=0,u=1,v=1,du=0,dv=0){
 quad([x-w/2,y+h/2,z],[x+w/2,y+h/2,z],[x+w/2,y-h/2,z],[x-w/2,y-h/2,z],col,m,t,u,v,1,du,dv)
}
function flat(x,y,z,w,d,col,m=0,t=0,u=1,v=1){
 if(snowCover&&!viewing&&w>1&&d>1){
 if(m===0&&((y>2.93&&w>2&&d>2)||(y>=-.09&&y<.05&&t===concrete))){
 col=0xf6fbff;t=concrete;u=w*.21;v=d*.21
 }else if(m===5&&t===paving&&y<.18){col=0xf7fbff;t=concrete;m=0}
 else if(m===6&&w>4&&d>6){
 for(let k of [-1,1])flat(x+k*(w*.5-.31),y+.011,z,.61,d,0xdce6ed,0,concrete,1,d*.21)
 }
 }
 quad([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],col,m,t,u,v)
}
function box(x,y,z,w,h,d,col,m=0,t=0,scale=4){
 let X=x-w*.5,Y=y-h*.5,Z=z-d*.5,a=X+w,b=Y+h,c=Z+d
 let pts=[[X,Z],[a,Z],[a,c],[X,c],[X,Z]]
 for(let i=0;i<4;i++){
 let [l,o]=pts[i],[j,p]=pts[i+1]
 quad([l,b,o],[j,b,p],[j,Y,p],[l,Y,o],col,m,t,(i%2?d:w)/scale,h/scale,i%2?.79:1)
 }
 flat(x,b,z,w,d,col,m,t,w/scale,d/scale)
 if(Y>.08)quad([X,Y,Z],[a,Y,Z],[a,Y,c],[X,Y,c],col,m,t,w/scale,d/scale,.57)
}
function shape(geo,x,y,z,w,h,d,col,m=0,angle=0){
 let a=geo.attributes.position,ix=geo.index.array,n=geo.attributes.normal
 for(let i=0;i<ix.length;i+=3){
 let q=[],k=0
 for(let j=i;j<i+3;j++){let l=ix[j],u=a.getX(l)*w,v=a.getY(l)*h
 q.push([x+u*cos(angle)-v*sin(angle),y+v*cos(angle)+u*sin(angle),z+a.getZ(l)*d]);k+=n.getY(l)*.1+n.getX(l)*.06+n.getZ(l)*.04}
 tri(...q,col,m,0,.8+k)
 }
}
let sphere=new T.SphereGeometry(.5,12,8),orb=new T.SphereGeometry(.5,24,16),cyl=new T.CylinderGeometry(.5,.5,1,10),cap=new T.SphereGeometry(.5,16,6,0,PI*2,0,1.5)
const ball=(...p)=>shape(sphere,...p),pole=(x,y,z,w,h,col,m=0,a=0)=>shape(cyl,x,y,z,w,h,w,col,m,a)
// Spatial bounds and cheaper meshes for objects subtending only a few pixels.
function prepare(item,stat){
 const a=new Float32Array(mem,item.p,item.n*20)
 let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity,z0=Infinity,z1=-Infinity
 for(let j=0;j<a.length;j+=20)for(let i=j;i<j+15;i+=5){
 x0=min(x0,a[i]);x1=max(x1,a[i]);y0=min(y0,a[i+1]);y1=max(y1,a[i+1]);z0=min(z0,a[i+2]);z1=max(z1,a[i+2])
 }
 item.cx=stat?(x0+x1)/2:0;item.cy=stat?(y0+y1)/2:0;item.cz=stat?(z0+z1)/2:0
 if(stat){item.hx=(x1-x0)/2;item.hy=(y1-y0)/2;item.hz=(z1-z0)/2}
 item.rad=hypot(max(x1-item.cx,item.cx-x0),max(y1-item.cy,item.cy-y0),max(z1-item.cz,item.cz-z0))
 if(item.stream||!stat||item.n<60||ptr+item.n*80>mem.byteLength)return
 let n=r.simplify(item.p,item.n,ptr,.17)
 if(n<item.n*.88&&n>0)item.lod={p:allocate(n*80),n}
}
function end(x=0,y=0,z=0,angle=0,stat=true){
 let p=allocate(data.length*4);new Float32Array(mem,p,data.length).set(data)
 if(!data.length)return {}
 let item={p,n:data.length/20,x,y,z,angle};data=[];prepare(item,stat);if(stat)world.push(item);else actorMeshes.push(item);return item
}
loadText('After the Rain','Building the city',40);await painted()
const kit=await kitRequest
const warehousePanel=tex(512,128,warehouseSign)
const catPanes=tex(512,64,catWindows)
// A lit room behind the divided panes, packed alongside the storefront signs.
const parlor=tex(512,64,(c,w,h)=>{
 fill(c,grad(c,64,'#593320','#fdcd8c','#ffe3b1','#d39868','#563f34'),0,0,w,h)
 for(let i=0;i<9;i++)fill(c,'#673c3166',i*4,0,2,64)
 for(let i=0;i<5;i++)fill(c,'#68372a9d',183,22+i*7,69,1.5)
 for(let i=0;i<18;i++)fill(c,'#68372a7d',186+i*3,31-i%4,2,5+i%3)
 fill(c,'#774126',96,0,2,18);fill(c,'#fff8ce',77,17,39,6)
 fill(c,'#673c36',50,51,103,3);fill(c,'#4c352c',66,54,3,10)
 fill(c,'#373b2d',142,46,8,5)
 for(let i=0;i<12;i++){c.beginPath();c.ellipse(146+6*cos(i),39+4*sin(i),2,6,i,0,7);c.fillStyle='#3b472ae1';c.fill()}
 fill(c,'#ad734dbd',317,5,117,43);fill(c,'#603c2e99',326,9,104,33);fill(c,'#f3ddaf99',332,11,90,27)
 for(let i=0;i<10;i++)fill(c,'#82514199',455+i*6,0,3,64)
})

function stampMesh(id,palette={},scaleX=1,scaleZ=1,scaleY=1,tx=0,tz=0){
 let [points,faces]=kit[id]
 let pts=points.map(([x,y,z])=>[tx+x*scaleX,y*scaleY,tz+z*scaleZ])
 for(let [i,j,k,c,l] of faces){
 let m=c=='lamp'||c=='tail'?1:c=='glass'?3:c=='lit'?2:0
 let col=palette[c]??({glass:0x243947,lit:0xffc888,lamp:0xfff1ca,tail:0xff2820}[c]??c)
 if(snowCover&&id==='house'&&m===0&&Math.min(pts[i][1],pts[j][1],pts[k][1])>2.6)col=0xe3edf7
 if(c=='lit'){
 let uv=i=>[...pts[i],(points[i][0]+4.2)/8.4,clamp((3.15-points[i][1])/2.3,.01,.99)]
 tri(uv(i),uv(j),uv(k),white,2,parlor)
 }else if(c=='siding'){
 let uv=a=>[...a,(a[0]+a[2])/3,-a[1]/3]
 tri(uv(pts[i]),uv(pts[j]),uv(pts[k]),col,0,materials[palette.mat],l)
 }else tri(pts[i],pts[j],pts[k],col,m,0,m==1?1:l)
 }
}
function tree(x,z,height,type=1,y=0){
 pole(x,y+height*.23,z,height*.032,height*.46,0x554135)
 for(let j=0;j<4;j++){let a=j*PI/4,w=height*(type?.41:.24)
 quad([x-w*cos(a),y+height,z-w*sin(a)],[x+w*cos(a),y+height,z+w*sin(a)],[x+w*cos(a),y,z+w*sin(a)],[x-w*cos(a),y,z-w*sin(a)],white,0,leaves[type])}
}
// Exceptionally dense scenes can fill every slot at once. Draw remaining
// names from a shared 32 × 4 type sheet rather than replacing a live sign.
const alphabet=Array.from({length:95},(_,i)=>String.fromCharCode(32+i)).join('')+'’“”·–—•…→←éÉáÁöÖüÜñÑåÅøØçÇ'
const typeSheet=tex(512,64,c=>{
 fill(c,'#172427',0,0,512,64)
 c.fillStyle='#ffe3b2';c.font='bold 13px Arial';c.textAlign='center';c.textBaseline='middle'
 for(let i=0;i<alphabet.length;i++)c.fillText(alphabet[i],i%32*16+8,floor(i/32)*16+8,14)
})
function sign(x,y,z,w,h,str,bg,fg,serif){
 const id=label(str,bg,fg,serif)
 if(id)return wall(x,y,z,w,h,white,9,id)
 const text=Array.from(str),cell=w/text.length
 for(const [i,ch] of text.entries()){
  let j=alphabet.indexOf(ch)
  if(j<0)j=alphabet.indexOf('?')
  wall(x-w/2+(i+.5)*cell,y,z,cell,h,white,9,typeSheet,15/512,15/64,(j%32*16+.5)/512,(floor(j/32)*16+.5)/64)
 }
}
function lamp(x,z,h=4.7){
 pole(x,h/2,z,.098,h,steel);pole(x,.28,z,.21,.56,black);pole(x,h-.12,z,.38,.46,warm,1);pole(x,h+.13,z,.51,.07,steel)
 lights.push([ox+x*cos(rot)+z*sin(rot),h,oz+z*cos(rot)-x*sin(rot)])
}
function bench(x,z){
 for(let j=0;j<5;j++)box(x,.47,z+j*.105,2,.065,.093,0xbc7743)
 for(let i of [-.8,.8])box(x+i,.21,z+.21,.08,.42,.48,steel)
 for(let j=0;j<3;j++)box(x,.65+j*.122,z,2,.1,.06,0xa66439)
}
let venueRooms=[],bookRooms=[],shoreWalks=null,coachOffset=0
const walkInSites=shopDoors
const siteNames=['Alder & Ash','Rainier Books','Terminal Yard','The Laurels','Northlight','Morrow House','Salt Market','Cooper Works','Tide Steps','Sound House','Ferry Green','Aster Court','Cypress Row','Dune Studios','West Arcade','Larch Lane','Orchard Hall','Foundry Court','Mariner House','Juniper Yard','Kite House','Kingfisher Row','Montane','Old Exchange']
const shops=['A L D E R   &   A S H','R A I N I E R    B O O K S','M O R R O W     •     D E L I','P O R T     G A L L E R Y','G R E E N H O U S E','S A L T     M A R K E T','T H E    R A I N    C H E C K']
const styles=['Brick lofts','Cedar frame','Stone terraces','Glass tower','Public park','Civic plaza','Surface lot','Single-family home',...formats.map(f=>f.name),...facilities.map(f=>f.name)],mats=['Kiln brick','Red cedar','Limestone','Blue steel']
const designName=(p,regional=false)=>lotUse(p)?uses[lotUse(p)]:plant(p)?species[p.species].name:regional&&p.style===10?'Evergreen':facility(p,regional)?.name||(p.plan?'Custom architecture':(regional?designs:styles)[p.style])
const defaults=[
 [19,-15,0,4],[19,-35,1,6],[19,15,6,0],[19,35,2,7],[19,-65,3,20],[19,-85,2,10],
 [-26,-15,1,4],[-26,-35,0,5],[-26,15,5,0],[-26,35,2,6],[-46,15,4,0],[-46,-15,1,3],
 [37,-15,2,8],[37,-35,0,4],[37,15,1,7],[37,35,0,4],[-46,-35,2,5],[-46,35,1,4],[-26,-65,3,14],[-26,-85,6,0],[-46,-65,1,5],[-46,-85,4,0],[37,-65,3,23],[37,-85,0,6]]
// Preserve every original parcel index, including in jobs and tenant records.
for(const x of [68,86,120,138])for(const z of [-85,-65,-35,-15,15,35]){
 siteNames.push('Eastbank · '+(siteNames.length-23))
 defaults.push([x,z,6,0])
}
const coords=defaults.map(([x,z],i)=>({x,z,angle:x==19||x==-46||x===68||x===120?-PI/2:PI/2,id:i,name:siteNames[i]}))
const init=()=>({lots:defaults.map(([x,z,style,h],i)=>({style,h:h||5,mat:style%4,w:17,d:x==19?17:14,set:0,bays:5,shop:i===11||i===14?6:i%6,roof:[1,3,6].includes(i),cover:[1,6].includes(i),trees:style==4?6:style==6?0:i%3,art:false,fountain:false,light:style!=6,protected:false,author:'City archives',value:0,age:0})),cash:startingCash,finance:newFinance(),fleet:2,tier:1,minute:1067,day:0,weather:0,speed:1,street:5,transit:0,log:[],awards:[],jobs:[],taste:{visits:{},photos:{},kept:{},built:[],accepted:0,edited:0,declined:0},seconds:0,gifts:[],lastPip:0,scandal:0})
// Restore previous cities and imported journals without touching embedded photographs.
const saveKey='atr.alderton.1',legacyCity='Meridian',legacyKey='atr.'+legacyCity.toLowerCase()+'.1'
function parseCity(raw){
 // Only migrate old journals once. New ones may mention a player-named Meridian.
 const city=decodeCity(raw)
 if(city?.cityName==='Alderton'||!raw.includes(legacyCity))return city
 return decodeCity(raw,(key,value)=>typeof value==='string'&&key!=='img'&&key!=='customName'?value.replaceAll(legacyCity,'Alderton'):value)
}
const saveMessages={
 recovery:'Autosave is off to protect an unreadable city. Download the original file before resetting the save.',
 ok:'Autosaves in this browser. Export a copy to carry your city to another device.',
 low:'Browser storage may be nearly full. Export your city before adding more photos.',
 session:'Session only. Autosave is off. Export your city before leaving or reloading.',
 conflict:'Saving is off in this tab. Another tab has the city open or the saved copy changed. Export this copy to keep it. Close the other tab before reloading.',
 failed:'City not saved. Storage is full or unavailable. Export your city before leaving.'
}
let saveStatus='ok',recovery=null
function reportStorage(status){
 if(status===saveStatus||saveStatus==='conflict'||saveStatus==='session')return
 saveStatus=status
 const settings=$('#settings'),warning=$('#storageNotice')
 settings.dataset.storage=status
 settings.title=status==='ok'?'Controls and saves':saveMessages[status]
 settings.setAttribute('aria-label','Controls and saves'+(status==='ok'?'':' · '+saveMessages[status]))
 if(warning)warning.textContent=saveMessages[status]
}
// Never advance the baseline on a failed write or in response to a storage
// event. An old tab must reload before it can replace another tab's city.
let savedRaw=null,releaseSlot=await claimCitySlot(saveKey,document.defaultView)
if(!releaseSlot)reportStorage('conflict')
function slotCurrent(){
 if(!releaseSlot||saveStatus==='conflict')return false
 if(localStorage.getItem(saveKey)===savedRaw)return true
 reportStorage('conflict')
 return false
}
function storeCity(s,importing=false){
 if(recovery||saveStatus==='conflict'||saveStatus==='session'||!releaseSlot)return false
 try{
  const raw=encodeCity(s),low=storageLow(localStorage,saveKey,raw)
  if(!slotCurrent())return false
  localStorage.setItem(saveKey,raw)
  savedRaw=raw
  reportStorage(low?'low':'ok')
  return true
 }catch{
  if(!importing)reportStorage('failed')
  return false
 }
}
// Shared by startup and file import. A save that fails these checks is never loaded.
function validCity(s){
 if(s?.finance!=null)try{restoreFinance(s)}catch{return false}
 const valid=p=>p&&validShift(p,18)&&(p.stalls===undefined||Number.isInteger(p.stalls)&&p.stalls>0&&p.stalls<=24)&&
  (p.edge===undefined||Number.isInteger(p.edge)&&edgeTypes[p.edge]&&p.set>=minimumDepth[p.edge])&&(p.plan===undefined||(p.style<4||facility(p,0))&&validPlan(p.plan,p.h,facility(p,0),p))&&(p.customName===undefined||typeof p.customName==='string')&&[['style',0,styles.length-1],['mat',0,3],['shop',0,6],['trees',0,6],['bays',3,9],['h',1,24],['w',8,18],['d',10,17],['set',0,6]].every(([k,a,b])=>Number.isInteger(p[k])&&p[k]>=a&&p[k]<=b)
 return !!s&&typeof s=='object'&&!/[<>]/.test(JSON.stringify(s))&&Array.isArray(s.lots)&&(s.lots.length===24&&!s.splits||validSplits(s,defaults.length))&&s.lots.every(valid)&&Array.isArray(s.gifts)&&s.gifts.every(g=>g&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(g.img))&&[s.cash,s.minute,s.day,s.seconds,s.fleet,s.tier,s.lastPip,s.scandal].every(Number.isFinite)&&s.minute>=0&&s.minute<1440&&Number.isSafeInteger(s.day)&&s.day>=0&&[0,1,5,60].includes(s.speed)&&[0,1,2,3,4].includes(s.weather)&&[4,5,6].includes(s.street)&&!!s.taste&&typeof s.taste=='object'&&Array.isArray(s.taste.built)&&s.taste.built.every(valid)&&!!s.taste.kept&&!!s.taste.visits&&!!s.taste.photos&&Array.isArray(s.awards)&&Array.isArray(s.log)&&Array.isArray(s.jobs)&&s.jobs.every(j=>j&&Number.isInteger(j.i)&&s.lots[j.i]&&Number.isFinite(j.left)&&valid(j.p))&&(!s.previous||valid(s.previous.p))
}
let treasuryReset=false,financed=false,bondReview=0
let tutorial=null,atlas=null;let state=init(),resumed=false,unreadableSave=false
try{
 const current=localStorage.getItem(saveKey),key=current===null?legacyKey:saveKey,raw=current??localStorage.getItem(legacyKey)
 savedRaw=current
 if(raw!==null){
  let s=null;try{s=parseCity(raw)}catch{}
  if(validCity(s)){
   state=s;resumed=true
   treasuryReset=restoreFinance(s)
   if(current===null||treasuryReset)storeCity(s)
   else if(storageLow(localStorage,saveKey,raw))reportStorage('low')
  }
  // Keep the unreadable save for recovery instead of failing to load on every visit.
  else{
   unreadableSave=true
   if(slotCurrent()){
    // A smaller, fresh city may still fit even when a backup would not.
    // Leave the original in place and block all writes until it is safe.
    try{
     const backup=key+'.unreadable',old=localStorage.getItem(backup)
     if(old===null)localStorage.setItem(backup,raw)
     if(localStorage.getItem(backup)===raw){
      if(key===saveKey&&slotCurrent()){localStorage.removeItem(saveKey);savedRaw=null}
     }else recovery={key,raw}
    }catch{recovery={key,raw}}
    if(recovery)reportStorage('recovery')
   }
  }
 }
}catch{reportStorage('failed')}
function checkSlot(){
 try{slotCurrent()}catch{reportStorage('failed')}
}
addEventListener('storage',e=>{if(e.key===saveKey||e.key===null)checkSlot()})
function restoreCity(s,addresses=coords){
 lantern.restore(s)
 restoreImpact(s)
 restoreCommissions(s)
 restoreFinance(s)
 if(s.lots.length===24)s.lots.push(...init().lots.slice(24))
 applySplits(s,defaults,addresses,addresses===coords?siteNames:siteNames.slice())
 restoreSeason(s)
 s.cityName='Alderton'
 normalizeRegion(s)
 s.frontWidths=Object.fromEntries(addresses.filter(c=>[4,5,6].includes(s.frontWidths?.[c.id])).map(c=>[c.id,s.frontWidths[c.id]]))
 restoreForest(s)
 machine.restore(s)
 restoreNorth(s)
 normalizeAirline(s)
 if(!Number.isInteger(s.airPostcards)||s.airPostcards<0||s.airPostcards>63)s.airPostcards=0
 airEconomy.restore(s)
 const sites=gardenSites(s,addresses)
 s.gardens=restorePlots(s.gardens).filter(p=>plant(p)&&!gardenConflict(p,sites,[]))
 seedOffices(s,addresses)
 seedWarehouses(s)
 const n=s.lots.reduce((a,p)=>a+capacity(p,0),0)
 initHousing(s,addresses,market(s.region,n,62,network(s.region)).lease)
 initFound(s);restoreGuide(s)
 initPeople(s,addresses)
 initEconomy(s)
 restoreCensus(s)
 restoreCommunity(s)
 restoreCouncil(s)
 buildTravel(s,roster(s),addresses)
 restoreTimeline(s)
 nature.restore(s)
 fishery.restore(s)
 pipMemory.restore(s)
 pipWorks.restore(s)
 pipStreet.restore(s,addresses)
}
restoreCity(state)
const away=()=>state.north.at!==5||!!state.north.trip
// Northern ports share Port Ellis as a rendering anchor. Only the actual
// location can offer local boarding, airport access or a player marker.
const currentTown=()=>away()?state.north.at:town
let skipping=false
function save(){
 if(tutorial||skipping)return true
 if(!away()&&town===5&&!roadTrip&&!escort&&state.location===town){
  const l=state.region.life[5]
  if(!mode&&!excursion&&!viewing)l.airport=!!airportZone(pos.x,pos.z,onRoof)
 }
 return storeCity(state)
}
let curbDraft=null,inspection=null
let viewing=null,selected=2,draft=null,preferred='Self',cityBase,streetWidth=state.street
const facade=(x,z,angle,fn)=>{ox=x;oz=z;rot=angle;fn();ox=oz=rot=0}
function table(x,z,sx=1,venue=false){
 pole(x,.75,z,1,.07,0xd89758);pole(x,.375,z,.09,.75,black);pole(x,.035,z,.55,.065,steel)
 for(let a of [-1,1]){
 box(x+a*.75/sx,.47,z,.42,.08,.46,0xad6234)
 box(x+a*.93/sx,.75,z,.06,.52,.46,0x94562e)
 for(let v of [-.17,.17])box(x+a*.76/sx,.23,z+v,.07,.46,.05,black)}
 if(venue){
  pole(x,.84,z,.115,.11,0x92572a,9)
  pole(x,.915,z,.067,.062,0xffdb91,1)
 }else pole(x+.22,.86,z,.105,.16,white)
}
function interior(w,d,shop,brand,bakery=false,venue=false,sx=1,menus=[]){
 const diner=menus.some(q=>q.format==='diner'),fast=menus.some(q=>q.format==='fast')
 flat(0,.062,0,w,d,0xb88962,9,wood,3,3)
 if(diner){
  // Checkerboard tile in the aisle between the counter and the street.
  for(let i=-3;i<3;i++)for(let j=0;j<8;j++)
   flat((i+.5)*.55,.065,(j+.5)*d/16,.55,d/16,(i+j)%2?0x283e41:0xf9e7c5,9)
 }
 for(let j of [-1,1]){
 for(let k=-2;k<=2;k++){
 if(shop===1&&k===0)continue
 let xx=j*(w*.5-.33),zz=k*d*.175
 box(xx,2.06,zz,.075,2.73,1.87,black)
 box(xx-j*.05,2.06,zz,.04,2.54,1.68,shop==1?0xf0dac1:shop==6?0x5a3a26:0xc07843,9)
 if(venue){
  // Framed prints of the Sound, with a different ridgeline in each bay.
  const panel=(u,y,layer)=>[xx-j*(.078+layer*.004),y,zz+u]
  const peak=(u,y,b,l,col)=>tri(panel(u-b,1.19,l),panel(u,y,l),panel(u+b,1.19,l),col,9)
  const dusk=(k+j+4)%2
  box(xx-j*.074,2.06,zz,.006,2.32,1.47,dusk?0xdd8a59:0x87aaaa,9)
  for(let n=0;n<16;n++){
   const sun=a=>panel(.29*j+.21*cos(a),2.73+.21*sin(a),1)
   tri(panel(.29*j,2.73,1),sun(n*PI/8),sun((n+1)*PI/8),0xffdfa8,9)
  }
  peak(-.18,2.3+.14*k,.55,2,dusk?0x80546a:0x486875)
  peak(.31,2.09-.18*k,.42,3,0x28444a)
  box(xx-j*.098,1.18,zz,.006,.54,1.47,0x27565e,9)
  for(let n=0;n<4;n++)box(xx-j*.104,1.36-n*.11,zz+j*.29,.005,.022,.32-.05*n,0xffca83,9)
  continue
 }
 if(shop==6)continue
 box(xx-j*.08,2.42,zz,.04,.73,1.38,shop==1?0x694934:0x56392c,9)
 for(let n=0;n<5;n++)box(xx-j*.08,1.74-.14*n,zz,.047,.038,1.15-.1*(n%3),0x553821,9)
 }
 }
 for(let z of [-3.4,.33])for(let x of [-4,0,4]){
 pole(x,3.53,z,.022,.77,steel);shape(cap,x,3.14,z,.76,.65,.76,0x7d5837);pole(x,3.155,z,.68,.08,0xffdb9e,1)
 }
 box(0,2,-d/2+.12,w,4,.24,0xffc880,9,wood)
 for(let j of [-1,1])box(j*(w/2-.14),2,0,.28,4,d,0xcb864c,9,brick)
 box(0,4,0,w,.18,d,0xf9bd78,9,wood)
 for(let i=0;i<7;i++){
 let x=(i-3)*w/8
 pole(x,3.56,d/2-1.4,.022,1,steel);shape(cap,x,3.05,d/2-1.4,.53,.46,.53,0x8f5933);pole(x,3.065,d/2-1.4,.45,.052,warm,1)
 if(!venue&&shop!==1&&i%2===0)table(x,d/2-2.4)
 }
 if(venue)for(const k of [-1,1]){
  const x=k*tableX(w),z=tableZ(d)
  flat(x,.067,z,2.48/sx,1.9,0xe6ba7f,9)
  flat(x,.07,z,2.39/sx,1.81,shop===6?0x813f35:0x376459,9)
  for(const edge of [-1,1])flat(x,.073,z+.78*edge,2.37/sx,.045,0xd99155,9)
  table(x,z,sx,true)
  if(diner)for(const side of [-1,1]){
   box(x+side*.75/sx,.51,z,.49,.09,.52,0x9f3024,9)
   box(x+side*.93/sx,.81,z,.11,.6,.52,0xb53729,9)
  }
 }
 for(let j=0;j<6;j++){let x=(j-2.5)*w/6.4
 box(x,1.5,-d/2+.6,2.21,3,.43,shop==6?0x22191a:0x733c20,9)
 for(let k=0;k<5;k++){
 box(x,.4+k*.48,-d/2+.86,2.2,.055,.55,0xf8c082,9)
 if(shop==6){
 // Back bar: lit shelves of bottles.
 box(x,.43+k*.48,-d/2+.7,2.1,.03,.05,warm,1)
 for(let a=0;a<7;a++){
 // Backlit glass: amber, green, red and clear spirits with narrow necks.
 let bx=x-.84+a*.28,tall=.2+rand()*.08,glass=pick([0x8a5a1c,0x2f5a2a,0x6a2418,0xb9a77a,0x9a6b22])
 box(bx,.45+tall/2+k*.48,-d/2+.96,.11,tall,.11,glass,1)
 box(bx,.45+tall+.05+k*.48,-d/2+.96,.04,.1,.04,glass,1)
 }
 }else if(bakery){
  for(let a=-1;a<=1;a++)box(x+a*.61,.53+k*.48,-d/2+.96,.5,.21,.34,0xbd7939,9,wood)
 }else for(let a=0;a<13;a++)box(x-1+a*.16,.625+k*.48,-d/2+.96,.145,rand()*.18+.19,.14,pick([0xf5b968,0x636755,0xd87249,0xf6daa9,0x784735]),9)
 }}
 if(shop===1)bookCounter(w,d,box,wood)
 else{
 box(0,.56,-1,w*.58,1.12,1.1,0xb3743d,9,wood)
 box(0,1.15,-1,w*.6,.1,1.24,0x513628)
 if(shop==6){
 // Tap tower and pint glasses along the counter.
 for(let j of [-1,1]){
 let xx=j*w*.2
 box(xx,1.32,-1.1,1.5,.26,.16,0xb8bcbc,9)
 for(let k=-2;k<=2;k++)pole(xx+.3*k,1.6,-1.1,.035,.34,pick([0x2b2b2b,0x8a3b26,0x3d6b5a]),9)
 }
 for(let k=-3;k<=3;k++)pole(k*1.1+.4,1.32,-.72,.07,.2,0xf1c36b,9)
 }else for(let j of [-1,1]){
 let xx=j*w*.24
 box(xx,1.44,-1,.82,.5,.57,0x3c4144,9);box(xx,1.44,-.7,.66,.33,.04,0xffddad,9)
 for(let k=-1;k<=1;k++){pole(xx+.19*k,1.76,-1,.132,.16,0xefe2d1,9);pole(xx+.19*k,1.84,-1,.108,.012,black)}
 }
 if(!venue)for(let i=-2;i<=2;i++){pole(i*1.5,.68,.39,.53,.13,0xdf9550,9);pole(i*1.5,.32,.39,.09,.64,black)}
 }
 if(menus.length){
  if(fast||diner){
   box(0,.62,-.44,w*.58,.82,.04,fast?0x942f21:0x226365,9)
   for(const y of [.3,.94])box(0,y,-.41,w*.58,.05,.025,0xffd295,1)
   if(fast)sign(-w*.15,.64,-.41,w*.19,.33,'PICK UP','#8a3425','#fff0aa')
  }
  const span=min(8,w*.88/menus.length)
  menus.forEach((r,j)=>{
   const x=span*(j-(menus.length-1)/2)
   if(r.product)packagedFood(r,x*.56,1.2,-.61,{box,sign})
   sign(x,2.86,-d/2+1.4,span*.96,.6,(r.product?r.name:r.type).toUpperCase(),r.color,'#ffedbe',true)
   sign(x,2.31,-d/2+1.4,span*.96,.42,r.hours,'#202d30','#ffd991')
  })
 }else{
  sign(0,2.67,-d/2+1.4,w*.55,.72,brand||shops[shop],'#432712','#ffe0a9',true)
  if(venue||bakery){
   // Existing businesses carry local products without changing their leases.
   const stock=shop===6?[foodById.narrows,foodById.rainshadow]:[foodById.soundcoffee,foodById.longwater]
   stock.forEach((r,j)=>{
    const side=j?1:-1
    packagedFood(r,side*.24,1.2,-.6,{box,sign})
    sign(side*w*.14,2.04,-d/2+1.4,w*.27,.4,r.name,r.color,'#fff1cb',true)
   })
  }
 }
}
function groceryGeometry(p,id,coord,preview=false){
 const f=storeFrame(p,coord)
 facade(preview?0:f.x,preview?0:f.z,preview?0:f.a,()=>{
  groceryScene(p,id,{box,wall,sign,flat,concrete,wood,warehousePanel,name:nameText(p.customName),block:(...b)=>walls.push(b)},coord,preview)
 })
}
// Both the city and regional civic models use a 13 × 9 m building
// one metre behind the lot centre. Preserve the entrance and service sign.
function civicModel(p,id,name){
 const custom=p.plan?()=>{
  const x=ox,z=oz,a=rot
  facade(x-sin(a),z-cos(a),a,()=>sculpt({...p,w:13,d:9,roof:false},{
   wall,box,flat,win,materials,civic:true,turn:k=>rot=a+k*PI/2
  }))
  ox=x;oz=z;rot=a
 }:null
 civicBuilding(facility(p,id),{name,box,wall,flat,sign,win,wood,paving,bench,custom})
}
// Nest a floor's transform inside the parcel without losing the street orientation.
function turnPart(x,z,angle,draw){
 const X=ox,Z=oz,A=rot
 ox+=x*cos(A)+z*sin(A);oz+=z*cos(A)-x*sin(A);rot+=angle
 try{draw()}finally{ox=X;oz=Z;rot=A}
}
function layerKit(){
 return {box,flat,wall,quad,tri,ball,pole,tree,bench,table,sign,wood,brick,paving,concrete,steel,white,black,warm,gold,win,materials,turn:turnPart}
}
const facadeDetails=()=>({seats:[],leases:new Map()})
function site(i,p,local=false,details=facadeDetails(),sx=1,coord=coords[i]){
 const name=nameText(p.customName)
 if(!local&&facility(p,0)){
  const {x,z,angle}=coords[i]
  facade(x,z,angle,()=>civicModel(p,0,name))
  walls.push([x-sin(angle),z,4.5,6.5])
  const mesh=end();mesh.site=i;lots.push(mesh)
  return
 }
 if(!local&&foodType(p,0)){
  groceryGeometry(p,0,coords[i])
  const mesh=end();mesh.site=i;lots.push(mesh)
  return
 }
 let {x,z,angle:a}=local?{x:0,z:0,angle:0}:coord,{w,d,h,style,mat,bays,shop}=p,ht=h*3.18+4.2,front=d/2,side=sin(a),cx=local?0:siteX(coords[i],p),high=style<4,enter=walkInSites.includes(i)||!local&&p.tenants?.[0]?.k===6
 if(!local&&style<4)z=siteZ(coord,p)
 if(p.layout)shop=storefront(p)
 const labels=shopSigns(p),seller=bookseller(p,local?town:0),operator=p.tenants?.[0]
 const desk=!local&&office(p),floors=!local&&!p.plan?upper(p):0
 const venue=venueType(p,local?town:0)
 if(desk)enter=true
 else if(venue){enter=true;shop=venue==='bar'||venue==='taproom'?6:0}
 else if(seller){shop=1;enter=true}
 else{
  if(operator)shop=sectors[operator.k].shop
  if(shop===1||labels.length&&(!operator||operator.opening))enter=false
 }
 seed=53+i*997
 // Local parcel coordinates keep the frontage aligned on either side of the street.
 facade(cx,z,a,()=>{
 if(exitAt(state.region,local?town:0,p,i)){
  exitScene(p,{box,flat,sign,pole,asphalt})
  return
 }
 if(!local&&i>=24&&style===6&&!p.newWork&&!p.trees&&!lotUse(p)){
 flat(0,.048,0,coords[i].frontage||17.8,coords[i].frontage?p.d:16,0x738964,0,concrete,4,4)
 pole(0,.74,5,.09,1.5,steel)
 sign(0,1.5,5.08,3.6,.66,name||(coords[i].frontage?'INFILL':'E A S T B A N K'),'#23433b')
 return
 }
 if(style==7){
 const material=[0xffe4cb,0xffebd3,0xf1eada,0x526d74][mat]
 flat(0,.053,0,17.9,16,0x769065,0,concrete,3,3)
 const shift=local?0:p.sideShift||0
 stampMesh('house',{siding:material,mat},w/16,d/16,1,shift)
 if(name)sign(shift,4.12,4.29*d/16,4.4*w/16,.59,name,'#23433b','#fff0ca',true)
 let endStep=6.475*d/16
 flat(shift,.07,(8.4+endStep)/2,2,8.4-endStep,white,5,paving,1,1)
 flat(local?6.32:drivewayX(p),.076,2.7,3.04,10.6,white,5,concrete,1,3)
 for(let sign of [-1,1]){
 for(let j=0;j<7;j++)box(8.38*sign,.65,j*1.87-6,.13,1.25,.13,0x95785c)
 for(let j=0;j<4;j++)box(8.36*sign,.38+j*.23,-.43,.08,.16,11.7,0xbc9473)
 }
 for(let j=0;j<6;j++)ball(shift+(j<3?-1:1)*(1.95+j%3)*(shift?w/16:1),.41,4.8*d/16,.94,.81,.9,0x465c36)
 }else if(!high){
 flat(0,.048,0,17.8,16,style==4?0x85ae64:white,style==6?6:style==4?0:5,style==6?asphalt:style==4?concrete:paving,4,4)
 if(style==6){
 parkingRow(p.trees,{flat,box,snow:snowCover})
 if(deckSpaces(p)){
  deckScene({box,flat,sign})
  if(name)sign(6.52,5.1,4.47,3.25,.53,name,'#25434a')
 }else if(station(p))stationScene(p.fuel,{box,sign,name})
 else{
  if(stacked(p))parkingLifts({box,sign})
  pole(-6,1.34,6,.07,2.68,steel);sign(-6,2.38,6.05,3,.57,name||'P    /    PUBLIC    02','#344452')
 }
 }else{
 if(style==4){flat(0,.058,0,17.7,2.4,white,5,paving,4,1);flat(0,.06,0,2.45,16,white,5,paving,1,4)}
 bench(-4,-1.55);bench(4,-1.55)
 if(!local&&i===2&&style===5&&p.cover){
  for(const k of [-6,6])for(const j of [-4,4])box(k,2,j,.24,4,.24,steel)
  box(0,4,0,14,.24,10,0x315865)
  box(0,1,-3,5,2,1,0x955735)
  sign(0,3.52,5.01,8,.85,name||'CRUISE PIER   /   TICKETS','#244345')
 }else if(name){
  for(const x of [-6,-3])box(x,.78,6,.1,1.48,.1,steel)
  sign(-4.5,1.36,6.07,3.6,.58,name,'#23433b','#fff0ca',true)
 }
 }
 }else{
 let wallCol=[0xf8d9c7,0xffedce,0xd1d2cf,0x4c6575][mat],trim=[0x755444,0xb97747,0xb9b3a7,0x374957][style]
 if(p.plan){
  trim=parseInt(p.plan.trim.slice(1),16)
  if(p.plan.layers)drawLayers(p,layerKit())
  else sculpt(p,{wall,box,flat,tree,win,materials,turn:k=>rot=a+k*PI/2})
 }else{
 box(0,ht+.15,0,w+.36,.33,d+.36,trim)
 box(0,ht+.34,0,w-.2,.14,d-.2,steel)
 box(-w*.22,ht+1.39,-2,4,2.1,4.5,0x849092,0,concrete)
 for(let j=0;j<3;j++){box(w*(.1+j*.135),ht+.85,-1,1.26,.9,1.48,0x929da1);pole(w*(.1+j*.135),ht+1.34,-1,.86,.1,black)}
 if(roofIndex(p)>1)roofDetail(roofIndex(p),0,ht+.42,front-2,w-.6,min(3,d*.32),box)
 else if(p.roof)for(let j=0;j<5;j++){
 box(-w*.39+j*w*.19,ht+.68,front-2,2.05,.59,2,0xaca693)
 tree(-w*.39+j*w*.19,front-2,3+rand()*3,j%3,ht+.97)
 }
 }
 if(p.plan?.ground){
  drawGround(p,{...layerKit(),labels,shopName:tenantFirm(p,0)?.name||shops[shop],signLease(j,...args){
   const first=data.length/20
   sign(...args)
   if(!p.tenants?.[j])for(let n=first;n<data.length/20;n++)details.leases.set(n,j)
  }})
  if(p.edge!=null)edgeScene(p,front,w,p.set,{flat,box,tree,bench,paving})
  if(p.garage||p.extraBays)drawGroundGarage(p,{box,sign})
 }else{
 for(let level=1;level<=floors;level++)officeRoom(w,d,{box,flat,wood},level)
 if(desk)officeRoom(w,d,{box,flat,wood})
 else if(enter)interior(w,d,shop,(!labels.length&&name)||seller?.name?.toUpperCase()||tenantFirm(p,local?town:0)?.name.toUpperCase(),!seller&&operator?.k===6,venue,sx,venue?menusAt(p):[])
 else box(0,1.95,0,w-.2,4,d-.2,0xb08a62,9,wood)
 for(let k=0;k<4;k++){
 rot=a+k*PI/2
 let W=k%2?d:w,F=(k%2?w:d)/2
 if(k||!enter)wall(0,2,F,W,4,0xbab5ac,0,materials[mat],W/4,1)
 let count=k%2?max(3,bays-1):bays,bay=W/count
 if(!p.plan){
 const first=k?0:floors,baseY=first?4.2+first*3.18:4
 if(first<h)wall(0,(ht+baseY)/2,F,W,ht-baseY,wallCol,0,materials[mat],W/4,(ht-baseY)/4)
 if(style==3){
 if(first<h)wall(0,(ht+4.2+first*3.18)/2,F+.04,W,ht-4.2-first*3.18,white,2,win[1],count/8,(h-first)/8,i/8,k/8)
 for(let j=0;j<=count*2;j++)box(-W/2+j*bay/2,ht/2+2,F+.11,.083,ht-4,.19,trim)
 }else{
 for(let j=0;j<count;j++){
 let u=-W/2+(j+.5)*bay,wide=bay*[.63,.84,.77][style]
 if(style==1)box(u-bay/2,ht/2+2,F+.24,.26,ht-4,.52,0xcd8846,0,wood)
 for(let l=first;l<h;l++){
 let y=5.78+l*3.18
 wall(u,y,F+.025,wide+.22,2.53,black)
 const cat=j===count-2&&l>=upper(p)?catAt(local?p:coords[i],l+1,k,town):null
 if(cat?.perched){
  wall(u,y,F+.052,wide,2.33,white,2,catPanes,.124,.998,(cat.coat%4+4*(l%2))/8)
  // Keep the moving cat behind the mullion and just above the sill.
  if(wide>1.22)wall(u,y,F+.106,.055,2.33,steel)
  details.seats.push({...cat,width:wide,a:rot,x:ox+u*cos(rot)+(F+.078)*sin(rot),
   y:y-.835,z:oz-u*sin(rot)+(F+.078)*cos(rot)})
 }
 else wall(u,y,F+.052,wide,2.33,white,2,win[style%2],.124,.124,((j+i*3+l*5)%8)/8,((l+k*2+j*3)%8)/8)
 box(u,y-1.25,F+.158,wide+.27,.124,.35,trim)
 if((style==2&&j%2==0||style==1&&l%3==1)&&k!=2&&(l<7||l%3==1)){
 box(u,y-1.4,F+.63,bay,.196,1.32,trim)
 box(u,y-.45,F+1.27,bay,.069,.07,steel)
 for(let t=-4;t<=4;t+=l<7?1:2)wall(u+bay*t/9,y-.93,F+1.26,.046,.92,black)
 }
 }}
 }
 for(let j=0;j<=h;j++)if(style>0||j%3==0)box(0,4.14+j*3.18,F+.12,W+.23,style==2?.32:.145,.31,trim)
 }
 if(k){
 for(let j=0;j<count;j++)wall(-W/2+bay*(j+.5),1.95,F+.04,bay*.74,2.65,white,2,win[1],.124,.124,j/8,i/8)
 continue
 }
 box(0,3.79,F+.18,W,.87,.4,black)
 box(0,3.29,F+.29,W,.09,.64,trim)
 // Keep each tenant and its clickable vacancy sign in its original bay.
 // A shared name goes on the transom or the outer edge of the canopy.
 if(name&&(labels.length||p.cover)){
  const width=min(9,W*.8),z=F+(p.cover?3.67:.64),y=p.cover?3.24:3
  box(0,y,z,width+.16,.76,.14,black)
  sign(0,y,z+.08,width,.67,name,'#193c3c','#ffe0ac',true)
 }
 if(labels.length){
  const span=W/labels.length
  labels.forEach((text,j)=>{
   const x=(j-(labels.length-1)/2)*span,b=p.tenants?.[j]
   const first=data.length/20
   sign(x,3.79,F+.397,min(10,span*.93),.78,text.toUpperCase(),!b?'#51453a':b.bad>=2?'#723d32':b.owner?'#154d49':menuFor(b)?.color||'#1c2424','#ffe0ac',true)
   // Tag the actual sign triangles, including the per-letter fallback.
   if(!b)for(let t=first;t<data.length/20;t++)details.leases.set(t,j)
   if(!b||b.opening){
    // A vacant neighbour's shutter must not cover the shared entrance.
    const half=span*.43,gap=seller||venue?W/6:0
    const left=gap&&x>=0?max(x-half,gap):x-half,right=gap&&x<=0?min(x+half,-gap):x+half
    if(right>left)for(let n=0;n<6;n++)box((left+right)/2,1.03+n*.29,F+.2,right-left,.26,.05,0x687574)
   }else if(sectors[b.k].mw&&(!seller||abs(x+span*.32)>W/6+.5)){
    for(let n=0;n<2;n++)box(x+span*.32,.31+n*.61,F+.58,.9,.6,.82,0xaa7952,0,wood)
   }
  })
  for(const [j,b] of (p.tenants||[]).entries())if(b&&j>=labels.length)sign(0,(floors?4.42:5.86)+3.18*(j-labels.length),F+.45,W*.55,floors?.46:.78,b.name,'#183438','#dfefef')
 }else if(!name||!p.cover)sign(0,3.79,F+.397,min(8,W*.77),.78,name||tenantFirm(p,local?town:0)?.name.toUpperCase()||shops[shop],'#1c2424','#ffe0ac',true)
 for(let j=-4;j<=4;j++){
 let u=j*W/9
 // Three open bays give even the smallest scaled shop a usable doorway.
 if((seller||desk||venue)&&abs(j)<=1)continue
 for(let l of [-1,1])box(u+l*W/18,1.64,F+.07,.085,3.28,.17,black)
 box(u,2.72,F+.09,W/9,.088,.18,black)
 if(j||!enter){
 if(!enter)wall(u,1.71,F+.026,W/9-.115,3.02,0xffda9c,2,win[1],.12,.12,(j+4)/8,i/8)
 else if(local)wall(u,1.71,F+.025,W/9-.115,3.02,0x976038,4)
 box(u,.21,F+.12,W/9,.42,.28,steel)
 }
 }
 if(p.edge!=null)edgeScene(p,F,W,local?p.edgeDepth:p.set,{flat,box,tree,bench,paving})
 if(p.garage||p.extraBays)garageDoor(p,W,F,{box,sign})
 if(enter&&!desk&&(seller||!labels.length||operator&&!operator.opening)){
 if(!venue){table(-w*.3,F+1.47);if(!garage(p).spaces&&!p.extraBays)table(w*.31,F+1.47)}
 box(-2,.6,F+1.22,.86,1.2,.11,0x775338)
 const kitchen=menuFor(operator)
 sign(-2,.82,F+1.29,.8,.225,kitchen?.product||(!seller&&operator?.k===6?'FRESH BREAD':shop==0?'E S P R E S S O':shop==6?'T A P S':'O P E N'),kitchen?.color)
 sign(-2,.51,F+1.29,.8,.15,kitchen?.hours||(!seller&&operator?.k===6?'06   –   16':shop==6?'16   –   01':'08   –   22'))
 for(let j=-3;j<=3;j++){let u=j*W/8;box(u,3.22,F+.37,.5,.06,.2,warm,1)}
 }
 }
 }
 rot=a
 if(p.cover&&p.arcade){
  arcade(w,front,trim,{box,quad})
  if(p.overArcade&&h&&!p.plan?.layers)arcadeFloors(p,w,front,trim,{box,wall,win})
  if(!local)for(const u of arcadePosts(w))walls.push([cx+side*(front+3.38),z-side*u,.28,.3])
 }else if(p.cover){
 box(0,3.24,front+1.83,w+.4,.175,3.68,trim)
 for(let j=-1;j<=1;j++)pole(j*(w*.47),1.6,front+3.42,.12,3.2,steel)
 for(let j=0;j<18;j++)box((j-8.5)*w/18,3.1,front+1.8,.05,.14,3.6,black)
 }
 }
 rot=a
 let space=high?front+1.15+(p.edge!=null?(local?p.edgeDepth:p.set):0):6.85
 // Keep the planted edge and lights below the covered walk's soffit.
 const sheltered=high&&p.cover
 for(let j=0;j<p.trees;j++)
  groundTree(style,j,space,(sheltered?1.96:5.6)+rand()*(sheltered?.65:2.9),(i+j)%3,{tree,tri,snow:snowCover,width:high?w:18})
 if(p.light)for(const side of [-1,1])lamp(side*(high?min(7.69,w*.44):7.69),space+.41,sheltered?2.75:3.65)
 let ax=high?3.4:style==7?5.9:style===6?4:0,az=high?space+.24:style==7?-4.9:style===6?6:0
 if(p.art){
 pole(-ax,.38,az,1.6,.76,steel)
 for(let j=0;j<13;j++)shape(cyl,-ax+sin(j*.49)*.53,2.4+cos(j*.49)*.81,az+j*.036,.15,2.15,.15,0xd38947,0,j*.49)
 }
 if(p.fountain){let m=high||style==7||style===6?.75:1.64
 pole(ax,.3,az,m*2,.58,0x9e9f99);pole(ax,.61,az,1.88*m,.065,0x90b6bf,3)
 for(let j=0;j<14;j++)pole(ax+sin(j*2)*m*.54,1,az+cos(j*2)*m*.54,.044,1.48+cos(j*3)*.34,0xb7dce8,3)
 }
 })
 if(local)return
 if(deckSpaces(p))walls.push([cx+side*2.36,z-side*6.52,2.5,1.4])
 if(lotUse(p))walls.push([cx-side*3,z,2.6,8])
 if(i===2&&style===5&&p.cover)walls.push([cx+3,z,.5,2.5])
 if(style==7)walls.push([cx,siteZ(coord,p),4.25*d/16,4.64*w/16])
 if(p.plan?.ground){
  // All Alderton lots face east or west, so local width and depth swap.
  for(const [u,v,hw,hd] of groundWalls(p))walls.push([cx+side*v,z-side*u,hd,hw,4.2])
 }else if(desk)walls.push(...officeWalls(bookRoom(p,coord)))
 else if(high&&!seller&&!venue){
 let edge=cx+side*front
 if(enter){
 // Keep the wall thickness inside the facade so it cannot close a narrow alley.
 walls.push([cx-side*(front-.4),z,.4,w/2],[cx,z-w/2+.38,front,.38],[cx,z+w/2-.38,front,.38])
 for(let b of [-1,1])walls.push([edge,z+b*(w/4+w/36),.22,w/4-w/36])
 walls.push([cx-side,z,.6,w*.29])
 }else walls.push([cx,z,front,w/2])
 }
 const o=end();Object.assign(o,details,{site:i});lots.push(o)
}
// Two luminous inlays follow the visor's curvature. Only the eye shape changes.
const moods=['rest','open','curious','pleased','blink','half','left','right','watch']
function display(mood,color=0x82eeff){
 const gaze=mood=='left'?-.011:mood=='right'?.011:0
 for(let side of [-1,1]){
 let x=side*.071+gaze,y=-.012+(mood=='curious'?side*.006:mood=='watch'?-.008:0)
 let h=({blink:.004,half:.024,pleased:.019,open:.051,curious:side>0?.037:.05,watch:.039})[mood]||.045
 let w=mood=='pleased'?.029:.024
 function point(u,v){
 let px=x+u*w,py=y+h*v+(mood=='pleased'?.009-.018*u*u:0)
 return [px,py,.124+.141*Math.sqrt(max(0,1-(px/.209)**2-((py+.008)/.163)**2))]
 }
 for(let j=0;j<24;j++){
 let p=j*PI/12,q=p+PI/12
 let edge=a=>point(cos(a),sin(a))
 tri(point(0,0),edge(p),edge(q),color,1,0,.94+.09*sin(p))
 }
 }
 return end(0,0,0,0,false)
}
let emotion='rest',emotionEnd=0
function react(mood,seconds){emotion=mood;emotionEnd=t+seconds}
function expression(){
 let phase=cycle(t+.17,5.27)
 if(phase<.175)return phase<.037||phase>.119?'half':'blink'
 if(t<emotionEnd)return emotion
 if(state.jobs.length&&t%4<1.35)return 'watch'
 if(panel=='pip')return t%9<1.36?'curious':'rest'
 let beat=cycle(t,17.3)
 if(beat>14&&beat<15)return 'curious'
 return 'rest'
}
// Hold a heading in the world while looking around, even if the camera pans.
let pipHeading=0,pipSeen=-Infinity,pipLook=null,pipNext=0,pipBeat=0
function drawPip(push,x,y,z,facing,walking=false,watching=false){
 const dt=t-pipSeen
 pipSeen=t
 if(dt>.5||t<emotionEnd||panel==='pip'||panel==='people'){
  pipLook=null
  pipNext=t+2
 }else if(t>=pipNext){
  // Keep the animation independent of the city and scenery random streams.
  const i=++pipBeat*3
  if(pipLook===null){
   const side=randStable(i)<.5?-1:1
   pipLook=walking&&velocity.length()>.65&&randStable(i+1)<.5
    ?Math.atan2(velocity.x,velocity.z)
    :facing+side*(.85+1.66*randStable(i+1))
   pipNext=t+1.8+2.1*randStable(i+2)
  }else{
   pipLook=null
   pipNext=t+2.1+3.3*randStable(i+2)
  }
 }
 const goal=(watching?facing:pipLook??facing)+.075*sin(t*1.84)
 const turn=angleDelta(goal,pipHeading)
 let mood=watching?'curious':expression()
 if(dt>.5)pipHeading=goal
 else{
  // Eyes lead the shell into a turn. Blinks and reactions still take priority.
  if(mood==='rest'&&abs(turn)>.32)mood=turn>0?'right':'left'
  pipHeading+=clamp(turn*(1-Math.exp(-dt*7)),-4.8*dt,4.8*dt)
 }
 if(walking&&state.firstMachine?.enabled&&t>=emotionEnd&&mood!=='blink'){
  const echo=machine.companion(state.firstMachine,'city',t)
  if(echo){mood=echo.amber?'amber':echo.mood;y+=echo.lift}
 }
 y+=correction(t)
 push(actors.pip,x,y,z,pipHeading)
 pipWorks.trim(state,push,actors,x,y,z,pipHeading)
 push(actors.eyes[mood],x,y,z,pipHeading)
}
function buildActors(){
 let train=[]
 for(let j=-1;j<=1;j++){
 let q=j*13.1
 box(0,8,q,3.25,.65,12.96,0x356054);box(0,10.32,q,3.18,.73,12.96,0xe1e4da)
 box(0,10.82,q,2.66,.29,9.46,0x868f97)
 for(let k of [-1,1]){
 box(k*1.61,8.34,q,.08,.083,12.94,0xd4a477)
 for(let l=-5;l<=5;l++){
 box(k*1.6,9.16,q+l*1.14,.1,1.56,1.14,0x203039)
 box(k*1.669,9.18,q+l*1.14,.03,1.24,.99,0xffdc9d,9)
 if(rand()<.62)ball(k*1.698,8.84,q+l*1.14,.053,.66,.36,0x685543)
 }
 box(0,9.16,q+k*6.42,3.23,1.67,.19,0x243943)
 }
 }
 for(let j of [-1,1])ball(.98*j,8.14,19.6,.48,.24,.22,warm,1)
 train=end(-11,0,0,0,false)
 // Interior car with clear side glazing
 box(0,7.89,0,3.31,.21,13,steel);box(0,10.58,0,3.31,.22,13,0xdaced1)
 for(let k of [-1,1]){
 box(k*1.58,8.37,0,.16,.85,13,0x444c50)
 box(k*1.58,10.26,0,.16,.65,13,0x6e8489)
 box(k*1.1,10.435,0,.11,.05,12,warm,1)
 box(0,9.25,k*6.4,3.3,2.75,.18,0x475153)
 for(let l=-6;l<=6;l+=2){
 box(k*1.55,9.36,l,.11,1.38,.13,0x333738)
 pole(k*.94,9.28,l,.042,2.68,0xda9749,9)
 box(k*1.37,8.37,l,.52,.19,1.87,0x20515d)
 }}
 let cabin=end(0,0,0,0,false)
 const ocean=harbor({end,tri,quad,box,ball,pole}),ferry=ocean.ferry
 const fleet=streetFleet({box,ball,pole,end,sign,facade}),works=kitOfParts({box,pole,ball,end}),bikes=bikeKit({box,ball,pole,end})
 const {cars,pods,lightsEV}=vehicleMeshes({box,pole,end,stampMesh})
 // Preserve the random stream for residents' existing coat palettes.
 for(let i=0;i<11;i++)rand()
 const gait=walkCycle({tri,end}),cup=cupMesh({tri,end}),shells=[0xc88124,0x215653,0x962f20,0x31536a,0x64704c,0xa23b28,0x294946]
 let people=[],distantHead=new T.SphereGeometry(.5,7,5)
 // The regulars have their own coat palettes. Don't put their meshes back
 // into the ambient crowd, where the player could see their double.
 const coats=[0xf2bb32,0x39755b,0xa25148,0x366484,0x8f7694,0x5a4d43,0x9d3956,0x1d6469,
  0x889d54,0x882f22,0x525579,0x769cb0,0xb6714a,0x2d4d6e,0x987044,0x257065]
 const skins=[0xe5ae80,0x985a3b,0xe6b898,0xa0663e,0xca8862,0x75432c,0xd6a875,0xac7243]
 Object.assign(kit,splitSleeve(kit.walker))
 const hoodShapes=new Map()
 let crowdSeed
 for(let i=0;i<33+coats.length;i++){
 if(i===33)crowdSeed=seed
 const j=i<33?i:(i-33)*2
 let coat=pick([0x4f4134,0x74492f,0x202934,0x40332c,0xb08861,0x911f1b,0x153330,0x2c3940]),skin=pick([0xd2a683,0x956145,0xf5bb93]),height=rand()*.2
 const hood=!usesUmbrella(j)
 if(hood&&j%2===0)coat=shells[(j/2)%shells.length]
 if(i>=33){coat=coats[i-33];skin=skins[(i-33)%skins.length]}
 stampMesh(hood&&!keepsHood(i)?'freeHand':'walker',{coat,skin},1,1,1+height*.59)
 if(j%2)ball(0,1.19+height*.7,-.185,.355,.49,.231,0x26323a)
 ball(.211,1.144*(1+height*.59),.229,.079,.065,.084,skin)
 if(!hood&&j%3==1)ball(0,1.65+height,.01,.229,.137,.271,j%2?0x79432a:0x252b33)
 let jacket=hood?hoodie(i,j,height,coat,skin,hoodShapes,{tri,box,ball,end,stampMesh}):{body:end(0,0,0,0,false)}
 pole(.186,1.53+height,.19,.021,.96,steel)
 shape(cap,.18,1.876+height,.18,1.263,.619,1.263,pick([0x232f3c,0xa33828,0x171a20,0xd48c26,0x49645f,0x29373b]))
 pole(.18,2.2+height,.18,.036,.088,black)
 let umbrella=end(0,0,0,0,false)
 pole(0,.46,0,.163,.81+height,0x282831);ball(0,.08,.052,.18,.16,.33,black)
 let leg=end(0,0,0,0,false)
 // Omit facial details once the head is only a few pixels wide.
 pole(0,1.055+height,0,.5,.83,coat)
 shape(distantHead,0,1.586+height,0,.24,.32,.25,skin)
 shape(distantHead,0,1.614+height,-.033,hood?.33:.26,hood?.38:.22,hood?.35:.26,hood?coat:0x322921)
 let farBody=end(0,0,0,0,false)
 if(hood&&!jacket.keep){
  pole(0,1.055+height,0,.5,.83,coat)
  shape(distantHead,0,1.586+height,0,.24,.32,.25,skin)
  shape(distantHead,0,1.614+height,-.033,.26,.22,.26,0x322921)
  jacket.farInside=end(0,0,0,0,false)
 }
 box(0,.45,0,.16,.84+height,.18,0x282831)
 people.push({coat,skin,gait,...jacket,umbrella,leg,farBody,cup,grip:1.153*(1+height*.59),farLeg:end(0,0,0,0,false)})
 }
 seed=crowdSeed
 const regulars=people.splice(33)
 // Ceramic shell, recessed glass, iris strips, gimbal and thrusters
 shape(orb,0,0,0,.478,.403,.414,0xfffbec,9)
 shape(orb,0,-.01,.102,.436,.347,.289,0x697982,9)
 shape(orb,0,-.008,.12,.418,.326,.282,0x0b1821,9)
 shape(sphere,-.068,.088,.225,.126,.012,.021,0x8ba4b6,9,-.16)
 pole(0,-.196,0,.235,.065,steel);pole(0,-.229,0,.178,.015,0x81e7ef,1)
 for(let k of [-1,1]){
 pole(k*.23,0,0,.167,.086,steel,9,PI/2);pole(k*.272,0,0,.107,.023,0xd58034,9,PI/2)
 ball(.247*k,-.088,.005,.088,.208,.165,0xfbf1e2,9)
 }
 pole(.107,.213,-.04,.015,.121,steel,9,-.23);ball(.12,.278,-.04,.046,.046,.046,gold,1)
 let pip=end(0,0,0,0,false)
 let eyes=Object.fromEntries(moods.map(k=>[k,display(k)]))
 eyes.amber=display('curious',0xffbc51)
 let signals=[0xff421e,0x4ce3ac,0xffb41f].map(col=>{ball(0,0,0,.284,.284,.164,col,1);return end(0,0,0,0,false)})
 box(0,0,0,1.43,.46,.93,0xe9a344);box(0,-.18,0,.68,.19,.99,steel)
 for(let i of [-1,1]){pole(.77*i,.08,0,.72,.32,steel);pole(.77*i,-.095,0,.54,.069,warm,1)}
 shark({box,tri,ball})
 let drone=end(0,0,0,0,false)
 return {freight:freightKit({box,ball,end}),ocean,fleet,works,bikes,cars,pods,lightsEV,train,cabin,ferry,people,regulars,pip,eyes,signals,drone}
}
// Only the active district and its approach occupy the editable geometry arena.
let hallDraft=null
let town=[2,3,4,5,6,7].includes(state.location)?state.location:0,marks=[],roadTrip=null,inTransit=false,changing=false,dirty=false,dirtyAt=0
let following=false,flightOffset=0
const airClock=()=>t+flightOffset
function returnPier(){
 following=false;mode=0;walkAt(-103,-94.8,-1.32,-.134)
}
let travelTo=2,tabTown=0,arrivalTime=-200,arrivalRail=false,arrivalEV=null
const tour=scenic(),landingCard=$('#loading')
function loadText(title,desc,progress){
 $('#loadTitle').textContent=title;$('#loadDesc').textContent=desc
 $('#loadTrack').style.setProperty('--loaded',progress+'%')
}
function painted(){return new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))}
function context(id=town){
 const r=state.region
 return {id,station:r.stations[id]||undefined,parkingCurb:r.parking?.[id]?.curb,life:r.life[id],rail:r.rail[id],railPhase:railPhase(r,id),keepOpen:!!r.railMode[id],age:r.age[id],project:r.works[id],estates:r.estates[id],stage:settlement(r,id).stage,
 seconds:state.seconds,minute:state.minute,day:state.day,snow:state.weather===4,wet:[.86,.17,0,1,.12][state.weather],transit:state.transit,t:typeof t==='number'?t:0}
}
let parcels=[],land=[],drawing=null,sample=null,sampleBase=0,lastDesign=preset(),undoLot=null
// The rural tool reuses the city facade kit. Bake only for committed projects.
// Moving and rotating a preview just changes the transform of one dynamic mesh.
function lotGeometry(p,preview=false,details=facadeDetails()){
 if(foodType(p,town)){
  groceryGeometry(p,town,null,preview)
  return null
 }
 const s=p.style,x=preview?0:p.x,z=preview?0:p.z,a=preview?0:p.r*PI/2
 const c=cos(a),b=sin(a),start=lights.length,oldSeed=seed
 let scaleX=1,scaleZ=1,center=0,solid=null
 const local=(u,v)=>[x+u*c+v*b,z+v*c-u*b]
 const bounds=(u,v,w,d)=>[...local(u,v),abs(c)*w+abs(b)*d,abs(b)*w+abs(c)*d]
 if(facility(p,town)){
  civicModel(p,town,nameText(p.customName))
  solid=bounds(0,-1,6.5,4.5)
 }else if(s<=8){
 const frame=lotFrame(p),{high,width,depth}=frame
 scaleX=frame.scaleX;scaleZ=frame.scaleZ;center=frame.center
 site(19,{...p,edgeDepth:(p.set||0)/scaleZ,style:s===8?1:s,set:0,w:width,d:depth,bays:clamp(round(width/3),3,7)},true,details,scaleX)
 for(const seat of details.seats){
  const [sx,sz]=local(seat.x*scaleX,(seat.z-center)*scaleZ)
  seat.width*=abs(cos(seat.a))>.5?scaleX:scaleZ
  seat.x=sx;seat.z=sz;seat.a+=a;seat.y+=.074
 }
 if(high&&!preview&&p.cover&&p.arcade)for(const u of arcadePosts(width)){
  walls.push(bounds(u*scaleX,(depth/2+3.38-center)*scaleZ,.3*scaleX,.28*scaleZ))
 }
 if(lotUse(p))solid=bounds(0,-3*scaleZ,8*scaleX,2.6*scaleZ)
 if(s===7)solid=bounds(0,0,4.64*scaleX,3.84*scaleZ)
 if(high&&!bookseller(p,town)&&!venueType(p,town))solid=bounds(0,-center*scaleZ,width*.5*scaleX,depth*.5*scaleZ)
 }else if(s===9){
 flat(0,.103,0,p.w,p.d,0xbeb7ab,5,paving,p.w*.45,p.d*.55)
 for(const k of [-1,1])box(k*(p.w*.5-.055),.084,0,.11,.06,p.d,0xaca497)
 }else if(plant(p))plantMesh(p,{box,tri,quad,pole,leaves,snow:snowCover})
 else if(s===10)tree(0,0,8.5,0)
 else if(s===11)lamp(0,0,4.3)
 else if(s===12)bench(0,-.21)
 else if(s===13){
 pole(0,.27,0,1.46,.54,steel)
 for(let i=0;i<17;i++)shape(cyl,sin(i*.37)*.52,2.2+cos(i*.37)*.62,i*.039-.32,.125,2.1,.125,0xb87744,0,i*.37)
 solid=bounds(0,0,.69,.69)
 }else{
 pole(0,.31,0,4,.62,0xbdb29a);pole(0,.65,0,3.74,.1,0x7ea5b6,3)
 for(let i=0;i<16;i++)pole(sin(i*PI/8),1.21,cos(i*PI/8),.049,1.16+cos(i*PI/2)*.62,0xbad9e2,3)
 solid=bounds(0,0,1.77,1.77)
 }
 for(let j=0;j<data.length;j+=20)for(let k=j;k<j+15;k+=5){
 const [px,pz]=local(data[k]*scaleX,(data[k+2]-center)*scaleZ)
 data[k]=px;data[k+2]=pz
 if(s<=8)data[k+1]+=.074
 }
 if(preview)lights.length=start
 else for(let j=start;j<lights.length;j++){
 const [lx,y,lz]=lights[j],[xx,zz]=local(lx*scaleX,(lz-center)*scaleZ)
 lights[j]=[xx,y,zz]
 }
 seed=oldSeed
 return solid
}
function makeSample(upload=true){
 ptr=sampleBase
 parkingMinimum(state,town,drawing.p,parcels[drawing.index],capacity)
 lotGeometry(fitFront(null,drawing.p,parcels[drawing.index],town),true)
 sample=end(0,0,0,0,false)
 actorMeshes.pop()
 if(upload&&gpu)try{gpu.upload(world,[...actorMeshes,sample],false)}catch(e){gpu.surface.remove();gpu=null;cacheKey=''}
}
function pickProject(ray){
 let result=-1,best=Infinity
 parcels.forEach((p,i)=>{
 const [x,z,w,d]=footprint(p)
 const h=deckSpaces(p)?11:lotUse(p)?4.65:facility(p,town)?(p.plan?p.h*3.5+.4:7.4):plant(p)?plantSize(p)+.45:p.style<4?p.h*3.18+4.6:[.4,.4,.4,6,4.4,.16,7.8,4.5,1,3.5,1.8,4.27,5.3][p.style-4]
 const hit=ray.intersectBox(new T.Box3(new V(x-w,0,z-d),new V(x+w,h,z+d)),new V())
 if(hit&&hit.distanceTo(pos)<best){result=i;best=hit.distanceTo(pos)}
 })
 return result
}
function occupiedGarden(i){
 return state.gardens.some(p=>Math.abs(p.x-coords[i].x)<=8&&Math.abs(p.z-coords[i].z)<=7.5)
}
const siteDepth=i=>parcelDepth(coords[i])
// A move takes the existing building and its leases, never the Studio preview.
function relocationTarget(i){
 const original=state.lots[i]
 if(coords[i].frontage||!(original.style<4||original.style===7)||original.protected||occupiedGarden(i)||state.jobs.some(job=>job.i===i))return -1
 return state.lots.findIndex((lot,j)=>j!==i&&!coords[j].frontage&&lot.style===6&&!lotUse(lot)&&!lot.protected&&siteDepth(j)>=original.d&&
  !occupiedGarden(j)&&!state.jobs.some(job=>job.i===j))
}
function lotConflict(p,index=-1){
 return town?conflict(p,land,parcels,index):gardenConflict(p,gardenSites(state,coords),parcels,index)
}
function freeSpot(p,index=-1){
 if(!town)return gardenSpace(p,gardenSites(state,coords),parcels,index)
 return findSpace(p,land,parcels,index)
}
function centerLot(reset=false){
 const p=drawing.p
 aim.set(p.x,p.style<4?p.h*2.05+1.8:p.plan?p.h*1.75:1,p.z)
 if(plant(p)){
  const height=plantSize(p)
  aim.y=height*.4
  if(reset)radius=max(8,6+height*1.6)
  return
 }
 const minRadius=max(16,p.h*6.5+19,max(p.w,p.d)*max(1.45,1.36*innerHeight/innerWidth))
 radius=reset?max(p.style>=10?23:48,minRadius):max(radius,minRadius)
}
function startLot(point=null,index=-1,list=false,design=lastDesign){
 onRoof=false
 if(index>=0&&exitAt(state.region,town,parcels[index],index))return note('Retire this highway in Map to reclaim its exit.')
 if(roadTrip||changing)return
 const here=point||(mode===0?{x:pos.x+sin(yaw)*14,z:pos.z-cos(yaw)*14}:aim.clone())
 const prev=drawing
 if(prev){drawing=null;sample=null}
 else {closePanel();tour.stop();dismiss();note('')}
 let p=index<0?{...design,x:round(here.x*2)/2,z:round(here.z*2)/2}:{...parcels[index]}
 if(index<0){delete p.business;delete p.tenants;delete p.vacancy}
 if(index<0){delete p.customName;delete p.costco;if(town>=6){setUse(p,0);setStalls(p,0)}}
 if(index<0&&plant(p))Object.assign(p,fresh(p.species,p.raised))
 const shifted=index===-1&&lotConflict(p)
 if(shifted)p=freeSpot(p)||p
 financed=false;bondReview=0
 drawing={p,index,list,confirm:false,initial:{...p}}
 $('#hud').classList.add('placing')
 landing=null;following=false;ride=false;platform=0;mode=2;aerialStart=null;panel='plots'
 if(!prev){orbitDrag=false;tilt=plant(p)?.83:1.08;azimuth=0}
 centerLot(!prev||plant(p))
 if(index>=0||prev&&prev.index>=0)build()
 else makeSample()
 show();$('#panel').scrollTop=0
 if(shifted&&point)note('Preview moved to the nearest open ground.')
}
function placeAt(point){
 if(drawing.list)return
 const p=drawing.p
 p.x=round(point.x*2)/2;p.z=round(point.z*2)/2
 drawing.confirm=false;plotStatus()
}
function surveyOutline(){
 if(drawing.list)return
 const p=drawing.p,[x,z,w,d]=footprint(p)
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>project(x+w*i,.14,z+d*j))
 if(corners.some(v=>v[2]<.2))return
 const bad=!!lotConflict(p,drawing.index)
 ctx.save()
 ctx.beginPath()
 for(const [u,v] of corners)ctx.lineTo(u,v)
 ctx.closePath()
 ctx.lineJoin='round';ctx.lineWidth=max(2,W/430);ctx.strokeStyle='#13252bbb';ctx.stroke()
 ctx.lineWidth=max(1.2,W/790);ctx.strokeStyle=bad?'#ff8b73':'#ffdf94';ctx.stroke()
 ctx.fillStyle=bad?'#ff63442e':'#ffdd9411';ctx.fill()
 for(const [u,v] of corners)fill(ctx,ctx.strokeStyle,u-2,v-2,4,4)
 const side=[2,1,0,3][p.r],a=corners[side],b=corners[(side+1)%4]
 ctx.beginPath();ctx.moveTo(a[0]*.63+b[0]*.37,a[1]*.63+b[1]*.37)
 ctx.lineTo(a[0]*.37+b[0]*.63,a[1]*.37+b[1]*.63);ctx.lineWidth=max(4,W/280);ctx.stroke()
 ctx.restore()
}
function projectUsage(){
 return detailUsage(parcels,drawing.list?null:drawing.p,drawing.index)
}
function capacityBar({used,projected,remaining}){
 const status=remaining<0?-remaining+' over':remaining+' left'
 const label='Detail capacity · '+(used===projected?'':used+' → ')+projected+' / '+detailLimit
 return '<div class="detailGauge'+(remaining<0?' over':'')+'"><div>'+label+'</div><b>'+status+'</b>'+
  '<progress aria-label="Detail capacity" aria-valuetext="'+label+' · '+status+'" value="'+min(projected,detailLimit)+'" max="'+detailLimit+'"></progress></div>'
}
function issue(usage=projectUsage()){
 if(town&&openingTenant(drawing.p,parcels[drawing.index],town)===null)return 'Increase floor area for this commercial use.'
 if(lotUse(drawing.p)&&(town>=6||drawing.p.w<16||drawing.p.d<15))return 'This equipment needs a mainland lot of at least 16 × 15 m'
 if(usage.remaining<0)return 'Detail limit · reduce floors or remove a project'
 return lotConflict(drawing.p,drawing.index)
}
function sameDesign(p,old){
 if(!old||p.edge!==old.edge||!!p.arcade!==!!old.arcade||!!p.overArcade!==!!old.overArcade||roofIndex(p)!==roofIndex(old)||garage(p)!==garage(old)||lotUse(p)!==lotUse(old))return false
 if(JSON.stringify(p.plan)!==JSON.stringify(old.plan))return false
 return Object.keys(p).every(k=>['customName','plan','tenants','vacancy','business'].includes(k)||p[k]===old[k])
}
function forecastBed(p,index){
 const site=siteClimate(town,p,parcels,state.weather,index)
 const {delta,label,reason,advice}=outlook(p,site)
 const conditions=[skies[state.weather],site.bank?'Riverbank':'',site.salt?'Salt spray':'',site.shade?'Shaded':'Open',
  ['Dry','Draining','Moist','Wet','Saturated'][site.water]].filter(Boolean)
 const outcome=!p.health?'Lost':state.weather===4&&delta>0?'Dormant':label
 const detail=p.health?(reason?reason+'. ':'')+advice:'Replant or remove this bed.'
 return '<div class="bedReport '+(!p.health||delta<0?'risk':'')+'"><strong>'+outcome+'</strong><span>'+conditions.join(' · ')+'</span>'+
 '<p>'+detail+'</p><div>'+plantStage(p)+' · Health '+p.health+'% · Growth '+p.growth+'%</div></div>'
}
function localPrice(p,old){
 const required=parkingMinimum(state,town,p,old,capacity)
 return costOf(p,old)+grant(p,old,town)+required.cost-localBoards(p,old)
}
function localBoards(p,old){
 return town&&(p.style<4||p.style===7||p.style===8)?localDiscount(state,costOf(p,old)):0
}
function plotStatus(){
 if(!drawing||drawing.list||!$('#siteReadout'))return
 const {p,index}=drawing,old=parcels[index],cost=localPrice(p,old),usage=projectUsage(),blockedBy=issue(usage)
 if(drawing.detail!==usage.projected){
  $('#detailUsage').innerHTML=capacityBar(usage)
  drawing.detail=usage.projected
 }
 updateParkingQuote(p,old)
 const action=$('[data-act="lot-apply"]')
 const unchanged=sameDesign(p,old)
 const funding=projectQuote(state,cost,financed&&!!town&&!plant(p))
 action.disabled=!!blockedBy||funding.now>state.cash||!!funding.blocked||!!unchanged
 if(town&&!plant(p)&&!tutorial){
  const plots=state.region.plots.slice()
  plots[town]=parcels.slice()
  plots[town][index<0?parcels.length:index]=p
  const next=survey(state.lots,state.street,travelPlan(state),plots)
  renderFunding(funding,next.budget,unchanged)
 }
 if(plant(p)){
  const report=forecastBed(p,index)
  if(report!==drawing.report||!$('#bedReport').firstChild){
   $('#bedReport').innerHTML=report
   drawing.report=report
  }
 }
 action.textContent=unchanged?'No changes yet':(index<0?(plant(p)?'Plant':'Build'):'Apply changes')+' · '+roadMoney(funding.now)+(funding.loan?' now':'')
 if(localBoards(p,old))action.textContent+=' · timber saves '+money(localBoards(p,old))
 if(losesSpace(old,p))action.textContent+=' · Removes public space'
 const s=$('#siteReadout')
 s.classList.toggle('blocked',!!blockedBy||!!funding.blocked||funding.now>state.cash)
 const food=foodType(p,town)
 const forecast=food&&foodForecast(state,coords,town,index,p)
 if(forecast&&$('#foodMap'))$('#foodMap').innerHTML=foodMap(forecast.report,town,forecast.index)
 const info=plant(p)?(town?'Open ground':cityName(gardenAt(p,gardenSites(state,coords))?.i)) :food?homeCount(forecast.customers)+' · '+(forecast.added>0?'+':'')+forecast.added+' net':units(p)?units(p)+(units(p)===1?' home':' homes'):''
 s.textContent=blockedBy?blockedBy+(blockedBy.startsWith('Detail')?'':' · choose another spot'):funding.blocked?funding.blocked:funding.now>state.cash?'Short by '+roadMoney(funding.now-state.cash)+' · Review funding below':[p.w+' × '+p.d+' m',info,town&&town<6&&carSpaces(p,town,index)?carSpaces(p,town,index)+' bays':'',plant(p)?'':['Facing south','Facing east','Facing north','Facing west'][p.r]].filter(Boolean).join('  ·  ')
 const remove=$('[data-act="lot-remove"]')
 if($('#leaseInfo'))$('#leaseInfo').innerHTML=leaseInfo(p)
 const walk=$('[data-act=walkFlat]');if(walk)walk.disabled=!!blockedBy
 if(remove)remove.textContent=(drawing.confirm?'Confirm removal':'Remove')+(losesSpace(old,null)?' · Removes public space':'')
}
function plotPanel(){
 const {p,index,list}=drawing,s=p.style,b=limits(s)
 const select=(id,label,items,k)=>field(label,choose('lot-'+id,items,k))
 const slider=(id,label,l,h)=>range('lot-'+id,label,l,h,p[id])
 const flag=(id,name)=>field(name,'<input id="lot-'+id+'" type="checkbox" '+(p[id]?'checked':'')+'>')
 let html='<small>'+(dayTrips[town]||'Alderton')+' &nbsp; / &nbsp; '+(list?'My projects':index<0?'New project':'Edit project '+(index+1))+'</small>'
 const usage=projectUsage()
 html+='<div id="detailUsage">'+capacityBar(usage)+'</div>'
 drawing.detail=usage.projected
 if(list){
 html+=btn('lot-next',town?'New project':'New planting','primary')
 parcels.forEach((q,i)=>html+=btn('lot-edit'+i,(i+1)+' · '+(q.customName?q.customName+' · ':'')+designName(q,true)+' &nbsp; / &nbsp; '+(plant(q)?plantStage(q)+' · '+q.health+'%':q.w+' × '+q.d+' m'),'action'))
 return html
 }
 if(plant(p)){
  html+=select('species','Nursery',species.map(q=>q.name),p.species)+
   '<div id="bedReport" aria-live="polite"></div>'+flag('raised','Raised bed · +$2k')+
   '<div id="siteReadout" role="status"></div>'+btn('lot-apply','Plant','primary')+
   '<div class="buttons">'+btn('lot-find','Find space')+btn('lot-center','Center')+btn('lot-angle',tilt>.9?'Street angle':'Overhead')+'</div>'
  if(!town){
   const sites=gardenSites(state,coords)
   html+=field('Go to',choose('lot-garden',['Choose a site',...sites.map(s=>cityName(s.i))],0))
  }
  if(index>=0)html+='<div class="buttons">'+btn('lot-copy','Copy')+btn('lot-walk','Visit')+btn('lot-remove','Remove')+'</div>'+
   btn('lot-replant','Preview fresh planting','action',parcels[index].health?'hidden':'')
  html+='<p class="directions">Tap '+(town?'open land':'a park or vacant Eastbank lot')+' or drag the bed. Trees shade nearby plants at 50% growth. Snow pauses growth. Move stressed plants before health reaches zero.</p>'
  html+='<div class="buttons">'+btn('lot-list','My projects · '+parcels.length)+(undoLot?btn('lot-undo','Undo last'):'')+'</div>'
  if(town)html+=field('Project',designPicker(p,true,designs))
  return html
 }
 html+='<div class="lotTop">'+field('Build',designPicker(p,true,designs))+nameField(designName(p,true),index>=0)+
 '<div class="buttons">'+btn('lot-turn','Rotate 90°')+btn('lot-find','Find space')+btn('lot-center','Center')+'</div>'+
 '<div role="status" id="siteReadout"></div><div class="projectWarning" id="paybackWarning"></div>'+btn('lot-apply','Build','primary')+'</div>'
 if(town&&!tutorial)html+='<div id="projectFunding"></div>'
 html+='<p class="directions">Tap land or drag the outline to move. Drag elsewhere to pan. Pinch or scroll to zoom. The thick edge marks the front.</p>'
 html+='<div id="garageAccess">'+garageLink(p)+'</div>'
 if(s===10)html+=btn('lot-convert','Choose a nursery species','action')
 if(tenantFirm(parcels[index],town))html+='<p>'+tenantFirm(parcels[index],town).name+' leases this storefront. Changing its use ends the lease.</p>'
 if(index>=0)html+='<div class="buttons">'+btn('lot-copy','Copy')+btn('lot-walk','Visit')+btn('lot-remove','Remove')+'</div>'
 html+='<div class="buttons">'+btn('lot-list','My projects · '+parcels.length)+(undoLot?btn('lot-undo','Undo last'):'' )+'</div>'
 if(foodType(p,town))html+=foodSummary(p)+'<div id="foodMap"></div>'
 html+=sketchLink(p)
 if(b)html+='<hr><small>Dimensions</small>'+slider('w','Width · m',b[0],b[1])+slider('d','Depth · m',b[2],b[3])
 if(s===6&&town<6)html+=useOptions(p,'lot-parkingUse',field,choose)
 if(s<4&&!p.plan)html+=slider('h','Upper floors',1,24)
 if(!p.plan&&(s<4||s===7||s===8))html+=select('mat','Cladding',mats,p.mat)
 if(s<4||s===8)html+=frontageFields(p,'lot-')
 if(s<4||s===8)html+=commercialFields(p,'lot-')+walkField(p,'lot-')+roofField(p,'lot-')
 html+=housingFields(p)
 if(s<9){
 html+=slider('trees','Trees',0,6)+flag('light','Lamps')+flag('art','Sculpture')+flag('fountain','Fountain')
 }
 html+=btn('panDrag',orbitDrag?'Drag to orbit · Switch to move':'Drag to move · Switch to orbit','action')+'<div class="buttons">'+btn('lot-left','Orbit left')+btn('lot-angle',tilt>.9?'Street angle':'Overhead')+btn('lot-right','Orbit right')+'</div>'
 return html
}
function plotInput(id,value){
 const {p}=drawing;drawing.confirm=false
 if(drawing.split&&['w','d','style'].includes(id)){
  const {x,z}=parcels[drawing.index]
  Object.assign(p,{x,z});drawing.split=false
 }
 if(id==='edge')p.edge=value
 if((p.style<4||p.style===8)&&(id==='set'||id==='d')){
  const depth=min(id==='set'?value:p.set||0,(id==='d'?value:p.d)-7)
  if(!depth){delete p.set;delete p.edge}
  else{
   p.set=depth
   if(p.edge==null||minimumDepth[p.edge]>depth)p.edge=0
  }
  if(id==='d'&&$('#lot-set')){
   const slider=$('#lot-set');slider.max=min(6,value-7);slider.value=depth
   if(slider.nextElementSibling)slider.nextElementSibling.textContent=depth
  }
 }
 if(id==='garden'&&value){
  const site=gardenSites(state,coords)[value-1]
  if(!site)return show()
  const next=gardenSpace({...p,x:site.x,z:site.z},[site],parcels,drawing.index)
  if(!next)return note('No free bed on this site.')
  drawing.p=next;centerLot(true);show();return
 }
 if(id==='species'){
  drawing.replant=false
  const old=parcels[drawing.index]
  Object.assign(p,old?.species===value?{species:value,health:old.health,growth:old.growth}:fresh(value,p.raised))
  centerLot(true)
 }
 if(id==='style'){
 if(value===designs.length)return
 drawing.p={...preset(value),r:p.r,x:p.x,z:p.z}
 if(value===10)Object.assign(drawing.p,fresh())
 if(p.customName)drawing.p.customName=p.customName
 show();$('#panel').scrollTop=0
 }else if(id==='garage-bays'&&town<6&&p.style<4)setStalls(p,value)
 else if(id==='garage'&&p.style<4&&town<6){setStalls(p,value*4);show()}
 else if(id==='parkingUse'&&p.style===6&&town<6){setUse(p,value);show()}
 else if(id==='roof')setRoof(p,value)
 else if(id==='cover')setWalk(p,value)
 else if(['layout','offices'].includes(id)||Object.hasOwn(p,id))p[id]=value
 updateFittings(p,id,'lot-')
 if(['style','h','w','d'].includes(id))centerLot(id==='style')
 makeSample();plotStatus()
}
function visitLot(p){
 if(foodType(p,town)){
  const i=parcels.findIndex(q=>p.x===q.x&&p.z===q.z&&p.style===q.style)
  if(i>=0)return visitStore(i)
 }
 const angle=p.r*PI/2,dist=p.d/2+6
 walkAt(p.x+sin(angle)*dist,p.z+cos(angle)*dist,-angle,p.style<4?.27:.09)
}
function undoLocal(){
 const {items,cost,index,op,before,loan}=undoLot,m=state.housing
 if(town)pipMemory.undo(state,undoLot.memory)
 undoLot=null
 if(!town){
  if(items.some(p=>gardenConflict(p,gardenSites(state,coords),[])))return note('The former site has changed.')
  return reviseGardens(items,-cost,'Last planting change undone.')
 }
 // Undoing before the next renewal restores the original contracts as well.
 const immediate=before.cycle===m.cycle
 if(immediate){
  state.vehicles.cars=state.vehicles.cars.filter(c=>c.d!==town).concat(before.cars)
  m.areas[town]=before.local
  for(const [id,page] of Object.entries(before.pages)){
   const now=state.people.pages[id]
   if(!now)continue
   if(page)state.people.pages[id]={...page,star:now.star,met:now.met,memo:now.memo,muted:now.muted}
   else if(now.star||now.met)state.people.pages[id]={events:[],star:now.star,met:now.met,memo:now.memo,muted:now.muted}
   else delete state.people.pages[id]
  }
  m.queue=m.queue.filter(h=>h.from!==town).concat(before.queue)
  m.news=m.news.filter(n=>n.id!==town||n.at!==m.cycle).concat(before.recent).sort((a,b)=>b.at-a.at)
 }
 if(before.boards){
  state.longwater.timber.lumber+=before.boards
  state.longwater.timber.used-=before.boards
 }
 reviseLots(items,-undoCredit(state,cost,loan),'Reversed last local project',index,immediate?'restore':op)
 note('Last change undone.')
}
function reviseLots(items,charge,reason,index,op,kind){
 state.region.plots[town]=items;state.cash-=charge
 if(op!=='restore'){
  const label=op==='remove'?parcels[index]?.customName||dayTrips[town]+' · '+(index+1):address(town,index)
  handover(state,coords,survey().housing.lease,town,index,label,op)
 }
 syncPeople(state,coords,op==='restore');refresh(state)
 history(dayTrips[town]+' · '+reason,kind)
 drawing=null;sample=null;$('#hud').classList.remove('placing')
 closePanel();build();metrics=survey();save()
}
function reviseGardens(items,charge,report){
 state.gardens=items;state.cash-=charge
 drawing=null;sample=null;$('#hud').classList.remove('placing')
 closePanel();build();history(report);note(save()?report:saveMessages[saveStatus])
}
function plotAction(id){
 if(!drawing)return
 const {p,index}=drawing,old=parcels[index]
 if(id.startsWith('edit'))return startLot(null,+id.slice(4))
 if(id==='list')return startLot(null,-1,true)
 if(id==='next')return startLot(null,-1,false,town?lastDesign:{...preset(10),...fresh()})
 if(id==='replant'&&plant(p)&&old?.health===0){drawing.replant=true;Object.assign(p,fresh(p.species,p.raised));makeSample();plotStatus();return}
 if(id==='convert'&&p.style===10)return plotInput('style',10)
 if(id==='walk')return visitLot(old||p)
 if(id==='find'){let q=freeSpot(p,index);if(!q)return note(plant(p)?'No open bed found.':'Try a smaller footprint.');drawing.p=q;centerLot()}
 if(id==='center')centerLot(true)
 if(id==='split'){
  const pair=divideTown(old,p)
  if(!pair)return
  drawing.split=!drawing.split
  const {x,z}=drawing.split?pair.retained:old
  Object.assign(p,{x,z});centerLot()
 }
 if(id==='turn'){drawing.split=false;p.r=(p.r+1)%4}
 if(id==='left'||id==='right')azimuth+=id==='left'?-.65:.65
 if(id==='angle'){tilt=tilt>.9?.54:1.27;show()}
 if(id==='copy')return startLot({x:p.x+footprint(p)[2]*2+1,z:p.z},-1,false,p)
 if(id==='undo'&&undoLot)return undoLocal()
 if(id==='apply'||id==='remove'){
 const remove=id==='remove'
 if(old&&exitAt(state.region,town,old,index))return note('Retire this highway in Map to reclaim its exit.')
 if(remove&&!old)return
 if(remove&&!drawing.confirm){drawing.confirm=true;plotStatus();return}
 const pair=!remove&&drawing.split&&divideTown(old,p)
 if(pair&&(p.x!==pair.retained.x||p.z!==pair.retained.z||lotConflict(pair.side,index)))return note('Restore the original alignment or cancel the split.')
 const cost=remove?0:localPrice(p,old)
 const funding=projectQuote(state,cost,!remove&&financed&&!!town&&!plant(p))
 if(!remove&&(sameDesign(p,old)||issue()||funding.blocked||state.cash<funding.now))return plotStatus()
 if(!town){
  const next=parcels.slice(),target=remove?old:p
  next.splice(old?index:next.length,old?1:0,...(remove?[]:[{...p}]))
  undoLot={items:parcels,cost,at:target}
  reviseGardens(next,cost,designName(target)+(remove?' removed.':old?' updated.':' planted.'))
  focusAfterBuild(target);return
 }
 const m=state.housing
 const before={cycle:m.cycle,cars:state.vehicles.cars.filter(c=>c.d===town),local:structuredClone(localBook()),
   pages:structuredClone(Object.fromEntries([...roster(state)].filter(([,p])=>p.d===town).map(([id])=>[id,state.people.pages[id]]))),queue:m.queue.filter(h=>h.from===town),recent:m.news.filter(n=>n.id===town&&n.at===m.cycle)}
 if(publicReview(remove?null:p,'lot-'+id))return
 before.boards=remove?0:3*localBoards(p,old)
 useBoards(state,before.boards/3)
 const at=old?index:parcels.length
 reconcile(p,old,town)
 if(!remove)fitFront(state,p,old,town)
 const next=parcels.slice()
 if(remove)next.splice(index,1)
 else if(old)next[index]={...p}
 else next.push({...p})
 if(funding.loan)state.finance.loans.push(funding.loan)
 undoLot={items:parcels,cost,before,loan:funding.loan,at:remove?old:p,index:at,op:remove?'insert':old?'edit':'remove'}
 lastDesign={...p}
 const target=remove?old:p,label=target.customName||designName(target,true)
 const life=state.region.life[town]
 if(!remove&&p.style<4)Object.assign(life,{worksX:p.x,worksZ:p.z,worksStart:state.seconds})
 else if(life.worksX===p.x&&life.worksZ===p.z)delete life.worksStart
 undoLot.memory=pipMemory.local(state,town,old,remove?null:p,old&&designName(old,true),label)
 reviseLots(next,funding.now,(remove?'Removed ':old?'Changed ':'Built ')+label,at,remove?'remove':old?'edit':'insert',remove||plant(p)?'detail':'project')
 react('pleased',.9)
 focusAfterBuild(remove?old:p)
 if(pair){
  startLot(pair.side,-1,false,{...preset(8),...pair.side})
  return note('Adjacent lot ready. Choose a design and build it separately.')
 }
 if(!remove&&town===4&&p.style<4&&abs(p.x-61)<10&&abs(p.z+51)<10){
  azimuth=.26;tilt=-.19;radius=61;aim.set(50,17,-68);mode=2;updateNav()
 }
 note(nameText(label)+(remove?' removed.':p.style<4?' · Construction underway.':' complete. Tap it to edit.'))
 return
 }
 drawing.confirm=false;plotStatus()
}
function focusAfterBuild(p){
 aim.set(p.x,p.style<4?p.h*1.2:1,p.z)
 $('#near').innerHTML='';lastNear=''
}

function buildCoast(){
 if(!ports[town])return
 const kit={box,pole,quad,tree,tri,sign,facade,bench,wood,steel,concrete,end}
 const h=hallDraft||state.region.sea.halls[town],p=ports[town],z=p.berth[1]
 terminal(kit,town,h)
 boards.drawHall(p,h.bays,{wall,box,facade,end})
 // Keep a continuous, open path from the shore to the loading gate.
 walls.push([p.hall,z-3.3,h.bays*1.68,.13])
 if(h.room)walls.push([p.hall,z+3.3,h.bays*1.68,.13])
 if(h.room===2)walls.push([p.hall+1.5,z-2.3,1.39,.85])
 rebuildChunk('channel',town,()=>skerries(kit,town))
}
// Only a change in the active district's props warrants a geometry rebuild.
function streetKey(){
 const f=season(state)
 return [f.month,f.festival,town===5&&state.weather===2].join('/')
}
let streetSeason
function furnishStreet(){
 streetSeason=streetKey()
 streetObjects(state,town,{facade,box,quad,sign,pole,wood,end})
 pipWorks.scene(state,town,{facade,box,sign,pole,wood,ball,end,walls})
 if(curbScene(state,town,{flat,box,sign,facade}))end()
 barrierScene(state,town,{box,facade,end,block:(...v)=>walls.push(v)})
}
function addPublicRoom(p,id,coord,opensAt=0){
 if(p.plan?.ground)return
 const venue=venueType(p,town)
 if(venue){
  const room=bookRoom(p,coord),{w,d,sx}=room
  const fixtures=[[0,-1,w*.3,.62],[0,.6-d/2,w/2,.55]]
  for(const k of [-1,1])fixtures.push([k*tableX(w),tableZ(d),.75/sx+.21,.5])
  walls.push(...bookWalls(room,fixtures))
  venueRooms.push({room,id,bar:venue==='bar'||venue==='taproom',taproom:venue==='taproom',cafe:venue==='cafe',menus:menusAt(p)})
  return
 }
 if(!bookseller(p,town))return
 const room=bookRoom(p,coord)
 walls.push(...bookWalls(room))
 bookRooms.push({room,id,opensAt,menus:menusAt(p)})
}
function buildVillage(){
 sample=null
 parcels=state.region.plots[town]
 world=[];ptr=base;walls=[];lights=[];lots=[];marks=[];seed=sceneSeed(town);ox=oz=rot=0
 const landmark=(name,x,z,extra)=>marks.push({name,x,z,...extra}),block=(...b)=>walls.push(b)
 const cleared=parcels.map(p=>footprint(p,.22)).concat(corridors(town,state.region.grid[town]))
 const clears=(x,z,r=.15)=>cleared.some(b=>overlap(b,[x,z,r,r]))
 const keep=(x,z,f)=>!clears(ox+x*cos(rot)+z*sin(rot),oz+z*cos(rot)-x*sin(rot),f)
 settlementScene({...context(),restoredPark:state.lantern.restored,fishery:state.fishery,highway:roadTrip?.highway,glacierLife:state.glacierLife,clears,cleared,box,flat,wall,quad,tri,ball,pole,facade,sign,
 tree:(x,z,...rest)=>{if(keep(x,z,.6))tree(x,z,...rest)},
 lamp:(x,z,...rest)=>{if(keep(x,z,.23))lamp(x,z,...rest)},
 bench:(x,z)=>{if(keep(x,z,1))bench(x,z)},table,wood,concrete,brick,paving,asphalt,white,steel,warm,black,gold,win,stampMesh,end,rand,pick,block,landmark})
 if(data.length)end()
 if(town===5){
  airportMarks(landmark)
  boards.draw(state.north,{wall,box,facade,end,block})
  rebuildChunk('airport',1,()=>terminalScene({box,flat,quad,tri,wall,facade,sign,bench,lamp,tree,pole,table,end,wood,concrete,paving,asphalt,block,snow:snowCover}))
 }
 furnishStreet()
 if(town<6)overhead(town,streetWidth,{pole,box,quad,end})
 buildCoast()
 industrySites(town,state.region.industry,{box,pole,sign,flat,quad,end,concrete,wood,block,landmark})
 land=town>=6?islandLand(walls):protectedLand(town,walls,state.region.estates[town])
 land.push(...corridors(town,state.region.grid[town]))
 drawStreets()
 if(town===5)land.push([ellisOffice.x,ellisOffice.z,ellisOffice.d/2,ellisOffice.w/2,ellisOffice.name])
 if(town===7)land.push([spruce.x,spruce.z,spruce.d/2,spruce.w/2,'Spruce Books'])
 if(town===4)land.push([20,12,12,1.84,'Bridge walk'],[30.1,-24.5,1.75,87.5,'River walk'],[50.9,-24.5,1.75,87.5,'River walk'])
 if(town===4&&forkAge()>=0)land.push([-116,47,11,5,'West Fork rail approach'])
 for(let i=0;i<parcels.length;i++){
 const p=parcels[i]
 if(drawing?.index===i||viewing?.index===i)continue
 const details=facadeDetails(),room=lotGeometry(p,false,details)
 const mesh=end(),life=state.region.life[town]
 Object.assign(mesh,details,{plot:i})
 const opensAt=life.worksX===p.x&&life.worksZ===p.z&&life.worksStart!=null?life.worksStart+16:0
 addPublicRoom(p,i,undefined,opensAt)
 if(state.seconds<opensAt){
  const [x,z,w,d]=footprint(p)
  stage(mesh,mem,x,z,w*2,d*2)
 }
 if(room)walls.push(room)
 }
 sampleBase=ptr
 if(drawing&&!viewing)makeSample(false)
 dirty=false
}
function localName(){
 for(let i=0;i<parcels.length;i++)if(hypot(parcels[i].x-pos.x,parcels[i].z-pos.z)<7)return dayTrips[town]+' · '+(parcels[i].customName||designName(parcels[i],true))
 let m=marks.find(q=>hypot(pos.x-q.x,pos.z-q.z)<11)
 return dayTrips[town]+(platform?' · '+(state.region.stations[town]?.name||'Platform'):m?' · '+m.name:'')
}
function reportRailProgress(i,j){
 const event=j<0?railProgress(state.region,i).label:j===4?'Station quarter grows to '+stationHomes(state.region.age[i])+' homes':events[j]
 history(dayTrips[i]+' · '+event,j===0?'project':j<0?'detail':undefined)
 if(i===town){dirty=true;dirtyAt=0}
 if(roadTrip?.staged?.town===i)roadTrip.staged=null
 if(j<=0){
  if(j===0)syncPeople(state,coords)
  metrics=survey()
  if(['ride','airport','economy','housing','commerce','journal'].includes(panel))show()
  if(j===0)note(dayTrips[i]+' is open for passenger trains.')
  else if(railPhase(state.region,i)===1)note(dayTrips[i]+(trafficRestricted(state.region,i)?' · Rail works are slowing Main Street.':' · Station works begin. Main Street stays open.'))
  else if(railPhase(state.region,i)===3)note(dayTrips[i]+' · Testing begins. Main Street is clear.')
  else if(i===town&&!roadTrip)note(event)
 }else if(i===town&&!roadTrip)note(event)
}
function townLife(dt){
 for(let i=2;i<=5;i++){
 let a=context(i);a.dt=dt;a.roadDemand=metrics.roadAccess[i].demand
 pathTick(a);marketTick(a);bakeryTick(a);schoolTick(a);quietTick(a)
 if(i===town&&a.dirty)dirty=true
 }
 if(skipping||away())return
 if(dirty&&town&&!roadTrip&&t>=dirtyAt){
 dirtyAt=t+4;build();metrics=survey()
 if(mode===0&&!platform&&!excursion&&!onRoof&&blocked(pos.x,pos.z))walkAt(pos.x,pos.z,yaw,pitch)
 if(panel==='village')show()
 }
 if(panel==='ride'&&floor(t)!==floor(t-lastFrameDuration)){
  const status=$('#railStatus')
  if(status)status.textContent=railStatus(+status.dataset.stop)
 }
 if(!review&&panel==='plots'&&floor(t)!==floor(t-lastFrameDuration))plotStatus()
 if(town&&panel==='village'&&floor(t/3)!==floor((t-lastFrameDuration)/3)&&!$('#panel').matches(':active')){
 const content=document.createElement('div')
 content.innerHTML=villagePanel()
 const labels=$('#panel').querySelectorAll('p')
 content.querySelectorAll('p').forEach((node,i)=>{if(labels[i]&&labels[i].textContent!==node.textContent)labels[i].textContent=node.textContent})
 }
}
// Measure from the actual frontage, so a walk along the inside of a
// side wall never looks like another entrance.
function indoorProgress(x,z,y){
 if(y>=4)return 0
 if(town===2&&x>10&&x<25&&abs(z-9)<7.5)return hoodProgress(x-10)
 if(town===3&&x>15&&x<29&&abs(z-9)<7.5)return hoodProgress(x-15)
 if(town===5&&covered({x,y,z})){
  if(x< -72)return hoodProgress(-79.4-x)
  if(x< -62)return hoodProgress(-98-z)
  return hoodProgress(-130-z)
 }
 if(town===4&&x>52&&x<68&&z> -11&&z<10)return hoodProgress(10-z)
 if(town>=2&&town<=5&&x> -39&&x< -31&&z>42&&z<49)return hoodProgress(z-42)
 const p={x,z}
 const depth=r=>hoodProgress(r.d*r.sz/2-(x-r.x)*sin(r.angle)-(z-r.z)*cos(r.angle))
 if(town===7&&inBookRoom(spruce,p))return depth(spruce)
 if(town===5&&inBookRoom(ellisOffice,p))return depth(ellisOffice)
 for(const {room} of venueRooms)if(inBookRoom(room,p))return depth(room)
 for(const {room} of bookRooms)if(inBookRoom(room,p))return depth(room)
 if(!town)for(const [i,q] of state.lots.entries()){
  if(q.plan?.ground){
   const c=coords[i],sign=sin(c.angle),u=-sign*(z-siteZ(c,q)),v=sign*(x-siteX(c,q))
   if(abs(u)<=q.w/2&&abs(v)<=q.d/2&&groundSheltered(q,u,v))return 1
   continue
  }
  if(!office(q)&&!(walkInSites.includes(i)&&q.style<4)&&q.tenants?.[0]?.k!==6)continue
  const r=bookRoom(q,coords[i])
  if(inBookRoom(r,p))return depth(r)
 }
 return 0
}
// Keep the body and accessories together under one vehicle ID. Meshes are
// shared across cars. The final instance field identifies the actual car.
function drawCar(push,c,x,y,z,a){
 if(!c)return
 const k=(c.model??1)*2+c.id%2
 push(actors.cars[k],x,y,z,a,c.id)
 if(c.owner===null)push(actors.pods[k],x,y,z,a,c.id)
 else if(c.ev)push(actors.lightsEV[k],x,y,z,a,c.id)
}
function parkedCars(push){
 const flow=vehicleTraffic(state,town)
 if(!flow||viewing)return
 const sites=town?state.region.plots[town]:state.lots
 function place(c,i,visit){
  const external=flow.visitors.get(c.id)??(i===-3?curbPoint(state,town,c.bay):null)
  if(external){
   const {x,y=.1,z,a,site}=external
   if(site!==-1&&hypot(x-pos.x,z-pos.z)<95&&!(site>=0&&(town?drawing?.index===site:draft&&selected===site)))
    drawCar(push,c,x,y,z,a)
   return
  }
  if(i<0||(!town&&draft&&selected===i)||(town&&drawing?.index===i))return
  const p=sites[i]
  if(!p||p.style<4||!town&&state.jobs.some(job=>job.i===i&&job.p.style<4))return
  const coord=town?p:coords[i],x=town?p.x:siteX(coord,p),z=coord.z
  if(hypot(x-pos.x,z-pos.z)>95)return
  const a=town?p.r*PI/2:coord.angle
  const u=visit?-3.61:p.style===7?drivewayX(p):((c.bay-1)%6-2.5)*16/6
  const v=p.style===7?2.8:-3,y=deckSpaces(p)?.08+3.05*floor((c.bay-1)/6):c.bay>6&&!visit?2.23:.08
  const dx=town?u*p.w/18:u,dz=town?v*p.d/17:v
  // Only full-sized bays can display a full-sized wagon.
  if(town&&(p.w<15&&p.style===6||p.d<14))return
  drawCar(push,c,x+dx*cos(a)+dz*sin(a),y+(town?.074:0),z+dz*cos(a)-dx*sin(a),a)
 }
 for(const c of flow.parked)place(c,c.site,false)
 for(const c of flow.driving){
  const trip=flow.trips.get(c.id)
  if(!trip)continue
  const q=drivingPose(trip,(state.minute-trip.start)/(trip.end-trip.start),state.region.grid)
  if(q&&hypot(pos.x-q.x,pos.z-q.z)<125)drawCar(push,c,q.x,.042,q.z,q.a)
 }
 if(flow.visits.size)for(const c of flow.active)if(flow.visits.has(c.id))place(c,flow.visits.get(c.id),true)
}
function townActors(push){
 const a=context(),time=t-arrivalTime
 wildlifeActors({...a,push,wildlife:actors.wildlife,pos})
 if(town===5&&!roadTrip?.marine)airActors({t:airClock(),push:(o,x,y,z,b)=>push(o,x,y+.67,z,b),plane:actors.plane})
 trainTime=t;trainZ=12;trainStop=false
 const available=vehicleTraffic(state,town).ambient
 let nextCar=0
 function car(i,x,z,angle,y=.035){
  if(roadTrip?.river&&!roadTrip.boarding)return
  const vehicle=available[nextCar++]
  if(hypot(pos.x-x,pos.z-z)>105)return
  drawCar(push,vehicle,x,y,z,angle)
 }
 // Route 9. Leave the booked car's lane clear during arrivals and departures.
 // A north–south EV also reserves the Main Street crossing.
 if(town===4&&(!drivingTrip(roadTrip)||roadTrip.west)){
 const pairs=3+state.region.roads+(tripRoad(state.region,4,5)?.open?3:0)
 for(const dir of [-1,1]){
 if(roadTrip?.west&&dir===-(roadTrip.dir||roadTrip.direction))continue
 for(let i=0;i<pairs;i++){
 const x=cycle(10.6*t*dir+632*i/pairs+(dir>0?170:232),632)-348
 car(2*i+(dir>0?1:0),x,57+2.5*dir,dir*PI/2,.078)
 }
 }
 }
 if(!roadTrip){
 let count=4+state.region.roads*2+(a.rail?0:4)+Math.ceil(metrics.roadAccess[town].demand/2)
 // In the slow zone each metre takes twice as long. Space the cars by
 // travel time so that they bunch up next to the station.
 const extra=trafficRestricted(state.region,a.id)?workZone.south-workZone.north:0
 for(let i=0;i<count;i++){
 let k=i%2?-1:1,z=cycle(t*7.2*k+i*229/count+160,290+extra)-145
 z-=clamp((z-workZone.north)/2,0,extra)
 if(time>6||Math.abs(z-12)>10)car(i,-2.33*k,z,k>0?0:PI)
 }
 if(time<7&&arrivalEV){
 const z=12-(Math.max(0,time-3)**2)*2.4
 const pose=evPose(arrivalEV,z)
 drawCar(push,pipCar,pose.x,.03,z,pose.a)
 }
 if(a.rail){
 let phase=(town===5?airClock():t)%52
 trainZ=12+(phase<10?0:phase<35?Math.min(350,(phase-10)**2*1.65):(52-phase)**2*1.65)
 if(time<22&&arrivalRail)trainZ=12+max(0,time-7)**2*1.65
 trainStop=trainZ<13
 if(trainZ<225&&escort?.current?.how!=='train')push(actors.train,-11,0,trainZ,phase<35?0:PI)
 if(a.station?.seat&&state.minute>=340&&state.minute<1320&&!(time<22&&arrivalRail)){
  // From the lift to a bench, then across the deck to the arriving train.
  for(const z of [4,20]){
   const wait=phase-(z===4?0:1.6),id=z===4?12:14
   if(wait<0||wait>=30)person(id,-16.63,z,PI/2,false,0,8.32,true)
   else if(wait<2.9)person(id,-16.5+wait*1.32,z,PI/2,true,1,7.81)
   else{
    const dir=Math.sign(z-8),remaining=1.45*(30-wait)
    if(remaining<1.6)person(id,-16.63+remaining,z,-PI/2,true,1,7.81)
    else if(remaining<1.6+abs(z-8))person(id,-15.03,z-dir*(remaining-1.6),dir>0?0:PI,true,1,7.81)
   }
  }
 }
 }
 }
 if(town===5&&!roadTrip)portFreight(state.longwater,actors.freight,push,airClock(),ports[5].water+tideOffset(state,town),trainZ<225)
 function person(i,x,z,angle,walking=true,speed=1,y=.045,seated=false,crew=false){
 if(walking)x=curbWalker(state,town,x,z)
 let d=hypot(pos.x-x,pos.y-y-1,pos.z-z)
 if(d>69||d<(roadTrip?.walk?1.45:.68))return
 let p=actors.people[Math.abs(i)%33],u=sin(t*5.1*speed+i)*(walking?1:0)
 let far=d>19
 if(seated){push(actors.seated,x,y,z,angle);return}
 if(i>=33)return childAt(actors.residents,push,i,x,y,z,angle,u,walking?cos(t*5.1*speed+i):0)
 const inside=indoorProgress(x,z,y)
 dressWalker(p,Math.abs(i)%33,state.minute,wet>.31&&!(a.life.dry&&sheltered(x,z))&&!(y>7.7&&abs(z-12)<=halfSpan(a.station||standard)),!far,push,x,y+.028*abs(u),z,angle,walking?inside:!!inside)
 if(crew)push(actors.ellis.uniform,x,y,z,angle)
 if(i%3===0&&d<44&&walking)pipStreet.extra(0,i,Math.floor(i/3),x,y,z,angle,!!inside)
 walkLegs(p,!far,push,x,y,z,angle,t*5.1*speed+i,walking)
 }
 if(town===5)airportTraffic(push,person)
 if(pos.z<185){
 for(let j=0;j<(a.rail?9:5);j++){
 const id=2+j,k=j%2?1:-1,beat=sidewalkBeat(id,t),z=cycle(beat.clock*1.23*k+j*23,141)-73,x=curbWalker(state,town,j%3?6.43:-6.58,z)
 const d=hypot(pos.x-x,pos.y-1,pos.z-z)
 if(d>69||d<(roadTrip?.walk?1.45:.68))continue
 const rain=wet>.31&&!(town===5&&covered({x,y:.045,z}))&&!(a.life.dry&&sheltered(x,z))
 const angle=k>0?0:PI
 sidewalkWalker(actors,push,id,beat,state.minute,rain,d<19,x,.045,z,angle,beat.clock*5.1+id)
 if(id%3===0&&d<44)pipStreet.extra(1,id,id/3,x,.045,z,angle)
 }
 const live={...a,t:town===5?airClock():t,hockey:actors.hockey,push,walk:person,sit:(i,x,z,b,y=.48)=>person(i,x,z,b,false,0,y,true),car,arrivals:town===5?arrivalAges(state.region.sea,5,90):null}
 for(let fn of [pathActors,marketActors,bakeryActors,schoolActors,quietActors])fn(live)
 }
 if(roadTrip&&!roadTrip.train&&!roadTrip.marine&&!roadTrip.river){
  roadTraffic(roadTrip,t,car)
 }
}
function streetPortal(z){
 for(let x of [-11,0]){
 const rail=x===-11,h=rail?7:0
 box(x,h+5.32,z,rail?6.5:12,.7,16,0x4e5456)
 for(let k of [-1,1]){
 box(x+k*(rail?3:5.6),h+2.6,z,.42,5.7,16,0x6e7371)
 if(!rail)walls.push([x+k*5.6,z,.21,8])
 box(x+k*1.74,h+4.86,z,.18,.12,14,warm,1)
 }
 if(!rail)flat(0,.02,z,11,18,white,6,asphalt,2,4)
 }
 end()
}
function makePassengerModels(){
 // Forward observation car. The front and corner glazing is clear.
 for(const k of [-1,1]){
  box(0,k>0?10.66:7.93,-4.6,3.36,.21,13.2,k>0?0xe4ded2:steel)
  box(k*1.59,8.38,-4.6,.15,.87,13.2,0x24534c)
  box(k*1.59,10.34,-4.6,.15,.52,13.2,0xe0d4bc)
  box(k*1.14,10.51,-4.6,.095,.05,12.9,warm,1)
  for(let z=1.92;z> -11;z-=2.75)box(k*1.59,9.39,z,.1,1.66,.096,steel)
  for(let z=-2.5;z> -11;z-=1.6){
   box(k*1.11,8.47,z,.8,.18,.76,0x25554e)
   box(k*1.11,8.8,z-.35,.8,.91,.14,0x265553)
  }
 }
 box(0,8.37,1.94,3.24,.94,.15,0x24534c)
 box(0,8.85,1.81,3.12,.09,.38,0xb48c62)
 box(0,10.36,1.94,3.24,.43,.15,steel)
 box(0,9.27,-11.16,3.3,2.72,.13,steel)
 actors.observation=end(0,0,0,0,false)
 // Front passenger compartment with windscreen, map display and rear bench
 const dark=0x152129
 box(0,1.63,-.27,1.98,.14,2.75,dark)
 box(0,.27,-.09,1.98,.23,3.8,dark)
 box(0,.77,1.41,1.94,.29,.84,0x28333b)
 box(0,.925,1.13,1.89,.063,.27,0x675240)
 box(0,.754,1.9,1.82,.14,.93,0x99adb7)
 box(0,.8,-1.34,1.88,.96,.33,0x463a31)
 box(0,.56,-1,1.86,.22,.66,0x43362a)
 box(0,1.26,-1.8,1.96,.92,.18,dark)
 for(let k of [-1,1]){
 box(k*.955,.55,-.19,.13,.63,3.17,dark)
 box(k*.892,.887,-.13,.066,.03,2.89,0x90816a)
 for(let z of [-1.41,-.36,1.08])box(k*.918,1.225,z,.12,.72,.135,dark)
 box(k*.446,1.32,-.61,.48,.51,.18,0x372f29)
 box(k*.446,.89,-.53,.68,.86,.25,0x372f29)
 }
 box(0,.848,.944,.68,.31,.06,0x0a181e,9)
 box(0,.963,.906,.62,.012,.006,0x89ebca,1)
 for(let i=-2;i<=2;i++)box(i*.123,.818,.907,.082,.014,.006,0x8cc5c6,9)
 actors.taxi=end(0,0,0,0,false)
 pole(0,.353,0,.46,.62,0x834627);ball(0,.823,0,.224,.297,.226,0xc1916d);ball(0,.889,-.04,.233,.23,.21,0x443427)
 for(let k of [-1,1]){box(k*.113,.07,.23,.16,.17,.48,steel);box(k*.113,-.18,.432,.16,.51,.16,steel)}
 actors.seated=end(0,0,0,0,false)
}


const windowCats=windowKit({tex,wall,end})
fixedStart=texId;signMem=allocate(30*1024*1024)
const boards=mapBoards(tex,()=>{cacheKey='';if(gpu)uploadScene(world,false)})
let actors=buildActors()
actors.birch=dogKit(ball,end)
actors.wider=machine.kit({box,ball,end})
const birchPos=new V()
box(0,0,0,.069,.069,.069,0x182c35)
actors.clockPin=end(0,0,0,0,false)
actors.pipWild=pipSurprises.kit({tri,end,ball})
actors.crew=crewKit({box,pole,ball,tri,end})
actors.pipTrim=pipWorks.kit({box,ball,pole,end})
actors.repairs=repairKit({box,end})
let repairPreview=null
actors.evening=eveningKit({box,end})
actors.liner=liner({box,pole,quad,end})
actors.cruise=cruiseKit({box,pole,quad,end,sign,facade})
actors.community=communityKit({box,quad,end})
actors.residents=residents({tri,box,stampMesh,end})
actors.cats=catKit({ball,tri,end})
actors.wildlife=wildlifeKit({tri,end})
const natureModels=nature.kit({tri,box,quad,pole,ball,end})
actors.plane=planeKit({box,quad,tri,end})
actors.hockey=quietKit({box,pole,quad,end})
actors.ellis=airportModels({box,quad,tri,pole,ball,end})
actors.book=openBook({quad,end})
actors.drinks=drinks({quad,end})
actors.meals=meals({box,pole,end})
actors.busLife=busLifeKit({box,ball,quad,end,stampMesh})
actors.everyday=everydayKit({box,ball,pole,quad,tri,end},actors.people)
actors.work=workerKit(actors,{walker:kit.walker,box,quad,tri,wall,end})
Object.assign(actors,errands({box,ball,pole,end}))
actors.industry=movingKit({box,pole,end})
// Morning grocery deliveries and a folding awning for sponsored markets.
stampMesh('wagon',{paint:0x1c5451})
box(0,1.42,-.72,1.83,1.63,2.94,0xeee2bf)
for(const k of [-1,1]){
 box(.92*k,1.35,-.72,.03,.34,2.94,0x246e64)
 box(.92*k,1.09,-.72,.03,.065,2.94,0xc48746)
}
actors.delivery=end(0,0,0,0,false)
for(const k of [-1,1])pole(k*1.15,1.08,0,.055,2.16,0x65462e)
for(let i=-3;i<=3;i++)box(i*.39,2.2,0,.39,.21,1.45,i%2?0xffedc6:0xaa3e33)
box(0,.84,0,2.36,.14,.95,0x886044)
for(let i=-2;i<=2;i++)box(i*.45,1.02,0,.39,.22,.64,i%2?0xdf9b32:0x86974f)
actors.stall=end(0,0,0,0,false)
actors.spruce=passageKit({box,quad,tri,pole,end})
actors.longwaterShip=shipKit({box,quad,tri,end})
actors.bush=remoteAirKit({box,quad,pole,tri,end})
actors.basketball=bearBall({ball,tri,end})
actors.lantern=lanternScene.kit({ball,pole,end})
actors.fishing=fishing.kit({box,quad,tri,pole,ball,end})
actors.watch=whales.watchKit({box,quad,tri,pole,ball,end})
actors.marine=boats({box,quad,pole,tri,end})
// A folding placard shared by the neighbourhood associations.
for(const k of [-1,1])box(k*.48,.54,0,.045,1.08,.045,0xd1ad80)
box(0,.76,0,1.12,.56,.06,0x285149)
sign(0,.86,.034,1.06,.21,'A STOP HERE','#285149','#ffeed7')
sign(0,.63,.034,1.06,.21,'SIGN TODAY','#285149','#ffcf82')
actors.petition=end(0,0,0,0,false)
// A folded ticket and pencil held at the walker's grip.
box(.167,1.18,.296,.218,.014,.175,0xf2deb9)
for(let k=0;k<4;k++)box(.15,1.189,.258+k*.024,.135,.005,.008,0x365768)
box(.218,1.197,.274,.014,.015,.19,0xd36321)
actors.sketch=end(0,0,0,0,false)
makePassengerModels()
loadText('After the Rain','Surveying the waterfront',62);await painted()
try{gpu=gpuRenderer(r.memory,textures,r.shadowPtr())}catch(error){console.warn(error)}

const quayWorld=quay({box,flat,wall,quad,ball,pole,facade,sign,tree,lamp,bench,
 wood,concrete,paving,asphalt,white,steel,warm,black,gold,win,end,rand,pick,reset:n=>seed=n,block:(...p)=>walls.push(p)})
quayWorld.environment();streetPortal(-112);streetPortal(64)
// The west sidewalk continues between the two covered approaches.
flat(-6.68,.054,63.5,1.86,17,white,5,paving,1,5);end()
const cityWorld=world.slice(),cityWalls=walls.slice(),permanentSigns=[...liveSigns]
let base=ptr,baseLen=world.length,harborLights=lights.slice()
const chunks=new Map()
function rebuildChunk(key,hash,make){
 let entry=chunks.get(key)
 // A cached mesh contains texture IDs. Rebuild if a slot was repainted
 // while this chunk was away, and pin its signs again on a cache hit.
 if(!entry||entry.hash!==hash||entry.labels.some(([id,tex])=>textures[id]!==tex)){
 const start=ptr,l=lights.length,b=walls.length,j=world.length
 const labels=new Map()
 chunkSigns=labels
 try{make()}finally{chunkSigns=null}
 let meshes=world.slice(j)
 entry={hash,start,labels:[...labels],meshes,lights:lights.slice(l),walls:walls.slice(b),bytes:new Uint8Array(mem,start,ptr-start).slice()}
 chunks.set(key,entry)
 }else{
 for(const [id] of entry.labels)liveSigns.add(id)
 const delta=ptr-entry.start
 reserveScene(ptr+entry.bytes.length)
 new Uint8Array(mem,ptr,entry.bytes.length).set(entry.bytes)
 for(let mesh of entry.meshes){
 mesh.p+=delta;if(mesh.lod)mesh.lod.p+=delta
 world.push(mesh);if(mesh.site!=null)lots.push(mesh)
 }
 entry.start=ptr;ptr+=entry.bytes.length
 walls.push(...entry.walls);lights.push(...entry.lights)
 }
}
let visibleWorld=[],reflectedWorld=[],visibleActors=[],reflectedActors=[]
function designTarget(){
 if(!sketching&&(mode!==1||panel!=='design'))return
 const p=drawing?.p||draft
 if(!p||!(p.style<4||p.plan))return
 const h=p.style<4?4.2+p.h*3.18:p.h*3.5+.4
 if(drawing){
  const [x,z,w,d]=footprint(p)
  return {x,z,w,d,h}
 }
 const c=coords[selected]
 return {x:siteX(c,p),z:siteZ(c,p),w:p.d/2,d:p.w/2,h}
}
const mirrorHeight=()=>away()?(atSea(state.north)?-5:-.7):(excursion?.kind==='humpbacks'||excursion?.kind==='fishing')?excursion.frame.water:0
function selectVisible(quick,lightMirror=false){
 const reflection=2*mirrorHeight()
 visibleWorld.length=reflectedWorld.length=visibleActors.length=reflectedActors.length=0
 let sy=sin(yaw),cy=cos(yaw),sp=sin(pitch),cp=cos(pitch)
 let ax=W/(2*f),ay=H/(2*f),bx=Math.sqrt(1+ax*ax),by=Math.sqrt(1+ay*ay)
 function visible(x,y,z,radius){
 let a=x-pos.x,b=y-pos.y,c=z-pos.z,d=a*sy-c*cy,u=d*cp+b*sp
 return u+radius>.06&&abs(a*cy+c*sy)<=u*ax+bx*radius&&abs(b*cp-d*sp)<=u*ay+by*radius
 }
 const j=roadTrip?.scenery?roadTrip:null
 const scene=j?(pos.z>760?j.scenery:world.concat(j.scenery)):world
 const target=designTarget()
 for(let o of scene){
 if(j&&o.approach)continue
 if(target&&(o.tower||o.plot!=null||o.site!=null&&(drawing||o.site!==selected))&&obscuresDesign(pos,target,o))continue
 if(o.tidal&&gpu){visibleActors.push([o,0,tideOffset(state,town),0,0]);continue}
 let x=o.cx,y=o.cy,z=o.cz,rad=o.rad
 if(town&&!j&&Math.abs(z-pos.z)>(following||excursion?.kind==='airliner'?530:175)+rad)continue
 let dist=hypot(x-pos.x,y-pos.y,z-pos.z)
 o.dist=dist
 if(visible(x,y,z,rad)){
 let cut=quick?(o.site!=null?26:18):gpu?72:59
 let lod=o.lod&&dist>cut&&(!draft||o.site!==selected)
 if(lod)o.lod.dist=dist
 visibleWorld.push(lod?o.lod:o)
 if(o.seats?.length&&(!o.construction||o.count===o.n))windowActors(o.seats,windowCats,t,pos,(mesh,x,y,z,a)=>{
  if(visible(x,y,z,mesh.rad))visibleActors.push([mesh,x,y,z,a])
 })
 }
 if(!quick&&!o.base&&visible(x,reflection-y,z,rad))reflectedWorld.push(o.lod||o)
 }
 visibleWorld.sort((a,b)=>a.dist-b.dist)
 for(let obj of moving){
 let [m,x,y,z]=obj
 if(visible(x,y,z,m.rad))visibleActors.push(obj)
 // Keep large silhouettes (ships, trains) and nearby people in the moving mirror.
 if(gpu&&visible(x,reflection-y,z,m.rad)&&(!lightMirror||
  (x-pos.x)**2+(z-pos.z)**2<(20+10*m.rad)**2))reflectedActors.push(obj)
 }
}
function drawObj(o,x=o.x,y=o.y,z=o.z,a=o.angle){r.draw(o.p,o.count??o.n,x,y,z,sin(a),cos(a))}
function drawStreets(){
 streetScene(town,state.region.grid[town],{flat,box,end,white,asphalt,paving,wood,tree,quad,block:(...b)=>walls.push(b)},streetWidth)
}
let skyways=[]
function assembleDistrict(){
 skyways=[]
 bookRooms=[];venueRooms=[]
 footways=null;neighbors=[];shoreWalks=null
 if(snowCover!==(state.weather===4)){chunks.clear();snowCover=state.weather===4}
 cacheKey=''
 if(viewing?.lobby){
  world=[];lights=[];ptr=base;ox=oz=rot=0
  viewing.roomMesh=viewing.room.draw({box,ball,pole,sign,wood,end})
  return
 }
 if(away())return northWorld()
 if(town){buildVillage()}else{
 world=cityWorld.slice();ptr=base;walls=cityWalls.slice();lights=harborLights.slice();lots=[];seed=7156
 rebuildChunk('roads',streetWidth+'/'+state.region.parking?.[0]?.curb,()=>quayWorld.roads(streetWidth,state.region.parking?.[0]?.curb));rebuildChunk('station',1,quayWorld.station)
 for(let i=0;i<coords.length;i++){
 if(i===viewing?.index)continue
 const job=state.jobs.find(j=>j.i===i&&j.p.style<4)
 let p=i===selected&&draft?draft:job?.p||state.lots[i]
 if(p!==state.lots[i])p=fitFront(null,p,state.lots[i],0)
 let hash=[coords[i].z,p.sideShift,p.edge,p.split,!!job,JSON.stringify(p.customName),p.business,shopSigns(p).join('|'),JSON.stringify(p.tenants?.map(b=>b&&[b.uid,b.name,b.cuisine,!!b.opening,b.bad>=2])),p.layout,p.offices,p.garage,p.stalls,p.extraBays,p.exitIndex,lotUse(p),station(p)?state.region.auto:0,!!p.newWork,p.w,p.d,p.h,p.set,p.bays,p.mat,p.style,p.shop,+p.roof,p.roofUse,+p.cover,!!p.arcade,!!p.overArcade,p.trees,+p.light,+p.art,+p.fountain,JSON.stringify(p.plan)].join('/')
 const c=coords[i],split=p.split&&p.style<4&&p.w<=10&&!c.frontage
 addPublicRoom(p,i,c)
 rebuildChunk(i,hash,()=>{
  if(split){
   flat(c.x,.082,c.z+p.w/2,p.d,18-p.w,0x789467)
   flat(c.x,.09,c.z+p.w-9,p.d,.13,0xffd679)
   end()
  }
  site(i,p)
  if(job)stage(world.at(-1),mem,siteX(c,p),siteZ(c,p),p.d,p.w)
 })
 }
 }
 if(!town){
  buildCoast()
  furnishStreet()
  drawStreets()
  drawCurbs({...state,street:streetWidth},coords,{flat,asphalt,paving,white,end},draft&&streetWidth===state.street?selected:-1,curbDraft)
  parcels=state.gardens
  for(const [i,p] of parcels.entries()){
   if(drawing?.index===i)continue
   lotGeometry(p);end()
  }
  skyways=bridges.buildLinks(state,coords,selected,draft,{box,flat,facade,sign,pole,end,quad})
  sampleBase=ptr
  if(drawing&&!viewing)makeSample(false)
 }
 if(viewing){
  viewing.roomMesh=viewing.room.draw({keepsake:viewing.room.home&&lantern.shelfToy(state.lantern,viewing.room.home),facade,box,pole,ball,flat,end,wood,concrete,sign})
  if(viewing.room.enclosed){world=[viewing.roomMesh];lights=[]}
 }
}
// Northern towns have their own supply ledger. Keep the Sound simulation and
// its editable parcels on the departure district while traveling off-network.
const holidayLights=[]
function northWorld(){
 holidayLights.length=0
 world=[];ptr=base;lights=[];walls=[];marks=[];lots=[];parcels=[];land=[];sample=null
 streetSeason=streetKey();seed=sceneSeed(state.north.at);ox=oz=rot=0
 const block=(...b)=>walls.push(b),landmark=(name,x,z)=>marks.push({name,x,z})
 drawNorth({holidayLights,box,flat,wall,quad,tri,ball,pole,facade,sign,tree,lamp,bench,table,
  wood,concrete,brick,paving,asphalt,white,steel,warm,black,gold,win,stampMesh,end,rand,pick,
  block,landmark,snow:snowCover,minute:state.minute,day:state.day},state.north)
 if(data.length)end()
 if(!aloft(state.north))boards.draw(state.north,{wall,box,facade,end,block})
 sampleBase=ptr;dirty=false
}
function northTripTime(target){
 const was=skipping
 skipping=true
 try{
  while(nowNorth(state)<target-1e-7){
   const goal=min(1440,target-state.day*1440,state.minute+120*minutesPerSecond)
   simulate(0,(goal-state.minute)/minutesPerSecond,goal)
  }
 }finally{skipping=was}
}
function northGo(i){
 const n=state.north
 if(aloft(n))return
 const p=northernSites(n)[i]||northernSites(n)[0]
 n.visit=northernSites(n).indexOf(p)
 walkAt(p.x,p.z,p.yaw,p.pitch??.04)
 pos.y=1.67+floorNorth(n,pos.x,pos.z)
 if(n.trip||closestNorth(n,pos)!==n.visit)note(p.name)
}
function northNavigation(){
 const a=away(),n=state.north
 const list=a?(n.trip?[['north-guide','walk',atSea(n)?'On board':'Journey'],['north-fast','metro','Speed'],['mapsNorth','plan','Maps'],['north-arrive','pip','Arrive']]:
 [['north-guide','walk','Explore'],['north-life','treasury','Town'],['north-board','metro','Travel'],['worldMap','plan','Map'],['north-people','pip','Locals']]):navigation
 renderNav(list,n.trip?'Photo':'Views')
 $('#hud').classList.toggle('north',!!a)
 $('#hud').classList.toggle('voyaging',!!n.trip)
 moneyLabel=timeLabel=lastNear='';$('#near').innerHTML=''
 if(!a)return
 hideTip();dismiss()
 canvas.setAttribute('aria-label',northLocation())
}
const northVessel=r=>spruceRoute(r)?'M/V Kittiwake':'M/V Fireweed'
function northLocation(){
 const n=state.north,r=routesNorth[n.trip?.id]
 return r?(r.sea?northVessel(r):'Flight')+' → '+northName(r.to):northName(n.at)
}
function northReset(){
 closePanel();tour.stop();keys={};pointers.clear();stick.onpointercancel()
 onRoof=cycling=following=ride=leaving=false;nearDock=landing=null;mode=platform=0
 velocity.set(0,0,0);arrivalTime=-200
 if(photo)togglePhoto()
}
function northEnter(r,cargo,guided=false){
 const n=state.north
 if(![5,7].includes(town)||n.trip||r?.from!==departurePort(state,town)||cargo&&(!r.sea||r.from!==5))return
 if(cargo&&state.cash<2)return note('A grocery pallet costs $2k.')
 const {depart}=nextNorth(r,nowNorth(state))
 northReset()
 if(cargo)state.cash-=2
 northTripTime(depart)
 n.at=r.from;n.trip={id:r.id,depart,fast:false,cargo};n.visit=0
 if(spruceRoute(r))n.trip.guided=guided
 northNavigation();build()
 if(r.sea){
  northGo(0)
  if(guided){watchCameraBow(0,true);note('Bow view · Tap the scenery to hide controls')}
 }
 else{announceFlight(r);northCamera()}
 save()
}
function northArrive(){
 const n=state.north,j=n.trip
 if(!j)return
 const r=routesNorth[j.id]
 northReset();northTripTime(j.depart+r.minutes)
 town=state.location=r.to===7?7:5
 n.at=r.to===7?5:r.to;n.trip=null;n.visit=r.sea?0:1
 if(!away())pipMemory.arrive(state,town)
 if(town===7)state.region.life[7].visits=(state.region.life[7].visits||0)+1
 const p=n.towns[n.at]
 if(p){
  p.visits++
  if(j.cargo)p.stock=min(21,p.stock+3)
 }
 northNavigation();build()
 if(p)northGo(n.visit)
 else if(r.sea)visitDock()
 else airportVisit(r.from===8?'gate3':'gate4')
 const destination=northName(r.to)
 history('Arrived in '+destination+(r.sea?' aboard '+northVessel(r):' by air')+'.','detail')
 const earned=r.sea?0:awardFlight(state,r,j.depart)
 note('Welcome to '+destination+(j.cargo?' · Three extra days of groceries delivered.':flightCredit(earned)))
 save()
}
function northCamera(){
 const [x,y,z,b]=flightFrame(state),scale=clamp(H/W,.9,1.6)
 pos.set(x-20*scale*sin(b)+10*scale,y+6*scale,z-27*scale*cos(b))
 yaw=turnGoal=Math.atan2(x-pos.x,pos.z-z);pitch=lookGoal=-.135
}
let voyageAutosave=0
function northRun(dt){
 const j=state.north.trip,r=routesNorth[j.id]
 const view=passageWatch(state)
 const speed=(view?r.minutes/view.duration:r.sea?8:2.5)*(j.fast?4:1)
 const next=nowNorth(state)+dt*speed
 if(next>=j.depart+r.minutes)return northArrive()
 const elapsed=dt*speed/minutesPerSecond
 simulate(dt,elapsed)
 voyageAutosave+=dt
 if(voyageAutosave>=10){voyageAutosave=0;save()}
}
let northPage='board',northIndex=-1
function northShow(page,i=-1){
 northPage=page;northIndex=i
 if(panel!=='north')openPanel('north')
 else{show();$('#panel').scrollTop=0}
}
function northAction(act){
 const n=state.north,j=n.trip,p=n.towns[n.at]
 if(act==='snap')return capture()
 if(act==='sound')return soundToggle()
 if(act==='save')return note(save()?'Journey saved.':saveMessages[saveStatus])
 if(j){
  if(act==='arrive')return northArrive()
  if(act==='fast'){j.fast=!j.fast;if(panel)show();return note(j.fast?'Journey · 4×':'Journey · Normal speed')}
  if(act==='watch'&&spruceRoute(routesNorth[j.id])){
   j.guided=!j.guided;closePanel()
   if(j.guided){northGo(0);watchCameraBow(0,true)}
   save();return
  }
  if(act.startsWith('visit')){
   if(j.guided)j.guided=false
   return northGo(+act.slice(5))
  }
  return northShow('guide')
 }
 if(act==='ruins'&&n.at===10)return forestVisit('ruins')
 const [,key,k]=act.match(/^([a-z]+)(\d*)$/)||[]
 const i=k?Number(k):-1
 if(key==='watch'&&spruceRoute(routesNorth[i]))return northEnter(routesNorth[i],false,true)
 if(key==='ticket'&&routesNorth[i]?.from===departurePort(state,town))return northShow(key,i)
 if(key==='board'&&i>=0||key==='cargo')return northEnter(routesNorth[i],key==='cargo')
 if(key==='pier'&&n.at===5)return visitDock()
 if(key==='board'||key==='chart'||!p)return northShow(key==='chart'?'chart':'board')
 if(key==='visit')return northGo(i)
 if(key==='site')return northShow('site',i)
 if(key==='meet'&&villages[n.at].locals[i]){
  if(!p.known.includes(i)){p.known.push(i);save()}
  return northShow('people',i)
 }
 if(key==='wait'||key==='help'||key==='crew'){
  if(key!=='wait'){
   if(p.help===state.day+1||key==='crew'&&p.known.length<3)return
   p.help=state.day+1;p.stock=min(21,p.stock+1);p.volunteers+=key==='crew'?2:1
  }
  northTripTime(nowNorth(state)+(key==='wait'?360:120))
  build();save();northShow('life')
  return note(key==='wait'?'Six hours later':'Volunteer shift · One more day of supplies')
 }
 return northShow(key)
}
function northStatus(){
 const n=state.north,j=n.trip
 $('#landTool').hidden=crouchButton.hidden=observeButton.hidden=true
 paceButton.hidden=!j||!!(mode||panel||aloft(n))
 if(!paceButton.hidden)paceButton.textContent=walkPace()
 const label=northLocation()
 if($('#place').textContent!==label)$('#place').textContent=label
 const clock=clockNorth(state.minute)+(j?.fast?' ×4':'')
 if(clock!==timeLabel){$('#clock').textContent=clock;timeLabel=clock}
 if(j&&lastSound!==muted){
  $('#sound').innerHTML=icon(muted?'silent':'sound')
  $('#sound').title=muted?'Enable sound':'Mute'
  lastSound=muted
 }
 let near=''
 if(!panel){
  if(j){
   const r=routesNorth[j.id],progress=clamp(floor((nowNorth(state)-j.depart)*100/r.minutes),0,99)
   const view=passageWatch(state)
   near=view?btn('north-watch',(j.guided?'◉ ':'Watch · ')+view.sight.name+' · '+progress+'%')+
     btn('north-guide',j.guided?'On board':'Guide'):btn('north-guide',northName(r.to)+' · '+progress+'% · '+clockNorth(j.depart+r.minutes))
  }else if(!mode){
   const i=closestNorth(n,pos)
   if(i>=0){
    // Departures, hotel check-in and illustrated maps already live in the site panel.
    near=btn('north-site'+i,northernSites(n)[i].name)+localLantern()
   }
  }
 }
 if(lastNear!==near){$('#near').innerHTML=near;lastNear=near}
 if(t>noticeUntil&&message.textContent)message.textContent=''
}

function build(){
 if(skipping)return
 if(roadTrip?.staged)roadTrip.staged=null
 // Streamed route tiles also bake sign IDs. A new build replaces both
 // stations and their scenery, whereas prepareStation keeps both sets live.
 roadTrip?.tiles?.clear()
 liveSigns.clear()
 for(const id of permanentSigns)liveSigns.add(id)
 assembleDistrict()
 lightDistrict()
 if(roadTrip?.scenery)streamRiver(roadTrip)
}
function lightDistrict(){
 r.motion(0);r.begin(2,1);world.forEach(o=>drawObj(o.lod||o,0,0,0,0));revision++
 uploadScene(world,true)
}
function uploadScene(meshes,shadow){
 if(gpu&&roadTrip?.staged)meshes=meshes.concat(roadTrip.staged.world)
 if(gpu)try{gpu.upload(meshes,sample?[...actorMeshes,sample]:actorMeshes,shadow)}catch(e){console.warn(e);gpu?.surface.remove();gpu=null;cacheKey='' }
}
let pos=new V(-6.38,1.67,10.4),yaw=.506,pitch=.087,W,H,f,t=0,wet=1,light=.59,mode=0,ride=false,sub=false
let pipPos=pos.clone(),trainZ,trainPhase,trainStop,trainDir,trainTime=20
let excursion=null,planning=false,stopLine=null,cycling=false,nearDock=null
const forkAge=()=>Number.isFinite(state.region.life[4].viaduct)?state.seconds-state.region.life[4].viaduct:-1
const busClock=()=>state.region.serviceTime
const localBus=line=>busAt(line,busClock(),streetWidth,trafficRestricted(state.region,line.id))
function pipSays(line,melody=[523,784,659,880]){
 if(skipping)return
 react('pleased',1.18)
 note('Pip  ·  '+line)
 melody.forEach((v,i)=>{tone(v,.036,.105+i*.017,i*.118);tone(v*1.11,.018,.08,i*.118+.047)})
}
// Port Ellis Regional
let onRoof=false
const clockEA=()=>excursion?.kind==='airliner'?excursion.clock:cycle(busClock()+(state.region.life[5].airOffset||0),period)
function staffPanel(site){
 let html=''
 for(const {id} of localRoll[town]){
  const p=roster(state).get(id),job=servicePost(state,p)
  if(!job||job.site!==site)continue
  html+=btn('ps-'+id,p.name+' · '+(site==null?job.label:p.job)+' · '+clock(job.start)+'–'+clock(job.end),'action')
 }
 return html?'<hr><small>Meet the staff · Select a shift to follow</small>'+html:''
}
let outsideView=null
const flightCredit=points=>points?' · +'+points+' Coast Club points':''
function announceFlight(r){
 const text=boardingCall(r)
 note(text)
 if(muted||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return
 const pa=new SpeechSynthesisUtterance(text)
 pa.volume=.32;pa.rate=.93;pa.lang='en-US'
 window.speechSynthesis.speak(pa)
}
function flightStrip(){
 const {departures:[out],arrivals:[back]}=outsideBoard(nowNorth(state))
 const line=(label,flight,time)=>'<span><i>'+label+'</i>'+flight.port.name+'<b>'+clockNorth(time)+(floor(time/1440)>state.day?' +1':'')+'</b></span>'
 return line('To',out,out.depart)+line('From',back,back.arrive)
}
function aviationAction(id){
 if(town!==5||changing||tutorial||roadTrip||escort||excursion||ride||viewing||sightseeing||state.north.trip)return
 if(id==='airCheckIn'){
  openPanel('airOps')
  $('#airportHotels')?.scrollIntoView?.({block:'start'})
  return
 }
 if(id==='airHotel'){
  if(!away())return airportVisit('hotel')
  if(state.north.at===9)return northGo(northernSites(state.north).findIndex(p=>p.kind==='hotel'))
  return
 }
 if(id==='airOps'||id==='airline')return openPanel(id)
 if(id==='redeemAir'&&panel==='airline'){
  note(redeemAir(state));save();show();return
 }
 if(id.startsWith('airOps-')&&panel==='airOps'){
  const result=airEconomy.change(state,id.slice(7),target=>{
   northTripTime(target);build()
   if(id.startsWith('airOps-stay-')){
    const hotel=airportHotels[state.north.at]
    if(away())state.north.visit=northernSites(state.north).findIndex(p=>p.kind==='hotel')
    walkAt(hotel.x+2.02,hotel.z-.66,.46,-.26)
   }
  })
  if(result)note(result)
  save();if(panel)show();return
 }
 if(away()||id!=='outside'&&panel!=='outside')return
 outsideView=outsideAction(state,id,{advance:northTripTime,reset:northReset,visit:airportVisit,history,save,announce:announceFlight})
 if(panel!=='outside')openPanel('outside')
 else{show();$('#panel').scrollTop=0}
}
function airportPanel(){
 if(town!==5){
  const rail=state.region.rail[5]&&(town===0||state.region.rail[town])
  return '<small>Port Ellis Regional</small><h2>Airport transfer</h2><p>Take a floatplane to the islands or fly north to Longwater. Gate 2 serves Kingsound, Crown Inlet and Knik Harbor. The flight board also has freight contracts, relief flights and Coast Club passes.</p>'+
   (town>=6?btn('airportPlane','Fly to Port Ellis','primary'):btn('airportCar','Pip · Call an airport car','primary')+
   (rail?btn('airportTrain','Train to Port Ellis and transfer','action'):''))+
   '<p>Arrive at the departure hall after the ride. Use Arrive now to skip the journey.</p>'
 }
 const s=clockEA()
 return '<small>Port Ellis Regional &nbsp; / &nbsp; Departures</small><h2>Flight board</h2>'+
 btn('outside','<small>Gate 2 &nbsp; / &nbsp; Beyond the Sound</small><span id="flightStrip" data-minute="'+floor(state.minute)+'">'+flightStrip()+'</span>All flights &amp; arrivals →','action flightStrip')+
 btn('airOps','Air dispatch · Freight, clinics & hotels','action')+
 btn('airline','Coast Club · Passes & fleet','action')+
 '<hr><small>East concourse &nbsp; / &nbsp; Longwater</small>'+
 btn('north-board','Flights & Marine Highway','primary')+btn('mapsNorth','Illustrated route maps','action')+
 '<small>Gate 1 &nbsp; / &nbsp; Island Air</small><p>Floatplanes depart on demand from Float A, down the covered west walk.</p>'+
 btn('fly6','IA 06 · Fly to Bellhaven','action')+btn('fly7','IA 07 · Fly to Spruce Narrows','action')+
 '<hr><small>Gate 2 &nbsp; / &nbsp; Ellis Air</small><p>EA 21 · A round trip over the runway, town and harbor. Returns to this gate.</p>'+
 '<div class="row">Next departure<b id="airStatus">'+flightStatus(s)+'</b></div>'+
 '<details><summary>Preview EA 21 boarding pass</summary>'+boardingPass({from:5,to:5},nowNorth(state))+'</details>'+
 btn('soundFlight','Board the next Sound Loop','primary')+
 '<hr><small>Explore on foot</small><div class="buttons">'+
 Object.entries({entry:'Curbside',hotel:'Runway House',check:'Check-in',bags:'Baggage claim',coffee:'Tidepool Coffee',float:'Gate 1',dock:'Float A',gate:'Gate 2',longwater:'East concourse',gate3:'Gate 3 · Mercy Harbor',gate4:'Gate 4 · Black Bear',stand:'Apron',deck:'Roof terrace'}).map(([k,n])=>btn('terminal-'+k,n)).join('')+
 '</div>'+staffPanel()+btn('airStation',state.region.rail[5]?'Return to Port Ellis station':'Return to Port Ellis coach stop','action')
}
function flightStatus(s){
 return service(s)+' · '+Math.ceil(cycle(boarding-s,period))+' s'
}
function airportVisit(key){
 if(currentTown()!==5||!places[key])return
 tour.stop();dismiss();following=false;mode=0;keys={};stick.onpointercancel()
 walkAt(...places[key])
 if(key==='deck'){
  onRoof=true;pos.set(-34,10.39,-162)
  pipPos.copy(pos)
 }
}
function airportAction(id){
 if(id==='airport'){
  if(tutorial)return note('Finish practice to visit Port Ellis.')
  if(town===5)return airportVisit('entry')
  if(ride)exitTrain()
  return openPanel('airport')
 }
 if(id==='airportCar'||id==='airportTrain'||id==='airportPlane'){
  travelTo=5
  if(town>=6)startSailing(5,true)
  else boardRegion(id==='airportTrain')
  if(roadTrip)roadTrip.airport=true
  return
 }
 if(town!==5)return
 if(id==='departures')return openPanel('airport')
 if(id.startsWith('terminal-'))return airportVisit(id.slice(9))
 if(id==='fly6'||id==='fly7')return startSailing(+id.at(-1),true)
 if(id==='airStation')return walkAt(-6.52,12,.04,.08)
 if(id==='coffeeBreak'){
  startOuting('coffee')
  yaw=turnGoal=-1.28;pitch=lookGoal=-.275
  tone(990,.014,.25);tone(1240,.017,.24,.12)
  return
 }
 if(id==='soundFlight'){
  startOuting('airliner')
  excursion.depart=nowNorth(state)
  announceFlight({from:5,to:5})
  excursion.clock=boarding-2.5
  excursion.speed=1;excursion.seat=false;excursion.reset=true
  tone(550,.048,.4);tone(830,.055,.41,.15)
 }
}
function airportNearby(){
 const zone=airportZone(pos.x,pos.z,onRoof)
 if(!zone)return ''
 const b=btn('departures','Flight board')
 if(onRoof)return btn('terminal-lift','Lift to lobby')+b
 if(zone.startsWith('Gate 3')||zone.startsWith('Gate 4')||zone.startsWith('Longwater'))return btn('north-board','Longwater departures')+btn('mapsNorth','Maps')+b
 if(zone==='Runway House')return btn('airCheckIn','Hotel check-in')+b
 if(zone==='Tidepool Coffee')return btn('coffeeBreak','Coffee with Pip')+b
 if(zone==='Observation lift')return btn('terminal-deck','Lift to roof')+b
 if(zone==='Gate 2 apron'||zone==='Gate 2')return btn('outside','Beyond the Sound')+btn('soundFlight','EA 21 · Sound Loop')+b
 if(zone==='Gate 1'||zone==='Float A')return btn('departures','Island flights')+btn(zone==='Float A'?'terminal-check':'terminal-dock',zone==='Float A'?'Main terminal':'Go to Float A')
 return b+btn('terminal-deck','Roof terrace')
}
function airportTraffic(push,person){
 const kit=actors.ellis,s=clockEA(),pose=airliner(s)
 const [x,y,z,a]=pose
 if(excursion?.kind==='airliner'||hypot(x-pos.x,z-pos.z)<440){
  if(s<45||s>88)push(kit.gear,...pose)
  if(excursion?.kind==='airliner'&&excursion.seat)push(kit.windowFrame,...pose)
  push(kit.plane,...pose)
  push(kit.rotors[s<15.5?0:floor(s*27)%8],...pose)
  if(s<15.5)push(kit.stairs,-29.38,.064,-180.39,PI)
 }
 if(pos.z> -67||pos.y>43)return
 concourseTraffic(push,person,kit,t,state.minute)
 push(kit.plane,70,0,-208,PI/2)
 push(kit.gear,70,0,-208,PI/2)
 push(kit.rotors[0],70,0,-208,PI/2)
 person(24,-57.5,-117.66,0,false,0,.105)
 airEconomy.waitingPassengers(state,5,(i,x,z,b)=>person(i,x,z,b,false,0,.1))
 for(let i=0;i<5;i++)push(kit.bags[i],...bagPose(t,i))
 for(const [i,x,z,a] of [[10,-47,-142,PI],[14,-22,-139,PI],[18,-56,-160,PI],[21,-31,-165,PI],[19,-54,-152,-PI/2]])person(i,x,z,a,false,0,.12)
 for(let i=0;i<7;i++){
  const p=cycle(t*1.21+i*11,76),u=38-abs(38-p),d=p<38?1:-1
  if(i<4)person(i+8,-36+.76*d,-125-u,d===1?PI:0,true,1,.12)
  else person(i+8,-60+u,-152+.74*d,d*PI/2,true,1,.12)
 }
}
function flyCamera(e,dt){
 e.clock+=dt*e.speed
 if(e.clock>=period)return leaveOuting()
 const [x,y,z,a]=airliner(e.clock)
 const X=sin(a),Z=cos(a)
 // A seat aft of the wing faces inward toward the harbor on the westbound leg.
 if(e.seat)pos.set(x-3.8*X-1.37*Z,y+2.69,z-3.8*Z+1.37*X)
 else if(e.wing)pos.set(x-2*X+15.5*Z,y+5.6,z-2*Z-15.5*X)
 else{
  const distance=max(1,min(1.58,.89*H/W))
  pos.set(x+(-31*X+18*Z)*distance,y+2.5+11.2*distance,z+(-31*Z-18*X)*distance)
 }
 const target=PI-a+(e.seat?1.45:e.wing?1.44:.526)
 if(e.reset){
  yaw=turnGoal=target;pitch=lookGoal=e.seat?-.307:e.wing?-.2:-.273;e.reset=false
 }else turnGoal-=angleDelta(a,e.heading)
 e.heading=a
 if(e.seat){
  turnGoal=target+clamp(angleDelta(turnGoal,target),-.39,.56)
  lookGoal=clamp(lookGoal,-.56,.29)
 }
 yaw+=angleDelta(turnGoal,yaw)*(1-Math.exp(-dt*17));pitch+=(lookGoal-pitch)*(1-Math.exp(-dt*17))
}

function wharfPanel(){
 const port=ports[town],h=hallDraft,cost=hallCost(state.region.sea.halls[town],h)
 const field=(k,label,values,n=h[k])=>'<label>'+label+choose('hall-'+k,values,n)+'</label>'
 return '<small>Ferry terminal &nbsp; / &nbsp; '+money(state.cash)+'</small><h2>'+port.name+'</h2>'+
  field('roof','Canopy',plans)+field('color','Cladding',paints)+field('room','Waiting area',rooms)+
  field('bays','Length',['2 bays','3 bays','4 bays','5 bays'],h.bays-2)+field('lights','Pier lights',['Off','On'])+
  row('Boarding capacity',h.bays*15+' per sailing')+
  '<p>Drag to orbit the pier. More bays increase capacity. A lit hall with coffee attracts more passengers.</p>'+
  btn('applyHall',cost?'Rebuild terminal · '+money(cost):'Select changes','primary',!cost||cost>state.cash?'disabled':'')+
  btn('close','Discard preview','action')
}
function beginHall(){
 if(tutorial)return
 tour.stop();following=false;setMode(2)
 const port=ports[town]
 hallDraft={...state.region.sea.halls[town]}
 aim.set(port.hall,2,port.berth[1]);radius=23;azimuth=.6;tilt=.33
 panel='wharf';show()
}
function applyHall(){
 const s=state.region.sea,cost=hallCost(s.halls[town],hallDraft)
 if(!cost||!spend(cost))return
 s.halls[town]=hallDraft;hallDraft=null
 history(stopName(town)+' · '+plans[s.halls[town].roof]+' ferry terminal','project')
 metrics=survey();save();visitDock()
}
function islandPanel(){
 const p=ports[town],s=state.region.sea
 return '<small>Inside Passage &nbsp; / &nbsp; '+dateStr()+'</small><h2>'+p.name+'</h2><p>'+p.detail+'</p>'+
 row('Ferry lines',edges(town).filter(i=>s.levels[i]).length)+row('Visits',state.region.life[town].visits||1)+
 btn('passage','Inside Passage · Departures','primary')+btn('airHome','Floatplane to Port Ellis','action')+
 (town===7?btn('north-board','Longwater · Scenic sailings','primary'):'')+
 (town===6?btn('yard','Bellhaven Shipyard','action'):'')+
 btn('wharf','Design ferry terminal','action')+btn('groceries','Grocery stores & supermarkets','action')+btn('newLot','Build anywhere','action')+
 (parcels.length?btn('lots','My projects · '+parcels.length,'action'):'')+
 '<hr><small>Village walks</small>'+marks.map((m,i)=>btn('shore'+i,m.name,'action')).join('')
}
function visitDock(air=false){
 tour.stop();following=false
 if(air)return town===5?walkAt(-107,-98,1.58,.04):walkAt(-60,-44,PI/2,.05)
 const [x,z]=ports[town].berth
 walkAt(x+4,z,PI/2,.04)
}
function marineAction({op,from,to}){
 if(tutorial||currentTown()!==from||!ports[from])return
 if(op==='spruceBoat'&&town===7)return northShow('board')
 if(op==='wharf')return beginHall()
 if(op==='pier')return visitDock()
 startSailing(to,op!=='sail')
}
function startSailing(to,air){
 onRoof=false
 const i=match(town,to),s=state.region.sea
 if(away()||roadTrip||tutorial||i==null||(!air&&!s.levels[i]))return
 if(air&&!(town===5&&to>=6||to===5&&town>=6))return
 tour.stop();closePanel();dismiss();keys={};velocity.set(0,0,0)
 mode=0;following=ride=leaving=false;platform=0;landing=null;undoLot=null
 roadTrip={marine:true,air,from:town,to,fast:1,leg:0,elapsed:0,wait:air?0:nextBoat(s,i,town),duration:air?11:duration(i)/2,frame:true}
 if(air){roadTrip.depart=nowNorth(state);announceFlight(roadTrip)}
 updateNav();tone(air?589:172,.052,.76)
}
// The two legs meet out in the channel. The voyage clock, including skipped
// time, advances the ferry timetable without accelerating civic construction.
function seaStep(j,dt){
 const s=state.region.sea,p=ports[town],d=j.leg?1:-1
 let step=j.skip?j.duration+j.wait:dt*j.fast
 const waiting=min(step,j.wait)
 j.wait-=waiting;step-=waiting
 if(j.wait<.001)j.wait=0
 step=min(j.duration-j.elapsed,step);s.clock+=step+waiting;j.elapsed+=step
 const u=j.elapsed/j.duration,v=j.leg?1-u:u
 const x0=j.air?(town===5?-115:-74):p.berth[0]-22.25
 const z=j.air?(town===5?-98:-44):p.berth[1]
 const x=x0-(j.air?445:243)*v**1.55,y=p.water+tideOffset(state,town)+(j.air?72*clamp((v-.29)/.71)**1.4:.054*sin(t*1.4))
 j.pose=[x,y,z,d*PI/2]
 if(j.view){
  pos.set(x+d*(j.air?3.4:15.2),y+(j.air?3.22:9.05),z+d*(j.air?1.2:5.17))
 }else{
  const size=j.air?17:42
  pos.set(x-d*size*.89,y+size*.44,z+size)
 }
 if(j.frame){
  yaw=turnGoal=j.view?d*PI/2:Math.atan2(x-pos.x,pos.z-z)
  pitch=lookGoal=j.view?-.112:-.226;j.frame=false
 }
 yaw+=angleDelta(turnGoal,yaw)*(1-Math.exp(-dt*19))
 pitch+=(lookGoal-pitch)*(1-Math.exp(-dt*19))
 if(u>=1){if(j.leg)arrive();else crossing()}
}
function vessel(push,j){
 if(!j.pose)return
 if(j.air){
  push(actors.plane,...j.pose)
  push(actors.plane.rotors[floor(t*26)%7],...j.pose)
 }else{
  push(actors.ferry,...j.pose)
  if(abs(j.pose[0]-ports[town].berth[0])>64)push(actors.marine.wakes[floor(t*6)%4],...j.pose)
 }
}
const seaProgress=j=>round(50*(j.leg+j.elapsed/j.duration))
const seaLabel=j=>(j.air?'Island Air':'Inside Passage')+' · '+(j.wait?'Departs in '+Math.ceil(j.wait)+' s':seaProgress(j)+'%')
const viewLabel=j=>j.view?'Follow':j.air?'Wing':'Deck'
function seaHud(j){
 const pct=seaProgress(j)
 return '<div class="journey"><small>'+seaLabel(j)+'</small><span>'+stopName(j.to)+'</span><div class="distance"><div style="width:'+pct+'%"></div></div>'+
 (j.wait?btn('depart','Depart now'):btn('pace',j.fast===1?'Speed up':'Normal'))+
 btn('view',viewLabel(j))+btn('books','Read')+btn('skip','Arrive now')+'</div>'
}
function harborActors(push){
 const p=ports[town],[x,z]=p.berth,a=actors.marine
 if(!roadTrip?.marine&&!excursion){
  const b=berthTime(state.region.sea,town)
  if(b)push(actors.ferry,x-22.25-243*(b.elapsed/13)**1.55,p.water+tideOffset(state,town)+.05*sin(t*1.4),z,PI/2)
 }
 if(pos.x> -10&&pos.y<16)return
 if(whales.grounds[town]&&!viewing&&!drawing&&!roadTrip&&(!excursion||excursion.kind==='humpbacks')){
  if(!harborWatch||harborWatch.town!==town)harborWatch=watchTrip(t-t%whales.duration)
  const elapsed=t-harborWatch.start
  if(elapsed>=whales.duration)harborWatch=watchTrip(t-elapsed%whales.duration)
  const frame=excursion?.frame||whales.watchFrame(state,town,t,harborWatch.start,harborWatch.passes)
  whales.watchActors(frame,actors,push,t,pos)
 }
 for(let i=0;i<8;i++){
  const angle=t*(.24+i*.009)+i*2.97,r=12+i*1.28
  push(a.gulls[floor(t*7+i)%5],x-25+cos(angle)*r,11+sin(angle*3)+i*1.63,z+sin(angle)*r,-angle)
  push(a.buoy,x-62-floor(i/2)*48,p.water+tideOffset(state,town)+.12*sin(t*2+i),z+(i%2?1:-1)*21)
 }
 if(town<6)return
 for(let i=town===6&&state.region.industry.yard?2:0;i<4;i++)push(a.boats[i],-50-11*(i%2),p.water+tideOffset(state,town)+.083*sin(t+i),i<2?39:53,i%2?PI/2:-PI/2)
 if(!roadTrip?.air)push(actors.plane,-73,p.water+tideOffset(state,town)+.05*sin(t),-44,PI/2)
}
function islandActors(push){
 if(!viewing&&!drawing&&!roadTrip)fishing.draw(state,town,t,pos,actors,push,excursion?.kind==='fishing'?excursion:null)
 if(town===6&&state.region.industry.job){
  const worker=actors.people[22],x=-59.1,z=36.2
  walkBody(worker,true,push,x,.06,z,PI/2)
  walkLegs(worker,true,push,x,.06,z,PI/2,0,false)
 }
 const s=state.region.sea,count=5+edges(town).reduce((v,i)=>v+s.levels[i],0)
 for(let i=0;i<count;i++){
  const k=i%2?1:-1,pier=i<3
  const beat=sidewalkBeat(i,t),phase=cycle(beat.clock*1.18+i*27,pier?84:196),half=pier?42:98
  const u=half-abs(half-phase),dir=phase<half?1:-1
  const x=pier?-79+u:-38+k*.65,z=pier?k*.92:u-49
  const a=pier?dir*PI/2:dir>0?0:PI,d=hypot(pos.x-x,pos.z-z,pos.y-1)
  if(d>72||d<.69)continue
  sidewalkWalker(actors,push,i,beat,state.minute,wet>.31,d<19,x,.08,z,a,beat.clock*5.2+i)
  if(i%4===0&&beat.task!=='chat'&&d<40)pipStreet.extra(2,i,i/4,x,.08,z,a)
 }
}

// While the map pauses the clock, borrow the software rasterizer for one
// frame. Scratch meshes and labels never enter the live world's sign atlas.
function previewStation(canvas,townName,design,view,night){
 const start=ptr,previous=data,transform=[ox,oz,rot],snow=snowCover
 const {width:w,height:h}=canvas
 const image=document.createElement('canvas')
 image.width=512;image.height=64
 const ink=image.getContext('2d',{willReadFrequently:true})
 let slot=200 // live slots end at 191, raster.c reserves 512
 function previewSign(x,y,z,width,height,text,bg,fg,serif){
  paintSign(ink,512,64,text,bg,fg,serif)
  const address=allocate(512*64*4)
  new Uint8Array(mem,address,512*64*4).set(ink.getImageData(0,0,512,64).data)
  r.texture(slot,address,512,64,0)
  wall(x,y,z,width,height,white,9,slot++)
 }
 try{
  data=[];ox=oz=rot=0;snowCover=false
  stationModel({box,flat,quad,tri,ball,facade,tree,concrete,paving,steel,wall,sign:previewSign,block:()=>{},rail:true},townName,design)
  const address=allocate(data.length*4)
  new Float32Array(mem,address,data.length).set(data)
  // Eye, look-at and focal length for each view. Offset the model beyond
  // the live district's shadow map so its buildings don't shade the preview.
  const [x,y,z,u,v,b,scale]=[
   [11,17,38,-14,6.4,14,.78],[-13.65,9.4,25,-16.9,9.47,17,.57],
   [3,1.66,24,-8,3.7,17,.62],[-12,13.8,39,-15.5,11.4,25,.94]
  ][view]
  const angle=Math.atan2(u-x,z-b),tilt=Math.atan2(v-y,hypot(u-x,b-z)),lens=w*scale
  r.setup(w,h,lens,x+600,y,z,sin(angle),cos(angle),sin(tilt),cos(tilt),night?.24:.95,.23,.007,0,.4)
  r.motion(1);r.begin(0,lens);r.draw(address,data.length/20,600,0,0,0,1);r.shade()
  canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(mem,r.frame(),w*h*4),w,h),0,0)
 }finally{
  ptr=start;data=previous;[ox,oz,rot]=transform;snowCover=snow;cacheKey='';r.motion(0)
 }
}
function planFor(id){
 return districtPlan(id,state,coords,context(id===-1?4:id),(p,i)=>nameText(p.customName)||(!id&&siteNames[i]))
}
function planner(id=town,petition=null){
 if(tutorial)return note('Finish practice to open the bus map.')
 if(ride)exitTrain()
 tour.stop();dismiss();closePanel();keys={};stick.onpointercancel();planning=true
 dispatch({state,id,data:demand(state,coords,id,petition),petition,name:id?dayTrips[id]:'Alderton',pos:[pos.x,pos.z],here:id===currentTown(),plan:planFor(id),
  leave(){planning=false;last=performance.now()},
  board:line=>startOuting('bus',line),
  commit(old,next){
   const price=next?max(0,busCost(next)-(old?busCost(old):0)):0
   if(!spend(price))return false
   const r=state.region
   r.lines=r.lines.filter(l=>l!==old)
   if(next)r.lines.push(next)
   metrics=survey()
   syncPeople(state,coords)
   history((dayTrips[id]||'Alderton')+' · '+routeName(next||old)+(next?' · '+stopsOf(next).length+' stops':' retired'))
   if(!save())note(saveMessages[saveStatus])
   return true
  }
 })
}
function editGrid(focus=null){
 if(tutorial||ride||roadTrip||escort||excursion||viewing||changing)return note('Finish the current journey or practice first.')
 tour.stop();dismiss();closePanel();keys={};stick.onpointercancel();planning=true
 const name=dayTrips[town]||'Alderton'
 streetPlanner({state,id:town,name,focus,plan:planFor(town),land:town?land:[],pos,
  leave(){planning=false;last=performance.now()},
  commit(edits,cost,count){
   if(!spend(cost))return false
   state.region.grid[town]=edits
   buildTravel(state,roster(state),coords)
   undoLot=null
   build();metrics=survey()
   history(name+' · '+count+' street '+(count===1?'change':'changes')+' · '+money(cost))
   if(!save())note(saveMessages[saveStatus])
   else note(name+' · Street plan built')
   return true
  }
 })
}
function bikes(id=town){
 if(tutorial)return note('Finish practice to plan bike lanes.')
 if(ride)exitTrain()
 tour.stop();dismiss();closePanel();keys={};stick.onpointercancel();planning=true
 bikePlanner({state,id,homes:demand(state,coords,id,null).homes,name:id?dayTrips[id]:'Alderton',pos:[pos.x,pos.z],here:id===currentTown(),plan:planFor(id),
  leave(){planning=false;last=performance.now()},
  commit({old,lane,add,drop,cost=0}){
   if(!spend(cost))return false
   const b=state.region.bikes
   b.lanes=b.lanes.filter(l=>l!==old)
   if(lane)b.lanes.push(lane)
   b.docks=b.docks.filter(d=>!drop.includes(d)).concat(add)
   if(cycling&&!b.docks.some(d=>d.id===town))cycling=false
   metrics=survey()
   buildTravel(state,roster(state),coords)
   const n=bikeNetwork(b,id)
   history((dayTrips[id]||'Alderton')+' · Bike network · '+n.metres+' m of lane · '+n.docks+' docks')
   if(!save())note(saveMessages[saveStatus])
   return true
  }
 })
}
// Unattended launches run on the animation clock too. Boarding starts a
// fresh trip, with the same route and sighting rules as seen from the pier.
let harborWatch=null
function watchTrip(start){
 const month=season(state).month,seed=state.day*1009+floor(start/whales.duration)
 return {start,town,passes:whales.sailing(town,month,seed)}
}
function whaleCamera(e,dt){
 const age=t-e.start
 if(age>=whales.duration)return leaveOuting()
 const frame=e.frame=whales.watchFrame(state,town,t,e.start,e.passes)
 const desired=whales.watchView(frame,town,age,e.view)
 pos.set(desired.x,desired.y,desired.z)
 if(e.reset||t>=e.lookUntil){
  turnGoal=desired.yaw;lookGoal=desired.pitch
  if(e.reset){yaw=turnGoal;pitch=lookGoal;e.reset=false}
 }
 const blend=1-Math.exp(-dt*3.4)
 yaw+=angleDelta(turnGoal,yaw)*blend;pitch+=(lookGoal-pitch)*blend
 const w=frame.whale
 if(w){
  const cue=w.breach?4.27:1
  if(w.u>=cue&&w.u-dt<cue)waterSound(w.breach?1450:770)
 }
}
function waterSound(frequency){
 if(muted||!audio)return
 const src=audio.createBufferSource(),gain=audio.createGain(),filter=audio.createBiquadFilter(),start=audio.currentTime
 filter.frequency.value=frequency;src.buffer=noiseBuffer;src.connect(filter).connect(gain).connect(master)
 gain.gain.setValueAtTime(.001,start);gain.gain.linearRampToValueAtTime(.34,start+.087);gain.gain.exponentialRampToValueAtTime(.001,start+1.87)
 src.start();src.stop(start+1.9)
}
function fishingAction(key){
 if(tutorial||away()||panel!=='fisheries')return
 if(/^jump-[0-3]$/.test(key)){
  const section=$('#fishSection'+key.at(-1))
  if(section)section.scrollIntoView({block:'start'})
  return
 }
 if(key==='river')return openPanel('hydro')
 if(/^(cast-[67]|pier-[67]|boat-[012]|cannery-6)$/.test(key)){
  if(cycling)return note('Return your bike before visiting the pier.')
  const [activity,n]=key.split('-'),i=Number(n)
  const boat=activity==='boat'?fishery.boats[i]:null
  if(boat&&!fishery.report(state).cases[i])return note('No sailing today.')
  const d=boat?boat.town:i
  if(ride)exitTrain()
  closePanel();mode=0;following=false;tour.stop();undoLot=null;hideTip()
  if(town!==d){
   town=state.location=d;arrivalTime=-200;arrivalRail=false
   pipMemory.arrive(state,town);build()
  }
  if(activity==='cannery'){walkAt(-36,21.7,PI/2,.05);save();return}
  walkAt(-60.85,47.81,-.88,-.12)
  if(activity!=='pier')startOuting('fishing',null,boat?{i}:{cast:fishery.cast(state,d)})
  save();return
 }
 const text=fishery.change(state,key)
 if(!text)return note('Insufficient municipal funds or project already built.')
 if((key==='market'&&town>=6)||(key==='smoke'&&town===6))build()
 if(!key.includes('-'))history(text,'project')
 metrics=survey();save();show();note(text)
}

function fishingCamera(e,dt){
 const age=t-e.start
 if(!e.cast&&age>=fishing.duration){
  state.fishery.sailed[e.i]++;save();leaveOuting()
  return note(fishery.boats[e.i].name+' · Catch delivered to the pier.')
 }
 if(!e.cast&&age>=24&&e.haul==null)e.haul=e.start+24
 const frame=fishing.frame(state,town,e,t)
 if(frame.dip&&!e.frame?.dip)waterSound(970)
 e.frame=frame
 const v=fishing.view(e)
 pos.set(v.x,v.y,v.z)
 if(e.reset||t>=e.lookUntil){
  turnGoal=v.yaw;lookGoal=v.pitch
  if(e.reset){yaw=v.yaw;pitch=v.pitch;e.reset=false}
 }
 const blend=1-Math.exp(-dt*5)
 yaw+=angleDelta(turnGoal,yaw)*blend;pitch+=(lookGoal-pitch)*blend
}
function startOuting(kind,line=null,fishingTrip=null){
 if(ride)exitTrain()
 closePanel();tour.stop();dismiss();following=false;mode=0;landing=null;platform=0;keys={};velocity.set(0,0,0)
 const bus=line&&localBus(line)
 excursion={kind,line,start:t,angle:bus?.angle||0}
 if(kind==='airliner'||kind==='coffee'){onRoof=false}
 else if(kind==='fishing'){
  onRoof=false;stick.onpointercancel()
  Object.assign(excursion,fishingTrip,{view:'follow',reset:true,lookUntil:0})
  f=focalLength();fishingCamera(excursion,0)
  if(fishingTrip.cast)waterSound(710)
 }
 else if(kind==='humpbacks'){
  onRoof=false;stick.onpointercancel()
  Object.assign(excursion,watchTrip(t),{view:'deck',reset:true,lookUntil:0})
  f=focalLength();whaleCamera(excursion,0)
  pipSays('We’ll idle at '+whales.grounds[town].name+'. Watch for a puff of mist, then the curve of a back.')
 }else if(kind==='bus'){
  yaw=turnGoal=PI-bus.angle;pitch=lookGoal=-.12
  pipSays('I saved you a seat on '+routeName(line)+'.')
 }else if(kind==='shuttle'){
  excursion.west=pos.x>=-164
  yaw=turnGoal=excursion.west?-.32:.32;pitch=lookGoal=-.08
  pipSays(excursion.west?'Westbank trail, here we come.':'Back to Stillwater.')
 }else if(kind==='orca'){
  yaw=turnGoal=1.58;pitch=lookGoal=.092
  pipSays('Watch the seals. Which whales worry them?',[740,1046])
 }else if(kind==='ferry'){
  yaw=turnGoal=1.33;pitch=lookGoal=-.09
  pipSays('Next stop, the Quay.')
 }else{
  yaw=turnGoal=-2.64;pitch=lookGoal=-.32
  pipSays('Next time, we can take the train.')
 }
 updateNav()
}
function leaveOuting(){
 const e=excursion
 if(!e)return
 excursion=null
 if(e.kind==='fishing'){
  if(photo)togglePhoto()
  f=focalLength()
  return walkAt(-69.8,46,-PI/2,-.16)
 }
 if(e.kind==='humpbacks'){
  if(photo)togglePhoto()
  f=focalLength();harborWatch=watchTrip(t)
  return visitDock()
 }
 if(e.kind==='coffee'){if(photo)togglePhoto();return airportVisit('coffee')}
 if(e.kind==='airliner'){
  if(photo)togglePhoto()
  const l=state.region.life[5]
  l.airOffset=-busClock()
  const completed=e.clock>=period
  if(completed)l.flights=(l.flights||0)+1
  const points=completed?awardFlight(state,{from:5,to:5},e.depart):0
  airportVisit('stand');save()
  note(completed?'EA 21 · Welcome back to Port Ellis.'+flightCredit(points):'EA 21 · Returned to gate.')
  return
 }
 if(e.line){
  const b=localBus(e.line),q=curb(e.line,b.stop,streetWidth)
  const side=q.z>47?-1:1
  const x=clamp(q.x+sin(q.angle)*side*3.8,town===4?-223:town?-118:-64,town?195:160)
  const z=clamp(q.z+cos(q.angle)*side*3.8,town?-111:-101,town?111:51)
  walkAt(x,z,Math.atan2(b.x-x,z-b.z),-.08)
 }else if(e.kind==='shuttle')walkAt(pos.x<-164?-199:-118,51.59,0,.1)
 else if(town===4)walkAt(-119,52.18,-PI/2,.062)
 else walkAt(-60,12,-1.48,.08)
}
function outingCamera(dt){
 const e=excursion,age=t-e.start
 if(e.kind==='fishing')return fishingCamera(e,dt)
 if(e.kind==='humpbacks')return whaleCamera(e,dt)
 if(e.kind==='airliner')return flyCamera(e,dt)
 if(e.kind==='coffee')pos.set(-49.21,1.31,-162.55)
 else if(e.kind==='bus'){
  const q=localBus(e.line)
  turnGoal-=angleDelta(q.angle,e.angle);e.angle=q.angle
  pos.set(q.x+sin(q.angle)*1.78,1.941,q.z+cos(q.angle)*1.78)
  if(q.stopped&&q.stop!==e.stop){
   if(e.stop!=null)tone(831,.05,.26)
   e.stop=q.stop
   if(e.request)return leaveOuting()
  }else if(!q.stopped)e.stop=-1
 }else if(e.kind==='shuttle'){
  const v=clamp((age-1.4)/11),dx=76*v*v*(3-2*v)
  pos.set(e.west?-127-dx:-203+dx,4.16,46)
  if(age>13.45)return leaveOuting()
 }else if(e.kind==='orca'){
  const a=age%15
  pos.set(-162.6,.43+tideOffset(state,town)+.052*sin(t*2.2),4.14+2.25*sin((a-3)*2*PI/15))
  if(a<4.16&&a+dt>=4.16)waterSound(1450)
 }else if(e.kind==='ferry')pos.set(-116.39,7.54,139*sin(t*.024)+17.35)
 else pos.set(-124-17*easeOut(age/25),13.7,15)
 yaw+=angleDelta(turnGoal,yaw)*(1-Math.exp(-dt*17));pitch+=(lookGoal-pitch)*(1-Math.exp(-dt*17))
}
function easeOut(v){return 1-(1-clamp(v))**2}
function clearTraffic(x,z,angle=0){
 for(let i=moving.length-1;i>=0;i--){
  const [mesh,u,,v]=moving[i]
  if(abs(u-x)>7.2||abs(v-z)>7.2)continue
  if((actors.cars.includes(mesh)||actors.pods.includes(mesh)||actors.lightsEV.includes(mesh))&&
    abs((u-x)*cos(angle)-(v-z)*sin(angle))<2.39)moving.splice(i,1)
 }
}
function cruiseActors(push){
 if(roadTrip||viewing||drawing)return
 const call=callAt(state,town)
 if(!call?.visitors)return
 if(!shoreWalks)shoreWalks=shorePlan(state,town,coords,shoreCollision(walls,blocked))
 const elapsed=town?(town===5?airClock():t)%52:trainPhase%(state.transit===2?16:state.transit?19:26)
 const train=(!town||state.region.rail[town])&&!ride&&town<6?
  {stopped:trainStop&&elapsed<9,z:trainZ,elapsed}:null
 shoreScene(shoreWalks,call,state.minute,t+coachOffset,pos,actors,push,train,clearTraffic,indoorProgress)
}
function routeActors(push){
 stopLine=null
 const fleet=actors.fleet
 for(let l of state.region.lines){
  if(l.id!==town)continue
  const b=localBus(l),kit=fleet.buses[l.slot]
  const onboard=excursion?.line===l
  // Leave a clear lane for transit vehicles among the scripted traffic.
  if(!crossesDrive(roadTrip,l.path)){
   clearTraffic(b.x,b.z,b.angle)
   push(onboard?fleet.interior:kit.bus,b.x,.088,b.z,b.angle)
   if(onboard||hypot(pos.x-b.x,pos.z-b.z,pos.y-1)<36)busLife(actors,push,b,onboard,l.slot,busClock(),wet,state.minute)
  }
  for(let s of stopsOf(l)){
   const v=curb(l,s,streetWidth),d=hypot(v.x-pos.x,v.z-pos.z)
   if(d<120)push(kit.stop,v.x,.068,v.z,v.angle)
   if(d<5.5&&(!stopLine||stopLine.d>d))stopLine={d,l}
  }
 }
}
// Painted lanes, docks and riders. Lane paint is drawn as moving parts so a
// new lane appears without rebuilding the district.
const laneOffset=dir=>town?3.55:dir==='ns'?max(2.6,streetWidth-1.05):3.95
const dockOffset=dir=>town?6.3:dir==='ns'?streetWidth+2.1:6.9
const paintCache=new WeakMap()
function lanePaint(l){
 const key=town+':'+streetWidth,hit=paintCache.get(l)
 if(hit?.key===key)return hit.tiles
 const tiles=paintSegments(l,laneOffset)
 paintCache.set(l,{key,tiles});return tiles
}
function bikeActors(push){
 nearDock=null
 const b=state.region.bikes,kit=actors.bikes,id=town
 if(roadTrip||viewing)return
 if(cycling&&id!==cycling.town)cycling=false
 if(id>=6)return
 const lanes=b.lanes.filter(l=>l.id===id)
 for(const l of lanes)for(const [x,z,a] of lanePaint(l)){
  if(curbConflict(state,town,x,z,3))continue
  const d=hypot(x-pos.x,z-pos.z)
  if(d>140)continue
  push(kit.paint,x,.036,z,a)
  if(d<60&&(round(x+z)%4===0))push(kit.symbol,x,.039,z,a)
 }
 for(const d of b.docks){
  if(d.id!==id)continue
  const q=dockPose(d,dockOffset,state.region.grid),gap=hypot(q.x-pos.x,q.z-pos.z)
  if(gap>150)continue
  push(kit.dock,q.x,0,q.z,q.angle)
  const n=docked(d,state.minute)-(cycling?.dock===d?1:0)
  for(let j=0;j<n;j++){
   const u=-2.4+j,x=q.x+sin(q.angle)*u,z=q.z+cos(q.angle)*u
   push(kit.parked,x,0,z,q.angle+PI/2)
  }
  if(gap<4.5&&pos.y<3&&(!nearDock||nearDock.gap>gap))nearDock={d,gap}
 }
 const riders=riderCount(b,id,state.minute,wet)
 for(let i=0;i<riders;i++){
  const p=riderAt(lanes[i%lanes.length],i,t,laneOffset)
  curbRider(state,town,p)
  const d=hypot(p.x-pos.x,p.z-pos.z)
  if(d>110)continue
  push(kit.riders[i%kit.riders.length],p.x,0,p.z,p.angle)
  if(d<35)for(const k of [0,1]){
   const ph=p.pedal+k*PI,side=k?1:-1
   const lx=side*.12,lz=.05+sin(ph)*.12,y=.92+cos(ph)*.12
   push(kit.legs[k],p.x+cos(p.angle)*lx+sin(p.angle)*lz,y,p.z-sin(p.angle)*lx+cos(p.angle)*lz,p.angle)
  }
 }
 if(cycling&&mode===0&&!panel){
  // Keep the bars low in the frame whichever way the rider looks.
  const a=PI-yaw,f=.78*cos(pitch)
  push(kit.bars,pos.x+sin(yaw)*f,pos.y-.36+.78*sin(pitch)*.6,pos.z-cos(yaw)*f,a)
 }
}
function workActors(push){
 if(town===4&&forkAge()>=0){
  const shuttle=excursion?.kind==='shuttle'
  westFork(actors.works,push,forkAge(),actors.train,busClock()-(state.region.life[4].opening??0),shuttle||roadTrip?.west&&roadTrip.train)
  if(shuttle){
   push(actors.cabin,pos.x,-5.18,46,-PI/2)
   drawPip(push,pos.x+.91,3.98+.039*sin(t*3),44.91,-.71)
  }
 }
 for(const o of world)if(o.construction){
  let progress=1
  if(town){
   const start=state.region.life[town].worksStart
   progress=clamp((state.seconds-start)/16)
  }else{
   const job=state.jobs.find(j=>j.i===o.site)
   if(job)progress=clamp(1-job.left/(job.duration||14))
  }
  const before=o.count
  erect(actors.works,o,push,progress,t)
  if(before!==o.count)cacheKey=''
 }
}
function outingHud(){
 const e=excursion
 if(e.kind==='fishing')return fishing.hud(e,btn)
 if(e.kind==='humpbacks')return '<div class="journey watching"><div class="watchInfo"><small>'+e.frame.phase+
  '</small><span>'+whales.grounds[town].name+'</span></div>'+
  btn('glass',e.view==='glass'?'Deck':'Binoculars')+btn('watchBoat',e.view==='follow'?'Deck':'Follow boat')+
  btn('camera','Photo')+btn('leaveOuting','Return to pier')+'</div>'
 if(e.kind==='coffee')return btn('leaveOuting','Leave the café')
 if(e.kind==='airliner')return '<div class="journey"><small id="flightProgress">EA 21 · Sound Loop</small>'+
  btn('seat',e.seat?(state.airline.wing?'Wingtip':'Follow'):e.wing?'Follow':'Window')+btn('quickFlight',e.speed===1?'Speed ×4':'Normal')+btn('leaveOuting','Return to gate')+'</div>'
 if(e.line){
  let b=localBus(e.line)
  return btn('requestStop',routeName(e.line)+' · '+(e.request?'Cancel stop request':b.stopped?'Get off here':'Request stop · '+b.remaining+' s'))+btn('leaveOuting','Return to stop')
 }
 if(e.kind==='shuttle')return btn('leaveOuting','Leave at nearest bank')
 if(e.kind==='fork'&&forkAge()>=spanSeconds)return btn('shuttle','Ride across West Fork')+btn('leaveOuting','Return to path')
 if(e.kind==='fork')return btn('leaveOuting','West Fork · '+Math.floor(100*forkAge()/spanSeconds)+'% · Return')
 return btn('leaveOuting','Return to the promenade')
}

let nearPetition=false
// People of the Sound. Following is a reversible camera change. It never
// changes the player's saved district, rents, trip choices or social outcomes.
const journal={id:0,tab:0,view:0,search:'',page:0}
let escort=null,footways=null,neighbors=[]
function peopleSave(){
 if(!save())note(saveMessages[saveStatus])
}
function journalAction(key){
 if(tutorial)return note('Leave practice to meet residents.')
 if(ride||following)return note('Return to the street to meet residents.')
 const book=state.people
 if(escort){
  if(key==='angle'){
   escort.angle=escort.angle?null:{yaw,pitch}
   return
  }
  if(key==='snap'){
   if(escort.current?.how==='private')return note('At home · Wait for the next outing.')
   if(book.photos.length>=12)return note('Album full · Remove a photo from a journal first.')
   const shot=snapshot(),cv=document.createElement('canvas')
   const ratio=min(512/shot.width,512/shot.height,1)
   cv.width=round(shot.width*ratio);cv.height=round(shot.height*ratio)
   cv.getContext('2d').drawImage(shot,0,0,cv.width,cv.height)
   const img=cv.toDataURL('image/jpeg',.74)
   if(img.length>=180000)return note('Photo too large. Try a different angle.')
   book.photos.unshift({id:escort.id,img,day:state.day,place:placeName(town)})
   if(saveStatus!=='session'&&!save()){book.photos.shift();return note('Photo not saved. '+saveMessages[saveStatus])}
   offerPhoto({img:shot.toDataURL('image/jpeg',.96),name:'Journal-'+Date.now()+'.jpg',place:placeName(town)})
   return note('Photo added to the journal.')
  }
  if(key==='skip'){
   if(!escort.current)return
   const next=escort.current.next
   if(!next){setClockMinute(escort.current.start+.01);return}
   // Like the clock panel, inspect another time without accelerating budgets.
   setClockMinute(next.t+.01)
   return
  }
  if(key==='back'||key==='stop')return endEscort(key==='back')
  return
 }
 if(panel!=='people'){
  hideTip();dismiss();closePanel();panel='people'
  Object.assign(journal,{id:0,tab:0,view:0,page:0,search:''})
 }
 const p=roster(state).get(journal.id),e=book.pages[journal.id]
 if(/^\d+$/.test(key)){
  const q=roster(state).get(+key)
  if(!q)return
  journal.id=q.id;journal.view=0
  const nearbyPerson=neighbors.some(n=>n.id===q.id)
  meet(state,q.id,nearbyPerson?placeName(town):'Pip’s directory')
  if(nearbyPerson)pipMemory.meet(state,q,town)
 }else if(key==='all'){journal.id=0;if(journal.tab===3)journal.tab=0}
 else if(key==='service'){journal.tab=3;journal.id=0}
 else if(key.startsWith('tab')){journal.tab=+key.at(-1);journal.page=0;journal.search=''}
 else if(key.startsWith('view'))journal.view=+key.at(-1)
 else if(key==='next')journal.page++
 else if(key==='prev')journal.page=max(0,journal.page-1)
 else if(key.startsWith('run')){book.service=+key.at(-1);book.hold=false}
 else if(key==='hold')book.hold=!book.hold
 else if(e&&p){
  if(key==='star'){
   e.star=!e.star
   if(e.star)pipSays('I’ll keep a page for '+p.name+'.')
  }
  if(key==='mute'){e.muted=!e.muted;e.unread=false}
  if(key==='memo'){e.memo=$('#residentNote').value.replace(/[<>]/g,'').slice(0,180);note('Journal note saved.')}
  if(/^share[0-9]+$/.test(key)){
   const f=book.photos.filter(f=>f.id===p.id)[Number(key.slice(5))]
   if(f)return sharePhoto({img:f.img,name:'Journal-'+f.day+'.jpg',place:f.place})
  }
  if(key==='remove'){
   const index=book.photos.findIndex(f=>f.id===p.id)
   if(index>=0)book.photos.splice(index,1)
  }
  if((key==='follow'||key.startsWith('time'))&&p.status==='housed'){
   if(key.startsWith('time'))setClockMinute(+key.slice(4)+.01)
   tour.stop();closePanel();keys={};velocity.set(0,0,0)
   escort={id:p.id,town,mode,platform,onRoof,where:pos.clone(),yaw,pitch}
   mode=0;platform=0;onRoof=false;landing=null
   return
  }
 }
 const keep=['memo','remove','star','mute','hold'].includes(key)||key.startsWith('run')
 if(!keep)$('#panel').scrollTop=0
 show();peopleSave()
}
function endEscort(back){
 const old=escort;escort=null
 if(!old)return
 if(photo)togglePhoto()
 if(town!==old.town){town=old.town;build()}
 mode=old.mode;platform=old.platform;onRoof=old.onRoof
 pos.copy(old.where);yaw=turnGoal=old.yaw;pitch=lookGoal=old.pitch
 keys={};velocity.set(0,0,0);updateNav()
 if(back)journalAction(String(old.id))
}
function residentPose(p,a){
 // Local services are already rendered by routeActors. Only add a coach
 // for the person the camera follows, and keep it on a drivable street.
 if(a.transitTrip){
  if(p.id!==escort?.id)return null
  const q=drivingPose(a.transitTrip,a.u,state.region.grid)
  if(q)return {...q,shuttle:true}
  a={...a,how:'walk'}
 }
 if(a.how==='drive'){
  const flow=vehicleTraffic(state,a.d),site=flow?.visits.get(a.trip.car)
  if(site!=null&&state.minute>=a.trip.start&&state.minute<a.trip.end){
   const station=a.d?state.region.plots[a.d][site]:coords[site]
   return {x:station.x,z:station.z,a:a.d?station.r*PI/2:station.angle,car:a.trip.car,walk:0}
  }
  const q=drivingPose(a.trip,a.u,state.region.grid)
  if(q)return q
 }

 if(a.seat&&!closedForWork(a.site)){
  // The worker and follow camera share this transform. Reject invalid
  // coordinates before either reaches the renderer.
  const {x,y,z,a:angle,camera}=a.seat
  if(![x,y,z,angle].every(Number.isFinite)||camera&&![camera.x,camera.z].every(Number.isFinite))return null
  return a.seat
 }
 if(!footways)footways=walkGrid(blocked,state.region.grid[town],town===0||town===4||town===5?walls:[])
 if(a.how==='bike'){
  const q=pose({...a,how:'walk'},p,footways)
  return q&&{...q,bicycle:true}
 }
 return pose(a,p,footways)
}
function orbitResident(dx,dy){
 // Capture the rendered view, including any turn already in progress.
 const angle=escort.angle??={yaw,pitch}
 angle.yaw+=dx
 angle.pitch=clamp(angle.pitch-dy,-1.32,0)
}
function lockedResidentCamera(q,focus,range){
 yaw=turnGoal=escort.angle.yaw
 pitch=lookGoal=escort.angle.pitch
 const dx=-sin(yaw)*cos(pitch),dy=-sin(pitch),dz=cos(yaw)*cos(pitch)
 // Pull in along the same sight line so a corner never rotates the view.
 if((q.desk||q.counter)&&dy>0)range=min(range,(q.y+2.85-focus)/dy)
 if(!q.boat&&!q.shuttle&&!q.train){
  // Room bounds allow a view across low furniture and upper-floor desks
  // where the ground-level walking grid would block the view.
  for(let d=.25;d<range+.25;d+=.25){
   const step=min(d,range),x=q.x+dx*step,z=q.z+dz*step
   if(q.room?inBookRoom(q.room,{x,z}):!blocked(x,z,walls,focus+dy*step))continue
   range=max(.25,d-.25)
   break
  }
 }
 pos.set(q.x+dx*range,focus+dy*range,q.z+dz*range)
}
function residentCamera(dt){
 const p=roster(state).get(escort.id),a=activity(state,p,coords)
 if(!a){endEscort(true);return}
 if(town!==a.d){town=a.d;build();escort.snap=true;note('Following '+p.name+' · '+placeName(town)+' · Stop to return')}
 const q=residentPose(p,a)
 if(!q){endEscort(true);return note('No accessible viewpoint here.')}
 const snap=escort.snap||!escort.current
 escort.current=a;escort.snap=false
 if(q.desk||q.counter){
  const view=q.camera||{x:q.x+sin(q.a+.27)*3.6,z:q.z+cos(q.a+.27)*3.6}
  const height=q.y+1.69,slope=q.desk?-.22:-.09
  if(escort.angle){
   const reach=hypot(view.x-q.x,view.z-q.z)
   return lockedResidentCamera(q,height+reach*Math.tan(slope),reach/cos(slope))
  }
  pos.set(view.x,height,view.z)
  yaw=turnGoal=Math.atan2(q.x-pos.x,pos.z-q.z)
  pitch=lookGoal=slope
  return
 }
 const distance=q.train?23:q.boat?hypot(14,40):q.shuttle?15:q.car?8:4.15
 const height=q.train?16:q.boat?11:q.shuttle?6:q.car?4:2.1,focus=q.train?9:q.boat?2:1.15
 if(escort.angle)return lockedResidentCamera(q,focus,hypot(distance,height-focus))
 let dx=14,dz=40
 if(!q.boat)for(const offset of [0,1,-1,2,-2,PI]){
  const b=q.a+offset+(q.walk?-2.65:.31)
  dx=sin(b)*distance;dz=cos(b)*distance
  if(q.train||q.shuttle||[.3,.6,1].every(k=>!blocked(q.x+dx*k,q.z+dz*k)))break
 }
 const target=new V(q.x+dx,height,q.z+dz)
 pos.lerp(target,snap||pos.distanceTo(target)>12?1:1-Math.exp(-dt*7))
 yaw=turnGoal=Math.atan2(q.x-pos.x,pos.z-q.z)
 pitch=lookGoal=Math.atan2(focus-pos.y,hypot(q.x-pos.x,q.z-pos.z))
}
function residentHud(){
 const p=roster(state).get(escort.id),a=escort.current
 if(!a)return ''
 return '<div class="journey watching"><div class="watchAngle">'+
  btn('ps-angle',escort.angle?'Auto camera':'Lock angle')+
  (escort.angle?'Angle locked':'Drag to orbit')+'</div>'+
  '<div class="watchInfo"><small><time id="watchTime"></time> · '+placeName(town)+'</small><span>'+p.name+'</span>'+a.label+'</div>'+
 btn('ps-skip',a.next?'Jump '+clock(a.next.t):'Morning')+
 (a.how!=='private'?btn('ps-snap','Photo'):'')+btn('ps-back','Journal')+btn('ps-stop','Exit')+'</div>'
}
function closedForWork(i){
 if(i==null)return false
 if(!town)return draft&&selected===i||state.jobs.some(j=>j.i===i)
 const p=parcels[i],life=state.region.life[town]
 return p&&p.x===life.worksX&&p.z===life.worksZ&&life.worksStart!=null&&state.seconds<life.worksStart+16
}
function workplaceGlass(push){
 if(roadTrip||viewing||drawing)return
 function panes(r,key,level=0){
  const pane=actors.work.panes.get(key+r.w)
  if(!pane)return // Keep the scene running if a facade has no matching glass.
  const f=point(r,0,r.d/2+.026)
  push(pane,f.x,level?4.2+3.18*(level-1):0,f.z,r.angle)
 }
 if(town===5)panes(ellisOffice,'wide')
 if(town)return
 state.lots.forEach((p,i)=>{
  if(p.style>=4||closedForWork(i))return
  const r=bookRoom(p,coords[i])
  if(office(p)||bookseller(p,0)||venueType(p,0))panes(r,'wide')
  else if(openShop(p,i))panes(r,'shop')
  if(!p.plan)for(let level=1;level<=upper(p);level++)panes(r,'floor',level)
 })
}
function peopleActors(push){
 neighbors=[]
 if(drawing||viewing||roadTrip||excursion||tutorial)return
 const all=roster(state),ids=new Set([...state.people.cast,...localRoll[town].map(p=>p.id)])
 const v=localDay(state,town,coords)
 for(const p of v.examples)ids.add(p.id)
 if(state.minute>=440&&state.minute<1030){
  for(const {place,ids:pupils} of v.classrooms){
   if(hypot(pos.x-place.x,pos.z-place.z)<50)for(const id of pupils)ids.add(id)
  }
  for(const id of v.teachers.keys())ids.add(id)
 }
 if(state.minute>=1245&&state.minute<1335&&v.live){
  for(const p of v.performers)ids.add(p.id)
  for(const id of v.audience)ids.add(id)
 }
 for(const p of town?parcels:state.lots){
  if(ids.size>=32)break
  if(p.tenants)for(const b of tenantList(p))if(b.owner)ids.add(b.owner)
 }
 // Rotate a sample of other local leases. Favorites never affect routing.
 for(const p of all.values()){
  if(ids.size>=24)break
  if(p.d===town&&p.status==='housed'&&p.id%11===floor(state.minute/60)%11)ids.add(p.id)
 }
 for(const id of Object.keys(state.people.pages))if(state.people.pages[id].star&&ids.size<40)ids.add(+id)
 // Keep the same staff in view through their shifts and breaks, even
 // when the ambient street sample changes at the top of the hour.
 const stock=town?parcels:state.lots
 const bookings=diningDay(state,town).bySite
 stock.forEach((p,i)=>{
  if(!p.tenants||closedForWork(i))return
  const c=town?p:coords[i]
  if(hypot(c.x-pos.x,c.z-pos.z)>48&&!(state.minute>=680&&state.minute<830))return
  for(const visit of bookings.get(i)||[])if(state.minute>=visit.time-14&&state.minute<visit.time+50)ids.add(visit.id)
  for(const b of tenantList(p)){
   const count=menuFor(b)?b.staff.length:office(p)||upper(p)?6:2
   for(const id of b.staff.slice(0,count))ids.add(id)
  }
 })
 // Larger firms share a finite set of public-facing desks. When
 // following a back-office employee, show them in a free camera slot.
 const focus=escort&&activity(state,all.get(escort.id),coords)?.seat
 // Reserve the followed resident's spot first when eating together.
 if(escort)ids.delete(escort.id)
 const boats=new Set(),lunchSpots=[],posts=new Set()
 for(const id of escort?[escort.id,...ids]:ids){
  const p=all.get(id),a=activity(state,p,coords)
  if(!a||a.d!==town||a.how==='private'||closedForWork(a.site))continue
  if(a.seat?.post!=null){
   const key=a.site+'-'+a.seat.post
   if(posts.has(key))continue
   posts.add(key)
  }
  if(a.seat?.desk&&id!==escort?.id&&(a.seat.reserve||
   focus?.desk&&focus.x===a.seat.x&&focus.z===a.seat.z&&focus.y===a.seat.y))continue
  const q=residentPose(p,a)
  if(!q)continue
  if(q.car)continue
  if(q.walk)q.x=curbWalker(state,town,q.x,q.z)
  if(q.bicycle){
   const kit=actors.bikes
   push(kit.riders[p.model%kit.riders.length],q.x,0,q.z,q.a)
   for(const k of [0,1]){
    const ph=t*5+k*PI,lx=(k?1:-1)*.12,lz=.05+sin(ph)*.12
    push(kit.legs[k],q.x+cos(q.a)*lx+sin(q.a)*lz,.92+cos(ph)*.12,q.z-sin(q.a)*lx+cos(q.a)*lz,q.a)
   }
   continue
  }
  if(a.facing!==undefined){
   const spot=blocked(a.to.x,a.to.z)?footways(a.to):a.to
   if(spot)Object.assign(q,{x:spot.x,z:spot.z,a:a.facing})
  }
  if(a.task==='lunch'&&!a.seat){
   const taken=(x,z)=>lunchSpots.some(v=>hypot(x-v.x,z-v.z)<1.08)
   for(let k=1;k<=16&&taken(q.x,q.z);k++){
    const x=q.x+cos(k*2.4)*1.35,z=q.z+sin(k*2.4)*1.35
    if(!blocked(x,z))Object.assign(q,{x,z})
   }
   lunchSpots.push(q)
  }
  const {x,z,a:angle}=q,dist=hypot(x-pos.x,z-pos.z)
  if(q.boat){
   if(!boats.has(x)){push(actors.ferry,x,-1.45+tideOffset(state,town),z,angle);boats.add(x)}
   continue
  }
  if(q.train){
   if(id===escort?.id)push(actors.train,x,0,z,angle)
   continue
  }
  if(q.shuttle){push(actors.fleet.buses[0].bus,x,.088,z,angle);continue}
  if(dist>82||a.seat&&dist>39)continue
  // Give a photographer a little room when a regular stops at the same marker.
  if(a.music===undefined&&!escort&&dist<3.9&&nearby(town,pos.x,pos.z)&&
    (dist<1.36||abs((x-pos.x)*cos(yaw)+(z-pos.z)*sin(yaw))<.52))continue
  const j=p.model,m=actors.regulars[p.role]||actors.people[j],close=dist<23
  neighbors.push({id,x,z,dist,y:q.y||0,desk:q.desk,room:q.room,chair:q.chair,counter:q.counter&&(p.post||q.post!=null||q.chair!=null)})
  let inside=a.seat?1:indoorProgress(x,z,q.y??.075)
  if(p.post&&!inside)for(const lot of parcels)if(lot.costco){
   const r=storeFrame(lot)
   if(r.inside(x,z))inside=hoodProgress(r.front-(x-r.x)*sin(r.a)-(z-r.z)*cos(r.a))
  }
  if(!q.walk)inside=!!inside
  if(dist<42)pipStreet.add(p,x,q.y??.075,z,angle,!!inside,a.task||a.how,!!(a.to?.steps||a.to?.upper))
  const aid=mobility(p),chair=aid===0||aid===3
  if(a.music!==undefined)push(actors.community.instruments[a.music],x,.075+(chair?-.27:0),z,angle)
  if(aid>=0&&!q.desk&&!a.seat){
   push(actors.community.aids[aid],x,.075,z,angle)
   if(chair){
    if(p.age<18){
     push(actors.residents.kids[j%4].body,x,-.03,z,angle)
     push(actors.work.chairLegs,x,.075,z,angle)
    }else working(actors,m,p,{...q,mobile:true},a.task||'travel',t,push,inside)
    continue
   }
  }
  if(a.music!==undefined){
   working(actors,m,p,q,'music',t,push,inside)
   continue
  }
  if(a.task&&p.age>=18&&(close||a.seat)){
   working(actors,m,p,q,a.task,t,push,inside)
   if(town===5&&p.post==='ellis'&&q.counter)push(actors.ellis.uniform,x,(q.y??.075)+.016*sin((t+p.id%71)*3),z,angle)
   continue
  }
  if(p.age<18)childAt(actors.residents,push,j,x,.07,z,angle,sin((q.along||0)*4),cos((q.along||0)*4)*q.walk)
  else{
   dressWalker(m,j,state.minute,wet>.32,close,push,x,.075,z,angle,inside)
   walkLegs(m,close,push,x,.075,z,angle,(q.along||0)*4,q.walk)
  }
  if(p.role===0&&a.label==='Sketching the harbor')push(actors.sketch,x,.075,z,angle)
 }
}
function residentHit(ray){
 let hit,nearest=40
 for(const q of neighbors){
  if(q.dist>=nearest)continue
  if(![.45,1,1.48].some(y=>ray.distanceToPoint(new V(q.x,q.y+y,q.z))<.34+q.dist*.013))continue
  // The panes and desks stop walkers but let a player select a worker.
  if(q.desk){
   const r=q.room,dx=pos.x-r.x,dz=pos.z-r.z
   const front=dx*sin(r.angle)+dz*cos(r.angle)
   if(front<r.d/2&&!inBookRoom(r,pos))continue
   if(front>=r.d/2){
    const side=dx*cos(r.angle)-dz*sin(r.angle)
    const along=(q.x-r.x)*sin(r.angle)+(q.z-r.z)*cos(r.angle)
    const across=(q.x-r.x)*cos(r.angle)-(q.z-r.z)*sin(r.angle)
    const u=(front-r.d/2)/(front-along),y=pos.y+u*(q.y+1.19-pos.y)
    if(abs(side+u*(across-side))>r.w/2||y<q.y+.35||y>q.y+3.1)continue
   }
   hit=q.id;nearest=q.dist;continue
  }
  let clear=true
  for(let i=.6;i<q.dist-(q.counter?2:.35);i+=.45)if(blocked(pos.x+(q.x-pos.x)*i/q.dist,pos.z+(q.z-pos.z)*i/q.dist)){clear=false;break}
  if(clear){hit=q.id;nearest=q.dist}
 }
 return hit
}

function tenantMeetings(push){
 nearPetition=false
 if(viewing||town>=6||state.minute<450||state.minute>1275)return
 const d=state.housing.areas[town]
 d.sites.forEach((r,i)=>{
  if(!r.signers||drawing?.index===i||!town&&(draft&&i===selected||state.jobs.some(j=>j.i===i)))return
  const p=town?parcels[i]:state.lots[i],c=town?p:coords[i],a=town?p.r*PI/2:c.angle
  const offset=town?p.d/2-.25:siteFront(c,p)+1.35
  const dx=town?0:1.83
  const X=c.x+sin(a)*offset+cos(a)*dx,Z=(town?c.z:siteZ(c,p))+cos(a)*offset-sin(a)*dx
  const dist=hypot(pos.x-X,pos.z-Z,pos.y-1.6)
  if(dist>38)return
  if(dist<6)nearPetition=true
  push(actors.petition,X,.07,Z,a)
  for(const k of [-1,1]){
   const j=(i*5+8+k)%32,o=actors.people[j],x=X+k*1.06*cos(a),z=Z-k*1.06*sin(a),dir=a-k*.88
   dressWalker(o,j,state.minute,wet>.31,dist<17,push,x,.07,z,dir)
   walkLegs(o,dist<17,push,x,.07,z,dir,0,0)
  }
 })
}
function marketVendors(push){
 for(const [x,z,u,v,,design] of state.region.grid[town]){
  if(!design?.[7])continue
  const ns=x===u,k=-(design[0]+design[1])/4-.88
  const a=ns?PI/2:0,X=(x+u)/2+(ns?k:0),Z=(z+v)/2+(ns?0:k)
  const dist=hypot(pos.x-X,pos.z-Z)
  if(dist>56)continue
  const id=abs(x+z)%32,model=actors.people[id]
  const angle=a+sin(t*.78+id)*.24
  dressWalker(model,id,state.minute,false,dist<22,push,X,.15,Z,angle,true)
  walkLegs(model,dist<22,push,X,.15,Z,angle,0,false)
 }
}
function storefrontActors(push){
 if(drawing||roadTrip||viewing)return
 const minute=state.minute
 const list=town?parcels:state.lots
 list.forEach((p,i)=>{
  if(!p.tenants&&!foodType(p,town))return
  const q=town?p:coords[i],z=town?p.z:siteZ(q,p)
  if(hypot(q.x-pos.x,z-pos.z)>52||!town&&(draft&&i===selected||state.jobs.some(j=>j.i===i)))return
  const a=town?p.r*PI/2:q.angle,front=town?p.d/2-.85:siteFront(q,p)
  const put=(obj,u,y,v,b=0)=>push(obj,q.x+u*cos(a)+v*sin(a),y,z+v*cos(a)-u*sin(a),a+b)
  const open=tenantList(p).filter(b=>!b.opening)
  if(minute>=510&&minute<950&&open.some(b=>b.sponsor))put(actors.stall,p.w*.24,.09,front+.96)
  if(!town&&minute>=360+i%5*25&&minute<385+i%5*25&&(foodType(p,0)||open.some(b=>sectors[b.k].input))){
   put(actors.delivery,0,.06,front+3.93,PI/2)
  }
  if(!town&&open[0]?.k===6&&minute>=340&&minute<980){
   const maker=roster(state).get(open[0].owner)
   if(!maker){
    const model=actors.people[8]
    walkBody(model,true,push,q.x-2.2*sin(a),.09,z-2.2*cos(a),a,true)
    walkLegs(model,true,push,q.x-2.2*sin(a),.09,z-2.2*cos(a),a,0,false)
   }
  }
  if(open.some(b=>b.k===2&&!menuFor(b))&&minute>=1060&&minute<1290&&wet<.3){
   for(const k of [-1,1])put(actors.seated,k*1.38,.53,front+1.12,-k*PI/2)
  }
 })
}
function socialScenes(push){
 if(roadTrip||drawing||!viewing&&pos.y>12)return
 if(viewing){
  const r=viewing.room,p=viewing.resident
  if(!p)return
  const [x,z]=r.world(-r.X+1.25,-r.Z+1.26)
  if(hypot(x-pos.x,z-pos.z)>.75)patron(actors,push,actors.regulars[p.role]||actors.people[p.model],
   {x,y:r.y,z,a:r.a+PI-.32},conversation(t,p.id%41,1,false,true),false,false)
  return
 }
 for(const v of venueRooms){
  if(closedForWork(v.id))continue
  const present=neighbors.filter(q=>q.room&&q.room.x===v.room.x&&q.room.z===v.room.z&&!q.desk)
  const staffed=present.some(q=>q.chair==null)
  const show=state.minute>=1260&&state.minute<1320&&localDay(state,town,coords)
  venueActors(v,state.minute,state.day,t,pos,actors,push,staffed,show?.live&&show.venue.i===v.id,present.map(q=>q.chair))
 }
 // These two cafés are permanent parts of the station and mill scenes.
 const airport=town===5&&state.minute>=350&&hypot(pos.x+56,pos.z+162)<26
 const mill=town===4&&state.minute>=480&&stageAt(state.region.age[4])>=2&&hypot(pos.x-60,pos.z-4)<26
 if(state.minute<1080&&(airport||mill)){
  for(const x of town===5?[-58,-54]:[54.76,65.24]){
   pair(actors,push,pos,t,round(abs(x)),side=>({x:x+side*.75,y:town===5?.11:.035,z:town===5?-162.5:3.68,a:-side*PI/2}))
  }
 }
}
function bookstoreCrowds(push){
 if(viewing||roadTrip||drawing)return
 const show=(room,id,mill=false)=>bookshopActors(room,id,t,state.minute,pos,actors,push,mill)
 if(town===7)show(spruce,7)
 if(town===4&&stageAt(state.region.age[4])>=2)show({x:60,z:0,angle:0},4,true)
 for(const {room,id,opensAt} of bookRooms){
  if(state.seconds<opensAt||!town&&(draft&&selected===id||state.jobs.some(j=>j.i===id)))continue
  show(room,id)
 }
}
function groceryActors(push){
 const list=town?parcels:state.lots
 list.forEach((p,i)=>{
  if(!foodType(p,town)||drawing?.index===i)return
  if(!town&&(draft&&selected===i||state.jobs.some(j=>j.i===i&&j.p.style<4)))return
  const c=town?p:coords[i]
  if(hypot(c.x-pos.x,c.z-pos.z)>36)return
  const {point,side,front,back,a}=storeFrame(p,town?null:c)
  const person=(index,u,v,angle,walking)=>{
   const [x,z]=point(u,v),model=actors.people[(index+i)%33]
   if(hypot(x-pos.x,z-pos.z)<.7)return
   walkBody(model,true,push,x,.11,z,a+angle,true)
   walkLegs(model,true,push,x,.11,z,a+angle,t*5+i,walking)
  }
  if(!p.costco)person(3,side*.56,front-2.11,0,false)
  const span=side*.64,q=cycle(t*.83+i,span*4+6),moving=q<2*span||q>2*span+3&&q<4*span+3
  const u=q<2*span+3?min(span,q-span):max(-span,3*span+3-q)
  person(13,u,back+1.89,moving?(q<2*span?PI/2:-PI/2):PI,moving)
 })
}
// Pick a bearing once per outing. Looking around should let you find Pip
// where you left them. Keep the full orbit inside the 3.8 m tap range.
let pipFlight
function floatPip(dt,aside=false){
 const journal=panel==='pip'||panel==='people'||panel==='naturalist'
 const called=journal||t<emotionEnd||tutorial
 const close=called||aside||platform||onRoof
 const standBack=aside&&!called
 const side=min(.44,W/H*.301)
 const reset=!pipFlight||t-pipFlight.t>.5||t<pipFlight.t||
  hypot(pos.x-pipFlight.x,pos.z-pipFlight.z)>4||abs(pos.y-pipFlight.y)>3
 if(reset)pipFlight={x:pos.x,z:pos.z,leg:0,sign:1,next:t+3.6,angle:yaw+side,r:2.16}
 const p=pipFlight
 if(close){
  p.angle=yaw+(standBack?PI/2:journal?-side:side)
  p.r=standBack?1.2:journal?1.81:2.16
  p.out=false
  p.next=t+2.6
 }else if(t>=p.next){
  const i=++p.leg*4
  p.out=!p.out
  if(p.out){
   p.sign=angleDelta(p.angle,yaw)<0?-1:1
   p.angle=yaw+p.sign*(1.32+randStable(i+1)*1.07)
   p.r=2.45+randStable(i+2)*.9
   p.next=t+4.2+randStable(i+3)*3.1
  }else{
   if(randStable(i)<.4)p.sign=-p.sign
   p.angle=yaw+p.sign*side
   p.r=1.9+randStable(i+2)*.42
   p.next=t+3.1+randStable(i+3)*2
  }
 }
 // Arc around the player on reversals. Limit lag at higher speeds so
 // Pip can keep up even on a bike.
 const stepX=pos.x-p.x,stepZ=pos.z-p.z
 const lag=min(1,dt/max(.0001,hypot(stepX,stepZ)))
 const dx=pipPos.x-p.x-stepX*lag,dz=pipPos.z-p.z-stepZ*lag
 const a=Math.atan2(dx,-dz),r=hypot(dx,dz)
 const k=1-Math.exp(-dt*(close?7:2.6))
 const limit=dt*(close?4.8:1.45)
 const drift=p.out?.066*sin(t*.94):0
 const turn=clamp(angleDelta(p.angle+drift,a)*k,-limit,limit)
 const angle=reset?p.angle:a+turn
 const range=reset?p.r:clamp(r+(p.r-r)*k,1.2,3.4)
 const lift=expression()==='pleased'?.022*sin(t*6):0
 let y=pos.y-.27+.054*sin(t*2.59)+lift+(close&&!standBack?sin(pitch)*p.r:0)
 y=max(y,platform?8.47:.68+(away()?floorNorth(state.north,pos.x,pos.z):shoreFloor(state,town,pos.x,pos.z)??0))
 if(!away()&&town===5&&inHotel(5,pos.x,pos.z))y=max(1.3,y)
 pipPos.y=reset?y:pipPos.y+(y-pipPos.y)*k
 let x=pos.x+sin(angle)*range,z=pos.z-cos(angle)*range
 if(!platform&&!onRoof&&blocked(x,z,walls,pipPos.y-.25)){
  // Hold by the obstacle, then try the other side. On arrival or if the
  // player has walked on, shorten the offset to the nearest clear spot.
  if(p.out){p.out=false;p.angle=yaw-p.sign*side;p.r=2;p.next=t+3}
  const distance=hypot(pipPos.x-pos.x,pipPos.z-pos.z)
  if(!reset&&!called&&distance>=1.2&&distance<=3.4&&!blocked(pipPos.x,pipPos.z,walls,pipPos.y-.25)){
   x=pipPos.x;z=pipPos.z
  }else{
   // In a narrow passage, prefer a free side to hovering in the camera.
   const bearing=called?p.angle:angle
   let found=false
   for(const offset of [0,PI/2,-PI/2,PI,PI/4,-PI/4,3*PI/4,-3*PI/4]){
    x=pos.x+sin(bearing+offset)*1.2;z=pos.z-cos(bearing+offset)*1.2
    if(!blocked(x,z,walls,pipPos.y-.25)){found=true;break}
   }
   if(!found){pipFlight=null;pipPos.copy(pos);pipPos.y+=6;return false}
  }
 }
 pipPos.x=x;pipPos.z=z
 p.x=pos.x;p.z=pos.z;p.y=pos.y;p.t=t
 return true
}
function moveActors(dt){
 moving=[]
 pipStreet.begin(state,town)
 let push=(o,x,y,z,a=0,id)=>moving.push(id?[o,x,y,z,a,id]:[o,x,y,z,a])
 if(away()){
  let watch
  if(!state.north.trip&&season(state).month===12){
   for(const [u,v,a] of holidayLights){
    const dist=hypot(pos.x-u,pos.z-v)
    if(dist<45)push(actors.lantern.lantern,u,2.18,v,a)
    if(dist<5&&t%9<5&&Math.abs(pos.y-1.67)<1)watch=[u,v,a]
   }
  }
  actorsNorth({pos,push,t,actors,blocked,minute:state.minute,day:state.day,weather:state.weather,wet},state)
  if(!mode&&!state.north.trip&&!photo){
   if(watch){
    const [u,v,a]=watch
    drawPip(push,u,1.54+.12*sin(t*2.4),v+cos(a)*.6,a+PI,true,true)
   }else if(floatPip(dt)){
    const {x,y,z}=pipPos
    drawPip(push,x,y,z,Math.atan2(pos.x-x,pos.z-z),true)
   }
  }
  return
 }
 if(roadTrip?.scenery&&pos.z>260){journeyActors(push);return}
 let {train,ferry,people}=actors
 if(viewing?.lobby)return
 if(viewing?.garage){
  const room=viewing.room
  for(const {car,x,z} of room.cars)drawCar(push,car,x,room.y,z,room.a)
  if(room.enclosed)return
 }
 if(!roadTrip&&town<6){
  parkedCars(push)
  if(!viewing&&state.minute>=480&&state.minute<1200)marketVendors(push)
 }
 if(!viewing&&town===7&&state.lantern.restored&&state.minute>=480&&state.minute<1140)lanternScene.child(actors,push,t,pos.x,pos.z)
 if(!photo&&viewing?.room.home&&state.lantern.shelf==='wood'&&state.lantern.home===viewing.room.home.seed&&t%12<5){
  const r=viewing.room,[x,z]=r.world(.87,r.Z-1.02)
  if(hypot(x-pos.x,z-pos.z)>.73)drawPip(push,x,r.y+1.33+.05*sin(t*2),z,r.a-.81,false,true)
 }
 if(!photo&&excursion?.kind==='fishing'&&!excursion.cast){
  const p=excursion.frame
  drawPip(push,p.x+4.9*sin(p.a),p.y+2+.05*sin(t*3),p.z+4.9*cos(p.a),p.a)
 }
 if(viewing)viewing.catParts=showCat(viewing.room,actors.cats,t,push,pos)
 if(drawing&&!drawing.list&&sample)push(sample,drawing.p.x,0,drawing.p.z,drawing.p.r*PI/2)
 if(repairPreview&&(t-repairPreview.at>=repairDuration||repairPreview.town!==town||repairPreview.state!==state))repairPreview=null
 const repairs=roadTrip||viewing||drawing||tutorial?[]:scheduledRepairs(state,town,streetWidth,t,repairPreview)
 if(repairs.length)drawRepairs(repairs,pos,actors.repairs,push)
 if(!roadTrip&&!viewing&&!drawing)pipWorks.draw(state,town,t,pos,actors,push,tutorial?null:tone)
 if(!roadTrip&&!viewing&&!drawing)streetMoment(state,town,t,pos,actors,push,dressWalker,walkLegs)
 if(ports[town])harborActors(push)
 if(town===4||town===6)industryMotion(town,state.region.industry,actors,push,state.seconds)
 if(town>=6)islandActors(push)
 else if(town)townActors(push)
 else{
 let each=state.transit==2?16:state.transit?19:26
 if(skyways.length)bridges.walkers(skyways,t,(i,x,y,z,a)=>{
  const p=actors.people[i]
  dressWalker(p,i,state.minute,false,true,push,x,y,z,a,true)
  walkLegs(p,true,push,x,y,z,a,t*5.1+i,true)
 })
 trainPhase=cycle(trainTime,each*2);trainDir=trainPhase<each?1:-1
 let phase=trainPhase%each
 trainStop=phase<9
 let u=clamp((phase-9)/(each-9));trainZ=(trainDir>0?-65:12)+trainDir*(u*u*(3-2*u))*77
 if(escort?.current?.how!=='train'&&(!roadTrip||roadTrip.marine||roadTrip.train===false))push(ride?actors.cabin:train,-11,0,trainZ,trainDir<0?PI:0)
 if(excursion&&!excursion.line&&excursion.kind!=='humpbacks')push(ferry,-121,-1.45+tideOffset(state,town),excursion?.kind==='orca'?-92+16*sin(t*.13):139*sin(t*.024),0)
 const watching=excursion?.kind==='orca'
 seaLife(actors.ocean,(o,x,y,z,a)=>push(o,x,y+tideOffset(state,town),z,a),watching?t-excursion.start:encounters.watchClock(state,t),watching)
 let signal=cycle(t,17),red=signal<5,amber=signal>=15
 for(let z of [-100,-50,0,50])for(let k of [-1,1])push(actors.signals[red?0:amber?2:1],k*(streetWidth+.55),3.74+(red?.39:amber?0:-.39),z+k*5.37+.227)
 for(let j of state.jobs){
 let c=coords[j.i]
 for(let k of [-1,1])push(actors.drone,c.x+sin(c.angle)*10.25,3.9+2.1*cos(t*1.45+k)+correction(t,k+1),siteZ(c,j.p)+sin(t*.84)*6.9*k,t*1.45)
 }
 let carCount=roadTrip&&!roadTrip.marine&&!roadTrip.train?0:clamp(round(metrics.driving*.22),4,22)
 const drivers=vehicleTraffic(state,0).ambient
 for(let i=0;i<min(carCount,drivers.length);i++){
 let k=i%2?1:-1,lane=floor(i/2),self=drivers[i].owner===null
 let x=k<0?2.34:-2.34,pace=clamp((signal-5-(self?0:.42))/(self?12:11.58))
 let z=cycle((floor(t/17)*50+pace*50-11.7)*k+(lane%6-2)*50-floor(lane/6)*k*6.3+122,300)-122
 let a=k<0?PI:0
 drawCar(push,drivers[i],x,.025,z,a)
 }
 people.forEach((p,i)=>{
 if(light<.25&&i>10)return
 const beat=i>=7&&(i<23||i>=26)?sidewalkBeat(i,t):null
 let k=i%2?1:-1,x=(i%3?1:-1)*(streetWidth+1.7+randStable(i)*1.57),z=cycle((beat?.clock??t)*k*1.19+i*13,134)-89,a=k<0?PI:0,walk=1
 if(i<4){x=i<2?7.05:-8.12;z=(i%2?6.8:-7.9);a=i<2?-PI/2:PI/2;walk=0}
 if(i>=4&&i<=6){let way=floor(t/17)%2?1:-1;x=way*(clamp((signal-.22*(i-4))/5.7)*14-7);z=-6.8+(i-5)*.64;a=way*PI/2;walk=signal>.22*(i-4)&&signal<5.7+.22*(i-4)?1:0}
 if(i>=26){x=-61+randStable(i)*3}
 if(i>=23&&i<26){x=-15;z=i*2-38;walk=0}
 if(walk)x=curbWalker(state,0,x,z)
 let distance=hypot(pos.x-x,pos.z-z)
 if(distance>86)return
 if(mode===0&&pos.y<3&&distance<1.7){
 let away=clamp((1.7-distance)/.96)
 x+=away*(x>=pos.x?1:-1)*.8
 }
 const close=hypot(distance,pos.y-1)<=max(17,f*.048)
 let y=i>=23&&i<26?7.78:.04
 if(beat){
  const phase=beat.clock*5.9+i
  if(beat.task!=='chat'||!together(actors,push,i,beat,wet>.32,close,x,y,z,a,phase,sunsetLight()))
   sidewalkWalker(actors,push,i,beat,state.minute,wet>.32,close,x,y,z,a,phase)
 }
 else{
  dressWalker(p,i,state.minute,wet>.32&&y<1,close,push,x,y+abs(sin(t*5+i))*.037*walk,z,a)
  walkLegs(p,close,push,x,y,z,a,t*5.9+i,walk)
 }
 if(distance<52&&[0,1,3,8,11,17,21,23,25,27,30].includes(i))pipStreet.extra(3,i,({23:3,25:2,27:0,30:1})[i]??i,x,y,z,a)
 })
 }
 if(town<6&&!roadTrip&&pos.y<54)streetLife({id:town,width:streetWidth,t,minute:state.minute,pos,wet,kit:actors.residents,people,push})
 peopleActors(push);routeActors(push);cruiseActors(push);bikeActors(push);workActors(push);tenantMeetings(push);groceryActors(push);storefrontActors(push);bookstoreCrowds(push);socialScenes(push)
 if(!viewing&&!roadTrip&&!drawing&&!tutorial&&!excursion&&!ride){
  pipStreet.draw({s:state,d:town,t,dt,wet,pos,coords,parcels,neighbors,blocked,tone,moving,streetWidth,
   clearance:(x,z,y)=>blocked(x,z,walls,y),floor:(x,z)=>shoreFloor(state,town,x,z),
   wind:state.weather===3?.94:state.weather===4?.66:wet*.55,snow:state.weather===4},actors,push)
 }
 journeyActors(push)
 if(!viewing&&!roadTrip&&!drawing)nature.draw(natureModels,{s:state,d:town,pos,t,push,actors,mode,neighbors,excursion,people,crouched,jayCall})
 if(!escort&&!viewing&&mode==0&&!ride&&!photo&&!landing&&!roadTrip&&!excursion){
  const concert=state.minute>=1260&&state.minute<1320&&localDay(state,town,coords)
  const listening=concert?.live&&hypot(pos.x-concert.venue.x,pos.z-concert.venue.z)<10
  const aside=pipStreet.observing()||pipWorks.near(town,pos)||listening||crouched||
   repairs.some(j=>j.time>=0&&hypot(j.x-pos.x,j.z-pos.z)<4)||rainLife.focus(state,town,pos,t)
  if(floatPip(dt,aside)){
   const focus=encounters.watchFocus(state,town,pos,t)||pos
   const facing=Math.atan2(focus.x-pipPos.x,focus.z-pipPos.z)
   drawPip(push,pipPos.x,pipPos.y,pipPos.z,facing,true)
  }
  if(state.firstMachine?.enabled&&machine.met(state.firstMachine))machine.draw(actors.wider,state,town,pos,t,push)
  if(state.longwater?.chance?.dog==='home'&&!platform){
   const a=yaw-min(.51,W/H*.38)
   const aim=pos.clone().add(new V(sin(a)*2.35,0,-cos(a)*2.35))
   if(birchPos.distanceTo(aim)>5)birchPos.copy(aim)
   const walk=hypot(aim.x-birchPos.x,aim.z-birchPos.z)>.21
   birchPos.lerp(aim,1-Math.exp(-dt*4))
   const {x,z}=birchPos
   if(!blocked(x,z))push(actors.birch[walk?floor(t*9)%4:4],x,shoreFloor(state,town,x,z)??0,z,walk?Math.atan2(aim.x-x,aim.z-z):Math.atan2(pos.x-x,pos.z-z))
  }
 }
 if(excursion?.kind==='coffee')drawPip(push,-50.78,1.31+.045*sin(t*2.6),-162.69,1.49)
 if(ride&&!town&&!roadTrip&&!photo)trainCompanions(actors,push,t,-11,trainZ,trainDir<0?PI:0,false)
 if(ride&&!town)drawPip(push,-10.24,9.12+.044*sin(t*3),trainZ+2.5,-2.57)
 workplaceGlass(push)
 if(ride){pos.set(-11,9.33,trainZ+1.3);pitch=clamp(pitch,-.75,.68)}
}
function randStable(i){return cycle(sin(i*38.2)*982,1)}
// Widen portrait interiors to show the furnishings beside the aisle.
function focalLength(){
 if(excursion?.view==='glass')return min(W*1.85,H*2.17)
 if((excursion?.kind==='humpbacks'||excursion?.kind==='fishing')&&W<H)return H*.56
 return max(H*(viewing&&W<H?.56:.785),W*.428)
}
function resize(){
 let ratio=min(1920/innerWidth,1200/innerHeight,Math.sqrt(pixelBudget()/innerWidth/innerHeight))
 W=canvas.width=max(8,round(innerWidth*ratio/8)*8);H=canvas.height=max(8,round(innerHeight*ratio/8)*8);f=focalLength()
 frameImage=new ImageData(new Uint8ClampedArray(mem,r.frame(),W*H*4),W,H)
}
function project(x,y,z){
 let a=x-pos.x,b=y-pos.y,c=z-pos.z,u=a*cos(yaw)+c*sin(yaw),v=a*sin(yaw)-c*cos(yaw),d=v*cos(pitch)+b*sin(pitch)
 return [W*.5+f*u/d,H*.5-f*(b*cos(pitch)-v*sin(pitch))/d,d]
}
// Public walks with an open skyline. The train keeps its own camera position.
const lookouts={
 0:{name:'West Promenade pier',x:-99.85,z:publicPiers[1]},
 2:{name:'East Field berry rows',x:68,z:-28},3:byWalk.supper,4:byWalk.iceprint,
 5:{name:'South Pier',x:-118,z:53},6:byWalk.lift,7:byWalk.light
}
const nightSky=()=>auroraStrength(state.day,state.minute,state.weather,season(state).month)
const sunsetLight=()=>town===0&&!away()?eveningGlow(state.minute,state.weather):0
let plainSky=null,skyTime=-1,paintedGlow=0
function updateSoftwareSky(strength){
 const glow=Math.round(sunsetLight()*48)/48
 if(!strength&&(!plainSky&&!glow||glow&&glow===paintedGlow))return
 // Limit repaints to four per second, including when standing still.
 if(strength&&t-skyTime<.25)return
 const pixels=new Uint8ClampedArray(mem,textures[0][0],2048*348*4)
 if(!plainSky)plainSky=pixels.slice()
 else pixels.set(plainSky)
 paintAurora(pixels,strength,t)
 if(glow)paintEvening(pixels,glow)
 paintedGlow=glow
 if(!strength&&!glow)plainSky=null
 skyTime=strength?t:-1
 cacheKey=''
}
function snapshot(){
 if(!gpu)return canvas
 // Snapshot requests may arrive between animation frames after buffer discard.
 selectVisible(false)
 gpu.draw(ctx,W,H,f,pos,yaw,pitch,light,wet,t,visibleActors,visibleWorld,reflectedWorld,reflectedActors,true,mirrorHeight(),nightSky(),spruceRoute(routesNorth[state.north.trip?.id])?state.minute:-1,sunsetLight())
 const shot=document.createElement('canvas');shot.width=W;shot.height=H
 const c=shot.getContext('2d');c.drawImage(gpu.surface,0,0);c.drawImage(canvas,0,0)
 return shot
}
function render(){
 const quick=!gpu&&reduced,lightMirror=phoneMode&&!photo&&t-lastActive<.22
 selectVisible(quick,lightMirror)
 if(gpu)try{gpu.draw(ctx,W,H,f,pos,yaw,pitch,light,wet,t,visibleActors,visibleWorld,reflectedWorld,reflectedActors,false,mirrorHeight(),nightSky(),spruceRoute(routesNorth[state.north.trip?.id])?state.minute:-1,sunsetLight(),lightMirror)}catch(e){console.warn(e);gpu?.surface.remove();gpu=null;cacheKey='' }
 if(!gpu){
 updateSoftwareSky(nightSky())
 let key=[W,H,f,revision,round(pos.x*300),round(pos.y*300),round(pos.z*300),round(yaw*1500),round(pitch*1500),round(light*55),wet,round(tideOffset(state,town)*100)].join('-')
 let cached=!quick&&key===cacheKey&&t-cacheTime<6
 
 r.setup(W,H,f,pos.x,pos.y,pos.z,sin(yaw),cos(yaw),sin(pitch),cos(pitch),light,wet,(.0031+.0039*wet)/(1+pos.y*.008),t,1-wet)
 if(!cached){
 cacheKey=quick?"":key;cacheTime=t;r.motion(quick?1:0)
 for(let j=quick?0:1;j>=0;j--){
 r.begin(j,f)
 for(let o of j?reflectedWorld:visibleWorld)drawObj(o,0,o.tidal?tideOffset(state,town):0,0,0)
 r.shade()
 }
 if(!quick){r.finish();r.remember()}
 }else r.restore(f)
 for(let a of visibleActors)drawObj(...a)
 r.actors();ctx.putImageData(frameImage,0,0)
 }
 ctx.globalCompositeOperation='lighter'
 for(let l of lights){
 let [x,y,d]=project(...l)
 if(d<1||x<0||x>=W||y<0||y>=H||(!gpu&&r.sample(x,y)>1/(d-.6))||gpu&&d>26)continue
 let radius=min(165,f*1.56/d),g=ctx.createRadialGradient(x,y,0,x,y,radius)
 g.addColorStop(0,'#ffbd6c80');g.addColorStop(.18,'#ff964527');g.addColorStop(1,'#ffab5d00')
 fill(ctx,g,x-radius,y-radius,radius*2,radius*2)
 }
 let indoors=roadTrip&&!roadTrip.boarding||escort?.current?.seat||indoorProgress(pos.x,pos.z,pos.y)>0||
  town&&state.region.life[town]?.dry&&sheltered(pos.x,pos.z)&&pos.y<3.18
 if(platform&&town>=2&&town<=5&&abs(pos.z-12)<=halfSpan(state.region.stations[town]||standard))indoors=true
 if(!town&&platform>=1000&&skyways.find(s=>s.index===platform-1000)?.style<2)indoors=true
 if((viewing&&!viewing.room.roof)||insideStore()||town===5&&(covered(pos)||excursion?.kind==='airliner'&&excursion.seat))indoors=true
 if(roadTrip?.walk)indoors=false
 if(away())indoors=insideNorth(state.north,pos.x,pos.z)
 const stride=phoneMode&&!photo?(phoneSettings.performance==='saver'?3:2):1
 if(state.weather===4&&!ride&&!indoors&&!excursion?.line&&excursion?.kind!=='shuttle'){
 const n=Math.min(530,105+W*H/2600)
 for(let layer=0;layer<3;layer++){
 ctx.fillStyle=['#c7deff60','#ddeeff89','#eaf7ffad'][layer];ctx.beginPath()
 for(let j=layer;j<n;j+=layer===2?3:3*stride){
 const q=randStable(j+913),d=layer+q
 const x=cycle(randStable(j)+t*(.012+d*.006)+.011*sin(t*.86+j)-yaw*.51,1)*W
 const y=cycle(randStable(j+783)+t*(.062+d*.054)+pitch*.54,1)*H
 const size=max(.54,H*(.00063+.00089*d))
 ctx.moveTo(x+size,y);ctx.arc(x,y,size,0,2*PI)
 }
 ctx.fill()
 }
 }else if(wet>.1&&!ride&&!indoors&&!excursion?.line&&excursion?.kind!=='shuttle'){
 ctx.lineWidth=max(.65,W/1650);ctx.strokeStyle='#b9d5eb3b';ctx.beginPath()
 for(let j=0;j<(platform?173:640)*wet;j++){
 // Cull only short, distant streaks by stable ID so the rain never flickers.
 const depth=randStable(j+366)
 if(depth<.7&&j%stride)continue
 let x=cycle(randStable(j)+t*.047-yaw*.51,1)*W,y=cycle(randStable(j+783)+t*(.67+randStable(j+7)*.6)+pitch*.5,1)*H
 let len=H*(.004+depth**3*.026)
 ctx.moveTo(x,y);ctx.lineTo(x-len*.127,y+len)
 }
 ctx.stroke()
 }
 ctx.globalCompositeOperation='source-over'
 if(excursion?.cast)fishing.rod(ctx,project,W,H,excursion)
 if(excursion?.kind==='humpbacks')whales.blow(ctx,project,f,excursion.frame)
 if(excursion?.kind==='orca')spray(ctx,(x,y,z)=>project(x,y+tideOffset(state,town),z),f,(t-excursion.start)%15)
 if(drawing&&!photo&&!viewing)surveyOutline()
 if(viewing?.room.cat?.petAt!=null&&viewing.catParts)
  drawPetHeart(ctx,project,H,viewing.catParts.at(-1),t-viewing.room.cat.petAt)
}
let quality=0,photo=false
loadText(town?dayTrips[town]:'Alderton Quay','Lighting streets',84);await painted()
build()
loadText(town?dayTrips[town]:'Alderton Quay','Opening the district',100);await painted()

// Civic ledger and design history
const roadMoney=n=>!Number.isInteger(n)&&n<1000?'$'+round(n*1000).toLocaleString('en-US'):money(n)
const money=n=>n>=1000?'$'+(n/1000).toFixed(2)+'M':'$'+round(n)+'k'
const sum=(list,f)=>list.reduce((n,p,i)=>n+Number(f(p,i)),0)
// Only the design forecast opts into the uncommitted street width.
function survey(list=state.lots,roadWidth=state.street,plan=travelPlan(state),plots=null){
 const city=plots?{...state,region:{...state.region,plots}}:state
 return projectSurvey(city,list,roadWidth,plan,populations(state))
}
function projectSurvey(state,list,roadWidth,plan,residentsByTown){
 let rated=0,beauty=0,homes=0,walk=0,culture=0,charm=0,publicSpace=0,commerce=0
 list.forEach((p,i)=>{
 if(i>=24&&p.style===6&&!p.newWork&&!lotUse(p))return
 rated++
 const {x,z}=coords[i],near=list.filter((q,j)=>(j<24||q.style!==6||q.newWork)&&j!=i&&hypot(x-coords[j].x,z-coords[j].z)<25),n=max(1,near.length)
 let high=p.style<4,park=p.style===4||p.style===5,idle=p.style===6
 let fit=sum(near,v=>v.style>=4||!high?8:max(-9,12-abs(v.h-p.h)*1.76))/n
 let mix=sum(near,v=>v.mat==p.mat&&v.style!=p.style?9:v.style==p.style?1:5)/n
 let width=p.w/(p.plan?N:p.bays)
 let design=(idle?5:high?39:44)+fit+mix+(high?max(-8,9-abs(width-3)*5):0)+min(13,p.trees*3.6)+p.light*6+p.art*4+p.roof*4+p.fountain*3+p.cover*4
 beauty+=design
 homes+=capacity(p,0)
 walk+=(park?73:idle?17:57)+min(12,p.trees*3)+p.light*5+p.cover*12+p.set*2
 const shop=high?storefront(p):null
 culture+=29+(shop===3?26:0)+p.art*36+p.protected*26+p.fountain*9+park*16+min(p.age*.12,18)
 charm+=25+mix*3+(p.style<2?13:0)+(shop===6?10:0)+(p.protected?24:0)+p.value+min(p.age*.24,11)+park*13
 publicSpace+=park?1:0;commerce+=frontage(p,0)?(p.cover?1.28:1)+p.light*.16+(shop===6?.2:0):park?.68:0
 })
 let avg=n=>clamp(round(n/rated),0,100)
 const fleet=fleetStats(state.region),net=network(state.region),driving=carShare(state,net,roadWidth,list)
 const roadAccess=state.region.plots.map((_,id)=>roadImpact(state.region,id,list)),access=roadAccess[0]
 const tenants=totals(state,0),areas=state.housing.areas
 const looking=state.housing.queue.length,petitions=sum(areas,d=>sum(d.sites,r=>r.signers?1:0))
 let population=residentsByTown[0],transit=clamp(64+fleet.access+state.transit*14+net.links*2+coverage(state.region.lines)+bikeAccess(state.region.bikes),0,100)
 beauty=avg(beauty);walk=clamp(avg(walk)+(5-roadWidth)*7+(1-state.region.roads)*6-3*access.open-access.lifts+parkingEffects(state.region,0).walk,0,100);culture=avg(culture);charm=max(0,avg(charm)-characterLoss(state,list))
 const housing=market(state.region,homes,beauty,net)
 let rent=clamp(round((housing.lease-1190)/16),0,100)
 const search=plan?.towns[0]?.search||0
 let jam=max(0,Math.min(12,Math.floor(search/10))+driving-48-5*state.region.auto-7*(roadWidth-5)-4*access.open+3*access.works)
 const districts=[0,2,3,4,5,6,7].map(id=>foodReport(state,coords,id,id?state.region.plots[id]:list))
 const railPenalty=sum(state.region.railWork,(_,id)=>disruption(state.region,id))
 let lostTax=0
 const shopsTax=sum(districts,(d,k)=>{
  const id=k?k+1:0
  const local=trade(id?state.region.plots[id]:list,coords,id,d.points,state.region)
  lostTax+=local.lostTax
  return local.income
 })
 const foodIncome=sum(districts,d=>d.income)
 const foodBonus=round(6*sum(districts,d=>d.served)/max(1,sum(districts,d=>d.homes)))
 let joy=clamp(round(foodBonus-access.works*2+(walk+beauty+culture+transit+charm)*.2+(52-rent)*.26-railPenalty-state.jobs.length*3-state.scandal-jam*.25-min(12,tenants.strained*.13+looking*.27+petitions*.5)),0,100)
 let occupied=sum(areas,d=>sum(d.sites,r=>r.leases.length))
 const local=sum(districts,(_,i)=>localBalance(state,i?i+1:0)),power=powerReport(state,true,list).net
 // Preserve the original settlement order. Round only once, across all towns.
 const factors={
  housing:(occupied-540)*.029-min(10,looking*.2),towns:sum(state.region.plots,items=>townStats(items).income),
  population:population*.007,frontages:commerce*.8,buses:-2*state.region.lines.length,bikes:-bikeUpkeep(state.region.bikes),
  culture:(culture+beauty)*.15,satisfaction:joy*.14,crews:-state.fleet*2,
  links:net.links*2,projects:net.projects,roads:state.region.roads*2,traffic:-jam*.19
 }
 const civic=round(Object.values(factors).reduce((n,v)=>n+v,0))
 const landTax=landReceipts(state,coords,list)
 const operations=shopsTax+local+foodIncome+power+civic+landTax
 const budget=dailyBudget(state,list,operations,fleet,plan?.parking)
 Object.assign(budget,{landTax,shopsTax,foodIncome,local,power,civic,factors,fares:fleet.net+fleet.upkeep})
 return {budget,roadAccess,railPenalty,lostTax,populations:residentsByTown,vacancies:areas.map((_,i)=>i?totals(state,i).vacant:tenants.vacant),population,beauty,walk,culture,charm,transit,joy,rent,income:budget.income,driving,homes,housing,jam}

}
let metrics=survey(),panel='',page=0,proposed=null,stamp=0,noticeUntil=0,actTime=0,previous=state.previous||null,photoURL='',message=$('#message')
const available=()=>state.fleet-sum(state.jobs,j=>j.bot)
const note=(s)=>{if(skipping)return;message.textContent=s;noticeUntil=t+5}
const history=(s,kind)=>{
 state.log.unshift({s,when:dateStr()});state.log.length=min(state.log.length,65)
 recordMoment(state,s,kind)
}
const dateStr=()=>civicDate(state.day)
const briefs=[
 ['Alderton Quay','Welcome, Chief Architect. I took the train home last night. No one lingered outside Alderton Quay. Give them a reason to stay.','Improve a site near the station with a public space, trees, art, water or shelter.',280,()=>[0,1,2,3,6,7,8,9,10].some(i=>{let p=state.lots[i];return p.newWork&&p.style!=6&&(p.art||p.fountain||p.cover||p.trees>=3||p.style===4||p.style===5)})],
 ['A long way home','The harbor is fifty steps from the tracks. How is it that the rain always finds my collar on the way?','Add two covered frontages west of the tracks, or narrow the roadway and increase rail service.',410,()=>sum(state.lots,(p,i)=>coords[i].x<0&&p.cover&&p.style<4)>=2||state.street<5&&state.transit>0],
 ['An old address','My first flat was above a grocer. The shop has moved three times. I still give directions by it.','Protect two buildings and reach 50 neighborhood character.',470,()=>sum(state.lots,p=>p.protected)>=2&&metrics.charm>=50],
 ['Room for Sunday','Find me somewhere I can hear water and a quartet at the same time.','Create a park or plaza with a fountain, art and at least three trees.',560,()=>state.lots.some(p=>[4,5].includes(p.style)&&p.art&&p.trees>=3&&p.fountain)],
 ['The view from the train','There is a certain hour when every window on the hill catches the last light. Take care of the whole street.','Reach 76 beauty, 73 walkability and 65 resident satisfaction.',750,()=>metrics.beauty>=76&&metrics.walk>=73&&metrics.joy>=65]]
function award(){
 let a=briefs[state.awards.length];if(!a||!a[4]())return
 state.cash+=a[3];state.awards.push(a[0]);history(a[0]+' · Civic grant '+money(a[3]));note('Brief fulfilled · '+a[0]+'   +'+money(a[3]))
}
function price(){
 let p=draft,o=state.lots[selected]
 let cost=(p.style==7?108+p.w*p.d*.31:p.style==6?58:p.style>=4?99:90+floorArea(p)*.145)+p.trees*9+37*p.art+28*p.cover+39*p.roof+33*p.fountain+13*p.light
 if(p.plan?.layers){
  for(const l of p.plan.layers)if(l.kind==='canopy'||l.kind==='deck')cost+=layerArea(p,l)*.095
  if(p.plan.ground)cost+=p.w*p.d*.06
 }
 if(o.style==p.style&&p.style<4)cost*=.54
 if(foodType(p,0))cost=foodPrice(p,0)
 if(facility(p,0))cost=civicPrice(p,facility(p,0))
 let auto=['Pip','Robotics'].includes(preferred)
 let seconds={Self:6,Studio:39,Artist:25,Pip:4,Robotics:3}[preferred]
 cost*={Self:1,Studio:1.48,Artist:1.27,Pip:.68,Robotics:.43}[preferred]
 const required=parkingMinimum(state,0,p,o,capacity)
 const changed=garage(p)!==garage(o)
 const retrofit=changed&&matchesSite({...p,garage:o.garage,stalls:o.stalls},o)
 const base=retrofit?0:equipment(p)+round(cost/(auto?1+.12*(state.tier-1):1))+grant(p,o,0)+(p.style<4?fitCost(p):0)
 const discount=retrofit||p.style>=4&&p.style!==7?0:localDiscount(state,base)
 return {cost:base+bridges.linkCost(p)+edgeCost(p)+(p.split?12:0)+required.cost+(p.style<4?garageCost(p,o):0)-discount,discount,seconds:Math.ceil(seconds/(auto?state.tier:1)),bot:auto?1:0}
}
const designSignature=({customName,...design})=>JSON.stringify(design)
function propose(source){
 seed=(Math.random()*4294967296)>>>0
 let p=draft,previousDraft={...p},built=state.taste.built.slice(),memory=state.taste
 if(source=="Pip"){
 let favorites=state.lots.map((lot,id)=>({lot,weight:(memory.photos[id]||0)*2+(memory.visits[id]||0)+(memory.kept[id]?4:0)})).sort((a,b)=>b.weight-a.weight)
 if(favorites[0].weight>2)built.unshift(favorites[0].lot)
 if(memory.edited>memory.accepted&&built.length)built.push(built.at(-1))
 }
 let ref=built.length?built[built.length-1]:null
 let frequent=k=>[...built].sort((a,b)=>sum(built,v=>v[k]==b[k])-sum(built,v=>v[k]==a[k]))[0]?.[k]
 let c=coords[selected],near=state.lots.filter((_,i)=>hypot(c.x-coords[i].x,c.z-coords[i].z)<26&&i!=selected&&state.lots[i].style<4)
 let typical=round(sum(near,v=>v.h)/max(1,near.length))||5
 let style=ref&&rand()<clamp(.75-.08*memory.declined,.25,.75)?frequent('style'):pick([0,1,2,4,5])
 if(style==6)style=4
 if(source=='Studio')style=pick([0,1,2,3])
 if(p.style==6&&source=='Pip'&&!ref&&!proposed)style=4
 if(source=='Artist'){p.art=true;p.fountain=p.style>=4;p.light=true;if(p.style==6)p.style=5}
 else Object.assign(p,{style,h:clamp(round((typical+(ref?.h||5))*.5),3,17),mat:ref?frequent('mat'):near[0]?.mat??1,bays:ref?.bays||6,roof:style<4&&(ref?.roof??true),trees:clamp(round(sum(built,v=>v.trees)/max(built.length,1))||4,2,6),art:style>=4,cover:style<4&&(ref?frequent('cover'):true),fountain:style>=4,light:true})
 if(source!=='Artist')delete p.plan
 if(p.offices)p.offices=upper(p)
 if(!p.cover)setWalk(p,0)
 if(source==='Pip')varyConcept(p,state.lots[selected],previousDraft)
 if(coords[selected].frontage&&p.style>=4)p.style=1
 if(p.style>=4){delete p.sideShift;delete p.split;delete p.edge;p.set=0;setStalls(p,0)}
 if(foodType(p,0))storeDefaults(p)
 if(facility(p,0)&&!p.plan)communityDefaults(p)
 preferred=source;proposed=designSignature(p);state.lastPip=state.seconds;focusSite();build();show()
}
function commissionIssue({cost,bot}){
 const o=state.lots[selected]
 if(draft.plan?.layers&&!validPlan(draft.plan,draft.h,false,draft))return 'Connect every floor to a supported section in the architecture editor.'
 if(draft.plan?.link){
  const issue=bridges.linkIssue({state,coords,index:selected},draft)
  if(issue)return issue
 }
 if(openingTenant(draft,o,0)===null)return 'Increase floor area for this commercial use.'
 if(coords[selected].frontage&&(draft.style>=4||draft.w>coords[selected].frontage))return 'Choose a building within this narrow frontage.'
 if(!validShift(draft,coords[selected].frontage||18))return 'Keep both side walls inside the parcel.'
 if(draft.split&&(draft.w>10||draft.style>=4||coords[selected].frontage))return 'Leave at least 8 m for each address.'
 if(draft.style<4&&draft.set>1&&draft.set+draft.d>siteDepth(selected)+1)return 'Reduce depth or setback to stay inside the parcel.'
 if(o.protected)return 'Release protection before commissioning work.'
 if(state.jobs.some(j=>j.i===selected))return 'Construction is already underway.'
 if(occupiedGarden(selected))return 'Move or remove the plantings on this site first.'
 if(tutorial&&!capacity(draft,0))return 'Choose a residential design for practice.'
 if(matchesSite(draft,o)&&!(selected>=24&&o.style===6&&!o.newWork))return 'Same design as the site. Change a feature or preview Pip’s design.'
 if(!state.speed)return 'The clock is paused. Resume it to start construction.'
 if(tutorial&&!alderFunded()&&cost>state.cash-410)return 'Keep $410k for rail. Try a smaller design.'
 const funding=projectQuote(state,cost,financed&&!tutorial)
 if(funding.blocked)return funding.blocked
 if(funding.now>state.cash)return 'Short by '+roadMoney(funding.now-state.cash)+'. Review financing or municipal bonds above.'
 if(bot>available())return 'All robotics crews are in use. Wait or switch teams in Studio.'
 return ''
}
function renderFunding(q,after,unchanged){
 const el=$('#projectFunding')
 if(!el||tutorial)return
 const estimate=payback(metrics.budget,after,q.full)
 const warning=$('#paybackWarning')
 if(warning)warning.textContent=unchanged?'':(estimate.days?'Estimated payback · '+estimate.days.toLocaleString('en-US')+' days':'No payback at current income')+
  (q.loan?' · '+roadMoney(q.daily)+'/day for '+q.days+' days':' · Financing available')
 const html=unchanged?'<p>Change the design to compare cash, financing and estimated payback.</p>':
  projectCard(state,metrics.budget,estimate,q,bondReview,btn,el.querySelector('#bonds')?.open)
 if(el.dataset.quote!==html){el.innerHTML=html;el.dataset.quote=html}
}
function sideFields(p){
 const span=coords[selected].frontage||18,limit=span-(p.style===7?11:8)
 if(!limit)return '<p>This building occupies the full frontage.</p>'
 const [left,right]=sideGaps(p,span)
 const gap=(id,title,n)=>field(title,'<input id="'+id+'" type="range" min="0" max="'+limit+'" step="0.5" value="'+n+'"><output>'+n+'</output>')
 return '<div id="sideGaps"'+(p.split?' hidden':'')+'>'+
  gap('leftGap','Left gap · m',left)+gap('rightGap','Right gap · m',right)+
  '<div class="buttons">'+btn('alignLeft','Align left')+btn('alignCenter','Center')+btn('alignRight','Align right')+'</div>'+
  '<p>Facing the building from the street, drag either setback to resize in whole metres. Align keeps the width.</p></div>'
}
function syncSideFields(p){
 const el=$('#sideGaps')
 if(!el)return
 el.hidden=!!p.split
 const [left,right]=sideGaps(p,coords[selected].frontage||18)
 for(const [id,value] of [['w',p.w],['leftGap',left],['rightGap',right]]){
  const input=$('#'+id)
  if(input){
   input.value=value
   if(input.nextElementSibling)input.nextElementSibling.textContent=value
  }
 }
}
function frontageFields(p,prefix=''){
 const cap=prefix?min(6,p.d-7):min(6,siteDepth(selected)-9)
 return range(prefix+'set','Setback · m',0,cap,p.set||0)+'<div id="frontage"></div>'
}
function updateFrontage(p,old){
 const el=$('#frontage')
 if(!el)return
 let html=''
 if(p.set){
  const options=edgeTypes.filter((_,i)=>p.set>=minimumDepth[i])
  html+=field('Setback use',choose((drawing?'lot-':'')+'edge',options,p.edge??0))+
   '<p>Cycle paths need 2 m. Plazas and Pip charging benches need 4 m. '+(edgeCost(p)?money(edgeCost(p))+' included.':'')+'</p>'
 }
 if(!tutorial){
  if(drawing){
   const pair=divideTown(old,p)
   if(pair)html+=btn('lot-split',drawing.split?'Cancel split':'Split off '+pair.side.w+' m next door','action')+
    (drawing.split?'<p>Apply this change to start designing the adjoining lot.</p>':'')
   else if(old)html+='<p>Reduce width by at least 7 m at the original depth and rotation to create a side lot.</p>'
  }else if(coords[selected].frontage)html+='<p>Subdivided parcel · '+coords[selected].frontage+' m frontage</p>'
  else html+=p.w<=10?btn('split',p.split?'Cancel split':'Create '+(18-p.w)+' m side lot · $12k','action')+
   (p.split?'<p>Commission to add a separate address beside this building.</p>':''):'<p>Reduce width to 10 m or less to split this 18 m frontage.</p>'
 }
 if(el.dataset.fields!==html){el.innerHTML=html;el.dataset.fields=html}
}
function updateParkingQuote(p,old){
 updateFrontage(p,old)
 const el=$('#garageQuote')
 if(el){const html=garageQuote(p,old);if(el.dataset.value!==html){el.innerHTML=html;el.dataset.value=html}}
 const link=$('#garageAccess')
 if(link){
  const html=garageLink(p)
  if(link.dataset.link!==html){link.innerHTML=html;link.dataset.link=html}
 }
}
function refreshDesk(){
 const button=$('[data-act="submit"]')
 if(!button||!draft)return
 const quote=price(),reason=commissionIssue(quote)
 updateParkingQuote(draft,state.lots[selected])
 button.disabled=!!reason
 const funding=projectQuote(state,quote.cost,financed&&!tutorial)
 button.textContent='Commission · '+roadMoney(funding.now)+(funding.loan?' now':'')+' / '+quote.seconds+' s'+(quote.discount?' · local timber saves '+money(quote.discount):'')
 $('#commissionIssue').textContent=reason
 // Keep a valid quote within reach without covering an unchanged city's controls.
 button.hidden=reason.startsWith('Same design')
 const list=state.lots.map((v,i)=>i===selected?draft:v)
 const next=survey(list,streetWidth)
 $('#forecast').innerHTML=forecast(next)
 if(!tutorial)renderFunding(funding,streetWidth===state.street?next.budget:survey(list).budget,reason.startsWith('Same design'))
}
function submit(){
 if(!draft)return
 const quote=price(),reason=commissionIssue(quote)
 if(reason)return note(reason)
 const {cost,seconds,bot}=quote,p=draft
 if(publicReview(p,"submit"))return
 if(proposed)state.taste[designSignature(p)==proposed?'accepted':'edited']++
 const design={...p};delete design.tenants;delete design.vacancy
 state.taste.built.push(design);state.taste.built=state.taste.built.slice(-20)
 const j={i:selected,left:seconds,duration:seconds,bot,cost,p:commissionRecord(p,preferred)}
 // Use the landmark status shown at approval, even across a birthday.
 j.losesLandmark=losesLandmark(state.lots[selected],p)
 useBoards(state,quote.discount)
 const funding=projectQuote(state,cost,financed&&!tutorial)
 if(funding.loan)state.finance.loans.push(funding.loan)
 state.cash-=funding.now;state.jobs.push(j)
 history(cityName(selected)+' · '+(funding.loan?'Financed · '+roadMoney(funding.now)+' down · Total ':'Work commissioned for ')+roadMoney(funding.full),'detail')
 if(tutorial)lesson(4)
 closePanel(true);note('Construction started · '+seconds+' s');save()
}
function finishJob(j){
 react('pleased',1.25)
 let p=j.p,o=state.lots[j.i],name=p.customName||siteNames[j.i]
 previous=state.previous={i:j.i,p:o}
 reconcile(p,o,0)
 fitFront(state,p,o,0)
 state.lots[j.i]=p
 pipMemory.project(state,j.i,o,p,siteNames[j.i],designName(o),designName(p))
 if(p.split){
  delete p.split
  ;(state.splits??=[]).push({i:j.i,w:p.w})
  const index=state.lots.length
  state.lots.push({...init().lots[24],w:18-p.w,d:siteDepth(j.i),bays:3})
  applySplits(state,defaults,coords,siteNames)
  handover(state,coords,metrics.housing.lease,0,index,siteNames[index],'insert')
  history(siteNames[index]+' · New '+(18-p.w)+' m infill lot. Select it in Build.')
 }
 handover(state,coords,survey().housing.lease,0,j.i,name)
 syncPeople(state,coords);refresh(state)
 if(j.losesLandmark??losesLandmark(o,p)){
  recordLoss(state,j.i)
  history('Residents mourn the loss of '+(o.customName||siteNames[j.i]))
 }
 history(name+' · '+designName(p)+' / '+p.author,p.style===6?'detail':'project')
 note((nameText(p.customName)||foodType(p,0)?.brand||name)+' completed · '+p.author)
 metrics=survey();build();award();save()
 if(tutorial){walkAt(8.96,17.25,1.365,.13);lesson(alderFunded()?6:5)}
 if(panel)show()
}
function updateDispatch(){
 const report=airEconomy.advance(state)
 if(report){history(report,'detail');note(report)}
}
// Clock shortcuts skip the regular simulation tick, even while paused.
// Process scheduled arrivals without triggering any city income advances.
function setClockMinute(minute){
 const prior=state.minute
 state.minute=minute
 if(!tutorial&&minute>prior)updateDispatch()
}
function simulate(dt,a=dt*state.speed,target=state.minute+a*minutesPerSecond){
 if(!tutorial&&!document.hidden)state.guide.elapsed+=dt
 // Keep transport at walking scale even during accelerated city growth.
 state.region.serviceTime+=dt
 if(!roadTrip?.marine)state.region.sea.clock+=dt
 rainLife.trackWeather(state)
 const priorMinute=state.minute
 state.seconds+=a;state.minute=target
 if(floor(priorMinute/30)!==floor(target/30))northFreight(state,priorMinute)
 if(!tutorial&&floor(priorMinute)!==floor(target))updateDispatch()
 if(!skipping&&target<1440&&floor(priorMinute)!==floor(target)){
  // Keep controls in the DOM while players scroll, tap, or edit a rate.
  if(panel==='cars'&&town<6){
   const fleet=vehicleTraffic(state,town),out=$('#registerFleet')
   if(out)out.textContent=fleet.parked.length+' · '+fleet.active.length
   for(const el of $('#panel').querySelectorAll('[data-car-record]')){
    const car=fleet.cars.find(c=>c.id===+el.dataset.carRecord)
    if(!car)continue
    const html=carRecord(state,car,{row,address})
    if(el.innerHTML!==html)el.innerHTML=html
   }
  }
  if(panel==='transport'&&town<6){
   const fleet=vehicleTraffic(state,town),out=$('#transportFleet')
   if(out)out.textContent=fleet.active.length+' · '+fleet.parked.length
  }
  if(panel==='parking'&&town<6){
   const book=travelPlan(state).parking[town].summary(state.minute),out=$('#visitorBays')
   if(out)out.textContent=book.occupied+' / '+book.capacity
  }
 }
 let beforeCensus
 const midnight=target>=1440
 const endingPlan=midnight?travelPlan(state):null
 if(!tutorial&&!midnight&&floor(target/360)>floor(priorMinute/360)){
  const paid=advanceIncome(state,priorMinute,target,metrics.budget)
  if(!skipping){
   if(paid)note('Treasury · +'+roadMoney(paid)+' paid toward today’s income')
   if(panel==='economy')show()
   if(panel==='design'&&!review)refreshDesk()
   if(panel==='plots'&&!review)plotStatus()
   save()
  }
 }
 residentMilestones(state,coords,priorMinute)
 if(midnight){
  if(!tutorial)ageCars(state,endingPlan)
  communityNight(state,coords)
  state.minute-=1440;state.day++
  advanceTimeline(state);beforeCensus=openCensusDay(state);syncPeople(state,coords)
  pipStreet.daily(state,coords)
  northDay(state)
  const f=season(state)
  if(!state.lockWeather)state.weather=f.festival===1?2:f.lights?4:!f.ships&&state.day%7===3?4:(state.day*7)%4
  if(nature.daily(state))build()
 }
 if(!state.sound.view&&state.weather===2&&state.sound.dry!==state.day)firstDry(state)
 if(floor(state.seconds/cycleSeconds)>floor((state.seconds-a)/cycleSeconds)){
  const changed=growGardens(state)
  const old=parcels[drawing?.index]
  if(plant(old)&&old.species===drawing.p.species&&!drawing.replant)
   Object.assign(drawing.p,{health:old.health,growth:old.growth})
  if(changed.has(roadTrip?.staged?.town))roadTrip.staged=null
  if(changed.has(town))build()
  if(plant(old)&&!old.health&&$('[data-act=lot-replant]'))$('[data-act=lot-replant]').hidden=false
  if(drawing?.list)show()
  else if(drawing&&!review)plotStatus()
 }
 const launch=advanceYard(state,a)
 if(launch){
  const report='Bellhaven · '+launch.name+' complete · +'+money(launch.pay)
  history(report);note(report);metrics=survey();save()
  if(panel==='yard'||panel==='hydro'||panel==='economy')show()
 }
 if(!tutorial)townLife(a)
 if(a>0&&forkAge()>=spanSeconds&&forkAge()-a<spanSeconds){
  state.region.life[4].opening=busClock()
  history('West Fork · Rail bridge opened','project');save()
  if(town===4)pipSays('Here comes the first train!')
 }
 for(let j of [...state.jobs])if((j.left-=a)<=0){state.jobs.splice(state.jobs.indexOf(j),1);finishJob(j)}
 if(midnight){
 const region=state.region
 if(!tutorial)advanceFleet(region,state.lots)
 metrics=survey(state.lots,state.street,endingPlan)
 region.industry.charge=powerReport(state,true).next
 fleetStats(region,true)
 region.past.push(metrics.housing.lease);region.past=region.past.slice(-20)
 region.demand+=max(0,(metrics.joy-28)*.024+metrics.transit*.004)*(1-region.demand/420)
 const wins=sum(state.housing.areas,d=>d.wins),last=totals(state,town).petitions
 const profiles=profilesFor(state,metrics,true)
 if(!tutorial&&!drawing&&!review)develop(state,metrics.housing.lease,(d,i,p)=>{
  handover(state,coords,metrics.housing.lease,d,i,address(d,i),'insert')
  if(roadTrip?.staged?.town===d)roadTrip.staged=null
  if(town===d){undoLot=null;dirty=true;dirtyAt=0}
  history(dayTrips[d]+' · '+p.customName+' · '+(p.style===8?'Roadside shop opened':p.style===7?'Detached home opened':units(p)+' private homes opened'),'project')
 },d=>profiles[d].pull*2-1)
 renew(state,coords,metrics.housing.lease,address,migrationFor(state,profiles))
 syncPeople(state,coords)
 if(!tutorial){
  const last=state.economy.news[0],changed=settle(state,coords,state.day-1)
  if(changed.has(town)){
   if(!roadTrip&&!viewing)build()
   const item=state.economy.news[0]
   if(item&&last!==item&&item.d===town&&!panel&&!roadTrip)pipSays(item.text)
  }
 }
 recordDailyHighlights(state)
 if(sum(state.housing.areas,d=>d.wins)>wins)note('Transit campaign won · Residents thanked the city')
 else if(!tutorial&&totals(state,town).petitions>last)note('Tenants petition for transit · See Manage → Housing')
 if(!tutorial)fishery.daily(state)
 const repayment=settleFinance(state,metrics.budget)
 if(repayment&&!skipping)note('Treasury · '+roadMoney(repayment)+' in loan payments')
 state.scandal=max(0,state.scandal-1)
 if(!tutorial)for(const {i,held,cost} of settleRailDay(state,reportRailProgress)){
  const text=dayTrips[i]+(held?' · Rail works paused · the treasury could not cover $'+cost+'k':' · Rail works resumed')
  history(text,held?undefined:'detail');note(text)
 }
 if(!tutorial)roadDay(region,i=>{
  const {a,b,number}=roads[i]
  const text='Highway '+number+' opened · '+stopName(a)+' – '+stopName(b)
  history(text,'project');note(text)
 })
 if(!tutorial){
  const news=machine.daily(state)
  if(news)history(news,'detail')
  forestDay(state,(text,kind='detail')=>history(text,kind))
  advanceSettlements(state,(text,kind)=>{history(text,kind);note(text)})
 }
 closeCensusDay(state,beforeCensus,profiles)
 if(!tutorial)councilDay(state,roster(state),coords,travelPlan(state),(d,label,outcome)=>{
  history((dayTrips[d]||'Alderton')+' · '+label+(outcome==='late'?' delivered after deadline':outcome==='kept'?' promise kept':' promise missed · Residents petitioned the council'))
 })
 nextLineups(state)
 if(panel==='community')show()
 const residentCounts=populations(state)
 for(let i=2;i<=5;i++){
  if(!region.rail[i])continue
  const life=region.life[i],n=riders(region,i,residentCounts[i],state.transit)
  life.riders=n
  for(const milestone of riderMilestones){
   if(milestone>n||milestone<=(life.ridersBest||0))continue
   life.ridersBest=milestone
   history(dayTrips[i]+' · '+milestone.toLocaleString()+' daily riders','ridership')
  }
 }
 for(let [i,p] of state.lots.entries()){
 p.age++
 if(p.protected&&p.style!==6&&p.age===20)history(cityName(i)+' · Landmark preserved')
 if(p.newWork&&p.age==5){
 let s=p.style>=4&&p.style<6&&p.trees>=2?'The chess tables at '+cityName(i)+' have a waiting list.':p.art&&p.trees<2?'The new work at '+cityName(i)+' draws a crowd at the unveiling. The steps are empty again on Monday.':'People have started using '+cityName(i)+' as a meeting place.'
 if(p.style!=6){
 if(p.original=='Robotics'&&p.cover)s='The shelter at '+cityName(i)+' now hosts a Friday flower stall. The florist asked for another meter of roof.'
 if(p.original=='Pip'&&p.fountain)s='Someone left a little brass boat in the basin at '+cityName(i)+'. The children have given it a timetable.'
 history(s);if(p.trees>=2)p.value+=6
 }
 }
 if(p.newWork&&p.age==20&&p.value>=7&&!p.protected)history('Neighbors collected signatures to protect '+cityName(i)+'.')
 }
 metrics=survey();award();save();if(['fisheries','commerce','economy','pip','mail','housing','yard','hydro','groceries','timeline','population','weather','ride','fuel','cars',...transportPanels].includes(panel))show()
 if(!review&&panel==='design')refreshDesk()
 if(!skipping&&!review&&$('#leaseInfo')&&scheme())$('#leaseInfo').innerHTML=leaseInfo(scheme())
 }
 // Preserve regular autosaves and Pip's street photography independently of the budget.
 if(!skipping&&!state.north.trip&&floor(state.seconds/22)>floor((state.seconds-a)/22)){
 if(!away()&&!escort&&state.seconds-state.lastPip>110&&state.gifts.length<4&&mode==0&&!ride&&!state.gifts.some(g=>g.site==locationName()&&g.date==dateStr())){
 let cv=document.createElement('canvas');cv.width=460;cv.height=round(460*H/W);cv.getContext('2d').drawImage(snapshot(),0,0,cv.width,cv.height)
 state.gifts.unshift({img:cv.toDataURL('image/jpeg',.78),site:locationName(),date:dateStr()});state.lastPip=state.seconds
 history('Pip left a print in the field journal.','detail')
 }
 if(!midnight)save()
 }
}
function advanceDays(days){
 skipping=true
 try{
  state.sound.view=0
  advanceCalendar(state,days,(seconds,target)=>simulate(0,seconds,target))
 }finally{skipping=false}
}
const bookDialog=$('#bookReader'),readBooks=libraryReader(bookDialog)
function readingSpot(){
 if(mode||ride||viewing||roadTrip||platform||onRoof||pos.y>3)return
 if(town===7&&inBookRoom(spruce,pos))return {venue:'spruce'}
 if(town===4&&stageAt(state.region.age[4])>=2&&hypot(pos.x-60,pos.z)<9)return {venue:'print'}
 if(town===5&&airportZone(pos.x,pos.z,onRoof))return {venue:'air'}
 for(const {room,id,opensAt} of bookRooms){
  if(state.seconds<opensAt||!town&&state.jobs.some(j=>j.i===id)||!inBookRoom(room,pos))continue
  const p=town?parcels[id]:state.lots[id],seller=bookseller(p,town)
  if(!seller)continue
  const name=nameText(seller.name||p.customName||(!town&&id===1?'Rainier Books':'Neighborhood bookshop'))
  return {venue:tenantShelf(seller.name,town,id),name}
 }
 const spot=nearby(town,pos.x,pos.z)
 if(spot&&walkShelf[spot.key])return {venue:walkShelf[spot.key]}
 if(!town&&coords.some((c,i)=>[4,5].includes(state.lots[i]?.style)&&hypot(c.x-pos.x,c.z-pos.z)<8))return {park:true}
}
function openBooks(id){
 if(bookDialog.open||changing||review||tutorial||drawing||sightseeing||photo)return
 const spot=readingSpot()
 dismiss();keys={};pointers.clear();stick.onpointercancel();velocity.set(0,0,0)
 readBooks({state,metrics,id,venue:spot?.venue,name:spot?.name,
  initial:spot?.venue||(town&&!ride&&!roadTrip&&!viewing?localShelf[town]:'library'),
  place:forestWindow.open?'Longwater':viewing?'At home':spot?.park?'Park bench':locationName(),
  meet:!forestWindow.open&&!viewing&&!roadTrip&&!ride&&!escort&&!excursion&&!draft?pid=>journalAction(String(pid)):null})
}
const calendarDialog=$('#calendarDialog'),importDialog=$('#importDialog')
for(const dialog of [calendarDialog,importDialog])dialog.insertAdjacentHTML('afterbegin',feedbackButton)
function confirmImport(incoming,reset){
 $('#currentDate').textContent=dateStr()
 $('#incomingDate').textContent=civicDate(incoming.day)
 $('#importDetail').textContent=saveStatus==='session'
  ?'This replaces the city in this tab only. Export it first to keep your progress.'
  :'Import replaces your city in this browser. Export a backup first to keep your progress.'
 if(reset)$('#importDetail').textContent+=' This older city will start with $2 million in its treasury.'
 importDialog.returnValue='cancel'
 return new Promise(resolve=>{
  importDialog.onclose=()=>resolve(importDialog.returnValue==='replace')
  importDialog.showModal()
 })
}
function planAdvance(choice,site){
 if(tutorial||roadTrip||escort||excursion||ride||viewing||changing)return note('Finish the current journey or practice first.')
 const days=site?choice:skipLength(state.day,choice)
 const end=state.day+days,years=state.timeline.years.length
 const title=$('#advanceTitle'),detail=$('#advanceDetail'),bar=$('#advanceBar')
 const start=$('#advanceStart'),stop=$('#advanceStop')
 title.textContent='Advance to '+civicDate(end)+'?'
 detail.textContent=days+(days===1?' day':' days')+' will pass. Construction, leases and daily budgets continue. The city follows the calendar and saves when you stop.'
 start.hidden=false
 bar.hidden=true
 bar.max=days;bar.value=0
 stop.textContent='Cancel'
 let stopped=false
 calendarDialog.oncancel=e=>{e.preventDefault();stop.click()}
 stop.onclick=()=>{if(start.hidden)stopped=true;else calendarDialog.close()}
 start.onclick=async()=>{
  start.hidden=true;bar.hidden=false;stop.textContent='Stop here'
  title.textContent='Advancing to '+civicDate(end)
  changing=true
  tour.stop();keys={};stick.onpointercancel()
  save()
  try{
   while(state.day<end&&!stopped){
    const now=performance.now()
    do{advanceDays(1)}while(state.day<end&&performance.now()-now<32)
    bar.value=days-(end-state.day)
    detail.textContent=dateStr()+' · '+bar.value+' / '+days+' days'
    if(state.day<end)await new Promise(resolve=>requestAnimationFrame(resolve))
   }
  }finally{
   changing=false;last=performance.now();calendarDialog.close()
   metrics=survey();build();dirty=false
   if(!mode&&!platform&&!onRoof&&blocked(pos.x,pos.z))walkAt(pos.x,pos.z,yaw,pitch)
   const saved=save()
   if(site)openAtlas({...site,scale:.24,connection:true})
   else if(choice==='season'||choice==='year'||state.timeline.years.length>years)openPanel('timeline')
   else show()
   note(saved&&saveStatus==='ok'?'City clock · '+dateStr():saveMessages[saveStatus])
  }
 }
 calendarDialog.showModal()
}
function insideStore(){
 if(mode||platform||ride||roadTrip||viewing||pos.y>4)return null
 const list=town?parcels:state.lots
 for(let i=0;i<list.length;i++){
  const p=list[i],f=foodType(p,town)
  if(f&&storeFrame(p,town?null:coords[i]).inside(pos.x,pos.z))return p.customName||f.brand
 }
 return null
}
function locationName(){
 if(!town&&platform>=1000)return 'Skywalk'
 if(away())return northLocation()
 const store=insideStore()
 if(store)return store
 if(excursion?.kind==='airliner')return 'Ellis Air · Sound Loop'
 if(town===5&&!roadTrip&&!mode){
  const zone=airportZone(pos.x,pos.z,onRoof)
  if(zone)return zone
 }
 if(!roadTrip&&!mode&&!platform&&!ride&&!excursion){
  const spot=nearby(town,pos.x,pos.z)
  if(spot)return spot.name.split(' · ')[0]
 }
 if(!town&&!roadTrip&&!platform&&!ride){
  if(pos.z< -105)return 'North Basin · Tower lanes'
  if(pos.x>162)return 'Eastbank · Tower lanes'
  if(pos.z>55)return pos.x>81?'Eastbank · South gardens':'Alderton · South lanes'
 }
 if(roadTrip?.coast)return coast.district(roadTrip.s)
 if(roadTrip?.river)return river.district(roadTrip.s)
 if(roadTrip?.marine)return roadTrip.air?'Island Air':'Inside Passage';if(roadTrip)return roadTrip.train?'Sound Line':'On the road';if(town)return localName();return platform?(platform<0?"North Basin · Platform":"Alderton · Platform"):ride?'Sound Line':pos.x<-54?'West Promenade':pos.x>56?'Eastbank':pos.z<-48?'North Basin':pos.x>25?'Foundry Lane':pos.x<-17?'Salt Market':'Alderton Quay'}

const icons={
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
 ...symbols,
 walk:'M14 5a2 2 0 1 1 0-4 2 2 0 1 1 0 4M6 13l2-4 4-2 4 5 4 1M12 7l-2 8 6 3 1 4M10 15l-3 6',
 orbit:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7 5l9 5',
 plan:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17M5 9l2-1M17 15l2-1',
 film:'M2 5h20v14H2zM6 5v14M18 5v14M2 10h4M18 10h4M2 14h4M18 14h4',
 camera:'M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 pip:'M12 6V2m-6 5h12q4 0 4 6t-4 6H6q-4 0-4-6t4-6M9 12v2m6-2v2M9 22h6',
 metro:'M4 3h16v18H4zM4 14l6-5 4 3 6-6M11 9l-3 12M14 12l3 9',
 mail:'M2 5h20v14H2zM2 6l10 8L22 6',
 design:'M3 21l2-6L17 3l4 4L9 19zM5 15l4 4M14 6l4 4M14 20h8',
 treasury:'M2 8l10-6 10 6zM5 11v7m5-7v7m4-7v7m5-7v7M2 21h20',
 people:'M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M1 21v-2a7 6 0 0 1 14 0v2M16 4q6 2 1 7M18 14q5 1 4 7',
 aurora:'M2 14Q7 3 12 10T22 6M2 19Q7 8 12 15T22 11M5 6v6M10 3v7M15 7v6M20 3v7',
 snow:'M12 2v20M3 7l18 10M3 17L21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 11l4-2-1-4M21 13l-4 2 1 4M6 19l1-4-4-2M18 5l-1 4 4 2',
 rain:'M6 15q-7-1-3-7l3-1Q11-3 17 7q9 2 3 8h-2M9 14l-2 5M14 14l-3 8M18 17l-1 3',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 silent:'M3 9h4l6-5v16l-6-5H3zM17 10l5 5m0-5-5 5',
 sound:'M3 9h4l6-5v16l-6-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
 setup:'M3 6h4m5 0h9M3 12h10m5 0h3M3 18h4m5 0h9M7 4h5v4H7zM13 10h5v4h-5zM7 16h5v4H7z'
}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
const btn=(id,title,cls='',other='')=>'<button data-act="'+id+'" class="'+cls+'" '+other+'>'+title+'</button>'
const choose=(id,values,n,cls='')=>'<select aria-label="'+id+'" id="'+id+'" class="'+cls+'">'+values.map((a,j)=>'<option value="'+j+'" '+(j==n?'selected':'')+'>'+a+'</option>').join('')+'</select>'
const field=(title,s)=>'<label>'+title+s+'</label>'
const range=(name,title,min,max,n=draft?.[name])=>field(title,'<input id="'+name+'" type="range" min="'+min+'" max="'+max+'" value="'+n+'"><output>'+n+'</output>')
const check=(id,title)=>field(title,'<input type="checkbox" id="'+id+'" '+(draft[id]?'checked':'')+'>')
const row=(a,b)=>'<div class="row">'+a+'<b>'+b+'</b></div>'
const navActs=['walk','orbit','plan','film','camera']
const navigation=[['explore','walk','Explore'],['buildMenu','design','Build'],['manage','treasury','Manage'],['metro','plan','Map'],['pip','pip','Pip']]
function renderNav(items,camera='Views'){
 $('nav').innerHTML=items.map(([act,key,title])=>btn(act,icon(key)+title)).join('')+
  btn('views',icon('camera')+camera,'','id="design" title="Camera views"')
}
renderNav(navigation)
$('#settings').innerHTML=icon('setup')
if(!resumed){
 const starts=[0,2,3,4,5,6,7,...portsNorth.map(p=>p.id)]
 $('#letter .letterCopy').innerHTML='<label class="startPick">Start in<select id="startTown">'+starts.map(i=>'<option value="'+i+'">'+(i>=8?northName(i):stopName(i))+'</option>').join('')+'</select></label>'+btn('startPlace','Explore here','primary')
}
// Signs are a shortcut to the same public arrival points as the local guides.
const signToggle=$('#signToggle'),signLayer=$('#signs')
signToggle.insertAdjacentHTML('afterbegin',icon('pin'))
let signMode=true,signTown=-1,targets=[],lastSigns='',lastPose=''
try{signMode=localStorage.getItem('atr.signs')!=='off'}catch{}
function setSignLabel(){
 signToggle.setAttribute('aria-pressed',String(signMode))
 signToggle.title=signMode?'Hide landmark signs':'Show landmark signs'
 signToggle.setAttribute('aria-label','Landmark signs')
 signToggle.setAttribute('aria-describedby','place')
}
setSignLabel()
function localTargets(){
 const id=away()?state.north.at:town
 if(signTown!==id){
  targets=destinations(id,state.north)
  signTown=id
 }
 return targets
}
function canJump(){
 return !tutorial&&!ride&&!roadTrip&&!excursion&&!escort&&!viewing&&!photo&&!cycling&&
  !following&&!changing&&!sightseeing&&!state.north.trip&&!draft&&!drawing&&!review&&!hallDraft&&!leavingDraft
}
function jumpTo(go){
 if(!canJump()||panel&&panel!=='explore'||!localTargets().some(p=>p.go===go))return
 signLayer.hidden=true;lastPose=''
 keys={};stick.onpointercancel();pointers.clear();tour.stop();note('')
 if(go==='dock')return visitDock()
 return action(go)
}
function screenPoint(x,y,z){
 const [u,v,d]=project(x,y,z)
 return [u*innerWidth/W,v*innerHeight/H,d]
}
function updateSigns(){
 const busy=!canJump()||!!landing
 if(findButton.hidden!==busy)findButton.hidden=busy
 if(!signMode||panel||busy||platform||onRoof||mode!==0&&mode!==2||
    !$('#letter').classList.contains('hide')||message.textContent||!observeButton.hidden){
  if(!signLayer.hidden)signLayer.hidden=true
  lastPose=''
  return
 }
 // A held sign must keep its destination.
 if(!signLayer.hidden&&signLayer.matches(':active'))return
 const points=localTargets()
 const pose=[signTown,mode,innerWidth,innerHeight,round(pos.x*10),round(pos.y*10),round(pos.z*10),round(yaw*500),round(pitch*500)].join('/')
 if(pose===lastPose)return
 lastPose=pose
 const list=bearings(points,pos,screenPoint,innerWidth,innerHeight,mode===2)
 const key=list.map(({point})=>signTown+':'+point.go).join(',')
 if(lastSigns!==key){
  lastSigns=key
  signLayer.innerHTML=list.map(({point:p})=>btn('jump-'+p.go,icon(p.symbol)+'<span>'+p.name+'</span><small></small>','sign','aria-label="Go to '+p.name+'"')).join('')
 }
 signLayer.hidden=!list.length
 list.forEach(({x,y,distance},i)=>{
  const b=signLayer.children[i]
  b.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)'
  const label=mode===2?'Go':distance+' m'
  if(b.lastElementChild.textContent!==label)b.lastElementChild.textContent=label
 })
}
let moneyLabel='',timeLabel='',lastNear='',muted=true,jobInfo='',lastSound=''
const paceButton=$('#walkSpeed'),crouchButton=$('#crouch'),observeButton=$('#observe')
let crouched=false,kneeBend=0
function setCrouch(value){
 crouched=!!value
 crouchButton.textContent=crouched?'Stand up':'Crouch'
 crouchButton.setAttribute('aria-pressed',String(crouched))
}
// Tilting toward a cane or wet rock keeps it framed as the camera lowers.
// Returning to a saved photo mark sets its exact pitch instead.
function crouchHere(value){
 if(rainLife.focus(state,town,pos,t)){
  const seep=town===4
  lookGoal=value?(seep?-.25:-.34):(seep?-.62:-.74)
 }
 setCrouch(value)
}
function fieldControls(){
 const visible=!panel&&!cycling&&fieldOnFoot()
 const stand=visible&&crouched
 if(crouchButton.hidden===stand)crouchButton.hidden=!stand
 const find=visible&&rainLife.focus(state,town,pos,t)
 const sight=visible&&recentSight?.d===town&&hypot(recentSight.x-pos.x,recentSight.z-pos.z)<2.5
 const label=find?(crouched?'Inspect · ':'Crouch & inspect · ')+find:
  sight?'Observe · '+recentSight.title:crouched?'Find wildlife & small wonders':''
 if(observeButton.hidden===!!label)observeButton.hidden=!label
 if(label&&observeButton.textContent!==label)observeButton.textContent=label
}
// Check the same surfaces used by tapping, a few times a second. Carry the
// target identity through to the tap so a passing resident cannot swap in.
let nextPrompt=0,phonePrompt='',promptRoom=null,promptWorld=null
function phonePoint(x,y,z){
 const [u,v,d]=project(x,y,z)
 if(d<.07||u<0||u>W||v<0||v>H)return
 return {x:u*innerWidth/W,y:v*innerHeight/H,score:hypot(u/W-.5,v/H-.5)}
}
function catPoint(){
 const part=viewing?.catParts?.at(-1)
 if(!part)return
 const [,x,y,z]=part
 const point=phonePoint(x,y,z)
 if(point&&hypot(x-pos.x,y-pos.y,z-pos.z)<5&&
    touchesCat(screenRay(point.x,point.y),viewing.catParts,viewing.roomMesh,mem))return point
}
function phoneLease(){
 // Use the rendered sign triangles for rotated or split shop fronts.
 // Test only the most central sign against the full scene for occlusion.
 let best
 for(const mesh of visibleWorld){
  if(!mesh.leases?.size||mesh.dist>mesh.rad+10||mesh.construction&&mesh.count!==mesh.n)continue
  const index=town?mesh.plot:mesh.site
  if(index==null)continue
  for(const [triangle,lease] of mesh.leases){
   const p=new Float32Array(mem,mesh.p+80*triangle,13)
   const x=(p[0]+p[10])/2,y=(p[1]+p[11])/2,z=(p[2]+p[12])/2
   if(hypot(x-pos.x,y-pos.y,z-pos.z)>10)continue
   const point=phonePoint(x,y,z)
   if(point&&(!best||point.score<best.score))best={...point,index,lease}
  }
 }
 if(!best)return
 const hit=pickFacade(screenRay(best.x,best.y),world,mem,[...win,catPanes],leaves,town?parcels:state.lots,town?null:coords)
 if(hit?.lease===best.lease&&hit.index===best.index)return hit
}
function phoneResident(){
 let best,score=Infinity
 for(const n of neighbors){
  if(n.dist>=4.5||abs(n.y-pos.y)>=2)continue
  const point=phonePoint(n.x,n.y+1.15,n.z)
  if(!point||point.score+n.dist*.06>=score)continue
  if(residentHit(screenRay(point.x,point.y))!==n.id)continue
  score=point.score+n.dist*.06;best=n
 }
 return best
}
function nearbyPrompt(){
 if(t<nextPrompt&&promptRoom===viewing?.room&&promptWorld===world)return phonePrompt
 nextPrompt=t+.32;promptRoom=viewing?.room;promptWorld=world
 if(viewing)return phonePrompt=catPoint()?btn('phonePet','Pet cat'):''
 const unit=phoneLease()
 if(unit)return phonePrompt=btn('phoneLease-'+unit.index+'-'+unit.lease,'Recruit a business')
 const who=phoneResident()
 return phonePrompt=who?btn('ps-'+who.id,'Meet '+roster(state).get(who.id).name):''
}
function status(){
 if(panel==='pipLives')pipStreet.update(state,$('#pipActivity'),$('#pipCharge'))
 if(away())return northStatus()
 fieldControls()
 if(sightseeing){
  if(sightseeing.path&&$('#watchPace').textContent!==walkPace())$('#watchPace').textContent=walkPace()
  return
 }
 // Interiors and practice have no Explore menu.
 const hidePace=!viewing&&(!tutorial||!!(mode||panel))
 if(paceButton.hidden!==hidePace)paceButton.hidden=hidePace
 if(!paceButton.hidden&&paceButton.textContent!==walkPace())paceButton.textContent=walkPace()
 if(viewing){
  if(phoneMode){
   const near=nearbyPrompt()
   if(near!==lastNear)$('#near').innerHTML=lastNear=near
  }
  return
 }
 if(panel==='yard'&&state.region.industry.job){
  const job=state.region.industry.job,phase=yardPhase(job)
  $('#workTime').textContent=Math.ceil(job.left)
  $('#workFill').style.width=phase.progress*100+'%'
  $('#workPhase').textContent=phase.label
 }
 const cityView=$('#landTool')
 cityView.hidden=!mode||!!(tutorial||ride||cycling||platform||onRoof||landing||mode===3||panel||roadTrip||following||excursion||escort)
 if($('#design').dataset.area!==String(town)){
  canvas.setAttribute('aria-label','Three-dimensional view of '+(dayTrips[town]||'Alderton Quay'));$('#design').dataset.area=town
 }
 const txt=money(state.cash)
 if(moneyLabel!==txt){
  $('#balance').innerHTML=icon('treasury')+txt
  $('#balance').title='Treasury · How to earn money'
  moneyLabel=txt
 }
 let hour=floor(state.minute/60),clock=String(hour).padStart(2,'0')+':'+String(floor(state.minute%60)).padStart(2,'0')
 // Update service labels without collapsing a shift list being read.
 if(panel==='commerce'&&timeLabel.slice(0,2)!==clock.slice(0,2)){
  for(const el of document.querySelectorAll('#panel [data-service]')){
   const menu=restaurant(el.dataset.service)
   if(menu)el.textContent=restaurantService(menu,state.minute)?'Open':'Closed'
  }
 }
 const glow=nightSky()>.1,label=clock+state.weather+state.speed+glow
 if(timeLabel!==label){
  const dial=$('#clock')
  dial.innerHTML=icon(glow?'aurora':state.weather===4?'snow':wet>.18?'rain':'sun')+clock+(state.speed==1?'':state.speed?' ×'+state.speed:' Ⅱ')
  dial.title=glow?'Northern Lights · Look northwest':'City clock'
  timeLabel=label
 }
 let m=nameText(locationName());if($('#place').textContent!=m)$('#place').textContent=m
 let near=mode||panel?'':ride?btn('exit',trainStop?'Exit at '+(trainDir>0?'North Basin':'Alderton Quay'):'Leave at next stop'+(leaving?' · Requested':'')):hypot(pos.x+9,pos.z-11)<12||hypot(pos.x+10,pos.z+65)<10?btn('ride',(phoneMode?'':'M  &nbsp; ')+(trainStop&&abs(pos.z-trainZ)<19?'Board Sound Line':'Sound Line · Timetable')):''
 if(platform&&platform<1000&&!panel&&!mode)near=btn('ride','Sound Line · Board')+btn('down','Lift to street')
 if(state.jobs.length&&!panel){
 const j=state.jobs[0],height=j.p.style<4&&j.duration?' · Floor '+clamp(Math.ceil((1-j.left/j.duration)*j.p.h),1,j.p.h)+' of '+j.p.h:''
 near+=btn('economy','Building'+height+' · '+Math.ceil(j.left)+' s')
 }
 if(town&&!panel&&!mode){
 near=platform?btn('ride','Board Sound Line')+btn('down','Lift to street'):hypot(pos.x+11,pos.z-12)<13?btn('ride',state.region.rail[town]?'Sound Line · Travel':'Ask Pip for a car'):''
 if(town===4&&pos.x< -188&&abs(pos.z-57)<10)near=btn('westRoute','Route 9 · Travel to Port Ellis')
 if(town===5&&state.region.rail[5]&&state.region.life[5].entry&&hypot(pos.x+17.35,pos.z+4.3)<5)near=btn('pierlift','Pier lift · Platform')
 }
 if(!panel&&!mode&&ports[town]&&!platform&&!ride){
  if(town>=6)near=''
  const [x,z]=ports[town].berth
  if(abs(pos.z-z)<7&&pos.x<ports[town].hall+24)near=([5,7].includes(town)?btn('north-board','Longwater'):'' )+btn('mapsSound','Maps')+btn('passage','Inside Passage · Departures')+(!tutorial&&whales.grounds[town]?btn('humpbacks','Whale watching'):'')+btn('wharf','Design terminal')
  if(town>=6&&abs(pos.z+44)<5&&pos.x< -44)near=btn('airHome','Floatplane to Port Ellis')
 }
 if(following&&!panel)near=btn('backPier','Back to terminal')
 if(!town&&undoLot&&mode===2&&!panel&&!roadTrip)near=btn('plantMore','Plant another')+btn('lot-undo','Undo')
 if(town&&undoLot&&mode===2&&!panel&&!roadTrip)near=btn('moreLots','Build another')+btn('walkLot','Visit site')+btn('undoLots','Undo')
 if(stopLine&&!panel&&!mode&&!platform&&!ride&&!following)near=btn('boardBus','Ride '+routeName(stopLine.l))+btn('buses','Bus map')
 if(nearDock&&!panel&&!mode&&!platform&&!ride&&!following)near=cycling?btn('dockBike','Return bike')+btn('bikes','Bike map'):btn('unlockBike','Borrow a bike')+btn('bikes','Bike map')
 if(town===4&&forkAge()>=spanSeconds&&!mode&&!panel&&abs(pos.z-51)<6&&min(abs(pos.x+202),abs(pos.x+119))<12)near=btn('shuttle','Ride across West Fork')
 if(town===5&&!panel&&!mode&&!ride&&!following&&!landing){
  const air=airportNearby()
  if(air)near=air
 }
 if(!panel&&!mode&&!ride&&!platform){
  if(town===6&&hypot(pos.x+56,pos.z-46)<18)near=btn('yard','Bellhaven Shipyard')
  if(town===4&&hypot(pos.x-40.5,pos.z+78)<19)near=btn('hydro','Stillwater Hydro')
 }
 if(!panel&&insideStore())near=btn('groceries','Grocery access')
 if(!panel&&!mode&&!ride&&!platform&&!tutorial&&!landing&&!following&&!onRoof){
  const spot=nearby(town,pos.x,pos.z)
  if(spot)near=btn('notice-'+spot.key,'Street note · '+spot.name,'streetNote')
 }
 if(!near&&town<6&&!panel&&!mode&&!ride&&!platform&&!tutorial&&!landing&&!following&&!onRoof){
  const i=nearGarage()
  if(i>=0)near=btn('visitGarage-'+i,'Walk inside garage')
 }
 if(phoneMode&&!near&&fieldOnFoot()&&!panel&&!cycling&&observeButton.hidden)near=nearbyPrompt()
 if(!near&&!panel&&!mode&&!ride&&!platform&&!tutorial&&!landing){
  const site=state.housing.areas[town].sites.findIndex((s,i)=>{
   if(!s.leases.length)return false
   const c=town?parcels[i]:coords[i]
   return c&&hypot(c.x-pos.x,c.z-pos.z)<13
  })
  if(site>=0)near=btn('voice-'+site,'Note from '+residentName(state,state.housing.areas[town].sites[site].leases[0]))
 }
 if(nearPetition&&!panel&&!mode&&!ride)near=btn('petition','Read transit petition')
 const trailhead=!town?pos.z>44&&pos.z<73&&abs(pos.x+6.65)<3:town===4&&pos.z>100&&abs(pos.x-6.65)<3
 if(trailhead&&!panel&&!mode&&!platform&&!ride&&!tutorial&&!excursion&&!roadTrip)
  near=btn('trailhead','Walk to '+(town?'Alderton Quay':'Stillwater'))
 if((!town&&pos.z>44&&abs(pos.x)<9||town===5&&pos.z>95&&abs(pos.x)<9)&&!panel&&!mode&&!platform&&!ride&&!tutorial&&!excursion&&!roadTrip&&!cycling)
  near+=btn('coastHead','Walk to '+(town?'Alderton':'Port Ellis'))
 if(!phoneMode&&!near&&!panel&&!mode&&!ride&&!tutorial&&!landing){
  const who=neighbors.find(n=>n.dist<4.5&&abs(n.y-pos.y)<2)
  if(who)near=btn('ps-'+who.id,'Meet '+roster(state).get(who.id).name)
 }
 if(!near&&!panel&&!mode&&!ride&&!tutorial&&!landing&&!viewing&&!drawing&&!following){
  const call=callAt(state,town)
  if(call?.visitors)near=btn('field','Ship day · '+call.label+' · '+call.visitors.toLocaleString('en-US')+' visitors')
 }
 if(!panel&&!tutorial&&!mode&&!landing&&!following&&!cycling&&!drawing&&!excursion&&!roadTrip&&!escort){
  const spot=readingSpot()
  if(ride)near+=btn('books','Read')
  else if(spot?.park&&!near)near=btn('books','Read on the bench')
  else if(spot?.venue)near=(near.includes('notice-')||spot.venue==='air'?near:'')+btn('books',spot.venue==='library'?'Library · Read':'Browse books')
  if(!ride&&!viewing&&pos.y<4){
   const inside=v=>inBookRoom(v.room,pos)&&!closedForWork(v.id)
   const room=venueRooms.find(inside)||bookRooms.find(v=>v.menus?.length&&inside(v))
   if(room?.menus.length)near=(spot?.venue?near:'')+btn('menus-'+room.id,'Restaurant menu')
   else if(room&&!near)near=btn('foodGuide','Food of the Sound')
  }
 }
 if(!panel&&!mode&&!ride&&!tutorial&&!landing&&!drawing&&!viewing&&!following&&!roadTrip&&!excursion){
  if(pipWorks.near(town,pos))near=btn('pipWorks','Visit Pip workshop')
  else if(!near)near=pipStreet.prompt(pos,btn)
 }
 if(town>=6&&abs(pos.z-46)<2.2&&pos.x< -60&&!tutorial&&!mode&&!panel&&!landing&&!drawing&&!viewing&&!following&&!ride)
  near=btn('fisheries','Pier market · Fish or join a crew')
 if(state.firstMachine?.enabled&&!mode&&!tutorial&&!ride&&!panel&&!landing&&!drawing&&!viewing&&!following&&!roadTrip&&!excursion&&!escort&&!cycling&&!away()){
  const clue=machineLinks(nearby(town,pos.x,pos.z)?.key)
  if(clue)near+=clue
 }
 if(!panel&&!viewing)near+=localLantern()
 if(escort)near=residentHud()
 if(roadTrip)near=tripHud()
 $('#hud').classList.toggle('hiking',!!(roadTrip?.walk||roadTrip?.coast))
 if(excursion)near=outingHud()
 $('#hud').classList.toggle('riding',!!roadTrip||!!excursion||!!escort)
 if(!town&&!mode&&!panel&&!ride&&!viewing&&!drawing&&!following&&!roadTrip&&!excursion&&!escort&&!cycling&&!tutorial&&!landing&&!away())
  near=bridges.prompt(skyways,pos,platform,btn,near)
 if(lastNear!==near){
 const travel=$('#near .journey')
 if(travel&&roadTrip?.marine&&travel.querySelector('[data-act=view]')){
  const j=roadTrip,b=travel.querySelector('button')
  travel.querySelector('small').textContent=seaLabel(j)
  travel.querySelector('.distance div').style.width=seaProgress(j)+'%'
  b.dataset.act=j.wait?'depart':'pace'
  b.textContent=j.wait?'Depart now':j.fast===1?'Speed up':'Normal'
  travel.querySelector('[data-act=view]').textContent=viewLabel(j)
 }else if(travel&&roadTrip&&!roadTrip.coast&&!roadTrip.marine&&!roadTrip.boarding){
 const percent=tripProgress(roadTrip)
 travel.querySelector('small').textContent=(roadTrip.train?'Sound Line':'Pip  /  Driverless EV')+'  ·  '+percent+'%'
 travel.querySelector('.distance div').style.width=percent+'%'
 travel.querySelector('button').textContent=roadTrip.fast===1?'Speed up':'Normal speed'
 }else $('#near').innerHTML=near
 lastNear=near
 }
 if(escort&&$('#watchTime'))$('#watchTime').textContent=clock
 if(excursion?.kind==='airliner'){
  const f=$('#flightProgress'),v='EA 21 · '+service(excursion.clock)+' · '+Math.ceil((period-excursion.clock)/excursion.speed)+' s'
  if(f&&f.textContent!==v)f.textContent=v
 }
 if(panel==='airport'&&town===5){
  const strip=$('#flightStrip')
  if(strip&&+strip.dataset.minute!==floor(state.minute)){
   strip.dataset.minute=floor(state.minute);strip.innerHTML=flightStrip()
  }
  const f=$('#airStatus'),v=flightStatus(clockEA())
  if(f&&f.textContent!==v)f.textContent=v
 }
 if(t>noticeUntil&&message.textContent)message.textContent=''
}
function dismiss(){$('#letter').classList.add('hide')}
let orbitDrag=false,leavingDraft=false
function dirtyDesign(){
 if(tutorial||viewing||leavingDraft||drawing?.list)return false
 if(drawing){
  const old=parcels[drawing.index]||drawing.initial
  return drawing.p.customName!==old.customName||!sameDesign(drawing.p,old)
 }
 if(!draft)return false
 const old=cityProject(selected)
 return draft.customName!==old.customName||!matchesSite(draft,old)
}
// Only guard user navigation. Completed work, an explicit revert and programmatic
// transitions still use closePanel directly.
function navigateDesign(next){
 if(review)return show()
 if(!dirtyDesign())return next()
 const dialog=document.createElement('dialog')
 dialog.id='designExit'
 dialog.setAttribute('aria-labelledby','exitTitle')
 const old=renameTarget(),p=scheme()
 const rename=old&&p.customName!==old.customName&&(drawing?sameDesign(p,old):matchesSite(p,old))
 const cost=rename?0:drawing?localPrice(p,old):price().cost
 const quote=projectQuote(state,cost,financed)
 const label=rename?'Save name':(drawing?'Apply changes':'Commission')+' · '+roadMoney(quote.now)+(quote.loan?' now':'')
 dialog.innerHTML=feedbackButton+'<small>Unsaved design</small><h2 id="exitTitle">Save changes before leaving?</h2>'+
  '<p>'+(rename?'Renaming is free.':'Saving starts construction. The usual permit and funding checks apply.')+'</p>'+
  '<button class="primary" data-choice="save">'+label+'</button><button data-choice="discard">Discard changes</button>'+
  '<button data-choice="stay" autofocus>Keep editing</button>'
 document.body.append(dialog)
 leavingDraft=true;keys={};pointers.clear()
 function finish(choice){
  dialog.close();dialog.remove();leavingDraft=false
  if(choice==='stay')return
  if(choice==='save'){
   if(rename)renameBuilding()
   else{
    if(drawing)plotAction('apply')
    else submit()
    // A hearing, insufficient cash or a failed siting check leaves the
    // original proposal on screen, as does the next lot of a subdivision.
    if(scheme())return
   }
  }
  closePanel()
  next()
 }
 dialog.oncancel=e=>{e.preventDefault();finish('stay')}
 dialog.onclick=e=>{if(e.target.dataset.choice)finish(e.target.dataset.choice)}
 dialog.showModal()
}
function closePanel(done=false){
 financed=false;bondReview=0
 review=null
 if(hallDraft){hallDraft=null;build()}
 if(drawing){
 const restore=drawing.index>=0
 drawing=null;sample=null;$('#hud').classList.remove('placing')
 if(restore)build()
 }
 panel='';$('#panel').innerHTML=''
 // A lot preview uses an orbit camera. Keep its framing on exit, but
 // release the orbit lock so the next drag pans across town.
 if(draft&&mode===1&&!tutorial){mode=2;aerialStart=null}
 if(draft){if(proposed&&!done)state.taste.declined++;draft=null;proposed=null;streetWidth=state.street;build()}
 updateNav()
}
function updateNav(){
 const active=panel==='inspect'?'explore':['pipWorks','pipLives'].includes(panel)?'pip':transportPanels.includes(panel)?'manage':['cars','fuel','plots','design','village'].includes(panel)?'buildMenu':['community','journal','timeline','population','neighbors','economy','mail','commerce','housing','yard','hydro','groceries','fisheries'].includes(panel)?'manage':panel
 $('nav').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.act===active))
}
function openPanel(which){if(which=='pip'){react(panel=='pip'?'rest':'pleased',.85);state.lastPip=state.seconds;tone(880,.035,.23);tone(1320,.024,.17,.14)}dismiss();if(panel===which)return closePanel();closePanel();panel=which;show();$('#panel').scrollTop=0}
function editor(i,assist=false){
 if(!tutorial)record(state,'design')
 if(town)return startLot()
 if(tutorial){if(tutorial.step>=4)return note('Follow Pip or exit practice to edit the city.');i=2;lesson(2)}
 if(ride)exitTrain()
 if(draft||drawing)closePanel()
 financed=false;bondReview=0
 dismiss();review=null;selected=i;draft={...cityProject(i)};proposed=null;preferred='Self';page=0
 state.taste.visits[i]=(state.taste.visits[i]||0)+1
 curbDraft=state.frontWidths?.[i]??state.street
 panel='design';orbitDrag=false;focusSite();show();$('#panel').scrollTop=0
 if(assist&&!draft.protected&&!state.jobs.find(j=>j.i==i))propose('Pip')
}
// Leasing and public review. No preview mutates an occupied address.
const cityProject=i=>state.jobs.find(j=>j.i===i)?.p||state.lots[i]
const cityName=i=>cityProject(i)?.customName||siteNames[i]
const address=(id,i)=>id?state.region.plots[id][i]?.customName||dayTrips[id]+' · '+(i+1):cityName(i)
const currentSite=()=>drawing?drawing.index:selected
const localBook=()=>state.housing.areas[town]
const scheme=()=>drawing?drawing.p:draft
function nameField(fallback,existing){
 const input='<input id="buildingName" type="text" aria-label="Building name" autocomplete="off" enterkeyhint="done" placeholder="'+fallback+'">'
 return '<label class="nameLabel" for="buildingName">Building name'+(existing?'':' (optional)')+'</label><div class="buildingName">'+input+(existing?btn('rename','Rename','','disabled'):'')+'</div>'
}
function renameTarget(){
 return drawing?parcels[drawing.index]:cityProject(selected)
}
function editName(input){
 const p=scheme(),value=nameHTML(input.value)
 if(value)p.customName=value
 else delete p.customName
 const button=$('[data-act="rename"]')
 if(button)button.disabled=p.customName===renameTarget()?.customName
}
function renameBuilding(){
 const target=renameTarget(),p=scheme()
 if(!target||!p||target.customName===p.customName)return
 if(p.customName)target.customName=p.customName
 else delete target.customName
 syncPeople(state,coords)
 build()
 show()
 note(!save()?saveMessages[saveStatus]:p.customName?'Renamed to '+nameText(p.customName):'Default name restored.')
}
const original=()=>town?parcels[currentSite()]:state.lots[selected]
function listing(p){
 const base=town?metrics.housing.lease-.712*(capacity(p,town)-capacity(original(),town)):survey(state.lots.map((q,i)=>i===selected?p:q)).housing.lease
 return asking(state,coords,base,town,currentSite(),town?p:{...p,newWork:true})
}
const owners=['Patel','Chen','Campos','Vega','James','Kim','Hansen','Fischer','Nakamura','Quinn','Williams','Singh','Cruz','Holm','Nguyen','Wells','Rivera','Martin','Ito','Davies','Tran','Greene','Scott','Park','Ng','Sato','Lopez','Brown','Okafor']
const family=h=>(roster(state)?.get(pid(h))?.name||owners[h.id%owners.length])+' · '+String(h.id).padStart(3,'0')
function homeCount(n){return n+(abs(n)===1?' home':' homes')}
function storeDefaults(p){
 delete p.sideShift
 delete p.plan
 const large=p.style===9
 Object.assign(p,{w:large?18:12,d:large?siteDepth(selected):11,set:0,
  art:false,trees:0,light:true,cover:false,fountain:false,roof:false})
}
function foodSummary(p){
 const f=foodType(p,town),a=town?null:foodForecast(state,coords,town,currentSite(),p)
 return '<small>'+f.brand+'</small>'+row('Service radius',f.radius+' m')+
  (town?'':row('Footprint',p.w+' × '+p.d+' m')+row('Projected customers',homeCount(a.customers))+row('Change in coverage',(a.added>0?'+':'')+homeCount(a.added))+foodMap(a.report,town,a.index))+
  '<p>'+(f.warehouse?'A warehouse club with bulk goods on pallet racks and a refrigerated section.':f===formats[0]?'A corner shop with fresh produce and two grocery aisles.':'A full supermarket with four aisles and a larger refrigerated section.')+' Walk in through the center doors.</p>'
}
function groceriesPanel(){
 const a=foodReport(state,coords,town)
 let html='<small>'+(dayTrips[town]||'Alderton')+' · Food access</small><h2>Groceries</h2>'+
  row('Households in reach',a.served+' / '+a.homes)+row('Sales tax / period','+'+money(a.income))+
  btn('food-build0','Add grocery store · 38 m','primary')+btn('food-build1','Add supermarket · 78 m','action')+btn('foodGuide','On the shelves · Food of the Sound','action')+foodMap(a,town)+
  '<p>Occupied homes'+(town?' and existing cottages':'')+' count once, at the nearest store in range. Distances are straight lines within the district. Each group of up to 35 households generates $1k per period.</p>'
 if(a.farthest)html+=row('Outside coverage',address(town,a.farthest.i))+
  btn('food-locate'+a.farthest.i,'Inspect '+a.farthest.count+' underserved '+(a.farthest.count===1?'home':'homes'),'action')
 for(const {i,f,customers} of a.stores){
  html+='<hr><small>'+address(town,i)+'</small>'+row(f.brand,homeCount(customers))+
   '<div class="buttons">'+btn('food-visit'+i,'Walk inside')+btn('food-locate'+i,'Edit site')+'</div>'+(f.warehouse?staffPanel(i):'')
 }
 return html
}
function visitStore(i){
 const p=town?parcels[i]:state.lots[i]
 if(!foodType(p,town))return
 const f=storeFrame(p,town?null:coords[i])
 tour.stop();following=false
 walkAt(...f.point(0,f.front-.62),-f.a,-.065)
}
function groceryAction(id){
 if(tutorial)return note('Finish practice to plan grocery stores.')
 if(id==='groceries')return openPanel('groceries')
 if(panel!=='groceries'&&panel!=='foodSites')return
 if(id.startsWith('food-visit'))return visitStore(+id.slice(10))
 if(id.startsWith('food-locate')){
  const i=+id.slice(11)
  return town?startLot(null,i):editor(i)
 }
 const k=+id.at(-1)
 if(town){
  lastDesign=preset(15+k)
  return startLot()
 }
 const free=i=>!coords[i].frontage&&!state.lots[i].protected&&!state.jobs.some(j=>j.i===i)
 const i=id.startsWith('food-replace')?parseInt(id.slice(12),10):state.lots.findIndex((p,i)=>p.style===6&&!lotUse(p)&&free(i))
 if(i>=0&&!free(i))return openPanel('groceries')
 if(i<0){
  panel='foodSites'
  const el=$('#panel')
  el.innerHTML=btn('close','×','dismiss','aria-label="Close panel"')+'<small>'+formats[k].name+'</small><h2>Choose a parcel</h2><p>There are no free parking lots. Pick a site to preview replacing it. Occupied homes can trigger a public hearing.</p>'+
   state.lots.map((p,j)=>free(j)?btn('food-replace'+j+'-'+k,cityName(j)+' · '+designName(p),'action'):'').join('')+btn('groceries','Back to groceries','action')
  el.scrollTop=0
  return
 }
 editor(i)
 draft.style=8+k;storeDefaults(draft)
 focusSite();build();show();$('#panel').scrollTop=0
}
let sketching=false
const vacantSite=p=>p.style===6&&!lotUse(p)&&!deckSpaces(p)
function sketchLink(p){
 if(p.style>=4&&!facility(p,town)){
  if(vacantSite(p))return btn('sketch','Draw a new mixed-use building'+(!town?' · Floors & skywalks':''),'action sketchLink')
  return '<p>Custom architecture is available for multi-story buildings, schools and music spaces. Choose a different design to replace this use.</p>'
 }
 return btn('sketch',p.plan?'Edit architecture · '+p.h+(p.h===1?' floor':' floors'):'Draw custom architecture'+(!town&&!facility(p,0)?' · Floors & skywalks':''),'action sketchLink')
}
function supportsRoof(p){
 const top=p.plan?.layers?.at(-1)
 return !top||top.kind==='rooms'&&!top.slope
}
function sketch(){
 const original=scheme()
 if(!original||original.protected||review||sketching)return
 const civic=facility(original,town)
 if(original.style>=4&&!civic&&!vacantSite(original))return
 const p=original.style<4||original.plan?original:civic?
  {...original,h:civicFloors(civic),mat:civic.seats?1:0}:drawing?
  {...preset(1),business:original.business,customName:original.customName,x:original.x,z:original.z,r:original.r}:
  {...original,style:1,mat:1,h:4,light:true}
 sketching=true;keys={};stick.onpointercancel()
 function replace(q){
  if(q!==original&&!drawing&&!civic){
   if(q.plan?.layers){
    delete q.overArcade
    if(!supportsRoof(q))setRoof(q,0)
   }
   reconcile(q,state.lots[selected],0)
  }
  if(q.offices)q.offices=upper(q)
  if(drawing){drawing.p=q;makeSample()}
  else{draft=q;build()}
 }
 function sketchRadius(q){
  const tall=innerWidth<=680&&innerHeight>innerWidth
  // Leave the roof inside the preview above the portrait tool drawer.
  const scale=tall?max(2.28,.93*innerHeight/innerWidth):max(1,1.44*innerHeight/innerWidth)
  return clamp((Math.max(q.w,q.d)*1.1+(4.2+q.h*3.18)*.91)*scale,24,224)
 }
 function frame(q){
  const c=drawing?q:coords[selected],a=drawing?q.r*PI/2:c.angle
  const height=4.2+q.h*3.18
  aim.set(drawing?c.x:siteX(c,q),Math.min(37,height*.44),drawing?c.z:siteZ(c,q))
  tilt=.59;azimuth=-a+.63
  radius=sketchRadius(q)
 }
 let lastHeight=p.h
 openDesk(p,{
  siteContext:town||drawing||civic?null:{state,index:selected,coords,lots:state.lots,street:streetWidth},
  projectFloor(x,y,z){
   const c=coords[selected],a=c.angle
   const [u,v,depth]=project(siteX(c,p)+x*cos(a)+z*sin(a),y,siteZ(c,p)+z*cos(a)-x*sin(a))
   return [u*innerWidth/W,v*innerHeight/H,depth]
  },
  civic,frame,orbit:(dx,dy)=>{azimuth+=dx*.008;tilt=clamp(tilt+dy*.006,.07,1.51)},
  exitPractice:tutorial?endLesson:null,
  zoom:k=>radius=clamp(radius*k,8,230),
  preview(q){
   replace(q)
   if(q.h!==lastHeight){
    aim.y=Math.min(37,(4.2+q.h*3.18)*.44)
    radius=sketchRadius(q)
    lastHeight=q.h
   }
   if(!q.h)return 'Draw at least one bay above the shop.'
   const old=drawing?parcels[drawing.index]:null
   const cost=drawing?localPrice(q,old):price().cost
   if(civic)return civic.name+(civic.seats?' · '+civic.seats+' places':'')+' · '+money(cost)
   return round(floorArea(q))+' m² upstairs · '+homeCount(capacity(q,town))+' · '+money(cost)
  },
  finish(q){
   sketching=false
   replace(q||original)
   if(drawing){drawing.confirm=false;centerLot(true)}
   else{focusSite();if(q&&tutorial)lesson(3)}
   show();$('#panel').scrollTop=0
  }
 })
}
const housingFields=p=>'<div id="housingFields">'+homeControls(p)+'</div>'
const commercialFields=(p,prefix='')=>'<div id="commercialFields">'+fittings(p,prefix,field,choose)+'</div>'
const roofField=(p,prefix='')=>field('Rooftop',choose(prefix+'roof',roofOptions,roofIndex(p)))
const walkField=(p,prefix='')=>field('Covered walk',choose(prefix+'cover',
 ['None','Canopy','Columned arcade',...(p.style<4&&!p.plan?.layers?['Upper floors over arcade']:[])],p.cover?p.arcade?p.overArcade&&!p.plan?.layers?3:2:1:0))
function setWalk(p,value){
 p.cover=value>0
 if(value===3)p.overArcade=true
 else delete p.overArcade
 if(value>=2)p.arcade=true
 else delete p.arcade
}
function updateFittings(p,id,prefix=''){
 if(!(p.style<4||prefix&&p.style===8)||!['layout','shop','offices','h','w','d','set','garage-bays'].includes(id))return
 if(p.offices)p.offices=upper(p)
 // Preview the same occupants as handover without editing the live lease book.
 reconcile(p,original(),town)
 // Leave the active slider in the DOM throughout a drag.
 const fields=$('#commercialFields')
 if(fields&&id!=='shop'){
  const focused=document.activeElement?.id===prefix+id
  fields.innerHTML=fittings(p,prefix,field,choose)
  if(focused&&(id==='layout'||id==='offices'))$('#'+prefix+id).focus({preventScroll:true})
 }
 if(['h','offices'].includes(id)&&$('#housingFields'))$('#housingFields').innerHTML=homeControls(p)
}
function homeControls(p){
 const parking=p.style<4&&town<6&&!tutorial?garageOptions(p,town?'lot-garage':'garage',field,choose):''
 if(!capacity(p,town))return parking
 return parking+
 (p.style<4?btn('walkFlat','Walk through apartment','action'):'')+
 field('Affordable share',choose(town?'lot-reserve':'reserve',shares.map(v=>v+'%'),p.reserve||0))+
 '<div id="leaseInfo">'+leaseInfo(p)+'</div>'
}
function leaseInfo(p){
 const required=parkingMinimum(state,town,p,original(),capacity)
 const i=currentSite(),r=localBook().sites[i],a=hearing(state,town,i,p),fee=grant(p,original(),town)
 let out=(required.notice?'<p>'+required.notice+'</p>':'')+row('Reserved / total',a.quota+' / '+a.n)+row('Est. monthly asking rent',dollars(listing(p)))
 if(a.quota)out+='<p>For incomes up to $4,800/mo. Rent capped at 30% of income or $1,200, whichever is lower. Existing leases remain until turnover. '+(fee?money(fee)+' grant included.':'')+'</p>'
 if(r?.leases.length){
  const h=[...r.leases].sort((a,b)=>b.rent/b.pay-a.rent/a.pay)[0]
  out+='<small>Current tenant · '+family(h)+'</small>'+row(dollars(h.rent)+' / '+dollars(h.pay)+' income',round(100*h.rent/h.pay)+'%'+(h.limited?' · capped':''))
 }
 if(a.demand)out+='<p class="petition">'+a.signatures+' signatures · “'+a.demand+'.”</p>'
 return out
}
let housingPage=0,review=null,tenantSite=-1
function housingPanel(){
 const m=state.housing,d=localBook(),a=totals(state,town),trend=d.trend
 let out='<small>'+ (dayTrips[town]||'Alderton Quay')+' · Period '+m.cycle+'</small><h2>Housing & residents</h2>'+
 '<div class="tabs">'+['Market','Tenants','Campaigns'].map((v,i)=>btn('hPage'+i,v+(i===2&&a.petitions?' · '+a.petitions:''),housingPage===i?'active':'')).join('')+'</div>'
 out+=btn('ps-all',badge(state),'action')
 if(housingPage===0){
  const start=trend[0],net=start?a.occupied-start[0]:0
  out+=row('Occupied / total',a.occupied+' / '+a.homes)+row('Vacant homes',a.vacant)+row('Mean monthly rent',a.occupied?dollars(a.rent):'—')+row('Affordable leases / reserved',a.restricted+' / '+a.quota)+row('Paying over 35% of income',a.strained)
  if(start&&trend.length>1){
   out+='<hr><small>Last '+trend.length+' periods · occupied homes</small>'
   const peak=max(...trend.map(v=>v[0]),1)
   out+='<div class="occupancy">'+trend.map(([n])=>'<i style="height:'+max(2,n*100/peak)+'%" title="'+n+'"></i>').join('')+'</div>'
   out+=row('Net households',(net>0?'+':'')+net)+row('Rent then / now',dollars(start[1])+' → '+dollars(a.rent))
  }
  out+='<hr>'+row('New households',d.arrivals)+row('Displaced',d.displaced)+row('Rehoused locally',d.returned)+row('Looking for housing',d.displaced-d.left-d.returned)+row('Left the district',d.left)
  out+=btn('hPage1','Browse homes & tenants','action')+'<p>Editable homes only. Signed rents can rise by up to '+rentCapPercent+'% each lease year. After '+stressDays+' consecutive days above 39% of income after car costs, tenants seek cheaper housing. Displaced households have first choice for eight days.</p>'
  for(const n of m.news.filter(n=>n.id===town).slice(0,8))out+='<p><small>Period '+n.at+'</small><br>'+n.msg+'</p>'
 }else if(housingPage===1){
  if(tenantSite>=0&&d.sites[tenantSite]){
   const r=d.sites[tenantSite],n=capacity(town?parcels[tenantSite]:state.lots[tenantSite],town)
   out+=btn('hPage1','All addresses','action')+'<h3>'+address(town,tenantSite)+'</h3>'+row('Asking rent',dollars(r.ask))+row('Occupied',r.leases.length+' / '+n)
   const previous=town?[]:former(state,town,tenantSite)
   if(previous.length)out+='<hr><small>People who lived here</small>'+previous.map(p=>btn('ps-'+p.id,p.name,'action')).join('')
   out+=btn('hSite'+tenantSite,'Open design & preview','primary')+'<hr><small>Leases · highest burden first</small>'
   for(const h of r.leases.slice().sort((a,b)=>b.rent/b.pay-a.rent/a.pay)){
    out+=btn('ps-'+pid(h),family(h),'action')+row('Rent after car costs',round(100*h.rent/max(1,h.pay-transportCost(state,h)))+'%'+(h.limited?' · capped':h.stress?' · at risk for '+h.stress+' of '+stressDays+' days':''))+
     '<p>'+dollars(h.rent)+' rent / '+dollars(h.pay)+' income<br>'+h.tenure+' periods here'+(h.from===town?' · rehoused':'')+'</p>'
   }
   return out
  }
  out+='<p>Open an address to tour a flat or plan changes. Lower-income tenants get priority for reserved homes.</p>'
  const seeking=m.queue.filter(h=>h.from===town)
  if(seeking.length)out+='<small>Waiting for homes · '+seeking.length+'</small>'+seeking.slice(0,4).map(h=>row(family(h),dollars(rentBudget(h))+' budget')).join('')+'<hr>'
  if(!a.homes)out+=btn(town?'newLot':'design','Build a home','action')
  d.sites.forEach((r,i)=>{
   const n=capacity(town?parcels[i]:state.lots[i],town)
   if(!n){
    if(!town&&former(state,town,i).length)out+=btn('hLeases'+i,address(town,i)+' · Former residents','action')
    return
   }
   out+=btn('hSite'+i,address(town,i)+' · '+r.leases.length+'/'+n+' · '+dollars(r.ask),'action')
   const h=r.leases.slice().sort((a,b)=>b.rent/b.pay-a.rent/a.pay)[0]
   out+=h?btn('hLeases'+i,'Leases · '+family(h)+' · '+round(100*h.rent/h.pay)+'%'+(h.limited?' capped':h.stress?' at risk':''),'leaseList'):'<p>Available to let</p>'
  })
 }else{
  out+=row('Transit campaigns won',d.wins)+row('Projects approved over objections',d.overruled)
  if(!a.petitions)out+='<p>No open transit petitions. Residents review proposals when you submit them.</p>'
  d.sites.forEach((r,i)=>{
   if(!r.signers)return
   const {x,z}=town?parcels[i]:coords[i]
   out+='<hr><small>'+address(town,i)+' · '+r.signers+' signatures</small><p class="quote">“We need a stop within walking distance.”</p>'
   for(const h of r.leases.slice(0,Math.min(r.signers,2)))out+=btn('ps-'+pid(h),'Meet tenant · '+family(h),'action')
   out+=serviceAt(state,town,x,z)?'<p>Service in place. Residents review it next period.</p>':btn('hBus'+i,'Sketch a bus stop within 32 m','action')
  })
  if(a.petitions)out+=town?btn('metro','Plan a rail connection','action'):state.transit===0?btn('transit','Increase Sound Line service · $240k','action'):''
  for(const n of m.news.filter(n=>n.id===town&&/signatures|opposed/.test(n.msg)).slice(0,6))out+='<p>'+n.msg+'</p>'
 }
 return out
}
function publicReview(p,command){
 const i=currentSite(),a=hearing(state,town,i,p)
 if(!a.signatures||tutorial)return false
 const fingerprint=JSON.stringify([town,i,p,a,command])
 if(review===fingerprint){
  review=null
  decide(state,town,i,p,i<0?dayTrips[town]:address(town,i))
  return false
 }
 review=fingerprint
 const el=$('#panel')
 el.innerHTML='<div class="hearingInfo" tabindex="0"><small>Public hearing · '+a.signatures+' signatures · Paused</small><h2>Residents object</h2><p class="quote">“'+a.demand+'.”</p>'+
 row('Homes proposed',a.n)+row('Affordable homes',a.quota)+row('Households displaced',a.lost)+row('Affordable homes lost',a.cut)+
 (!town?demolitionWarning(state.lots[i],p,state.lostLandmarks.includes(i)):'')+
 impact(state,localBook().sites[i],a.lost)+
 '<p>'+(a.lost?'Keep more homes on site or let tenants seek another address.':a.cut?'Restore the reserved homes to keep the agreement.':'Set aside at least 20% to meet the request.')+'</p>'+
 '</div><div class="hearingActions">'+
 (!a.lost&&!a.cut?btn('hAccept','Reserve 20% and review costs','primary'):'')+
 btn('hRevise','Revise proposal','action')+btn('hProceed','Approve over objections','action')+'</div>'
 el.scrollTop=0
 return true
}
// Match the painted shutter and lift in the same frame as the lot mesh.
// Only a front-facing tap close to the entrance bypasses the design desk.
function nearGarage(ray){
 const sites=town?parcels:state.lots
 return sites.findIndex((p,i)=>{
  const deck=deckSpaces(p)
  if(!deck&&!garage(p).spaces&&!p.extraBays)return false
  const c=town?p:coords[i],a=town?p.r*PI/2:c.angle
  const dx=pos.x-(town?p.x:siteX(c,p)),dz=pos.z-(town?c.z:siteZ(c,p))
  if(hypot(dx,dz)>24)return false
  const {scaleX,scaleZ,width,depth,center}=town?lotFrame(p):{scaleX:1,scaleZ:1,width:p.w,depth:p.d,center:0}
  const half=deck?1.69:doorSpan(p,width)/2
  const u=dx*cos(a)-dz*sin(a)-(deck?6.52:width/2-half-.16)*scaleX
  const v=dz*cos(a)+dx*sin(a)-((deck?4.54:depth/2+.62)-center)*scaleZ
  if(v<0||hypot(u,v)>(ray?10:5)||closedForWork(i))return false
  if(!ray)return true
  const d=ray.direction,toward=-d.z*cos(a)-d.x*sin(a)
  if(toward<=0)return false
  const t=v/toward,h=pos.y+d.y*t-(town?.074:0)
  return t<=11&&h>=0&&h<=(deck?3.62:3.2)&&abs(u+t*(d.x*cos(a)-d.z*sin(a)))<half*scaleX
 })
}
function garageDirectory(){
 const sites=town?state.region.plots[town]:state.lots
 let list=town?'':btn('visitGarage--1','North Basin deck','action')
 sites.forEach((p,i)=>{
  if(garageLevels(p).length&&!closedForWork(i))list+=btn('visitGarage-'+i,address(town,i),'action')
 })
 return list?'<small>Walk inside a garage</small>'+list+'<hr>':''
}
function garageLink(p){
 if(tutorial||town>=6||!garageLevels(p).length)return ''
 return btn('walkGarage',sameParking(p,original())?'Walk inside garage':'Preview garage interior','action')
}
function sameParking(p,old){
 return old&&deckSpaces(p)===deckSpaces(old)&&garage(p)===garage(old)&&p.extraBays===old.extraBays
}
function enterGarage(index,design=false){
 if(tutorial||town>=6||ride||following||landing||review)return note('Finish your trip or review before entering.')
 const basin=!design&&!town&&index===-1,old=(town?state.region.plots[town]:state.lots)[index]
 const p=design?scheme():old,levels=garageLevels(p,basin)
 if(!levels.length||!design&&!basin&&closedForWork(index))return
 if(design&&town&&issue())return note('Place the proposal on open land first.')
 const preview=design&&!sameParking(p,old)
 const parked=preview?new Map():parkedBays(vehicleTraffic(state,town),index)
 const name=basin?'North Basin deck':p.customName||(index<0?'New garage':address(town,index))
 const site=deckSpaces(p)?town?{x:p.x,z:p.z,a:p.r*PI/2,base:.154}:
  {x:siteX(coords[index],p),z:siteZ(coords[index],p),a:coords[index].angle,base:.08}:null
 const bay=panel==='cars'&&inspectedCar?[...parked].find(([,c])=>c.id===inspectedCar)?.[0]:null
 const match=levels.findIndex(l=>bay>=l.first&&bay<l.first+l.count)
 startInterior({index,p,garage:true,preview,levels,parked,name,site,level:max(0,match)})
 updateGarage()
}
function updateGarage(){
 const v=viewing,{levels,level,parked,site}=v
 const room=v.room=garageRoom(levels[level],level,parked,site)
 const label=v.preview?'Preview':room.cars.length+' / '+levels[level].count+' parked'
 $('#flat').innerHTML='<small>'+v.name+' · '+label+'</small><div>'+
  choose('garageLevel',levels.map(l=>l.label+' · '+l.first+'–'+(l.first+l.count-1)),level)+
  btn('garageEntry','Entry')+btn('flatPhoto','Photo')+(!v.panel?btn('flatDesign','Design'):'')+btn('flatBack',v.panel?'Back':'Back outside','primary')+
  '</div><div id="bayInfo" role="status">'+(room.cars.length?'Tap a car for details · ':'')+'Clock paused</div><span>Walk with WASD or stick · Drag to look</span>'
 $('#garageLevel').setAttribute('aria-label','Garage level and bay numbers')
 build();standInGarage()
}
function standInGarage(){
 const r=viewing.room,[x,z]=r.world(-r.X+.95,4.65)
 pos.set(x,r.y+1.59,z)
 yaw=turnGoal=Math.atan2(r.X-.95,7.65)-r.a
 pitch=lookGoal=-.09
 velocity.set(0,0,0)
}
function startInterior(details){
 viewing={mode,pos:pos.clone(),yaw,pitch,turnGoal,lookGoal,panel,scroll:$('#panel').scrollTop,...details}
 dismiss();hideTip();tour.stop()
 panel='';mode=0;keys={};velocity.set(0,0,0);stick.onpointercancel()
 f=focalLength()
 $('#hud').classList.add('viewing')
}
function enterFlat(hit=null){
 const p=hit?.p||scheme()
 if(!p||p.style>=4||!capacity(p,town)||review)return
 if(!hit&&town&&issue())return note('Place the proposal on open land first.')
 startInterior({p,level:max(upper(p)+1,Math.ceil(p.h/2)),side:0,index:currentSite(),...hit})
 updateFlat()
}
function visitLobby(){
 const v=viewing
 v.stopPurr?.();v.stopPurr=null;v.catParts=null;v.lobby=true
 const notes=lobbyNotes(town,v.index,state.day)
 v.room=lobbyRoom(notes)
 $('#flat').innerHTML='<small>Lobby · Neighbours</small><div>'+
  btn('readNotes','Read notes')+btn('toFlat','Return to apartment','action')+btn('flatPhoto','Photo')+practiceExit()+
  btn('flatBack',v.bay!=null?'Back outside':'Back to design','primary')+'</div><small id="lobbyText" aria-live="polite"></small>'
 build()
 pos.set(0,1.59,W<H?1.41:.44)
 yaw=turnGoal=pitch=lookGoal=0
 velocity.set(0,0,0)
}
function updateFlat(){
 viewing.lobby=false
 const v=viewing,{p}=v
 const levels=residentialLevels(p)
 if(!levels.includes(v.level))v.level=levels.find(n=>n>=v.level)??levels.at(-1)
 const level=v.level
 v.stopPurr?.();v.stopPurr=null;v.catParts=null
 const site=town?null:coords[v.index],direct=v.bay!=null
 const sides=v.sides=[0,1,2,3].filter(k=>!p.plan?.layers||apartmentBays(p,site,level,k).length)
 if(!sides.includes(v.side))v.side=sides[0]??0
 const side=v.side
 const units=direct?apartmentBays(p,site,level,side):[]
 if(direct)v.bay=max(0,min(v.bay,units.length-1))
 const home=homeAt(state,town,v.index,p,site,level,side,v.bay)
 v.resident=direct&&state.minute>=330&&state.minute<1410&&home.adults?.map(id=>roster(state).get(id))
  .find(p=>activity(state,p,coords)?.how==='private')
 const room=v.room=apartment(p,site,level,side,town,units[v.bay],home)
 const direction=k=>p.plan?.layers?['Front','Right','Rear','Left'][k]:['South','East','North','West'][(round(room.a*2/PI)+4-side+k)%4]
 $('#flat').innerHTML='<small>'+ (p.customName||(v.index<0?dayTrips[town]:address(town,v.index)))+' &nbsp; / &nbsp; '+(direct?'':'Preview · ')+nameHTML(home.label)+(room.cat?' · Tap the cat to pet it':'')+'</small><div>'+
 choose('floorLevel',levels.map(n=>'Floor '+n),levels.indexOf(level))+choose('facing',sides.map(direction),sides.indexOf(side))+
 (direct?choose('unitBay',units.map((_,i)=>'Bay '+(i+1)),v.bay):'')+
 (room.cat?btn('playCat','Feather toy','primary'):'')+btn('flatWindow','Window')+btn('flatDoor','Entry')+btn('flatLobby','Lobby notes')+btn('flatKitchen','Kitchen')+btn('flatPhoto','Photo')+btn('books','Read')+(direct&&state.lantern.owned.length?btn('lantern','Souvenirs'):'')+(direct?btn('flatDesign','Design'):'')+practiceExit()+btn('flatBack',direct?'Back outside':'Back to design','primary')+'</div><small id="kitchenLabel"></small><span>Walk with WASD or stick · Drag to look · F to photograph · Clock paused</span>'
 build();standInFlat(false)
}
function standInFlat(window){
 $('#kitchenLabel').textContent=''
 const r=viewing.room,[x,z]=r.world(window?r.windowU:.14,window?r.Z-.57:-r.Z+1.33)
 const look=W<H?(r.home.reverse?-.17:.16):.025
 pos.set(x,r.y+1.59,z);yaw=turnGoal=PI-r.a-(window?0:look);pitch=lookGoal=window?-.17:-.135
 velocity.set(0,0,0)
}
function leaveFlat(){
 const v=viewing;v.stopPurr?.();viewing=null;f=focalLength()
 mode=v.mode;pos.copy(v.pos);yaw=v.yaw;pitch=v.pitch;turnGoal=v.turnGoal;lookGoal=v.lookGoal
 keys={};stick.onpointercancel();velocity.set(0,0,0)
 $('#hud').classList.remove('viewing');$('#flat').innerHTML=''
 panel=v.panel;build();if(panel)show();$('#panel').scrollTop=v.scroll
}
let offer=-1,econView='overview',plannedLayout=0
function shopAction(id){
 if(tutorial)return note('Exit practice to invite a business.')
 if(id==='commerce'||id==='dining'||id.startsWith('dining-')||id.startsWith('menus-')){
  offer=-1;econView=id==='commerce'?'overview':'opportunities-'+id;plannedLayout=0
  if(panel!=='commerce')openPanel('commerce')
  else show()
 }else if(panel==='commerce'){
  if(id.startsWith('eco-')){
   const key=id.slice(4)
   if(key.startsWith('plan-')){plannedLayout=+key.split('-')[1];return shopAction('shopSite')}
   if(/^(policy|bid|pass|start|relief|kitchen)-/.test(key)){
    const text=economicDecision(state,coords,town,key)
    if(!text){show();return note('Offer changed. Check the vacancy, terms and treasury.')}
    undoLot=null;history(text);note(text)
    if(!key.startsWith('policy-')){
     econView=key.startsWith('kitchen-')?'opportunities-menus-'+key.split('-')[2]:key.startsWith('pass-')?'opportunities':'businesses'
     build()
    }
    metrics=survey();save()
   }else{econView=key;offer=-1;plannedLayout=0}
   show();if(!key.startsWith('policy-'))$('#panel').scrollTop=0
   return
  }
  const i=Number(id.split('-')[1])
  if(id.startsWith('offer-')){offer=i;show()}
  else if(id==='shopSite'){
   if(town){lastDesign={...preset(8),layout:plannedLayout,w:16,d:14};return startLot()}
   const free=state.lots.findIndex((p,i)=>p.style===6&&!lotUse(p)&&!p.protected&&!state.jobs.some(j=>j.i===i))
   if(free<0)return note('Choose a parcel in Build to add apartments.')
   editor(free);draft.style=1;draft.h=3;draft.light=true;draft.layout=plannedLayout;focusSite();build();show()
  }else if(id.startsWith('dineIn-')){
   const matches=v=>v.id===i&&v.menus?.length
   const r=(venueRooms.find(matches)||bookRooms.find(matches))?.room
   if(!r||closedForWork(i))return note('The dining room is unavailable.')
   const door=point(r,0,r.d/2-1/r.sz)
   return walkAt(door.x,door.z,-r.angle,.04)
  }else if(id.startsWith('shopVisit-')){
   if(town)return visitLot(parcels[i])
   const c=coords[i];return walkAt(c.x+sin(c.angle)*12,siteZ(c,state.lots[i]),-c.angle,.06)
  }else if(id.startsWith('invite-')&&invite(state,town,i,offer)){
   undoLot=null
   const line=firms[offer].name+' opened at '+address(town,i)
   history(line);offer=-1;build();metrics=survey();save();show();note(line)
  }
 }
 $('#panel').scrollTop=0
}
let fieldKey=''
const coastView={block:0,side:0,lot:0,scope:1,kind:1}
const censusView={town:-1,year:-1,tab:0}
let carPage=0,inspectedCar=0
const hubs=[...transportPanels,'fisheries','cars','fuel','population','nature','naturalist','field','foodGuide','explore','buildMenu','manage','views','walkLoops','journal','neighbors','timeline']
let communityTab=0
function communityDefaults(p){
 delete p.sideShift
 Object.assign(p,{w:16,d:14,set:0,trees:0,light:true,cover:false,roof:false,art:false,fountain:false})
 delete p.plan
}
function communityAction(key){
 if(tutorial)return note('Finish practice to plan local services.')
 const k=Number(key.at(-1))
 if(key.length===1){
  communityTab=k
  if(panel!=='community')openPanel('community')
  else show()
  $('#panel').scrollTop=0
  return
 }
 if(panel!=='community')return
 if(key.startsWith('work')){
  if(!upgrade(state,town,k))return note('Check the treasury before funding this project.')
  buildTravel(state,roster(state),coords)
  metrics=survey();save();show()
  return
 }
 if(key.startsWith('build')){
  if(town)return startLot(null,-1,false,preset(17+k))
  const i=state.lots.findIndex((p,j)=>!coords[j].frontage&&p.style===6&&!lotUse(p)&&!p.protected&&!occupiedGarden(j)&&!state.jobs.some(job=>job.i===j))
  if(i<0)return note('Choose a replacement site in Build → Design, then select '+facilities[k].name+'.')
  editor(i)
  draft.style=10+k;communityDefaults(draft)
  focusSite();build();show()
  return
 }
 const v=localDay(state,town,coords),gig=key==='gig'
 const spot=gig?v.venue:[...v.campuses,...v.rooms,...v.stages,...v.stores].find(b=>b.i===Number(key.slice(5)))
 if(!spot||gig&&!v.live)return
 if(gig)setClockMinute(1260)
 const angle=spot.angle??0,r=gig?(spot.indoor?4.2:5.5):8
 walkAt(spot.x+sin(angle)*r,spot.z+cos(angle)*r,-angle,gig?.06:-.12)
}
let neighborIndex=-1
function hubPanel(page=panel){
 const place=dayTrips[town]||'Alderton'
 const link=(id,title)=>btn(id,title,'action')
 const head=title=>'<small>'+place+' &nbsp; / &nbsp; '+dateStr()+'</small><h2>'+title+'</h2>'
 const group=(title,items)=>'<section><h3>'+title+'</h3>'+items+'</section>'
 const tile=(id,symbol,title,keywords='')=>btn(id,icon(symbol)+'<span>'+title+'</span>','tile',keywords?'data-search="'+keywords+'"':'')
 const menu=(title,primary,groups)=>head(title)+'<div class="tools">'+
  '<input type="search" id="toolFilter" aria-label="Search '+title+'" placeholder="Search '+title+'…" autocomplete="off">'+
  btn('findMore',icon('search')+'Search everywhere','findMore','hidden')+'<div class="quick">'+primary+'</div>'+groups+'<p hidden role="status">No matches in '+title+'.</p></div>'
 const paper=link('journal','The Alderton Journal')
 const bus=town<6?link('buses','Plan bus routes')+link('bikes','Bike lanes & bike share'):''
 const local=town?link('town','Explore '+place):''
 const notes=link('neighbors','Hear from neighbors')
 const firms=link('commerce','Local economy · Invite businesses')
 if(page==='fisheries')return fishery.panel(state,town,{btn,row,money})
 if(page==='nature'||page==='naturalist')return nature.panel(state,town,btn,pos,t,nearbyLife(),page==='naturalist')
 if(page==='foodGuide')return head('Food of the Sound')+foodGuide(state,town,btn,address)
 if(page==='field')return localLantern()+machineLinks(fieldKey)+link('nature','Natural history · On foot with Pip')+fieldBook(state,town,fieldKey,btn)
 if(page==='population')return demographics(state,metrics,censusView,btn,row)
 if(page==='timeline')return timelinePanel(state,btn,row)
 if(page==='journal')return newspaper(state,coords,town,place,dateStr(),btn)
 const automatic=watchAvailable()?'<div class="buttons">'+btn('walkLoops',icon('walk')+'Auto-walk')+btn('screensaver',icon('film')+'Screensaver')+'</div>':''
 if(page==='walkLoops')return head('Auto-walk')+
  '<p>Start at the first stop and follow a loop through '+place+'. Drag to look around. Move or press Stop to take over.</p>'+
  circuits[town].map(([title],i)=>link('loop-'+i,icon('walk')+title)).join('')+link('views','Back to views')
 if(page==='views')return head('Views')+
  '<div class="viewModes">'+['Walk','District orbit','City view','Cinema','Photo'].map((name,i)=>btn(navActs[i],icon(navActs[i])+name,mode===i?'primary':'action')).join('')+'</div>'+
  (phoneMode&&mode!==3&&!landing?link('recenterCamera','Recenter camera'):'')+automatic+link('shareView',icon('camera')+'Share this view')+(hasPhoto()?link('shareLast','Share last photo'):'')+
  '<p>Pinch or scroll out to see the city, then the atlas. Drag in city view to pan. Press F or hold in Photo mode to save.</p>'+dragOptions()
 if(page==='explore'){
  const walking=!mode&&!ride&&!following&&(!cycling||onRoof||platform)
  const movement=walking?tile('walkPace','pace',walkPace())+
   (!cycling&&(landing||fieldOnFoot())?tile('crouch','low',crouched?'Stand up':'Crouch'):''):''
  const jumps=canJump()?group('Go to a landmark','<div class="tiles">'+localTargets().map(p=>tile('jump-'+p.go,p.symbol,p.name)).join('')+'</div>'):''
  const offices=town===5?link('desks-port',ellisOffice.name):town?'':state.lots.map((p,i)=>office(p)&&!closedForWork(i)?link('desks-'+i,'Office · '+cityName(i)):'').join('')
  return menu('Explore','<div class="tiles">'+
   (town>=6?tile('airHome','plane','Fly to Port Ellis'):tile('ride','rail','Car or train'))+
   tile('passage','boat','Ferries','inside passage ferry')+tile('airport','plane','Airport','port ellis')+
   (mode?tile('walk','walk','Walk here'):tile('plan','orbit','City view'))+movement+'</div>'+local,
   jumps+group('Getting around',link('worldMap','World atlas · Towns & forest')+link('mapsSound','Illustrated maps')+
    link('grid',town>=6?'Paths & boardwalks':'Edit street sections · Choose a block')+(mode?link('plan','City view · Pan across town'):'')+
    (!tutorial&&(town===0||town===5)?link('coast','Coast Road · Walk or drive'):'')+(tutorial?'':link('north-board','Longwater towns · Flights & ferries')))+
   group('Walks & sightseeing',automatic+link('field','Field walks · '+localWalks[town].length+' places')+
    (town?town<6?link('scenic','Take the long way'):'':link('water','West Promenade')+link('orca','Orca watch')+link('ferry','Scenic harbor circuit'))+
    link('camera','Take a photograph'))+
   group('Wildlife & forest',link('nature','Natural history · Wildlife & tides')+whales.watchLink(town,btn)+link('fisheries','Fishing · Cast a line or join a crew')+
    link('longwater','Longwater Rainforest')+(tutorial?'':link('forestRangers','Robotic forest rangers · Follow a patrol')))+
   group('Local life',link('books','Books of the Sound · Read & collect')+link('foodGuide','Food of the Sound · Local favorites')+notes+paper+offices)+
   (tutorial?'':group('Robots & mysteries',link('firstMachine',machine.label(state))+link('listeningStation','Longwater Listening Station · Play tapes')+(!ride?link('repairs','Storm repairs · Watch the machines'):''))))
 }
 if(transportPanels.includes(page))return transportPanel(state,town,page,{head,row,btn,field,choose,money:roadMoney,coords,address,people:roster(state)})
 if(page==='cars')return head('Cars & parking')+garageDirectory()+btn('transport','Daily travel & policy','storyLink')+registry(state,town,carPage,{btn,row,address,people:roster(state)},inspectedCar)
 if(page==='fuel')return head('EV charging & gas')+fuelPanel(state,town,{row,btn,money})
 if(page==='buildMenu')return menu('Build','<div class="tiles">'+tile('newBuilding','building','Building','new building')+
  tile('green-4','park','Park','new public park')+tile('grid','street',town>=6?'Boardwalks':'Streets','edit street sections paths')+
  tile('nursery','park','Trees','trees plants')+(town<6?tile('buses','bus','Bus routes','plan bus routes'):tile('wharf','boat','Ferry terminal'))+
  tile('newSettlement','home','Settlement','start a settlement connect to a town')+'</div>',buildCatalog({
  town,sites:town?parcels:state.lots,selected,plantings:parcels.length,port:ports[town],
  btn,link,firms,address,designName
 }))
 if(page==='manage')return menu('Manage','<div class="tiles">'+tile('economy','treasury','Treasury','income municipal bonds')+
  tile('population','people','Population · '+metrics.populations[town].toLocaleString(),'migration')+
  tile('housing','home','Housing','residents')+tile('commerce','shop','Businesses','local economy invite businesses')+tile('mail','mail','Letters','commissions')+
  tile('journal','book','Journal')+'</div>',
  group('Housing & community',notes+link('community-0','Schools & childcare')+link('community-1','Accessibility')+link('community-2','Local music'))+
  group('Businesses & industry',link('groceries','Grocery access')+link('fisheries','Fisheries · Fleet, quotas & markets')+link('hydro','Stillwater hydropower')+link('yard','Bellhaven Shipyard'))+
  (town<6?group('Transportation',link('transport','Transportation & hearings')+link('cars','Cars & parking')+bus):'')+
  group('Records',link('timeline','City timeline')))
 const people=voices(state,coords,town,address)
 if(neighborIndex>=0)people.sort((a,b)=>Number(b.i===neighborIndex)-Number(a.i===neighborIndex))
 const unique=people.filter((p,i)=>p.petition||people.findIndex(q=>q.text===p.text)===i)
 return head('Neighborhood notes')+link('ps-all',badge(state))+unique.slice(0,6).map(p=>'<article class="report"><small>'+p.who+' · '+p.place+'</small><p class="quote">“'+p.text+'”</p>'+link(p.go,p.label)+(p.person?btn('ps-'+p.person,'Meet '+p.who+' →','storyLink'):'')+'</article>').join('')+link('housing','All households & petitions')
}
function pipPanel(){
 const v=state.taste,last=v.built.at(-1)
 const fav=Object.keys(v.visits).sort((a,b)=>v.visits[b]-v.visits[a])[0]
 const i=state.lots.findIndex((p,i)=>!p.protected&&!state.jobs.some(j=>j.i===i)&&(p.style===6||!p.trees))
 // Keep the displayed suggestion stable until the player acts on it.
 const idea=tip||recommend(state,town)
 shownIdea=idea
 hideTip()
 let html='<small>Field journal</small><h2>Pip</h2>'
 if(idea)html+='<p class="quote">“'+idea.pip+'”</p>'+btn(idea.go,'Show me','primary')+
  '<div class="buttons">'+btn('deferIdea','Maybe later')+btn('dismissIdea','Dismiss')+'</div>'
 if(!tutorial)html+=btn('firstMachine',machine.label(state),'action')
 html+=btn('pipLives','Meet the Pips · Nearby & friends','action')+btn('pipWorks','Pip workshops & charging','action')
 html+=btn('ps-all',badge(state),'action peopleLink')+btn('neighbors','Notes from neighbors','action')+postcardButton()+btn('naturalist','Pip’s field journal','action')+btn('explore','Outings & travel','action')
 if(!town&&i>=0)html+=btn('pipsite'+i,'Preview Pip’s proposal','action')
 if(!town)html+=btn('lesson','Start practice walkthrough','action')
 html+=pipMemory.panel(state,town)
 if(last)html+='<p class="quote">“I kept your '+mats[last.mat].toLowerCase()+' sample.”</p>'
 if(town)html+=row('Visits',state.region.life[town].visits||1)+row('Saved viewpoints',state.region.life[town].memories?.length||0)
 html+=row('Most visited',fav!=null?cityName(+fav):'—')+row('Shared designs',v.accepted+v.edited)+row('Photographs',sum(Object.values(v.photos),n=>n))
 if(previous&&!town)html+='<hr><p>'+cityName(previous.i)+' used to be '+designName(previous.p).toLowerCase()+'.</p>'+btn('previous','Preview the former design','action')
 return html+'</details>'+btn('tipToggle',tipsOn?'Turn off Pip’s hints':'Enable Pip’s hints','action')+
  `<a class="pipFeedback" ${feedbackTarget}>${icon('mail')} Send feedback</a>`
}
const feedbackLinks=`<div class="feedback">
 <a ${feedbackTarget}>${icon('mail')} Send feedback</a>
 <span>Opens a private form in a new tab. Screenshots and recordings are optional.</span>
</div>`

function show(){
 if(skipping)return
 review=null
 let el=$('#panel'),scroll=el.scrollTop
 let html=btn('close','×','dismiss','aria-label="Close panel"')
 const head=(a,b)=>'<small>'+a+'</small><h2>'+b+'</h2>'
 if(panel==='inspect')html+=propertyCard()
 else if(panel==='north')html+=northernPanel(state,town,northPage,northIndex,btn,row)+btn('mapsNorth','Illustrated maps','action')
 else if(panel==='pipWorks')html+=pipWorks.panel(state,town,pos,btn)
 else if(panel==='pipLives')html+=pipStreet.panel(state,town,pos,btn,row)
 else if(panel==='repairs')html+=repairPanel(state,town,streetWidth,btn)
 else if(panel==='coast')html+=coastPanel(state,town,coastView,!!roadTrip,{btn,row,choose,money})
 else if(hubs.includes(panel))html+=hubPanel()
 else if(panel==='community')html+=communityPanel(state,town,coords,communityTab,{btn,row})
 else if(panel==='commerce')html+=localPanel(state,town,coords,econView,offer,{row,btn,money,address,choose})
 else if(panel==='people'){
  html+=peoplePanel(state,journal,{btn,row,dollars,coords,actors})
  const person=roster(state).get(journal.id)
  if(person?.status==='housed'&&journal.view===0){
   const car=state.vehicles.cars.find(c=>c.owner===person.id)
   if(car)html+='<hr><small>Registered car</small>'+carRecord(state,car,{row,address})+(person.d===town?btn('cars','Cars & parking','action'):'')
  }
  if(person?.status==='housed'&&person.d===town&&person.h&&journal.view===0){
   const request=voices(state,coords,town,address,person).find(n=>n.person===person.id)
   if(request)html+='<article class="report"><small>From my street</small><p class="quote">“'+request.text+'”</p>'+btn(request.go,request.label,'action')+'</article>'
  }
 }
 else if(panel==='groceries')html+=groceriesPanel()
 else if(panel==='yard'||panel==='hydro')html+=industryPanel(state,town,panel,{btn,row,money})
 else if(panel==='housing')html+=housingPanel()
 else if(panel==='airport')html+=airportPanel()
 else if(panel==='outside')html+=outsidePanel(state,outsideView,btn,row)
 else if(panel==='airline')html+=airlinePanel(state,btn)
 else if(panel==='airOps')html+=airEconomy.panel(state,{btn,row,money})
 else if(panel==='wharf')html+=wharfPanel()
 else if(panel==='plots')html+=plotPanel()
 else if(panel==='village')html+=villagePanel()
 else if(panel==='postcards')html+=postcardPanel()
 else if(panel=='design'){
 let p=draft,busy=state.jobs.find(j=>j.i==selected)
 html+='<small>Architect’s desk &nbsp; / &nbsp; '+String(selected+1).padStart(2,'0')+'</small>'+choose('parcel',state.lots.map((_,i)=>cityName(i)),selected,'full')
 const editable=!busy&&!p.protected&&!exitAt(state.region,0,p,selected)
 const canSketch=editable&&(p.style<4||vacantSite(p)||facility(p,0))
 if(editable&&page===0)html+=field('Design',designPicker(p,false,styles,!!coords[selected].frontage))+(canSketch?sketchLink(p):'')
 html+='<details class="siteTools"'+(el.querySelector('.siteTools')?.open?' open':'')+'><summary>Name &amp; camera</summary>'+nameField(siteNames[selected],true)+
   '<div class="buttons">'+btn('panDrag',orbitDrag?'Drag to orbit · Switch to pan':'Drag to pan · Switch to orbit')+btn('recenter','Recenter')+'</div><div class="buttons">'+btn('spinLeft','↶ Orbit left')+btn('spinRight','Orbit right ↷')+'</div></details>'
 html+=pipMemory.site(state,selected)
 if(!busy)html+='<div id="garageAccess">'+garageLink(p)+'</div>'
 if(busy)html+='<p>Construction underway. The site will reopen shortly.</p>'+btn('economy','View works','action')
 else if(exitAt(state.region,0,p,selected))html+='<p>Active interchange · Retire this highway on the map to reclaim the land.</p>'+btn('highways','Highways & exits','action')
 else if(p.protected)html+=(p.style<4&&capacity(p,0)?btn('walkFlat','Walk through apartment','action'):'')+'<p>Protected address · '+designName(p)+'</p>'+btn('protect','Release protection','action')
 else{
 if(occupiedGarden(selected))html+='<p>Move or remove the plantings before redeveloping this site.</p>'+btn('plantList','Manage plantings','action')
 if(selected===2&&!tutorial)html+='<details class="yardPlans"><summary>Terminal Yard · Four proposals</summary>'+yardOptions.map(([label],i)=>btn('proposal-'+i,label,'action')).join('')+'</details>'
 if(coords[selected].frontage&&p.style===6)html+='<p>New infill lot · '+coords[selected].frontage+' m frontage. Choose a building design below.</p>'
 else if(selected>=24&&p.style===6&&!p.newWork&&!lotUse(p))html+=p.trees?'<p>Surface lot preview · Trees line the back of the six spaces.</p>':'<p>Open land in Eastbank. Choose a design for this site.</p>'
 if(tenantFirm(state.lots[selected],0))html+='<p>'+tenantFirm(state.lots[selected],0).name+' leases this storefront. Changing its use ends the lease.</p>'
 html+='<div class="tabs">'+['Building','Grounds','Studio'].map((s,i)=>btn('page'+i,s,page==i?'active':'')).join('')+'</div>'
 if(!tutorial)html+='<div id="projectFunding"></div>'
 if(page===0&&!canSketch)html+=sketchLink(p)
 if(page===0&&foodType(p,0))html+=foodSummary(p)+'<div class="buttons">'+btn('protect','Preserve original')+btn('demo','Demolish')+'</div>'
 else if(page===0){
  const maxDepth=siteDepth(selected)
  if(!p.plan&&(p.style<4||p.style===7))html+=field('Cladding',choose('mat',mats,p.mat))
  if(p.style<4){
   if(!p.plan)html+=range('h','Upper floors',1,24)
   html+=commercialFields(p)
   html+=range('w','Width · m',8,coords[selected].frontage||18)+sideFields(p)+range('d','Depth · m',10,maxDepth)+frontageFields(p)+
    '<p>Depth moves the back wall. Setback moves the whole building away from the street.</p>'+
    (p.plan?.ground?'':range('bays',p.plan?'Shop side bays':'Window bays',3,9))+(supportsRoof(p)?roofField(p):'')+walkField(p)
  }else if(p.style===7)html+=range('w','Lot frontage · m',11,18)+sideFields(p)+range('d','Lot depth · m',10,maxDepth)+'<p>One detached home with a covered porch and driveway.</p>'
  else if(p.style===6&&!tutorial&&!coords[selected].frontage)html+=useOptions(p,'parkingUse',field,choose)
  else if(facility(p,0))html+='<p>'+facility(p,0).name+' · '+(facility(p,0).seats?facility(p,0).seats+' places':'Local music')+'</p>'
  else html+='<p>Adjust landscaping and amenities under Grounds.</p>'
  html+=housingFields(p)+'<div class="buttons">'+btn('protect','Preserve original')+btn('demo','Demolish')+'</div>'
 }
 if(page===1&&(foodType(p,0)||facility(p,0)))html+='<p>The entry, covered frontage and lights are included in this design.</p>'
 else if(page==1)html+=range('trees','Trees',0,6)+check('light','Lanterns')+check('art','Bronze sculpture')+check('fountain','Fountain')+'<hr><small>Street frontage</small>'+
  (frontageRoad(coords[selected],state.region.grid[0])?range('frontWidth','Road half-width · m',4,6,curbDraft)+'<p>Only this address, on this side of the street. Narrowing the lane widens the sidewalk. Street works are paid separately.</p>'+btn('frontRoad','Apply to this frontage · $12k','action'):'<p>Waterfront paths and custom blocks retain their own cross-section.</p>')+btn('grid','Design a street block','action')+
  '<details><summary>District road defaults</summary>'+range('street','Default half-width · m',4,6,streetWidth)+
  '<p>Applies across Alderton. Individual frontage and block designs stay in place.</p>'+btn('road','Change district default · $90k','action')+'</details>'
 if(page==2){
 let a=['Self','Studio','Artist','Pip','Robotics']
 html+=field('Design team',choose('designer',['Personal design','Eider Architects','Human artist','With Pip','Robotics bureau'],a.indexOf(preferred)))
 if(preferred!='Self')html+=btn('proposal',preferred=='Artist'?'Commission a sculpture preview':'Generate a proposal','action')
 if(price().bot)html+='<p>Uses one robotics crew. Changing teams affects price and timing. The same design has the same effect on neighborhood character.</p>'
 html+='<hr>'+row('Current record',state.lots[selected].author)+row('Crews available',available()+' / '+state.fleet)
 const original=state.lots[selected],target=relocationTarget(selected)
 if(target>=0)html+=btn('move'+target,'Relocate original to '+cityName(target)+' · $160k','action')
 else if(original.style<4||original.style===7)html+='<p>Relocation needs an available surface lot at least '+original.d+' m deep. No matching site is free.</p>'
 }
 html+='<hr><div id="forecast"></div><p>Pip, your design assistant, can replace this preview with a new idea. Nothing is built until you choose Commission.</p><div class="buttons">'+btn('suggest','Preview Pip’s design')+btn('resetDraft','Revert preview')+'</div>'+
  '<div class="projectWarning" id="paybackWarning"></div>'+(!state.speed?btn('resumeDesk','Resume clock','action'):'')+
  '<div class="commissionBar"><div id="commissionIssue" role="status"></div>'+
  btn('submit','Commission','primary','disabled aria-describedby="commissionIssue paybackWarning"')+'</div>'
 }
 }else if(panel=='economy'){
 metrics=survey() // A grant or commission can change the headroom before the next settlement.
 const b=metrics.budget
 const signed=n=>abs(n)<.0005?'$0':(n<0?'−':'+')+roadMoney(abs(n))
 const closing=closingForecast(state,b)
 const forecast=railForecast(state.region,state.cash,closing.net)
 html+=head('Municipal ledger','Alderton Sound')+row('Treasury','$'+round(state.cash*1000).toLocaleString('en-US'))+row('Midnight forecast',signed(forecast.net))+
  (tutorial?'':treasuryCard(state,b,{...closing,net:forecast.net},bondReview,btn,el.querySelector('#bonds')?.open))+
  earnings(state,town,briefs[state.awards.length],b,forecast,{closing,money:roadMoney,signed,btn,row,open:el.querySelector('#dailyBudget')?.open})+
  '<hr><small>City metrics</small>'+row('Alderton residents',metrics.population.toLocaleString())
 const works=[2,3,4,5].map(i=>railProgress(state.region,i)&&[i,railProgress(state.region,i)]).filter(Boolean)
 if(works.length){
  html+='<small>Rail construction · paid each midnight</small>'
  for(const [i,w] of works)html+=row(dayTrips[i],(forecast.held[i]?'Will pause · ':w.held?'Will resume · ':'')+'$'+w.draw+'k a day · '+w.time)
 }
 if(metrics.railPenalty){
  html+='<small>Rail works · temporary effects</small>'+row('Satisfaction','−'+metrics.railPenalty+' points')
  if(metrics.lostTax)html+=row('Shop tax lost per budget','−'+money(metrics.lostTax))
  html+='<p>Filter Willow Lane to reduce cut-through traffic. Keep a bus stop within 32 m of shops near the station to protect trade.</p>'
 }
 html+=btn('housing','Housing & residents'+(totals(state,town).petitions?' · '+totals(state,town).petitions+' petitions':''),'primary')+housingRows(metrics,state.region)+row('Trips by car',round(metrics.driving)+'%')+btn('metro','Regional map & transport','action')+'<hr>'
 for(let [key,name] of Object.entries({joy:'Satisfaction',beauty:'Architectural beauty',charm:'Neighborhood character',walk:'Walkability',transit:'Transit access',culture:'Cultural significance',rent:'Rent pressure'}))html+=row(name,metrics[key]+' / 100')
 if(state.lostLandmarks.length)html+=row('Landmark sites lost',state.lostLandmarks.length)+'<p>Each lost site permanently reduces neighborhood character by one point.</p>'
 html+='<p>Walkability, beauty, culture, transit and neighborhood character shape satisfaction. Rent pressure, congestion and construction can bring it down. Satisfaction affects whether households move to Alderton or stay there.</p>'
 html+='<hr>'+row('Available crews',available()+' / '+state.fleet)+row('Robotics level',state.tier)
 for(let j of state.jobs)html+=row(cityName(j.i),Math.ceil(j.left)+' s')
 html+=btn('fleet','Add a robotics crew · $210k','action')+(state.tier<3?btn('tier','Upgrade robotics · $350k','action'):btn('delegate','Delegate three sites · $490k','action'))+(state.transit<2?btn('transit','Increase Sound Line service · $240k','action'):'')
 }else if(panel=='mail'){
 let a=briefs[state.awards.length]
 html+=head('Office of the First Minister',a?a[0]:'Open commission')+(a?'<p class="quote">'+a[1]+'</p><i>E. Vale</i><hr><p>'+a[2]+'</p>'+row('Municipal grant',money(a[3])):'<p>All five briefs are complete. You retain full authority over Alderton Quay.</p>')+btn('timeline','Yearly summaries','action')+'<hr><small>District record</small>'+state.log.map(l=>'<p>'+l.s+'<br><small>'+l.when+'</small></p>').join('')+(state.log.length?'':'<p>Your appointment began on 13 November 2042.</p>')
 }else if(panel==='pip'){
 html+=pipPanel()
 }else if(panel=='ride'){
 html+=timetable()
 }else if(panel=='weather'){
 html+=head('City clock',dateStr())+field('Simulation',choose('speed',['Paused','Normal','Fast ×5','Time lapse ×60'],[0,1,5,60].indexOf(state.speed)))+
 btn('aurora','Northern Lights · Clear at 23:00','action')+
 '<p>'+(ride?'Look out the train window.':'Visit '+lookouts[town].name.split(' · ')[0]+'.')+' The lights are strongest on clear autumn and winter nights.</p>'+
 (!tutorial&&!ride?btn('repairs','Storm repairs · Watch the machines','action'):'')+
 '<hr><small>Advance the calendar</small><div class="buttons">'+btn('advance-day','One day')+btn('advance-week','One week')+'</div>'+
 '<div class="buttons">'+btn('advance-season','Next season')+btn('advance-year','Skip a year')+'</div>'+
 '<p>Income arrives at 06:00, noon and 18:00. Midnight settles the balance and loan payments. Advancing time works even when paused.</p><hr>'+
 field('Weather',choose('weather',skies,state.weather))+field('Season',choose('soundSeason',seasons,state.sound?.view||0))+
 '<p>'+season(state).name+' · Preview a festival without advancing the date.</p>'+
 (tutorial?'':btn('cruiseDay',season(state).call?'Ship day · Open itinerary':'Preview cruise day · Last Ship Day','action'))+
 btn('nextSeason','Preview next festival','action')+range('hour','Hour',0,23,floor(state.minute/60))+btn('dusk','Return to 17:47 · Rain','action')
 }else if(panel=='office'){
 html+=head('Chief Architect','Controls & saves')+btn('sound',muted?'Enable sound':'Mute sound','action')+btn('lesson','Start practice walkthrough with Pip','action')+feedbackLinks+
 (phoneMode?phoneOptions(phoneSettings):'<p>Use the magnifying glass or press / to find a tool, place, resident or book. Tap a landmark sign to go there. Tap the pin next to your location to hide or show signs. Drag to look around. Walk with WASD or the touch stick. Open Explore to crouch or tap Pace to cycle through 1×, 2× and 4×. Hold either Shift key for 4×. Select a site by tapping a building or opening Build.</p><p>1 Walk · 2 District orbit · 3 Plan · 4 Cinema</p><p>Drag to pan in Plan or Build. Use Shift-drag or District orbit to rotate. Scroll or pinch to zoom. Q and E adjust altitude. Select Views → Walk to land near your view.</p><p>P hides the interface. Tap or press P to return. Press F or hold the photo view to save a photograph. Tap Share photo or go to Views → Share last photo for Threads, Bluesky, and X. M opens the train timetable. J opens your postcards.</p>')+postcardButton()+'<hr>'+dragOptions()+field('Resolution',choose('quality',['Automatic','Performance','Balanced','Fine','Ultra'],[0,410000,710000,1010000,1750000].indexOf(quality)))+row(gpu?'WebGL 2':'Software rendering','<span id="frameRate">'+fps+' fps</span>')+btn('station','Return to Alderton Quay','action')+btn('water','Visit the promenade','action')+btn('save','Save now','primary')+'<p id="storageNotice" role="status">'+saveMessages[saveStatus]+'</p>'+
 (recovery?btn('rawCity','Download unreadable save','action')+btn('resetSlot','Replace unreadable save','action'):'')+
 '<p>City files include your journal notes and saved photos. Importing replaces your city.</p><div class="buttons">'+btn('export','Export city')+btn('import','Import city')+'</div>'+btn('reloadCity','Reload saved city','action')+'<input hidden type="file" accept=".json" id="file">'
 }
 const zoningOpen=panel==='population'&&el.querySelector('.census details[open]')
 const typing=el.querySelector('#buildingName:focus')
 el.innerHTML=html
 if(zoningOpen&&el.querySelector('.census details'))el.querySelector('.census details').open=true
 if(panel==='design')refreshDesk()
 el.scrollTop=scroll;updateNav();if(drawing)plotStatus()
 const input=$('#buildingName')
 if(input){
  input.value=typing?typing.value:nameText(scheme().customName)
  editName(input)
  if(typing){input.focus({preventScroll:true});input.setSelectionRange(typing.selectionStart,typing.selectionEnd)}
 }
 if(town&&panel==='office'){
 for(let k of ['water','lesson'])el.querySelector('[data-act="'+k+'"]')?.remove()
 el.querySelector('[data-act="station"]').textContent='Travel to Alderton'
 if(!phoneMode)el.querySelector('p').textContent='Drag to look and walk with WASD or the touch stick. In Explore, tap Pace for 1×, 2× or 4×. Hold Shift for 4×. Explore opens local projects and landmarks. Pip can arrange the ride home.'
 }
 if(town&&panel==='economy')el.querySelector('[data-act="delegate"]')?.remove()
}
const postcardButton=()=>{const {found,total}=progress(state);return btn('postcards','Postcards · '+found+' of '+total,'action')}
function postcardPanel(){
 const {found,total}=progress(state),have=new Set(state.found)
 const open=postcards.filter(p=>!have.has(p.id)&&p.id!=='hockey'),near=open.filter(p=>p.here(town)),far=open.filter(p=>!p.here(town))
 const card=p=>'<div class="postcard"><b>'+p.title+'</b><small>'+p.place+'</small><p>'+p.how+'</p>'+btn('card-'+p.id,p.here(town)?'Show me':'Take me there','action')+'</div>'
 let h='<small>Field journal &nbsp; / &nbsp; Pip</small><h2>Postcards</h2><p>Places and outings around Alderton Sound. Find one by visiting it.</p>'+
  '<div class="postbar" role="progressbar" aria-label="Postcards found" aria-valuemin="0" aria-valuemax="'+total+'" aria-valuenow="'+found+'"><i style="width:'+round(found/total*100)+'%"></i></div>'+row('Found',found+' of '+total)
 if(near.length)h+='<hr><small>Near you</small>'+near.map(card).join('')
 if(far.length)h+='<hr><small>Further afield</small>'+far.map(card).join('')
 if(!open.length&&found===total)h+='<p class="quote">“That’s every postcard. I’ll keep looking for more.”</p>'
 if(found)h+='<hr><small>Found</small><ul class="found">'+postcards.filter(p=>have.has(p.id)).map(p=>'<li>'+p.title+' <small>'+p.place+'</small></li>').join('')+'</ul>'
 return h+'<hr>'+btn('tipToggle',tipsOn?'Turn off Pip’s hints':'Turn on Pip’s hints','action')
}
function goTo(p){
 hideTip();tour.stop()
 if(p.here(town)){if(panel)closePanel();return action(p.go)}
 if(town>=6||p.dest>=6)return action('passage')
 travelTo=p.dest??0
 return openPanel('ride')
}
let tip=null,shownIdea=null,tipAt=48,tipSeen=[],cardCheck=0,cardQueue=[]
let tipsOn=true;try{tipsOn=localStorage.getItem('atr.tips')!=='off'}catch{}
function celebrate(fresh){
 if(!fresh.length)return
 cardQueue.push(...fresh)
 if(tip&&fresh.some(p=>p.id===tip.id))hideTip()
 save();if(panel==='postcards'||panel==='pip'||panel==='office')show()
}
function hideTip(){
 if(!tip)return
 tipAt=t+150
 tip=null
 const pip=$('nav [data-act=pip]')
 if(pip){
  pip.classList.remove('hasHint')
  pip.setAttribute('aria-label','Pip')
 }
}
function postcardTick(){
 if(tutorial)return
 if(cardQueue.length&&!photo&&!viewing&&t>noticeUntil-3){
  const p=cardQueue.shift(),{found,total}=progress(state)
  note('Postcard found · '+p.title+' · '+found+' of '+total);tone(988,.03,.2);tone(1480,.02,.16,.12)
 }
 if(t-cardCheck>1){
  cardCheck=t
  const inland=roadTrip&&!roadTrip.marine&&!roadTrip.boarding
  celebrate(discover(state,{town,platform:platform>=1000?0:platform,ride:ride||!!(inland&&roadTrip.train),mode,photo,z:pos.z,onStreet:!mode&&!ride&&!roadTrip&&!excursion&&!viewing&&!platform&&!landing&&!onRoof&&!following,x:roadTrip?.river||excursion?.kind==='humpbacks'?undefined:pos.x,viewing:!!viewing,
   car:!!(inland&&!roadTrip.coast&&!roadTrip.walk&&!roadTrip.train),sailing:!!roadTrip?.marine,
   crossing:roadTrip?.scenery&&!roadTrip.coast&&river.onBridge(roadTrip.s),
   airport:town===5&&!roadTrip&&!excursion&&!!airportZone(pos.x,pos.z,onRoof),minute:state.minute,weather:state.weather}))
 }
 const busy=panel||escort||roadTrip||excursion||viewing||photo||ride||drawing||review||!observeButton.hidden||!$('#letter').classList.contains('hide')
 if(tip){if(busy||t>tip.until)hideTip();return}
 if(!tipsOn||busy||t<tipAt||state.guide.elapsed<state.guide.resume)return
 const p=recommend(state,town,tipSeen.filter(k=>k!==state.guide.later))
 if(!p){tipAt=t+90;tipSeen=[];return}
 if(p.id===state.guide.later)state.guide.later=''
 tipSeen=[...tipSeen.slice(-5),p.id]
 tip={...p,until:t+24}
 const pip=$('nav [data-act=pip]')
 if(pip){
  pip.classList.add('hasHint')
  pip.setAttribute('aria-label','Pip · New suggestion')
 }
}
function forecast(next){const old=carSpaces(state.lots[selected],0,selected),nextBays=carSpaces({...draft,newWork:true},0,selected)
 return demolitionWarning(state.lots[selected],draft,state.lostLandmarks.includes(selected))+(old!==nextBays?row('Parking spaces on site',old+' → '+nextBays):'')+row('Homes on site · net change',(next.homes>metrics.homes?'+':'')+(next.homes-metrics.homes))+row('Neighborhood character',metrics.charm+' → '+next.charm)+row('Resident satisfaction',metrics.joy+' → '+next.joy)+row('Monthly rent',dollars(metrics.housing.lease)+' → '+dollars(next.housing.lease))+row('Beauty &nbsp; '+metrics.beauty+' → '+next.beauty,'Walk &nbsp; '+metrics.walk+' → '+next.walk)}

// Navigation, commissioning, and local state
let platform=0,landing=null;let aim=new V(),radius=38,azimuth=0,tilt=.43,keys={},joy={x:0,y:0},bob=0,transition=0,leaving=false
let velocity=new V(),pointers=new Map(),pinch=0,cinemaTime=0,turnGoal=yaw,lookGoal=pitch
// A fixture can specify its top for sight lines. Walking always tests at ground level.
function blocked(x,z,structures=walls,eye=0){
 if(away())return northBounds(state.north,x,z)||structures.some(([u,v,a,b,top])=>abs(x-u)<a+.24&&abs(z-v)<b+.24&&!(top<eye))
 if(shoreFloor(state,town,x,z)!=null)return false
 if(town===5&&outsidePublicArea(x,z))return true
 if(town>=6&&islandWater(x,z,town===6&&state.region.industry.yard))return true
 if(town){
  if(x<(town===4?-224:-120)||x>196||town!==5&&z< -112&&!(town===4&&glacierGround(state.day,x,z))||z>112)return true
 }else{
  if(x>cityLimits.east||z<cityLimits.north||z>cityLimits.south)return true
  if(x<cityLimits.west){
   const ferry=x>=-100.4&&abs(z+41)<=5.45
   const pier=x>=-100.1&&abs(z+78)<=3.32
   if(!ferry&&!pier&&!(x>=-100&&publicPiers.some(v=>abs(z-v)<=3.6)))return true
   if(pier&&x< -68&&x> -74&&abs(z+78)>1.17)return true
   if(pier&&x< -80.3&&x> -81.6&&(!season(state).ships||abs(z+78)>1.2))return true
  }
 }
 return structures.some(([u,v,a,b,top])=>abs(x-u)<a+.24&&abs(z-v)<b+.24&&!(top<eye))
}
function walkAt(x,z,dir=yaw,slope=.04){
 if(crouched)setCrouch(false)
 kneeBend=0
 onRoof=false
 let descent=mode>0?pos.clone():null
 closePanel();mode=0;ride=false;platform=0;landing=null;leaving=false;updateNav()
 pos.set(6.54,1.67,14)
 for(let i=0;i<160;i++){
 let xx=clamp(x+cos(i*2.4)*i*.11,town===4?-223:town?-119:-100.4,town?195:cityLimits.east),zz=clamp(z+sin(i*2.4)*i*.11,town===5?-177:town===4?-220:town?-111:cityLimits.north,town?111:cityLimits.south)
 if(!blocked(xx,zz)){pos.set(xx,1.67,zz);break}
 }
 if(descent){
 landing={start:descent,end:pos.clone(),startTime:t,head:yaw,tilt:pitch,angle:dir,pitch:slope}
 pos.copy(descent)
 }else{yaw=turnGoal=dir;pitch=lookGoal=slope}
 pipFlight=null;pipPos.copy(pos);pipPos.y+=6;velocity.set(0,0,0)
}
function focusSite(){
 landing=null;platform=0
 let c=coords[selected],p=draft||state.lots[selected],h=p.style<4?p.h*3.18+4:p.plan?p.h*3.5+.4:p.style==7?6.4:5
 aim.set(c.x,clamp(h*.37,2.2,22),siteZ(c,p));mode=1;azimuth=-c.angle+.32;tilt=selected>=24?1.02:h>24?.52:.4;radius=clamp(21+h*.67,25,84)
 // Frame Juniper Yard from the north, clear of the station canopy.
 if(lotUse(p)&&c.x===-26&&c.z===-85){azimuth=-c.angle-.51;tilt=.54;radius=23}
 updateNav()
}
// Frame the built-up core rather than the outermost developable parcels.
// Portrait views need extra distance because their horizontal field is narrower.
function districtOrbit(){
 if(!town)aim.set(-4,17,-20)
 else if(town>=6)aim.set(-24,3,0)
 else aim.set(4,3,8)
 azimuth=!town?1:town>=6?1.02:.52
 tilt=town?.47:.42
 radius=min(200,(town?88:116)*max(1,f/W))
}
const cityRadius=104
let aerialStart=null
function recenterCamera(){
 closePanel()
 // Walking direction is also the player's heading. Level the horizon
 // without turning them around or moving their feet.
 if(mode===0){lookGoal=0;return}
 districtOrbit()
 if(mode===2){azimuth=0;tilt=.79}
}
function setMode(k,mark=null){
 aerialStart=null
 if(k)onRoof=false
 if(following){returnPier();if(!k)return}
 dismiss();if(ride&&k===0)return exitTrain()
 if(k==0&&mode==0&&!ride){closePanel();return}
 if(k==0&&drawing)return visitLot(drawing.p)
 if(k==0&&town)return walkAt(aim.x,aim.z,yaw);
 if(k==0){react('open',.75);let c=coords[selected];if(mode===1&&aim.x===c.x&&aim.z===siteZ(c,draft||cityProject(selected)))walkAt(c.x+sin(c.angle)*13,aim.z+5,-c.angle-.36,.15);else walkAt(aim.x,aim.z,yaw);return}
 closePanel();ride=false;platform=0;landing=null;leaving=false
 if(k===1){
  if(mark){aim.set(mark.x,2.3,mark.z);azimuth=.76;tilt=.43;radius=25;note(mark.name)}
  else districtOrbit()
 }
 if(k==2){if(mode===0)aim.set(pos.x,2,pos.z);radius=cityRadius;azimuth=yaw;tilt=1.09}
 if(k==3)cinemaTime=0
 mode=k;updateNav()
}
function angleDelta(a,b){return Math.atan2(sin(a-b),cos(a-b))}
// Lengthen the stride at high speeds so the camera and footsteps stay steady.
function walkingSteps(distance,dt){
 const previous=bob
 bob+=min(distance,dt*3.2)*3.8
 if(distance>.002&&floor(bob/PI)!==floor(previous/PI))footstep()
}
let sightseeing=null
const watchBar=$('#watchBar'),watchLabel=$('#watchLabel'),watchFade=$('#watchFade')
function watchAvailable(){
 return !(tutorial||ride||cycling||following||escort||viewing||roadTrip||excursion||photo||landing||platform||onRoof)
}
function nextView(){
 const sites=[]
 if(!town)for(const c of coords){
  const p=cityProject(c.id)
  if(p.style===6)continue
  sites.push({x:siteX(c,p),z:siteZ(c,p),yaw:-c.angle,height:p.style<4?p.h*3.18+4:5,
   name:cityName(c.id),built:p.newWork,halfX:p.d/2,halfZ:p.w/2})
 }
 for(const p of parcels)if(!plant(p)&&p.style!==6){
  const [x,z,halfX,halfZ]=footprint(p)
  sites.push({x,z,halfX,halfZ,yaw:-p.r*PI/2,height:p.style<4?p.h*3.18+4:5,
   name:p.customName||designName(p,true),built:true})
 }
 const streets=[...localWalks[town],...marks.filter(m=>m.z>=-112&&m.name!=='East road')]
 const s=sightseeing
 s.shot=s.next(streets,sites)
 s.elapsed=0
 watchLabel.textContent=nameText(s.shot.spot.name)
}
function startSightseeing(index){
 if(!watchAvailable()||sightseeing)return
 let path
 if(index!=null){
  const route=circuits[town][index]
  if(!route)return
  path=walkingLoop(route[1],blocked,state.region.grid[town],walls)
  if(!path)return note('This loop is blocked. Try another walk.')
 }
 tour.stop();hideTip();dismiss();closePanel();note('')
 keys={};pointers.clear();stick.onpointercancel();velocity.set(0,0,0)
 if(path){
  const {x,z}=path.at(0)
  mode=0
  walkAt(x,z,path.heading(0))
  sightseeing={path,metres:0,lookUntil:0}
  watchLabel.textContent=circuits[town][index][0]
 }else{
  sightseeing={back:{mode,pos:pos.clone(),yaw,pitch,crouched},next:reel()}
  mode=3
  nextView()
 }
 $('#hud').classList.add('watchingTown')
 watchBar.hidden=false
 $('#watchNext').hidden=!!path
 $('#watchPace').hidden=!path
 $('#watchKind').textContent=path?'Auto-walk · Drag to look':'Screensaver · Tap to exit'
 revealControls()
}
function revealControls(){
 sightseeing.hideAt=t+4
 watchBar.classList.remove('quiet')
}
function stopSightseeing(){
 const back=sightseeing.back
 sightseeing=null
 if(back){
  mode=back.mode;pos.copy(back.pos);yaw=turnGoal=back.yaw;pitch=lookGoal=back.pitch
  if(!mode&&blocked(pos.x,pos.z))walkAt(pos.x,pos.z,yaw,pitch)
  else if(!mode&&back.crouched){setCrouch(true);kneeBend=.91}
 }
 $('#hud').classList.remove('watchingTown')
 watchFade.style.opacity=0
 watchBar.hidden=true
 keys={};pointers.clear()
}
function watchCamera(dt){
 const s=sightseeing
 if(!s.path){
  s.elapsed+=dt
  const duration=18
  if(s.elapsed>=duration)nextView()
  const view=frameShot(s.shot,s.elapsed/duration,clamp(f/W,1,1.65),blocked)
  pos.set(view.x,view.y,view.z);yaw=turnGoal=view.yaw;pitch=lookGoal=view.pitch
  watchFade.style.opacity=clamp(1-min(s.elapsed,duration-s.elapsed)/.85)
  watchBar.classList.toggle('quiet',t>s.hideAt)
  return
 }
 const step=dt*walkSpeed(keys)
 // Recheck the live district. A build or rail work can finish mid-lap.
 const parts=Math.ceil(step/.22)||1
 for(let i=0;i<parts;i++){
  s.metres=(s.metres+step/parts)%s.path.length
  const p=s.path.at(s.metres)
  if(blocked(p.x,p.z)||hypot(p.x-pos.x,p.z-pos.z)>.3){
   stopSightseeing()
   if(blocked(pos.x,pos.z))walkAt(pos.x,pos.z,yaw,pitch)
   return note('The street changed. Choose a walk again to reroute.')
  }
  pos.x=p.x;pos.z=p.z
 }
 if(!pointers.size&&t>=s.lookUntil){
  turnGoal=s.path.heading(s.metres)
  lookGoal=.035
 }
 const ease=1-Math.exp(-dt*(pointers.size?21:4))
 yaw+=angleDelta(turnGoal,yaw)*ease;pitch+=(lookGoal-pitch)*ease
 walkingSteps(step,dt)
 pos.y=1.67+.012*sin(bob*2)
}
function watchCameraBow(dt,snap=false){
 const v=passageWatch(state),j=state.north.trip
 if(!v)return false
 if(j.guided&&(joy.x||joy.y||['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].some(k=>keys[k])))j.guided=false
 if(j.guided){
  const shot=watchBow(v)
  const k=snap?1:1-Math.exp(-dt*3.3)
  pos.set(shot.x,2.48+.042*sin(t*1.27),-25.45)
  yaw=turnGoal=yaw+angleDelta(shot.yaw,yaw)*k
  pitch=lookGoal=pitch+(shot.pitch+.004*sin(t*.84)-pitch)*k
 }
 const q=v.sight,bit=1<<q.id
 // Only count the whale during the actual breach, not the empty approach.
 const visible=q.id===1?abs(v.ahead+5)<5:abs(v.ahead)<37
 if(!panel&&visible&&!(state.north.views&bit)&&pos.z< -19&&
    abs(angleDelta(yaw,v.bearing))<Math.atan(W/(2*f))&&abs(pitch-v.elevation)<.48){
  state.north.views|=bit
  if(!photo)note(state.north.views===255?'All eight Kittiwake sightings logged':'Sightings · '+q.name+'  ✓')
 }
 return !!j.guided
}
function camera(dt){
 if(state.north.trip&&watchCameraBow(dt))return
 if(aloft(state.north))return northCamera()
 if(sightseeing)return watchCamera(dt)
 if(following){
 if(!town||town!==5||mode!==3){following=false;return}
 const phase=airClock()%120
 if(phase<20){returnPier();return}
 const [x,y,z,b]=airPose(airClock())
 const d=19+Math.max(0,y)*.078,side=-10+6*sin(phase*.12)
 pos.set(x-sin(b)*d+cos(b)*side,y+8.5,z-cos(b)*d-sin(b)*side)
 yaw=turnGoal=Math.atan2(x-pos.x,pos.z-z);pitch=lookGoal=-.24
 return
 }
 if(landing){
 let m=landing,u=clamp((t-m.startTime)/1.15),v=u*u*(3-2*u)
 pos.lerpVectors(m.start,m.end,v);yaw=turnGoal=m.head+angleDelta(m.angle,m.head)*v;pitch=lookGoal=m.tilt+(m.pitch-m.tilt)*v
 if(u<1)return
 landing=null
 }
 const watchPip=pipStreet.focus(pos,t,turnGoal,lookGoal,!panel&&!mode&&!ride&&!viewing&&!away()&&!cycling&&!onRoof)
 if(watchPip){turnGoal=watchPip.yaw;lookGoal=watchPip.pitch}
 if(ride||mode==0){
 yaw+=angleDelta(turnGoal,yaw)*(1-Math.exp(-dt*21));pitch+=(lookGoal-pitch)*(1-Math.exp(-dt*21))
 if(ride)return
 }
 let a=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x
 let b=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y
 let k=(keys.KeyE?1:0)-(keys.KeyQ?1:0)
 const riding=cycling&&!viewing&&!onRoof&&!platform
 let dir=new V(cos(yaw)*a+sin(yaw)*b,0,sin(yaw)*a-cos(yaw)*b)
 if(mode==0){
 const speed=(riding?(keys.ShiftLeft?8.2:5.4):crouched?.86:walkSpeed(keys))/max(1,hypot(a,b))
 velocity.lerp(dir.multiplyScalar(speed),1-Math.exp(-dt*14))
 let x=pos.x+velocity.x*dt,z=pos.z+velocity.z*dt
 if(platform>=1000&&!town&&!viewing){
  kneeBend+=((crouched?.91:0)-kneeBend)*(1-Math.exp(-dt*13))
  if(!bridges.step(skyways,platform,pos,x,z,kneeBend))return walkAt(pos.x,pos.z)
  walkingSteps(velocity.length()*dt,dt)
  return
 }
 if(viewing){
  const parts=Math.ceil(velocity.length()*dt/.14)||1
  for(let j=0;j<parts;j++)viewing.room.step(pos,velocity.x*dt/parts,velocity.z*dt/parts)
  pos.y=viewing.room.y+1.59+.013*sin(bob*2)*min(1,velocity.length())
  walkingSteps(velocity.length()*dt,dt)
  return
 }else if(onRoof){
  pos.x=clamp(x,-54.5,-16.92);pos.z=clamp(z,-164.53,-145.46)
 }else if(platform){
 pos.x=clamp(x,-16.27,-13.36);pos.z=clamp(z,platform-16,platform+16)
 }else{
 if(!away())nature.walk({s:state,d:town,pos,t,mode,crouched})
 // Stay within the collision margin even during a long frame at 4×.
 const parts=Math.ceil(velocity.length()*dt/.24)||1
 const dx=velocity.x*dt/parts,dz=velocity.z*dt/parts
 for(let i=0;i<parts;i++){
  if(!blocked(pos.x+dx,pos.z))pos.x+=dx
  if(!blocked(pos.x,pos.z+dz))pos.z+=dz
 }
 }
 let step=velocity.length()*dt
 if(riding)bob+=step*1.1
 else walkingSteps(step,dt)
 kneeBend+=((crouched?.91:0)-kneeBend)*(1-Math.exp(-dt*13))
 pos.y=-kneeBend+(onRoof?10.39:platform?9.43:riding?1.62:1.67)+(away()?floorNorth(state.north,pos.x,pos.z):shoreFloor(state,town,pos.x,pos.z)??0)+(riding?.006:.023)*sin(bob*2)*min(1,velocity.length())
 }else{
 if(mode==3){cinemaTime+=dt;let e=cinemaTime*.069;aim.set(town?22*sin(e):-8+10*sin(e),7+4*cos(e),town?14+34*cos(e):-15+27*cos(e));radius=74+27*sin(e*.7);tilt=.48+.25*cos(e*.9);azimuth=e+.57}
 else{
 aim.addScaledVector(dir,dt*max(5,radius*.32));aim.x=clamp(aim.x,town===4?-224:town?-120:-101,town?196:cityLimits.east);aim.z=clamp(aim.z,town===5?-267:town===4?-220:town?-112:cityLimits.north,town?112:cityLimits.south)
 aim.y=clamp(aim.y+k*dt*15,0,94)
 }
 let desired=aim.clone().add(new V(-sin(azimuth)*radius*cos(tilt),radius*sin(tilt),cos(azimuth)*radius*cos(tilt)))
 if(drawing&&!sketching){
 const phone=innerWidth<=680&&innerHeight>innerWidth
 const side=phone?0:Math.min(innerWidth*.25,185)*W/innerWidth*radius/f
 const lift=phone?H*(drawing.p.h>4?.16:.196)*radius/f:0
 desired.x+=side*cos(azimuth)-lift*sin(tilt)*sin(azimuth)
 desired.y-=lift*cos(tilt)
 desired.z+=side*sin(azimuth)+lift*sin(tilt)*cos(azimuth)
 }
 desired.y=max(1.7,desired.y)
 let ease=1-Math.exp(-dt*6.2)
 pos.lerp(desired,ease)
 let offset=(panel=='design'||hallDraft||sketching)&&innerWidth>680?min(.39,191/innerWidth*W/f):0
 const portrait=innerWidth<=680&&innerHeight>innerWidth
 const down=portrait?(sketching ? .304 : (panel==='design'||hallDraft) ? .35 : 0):0
 yaw+=angleDelta(azimuth+offset,yaw)*ease;pitch+=(-tilt-down-pitch)*ease
 if(sketching){
  const target=designTarget()
  if(target)outsideDesign(pos,target,aim,yaw-offset,tilt)
 }
 turnGoal=yaw;lookGoal=pitch
 }
}
function screenRay(x,y){
 let u=(x/innerWidth-.5)*W/f,v=(.5-y/innerHeight)*H/f,q=cos(pitch)-v*sin(pitch)
 let dir=new V(q*sin(yaw)+u*cos(yaw),sin(pitch)+v*cos(pitch),-q*cos(yaw)+u*sin(yaw)).normalize()
 return new T.Ray(pos,dir)
}
function groundAt(x,y){
 const ray=screenRay(x,y)
 return ray.direction.y<-.01?ray.at(-pos.y/ray.direction.y,new V()):null
}
function hitCar(ray){
 let hit=0,nearest=38
 for(const [mesh,x,y,z,a,id] of moving){
  if(!id||!actors.cars.includes(mesh))continue
  const along=abs(sin(a))>.5
  const {length,width,height}=models[floor(actors.cars.indexOf(mesh)/2)]
  const size=along?new V(length,height,width):new V(width,height,length)
  const point=ray.intersectBox(new T.Box3().setFromCenterAndSize(new V(x,y+height/2,z),size),new V())
  if(!point)continue
  const dist=point.distanceTo(pos)
  if(dist>=nearest)continue
  let clear=true
  for(let step=.6;!viewing?.garage&&step<dist-.75;step+=.55){
   const q=ray.at(step,new V())
   if(blocked(q.x,q.z,walls,q.y)){clear=false;break}
  }
  if(clear){hit=id;nearest=dist}
 }
 return hit
}
function surveySite(data){
 inspection=data
 if(panel==='inspect'){show();$('#panel').scrollTop=0}
 else openPanel('inspect')
}
// Inspect the whole local plan, including protected ground. Only offer a
// preview where a town allows free placement. Alderton uses fixed addresses.
function groundUse({x,z}){
 if(!Number.isFinite(x)||!Number.isFinite(z))return null
 if(!town){
  if(x<cityLimits.west||x>cityLimits.east||z<cityLimits.north||z>cityLimits.south)return null
  const index=parcelAt(coords,x,z)
  if(index>=0)return {index}
  return {reason:'Outside an Alderton building lot'}
 }
 if(x< -120||x>196||z< -112||z>112)return null
 const reserve=land.find(rect=>overlap(rect,[x,z,.05,.05]))
 if(reserve)return {reason:reserve.at(-1)}
 if(blocked(x,z))return {reason:'Reserved ground'}
 return {open:true}
}
function inspectGround(point){
 const use=groundUse(point)
 if(!use)return false
 surveySite(use.index!=null?{index:use.index}:{point})
 return true
}
function propertyCard(){
 const {index,road,point,garden}=inspection
 if(road)return streetReport(road,town?5:state.street,row,btn)
 const model=valuation(state,town,coords)
 if(point){
  const use=groundUse(point)
  if(!use)return '<p>Choose a site within town.</p>'
  let actions=use.open?btn('developPoint','Preview a project here','primary'):
   '<p>'+use.reason+' · No new building here.</p>'
  if(!town){
   const distance=c=>hypot(point.x-c.x,point.z-c.z)
   const near=coords.reduce((a,b)=>distance(a)<distance(b)?a:b)
   actions+=btn('nearSite-'+near.id,'Inspect nearest lot · '+cityName(near.id),'action')
  }
  if(!blocked(point.x,point.z))actions+=btn('walkPoint','Walk here','action')
  return '<small>'+stopName(town)+' · '+(use.open?'Open ground':'Reserved land')+'</small><h2>Site inspection</h2>'+
   row('Position',round(point.x)+' m / '+round(point.z)+' m')+assessment(model,point.x,point.z)+
   actions+btn('values','Land values','action')
 }
 const p=(town||garden?parcels:state.lots)[index]
 if(!p)return '<p>This site has changed.</p>'
 const name=garden?designName(p,true):address(town,index)
 const label=designName(p,!!town||garden)
 const seats=!garden&&facility(p,town)?.seats
 const lot=model.parcels.find(l=>l.i===index)
 return '<small>'+stopName(town)+' · Property</small><h2>'+name+'</h2>'+
  row('Use',label)+row('Dimensions',p.w+' × '+p.d+' m')+(p.style<4?row('Upper floors',p.h)+row('Homes',capacity(p,town)):'')+
  (seats?row('Places',seats):'')+
  (!town&&!garden&&(p.style<4||p.style===7)?row('Left / right setback',sideGaps(p,coords[index].frontage||18).join(' m / ')+' m'):'')+
  (lot&&!garden?'<hr>'+assessment(model,lot.x,lot.z):'')+
  btn('editProperty','Edit this property','primary')+btn('walkProperty','Walk to the entrance','action')+
  btn('values','Land values','action')+btn('grid',town>=6?'Paths & boardwalks':'Edit street sections','action')
}
function openLease(unit){
 econView='lease-'+unit.index+'-'+unit.lease
 offer=-1;plannedLayout=0
 return openPanel('commerce')
}
// Sample small moving targets in CSS pixels, independent of render quality.
function nearFinger(x,y,pick){
 for(const [dx,dy] of [[-8,0],[8,0],[0,-8],[0,8],[-8,-8],[-8,8],[8,-8],[8,8]]){
  const hit=pick(screenRay(x+dx,y+dy))
  if(hit)return hit
 }
}
function inspect(x,y,touch=false){
 if(ports[town]&&!mode&&!viewing&&!photo&&!roadTrip&&!excursion&&!escort&&!aloft(state.north)){
  const ray=screenRay(x,y)
  const map=((town===5||atSea(state.north))&&boards.hit(state.north,ray))||
   (!away()&&boards.hitHall(ports[town],(hallDraft||state.region.sea.halls[town]).bays,ray))
  if(map)return action(map==='sound'?'mapsSound':'mapsNorth')
 }
 if(photo){if(!phoneCamera?.reveal())togglePhoto();return}
 if(away()){
  if(state.north.trip?.guided)return togglePhoto()
  const i=closestNorth(state.north,pos)
  return !state.north.trip&&i>=0?northShow('site',i):northShow('guide')
 }
 if(viewing){
  const {room,catParts,roomMesh}=viewing
  if(viewing.garage){
   const id=hitCar(screenRay(x,y)),hit=room.cars.find(o=>o.car.id===id)
   if(hit){
    const {car,bay}=hit
    $('#bayInfo').textContent='Bay '+bay+' · '+plate(id)+' · '+models[car.model??1].name+' · '+(car.owner===null?'Autonomous EV':car.ev?'Electric':'Gas')
   }
   return
  }
  if(!room.cat||!catParts||photo)return
  const hit=ray=>touchesCat(ray,catParts,roomMesh,mem)
  if(!hit(screenRay(x,y))&&!(touch&&nearFinger(x,y,hit)))return
  if(!petCat(room.cat,t))return
  if(audio&&!muted){
   viewing.stopPurr?.()
   viewing.stopPurr=purr(audio,master,noiseBuffer)
  }
  return
 }
 if(excursion){togglePhoto();return}
 if(roadTrip?.marine||roadTrip?.scenery)return togglePhoto()
 if(roadTrip)return
 if(escort)return journalAction('back')
 const ray=screenRay(x,y),dir=ray.direction
 const meet=!panel&&!mode&&!ride&&!tutorial
 if(meet){
  const companion=pipStreet.hit(ray,pos,V,blocked)
  if(companion)return action('pipLife-'+companion)
  const who=residentHit(ray)
  if(who)return journalAction(String(who))
 }
 const companion=r=>r.distanceToPoint(pipPos)<.28
 if(town===5&&!mode&&pos.z< -112){
  if(panel)return closePanel()
  if(companion(ray)||touch&&nearFinger(x,y,companion))return openPanel('pip')
  const who=touch&&meet&&nearFinger(x,y,residentHit)
  if(who)return journalAction(String(who))
  return openPanel('airport')
 }
 let hit=-1,dist=1e5
 const canSelectPip=mode===0&&!ride&&pos.distanceTo(pipPos)<3.8
 if(canSelectPip&&companion(ray))return openPanel('pip')
 if(review)return
 if(town<6&&!panel&&!tutorial&&!mode&&!ride&&!landing){
  const entrance=nearGarage(ray)
  if(entrance>=0)return enterGarage(entrance)
  inspectedCar=hitCar(ray)
  if(inspectedCar)return openPanel('cars')
 }
 if(drawing){
  const target=pickProject(ray)
  if(target>=0&&target!==drawing.index)return navigateDesign(()=>startLot(null,target))
  if(!orbitDrag&&!drawing.list&&dir.y<-.01)placeAt(pos.clone().addScaledVector(dir,-pos.y/dir.y))
  return
 }
 // Leaving the editor enables panning without lifting the camera. At
 // storefront height a direct hit on a lease sign still opens that bay.
 if((mode!==2||pos.y<=4.2)&&!panel&&!tutorial&&!ride&&!landing){
  const tolerance=touch?12*H/(innerHeight*f):0
  const unit=pickFacade(ray,world,mem,[...win,catPanes],leaves,town?parcels:state.lots,town?null:coords,tolerance)
  if(unit?.lease!=null)return openLease(unit)
  if(unit&&mode!==2)return enterFlat(unit)
  if(touch&&meet){
   if(canSelectPip&&nearFinger(x,y,companion))return openPanel('pip')
   const who=nearFinger(x,y,residentHit)
   if(who)return journalAction(String(who))
  }
 }
 // Tapping another site replaces the inspection without entering Build.
 if(panel==='inspect'||panel==='explore')closePanel()
 const surveying=!panel&&!ride&&!landing&&!tutorial&&mode!==3
 if(surveying&&dir.y<-.01){
  const ground=groundAt(x,y)
  const road=streetAt(town,state.region.grid[town],ground.x,ground.z,state,coords)
  // Keep façades in front of the projected ground selectable.
  if(road&&pickProject(ray)<0&&
   (town||!coords.some(c=>{
    const p=state.lots[c.id],h=p.style<4?4.2+3.18*p.h:p.plan?p.h*3.5+.4:1
    return ray.intersectsBox(new T.Box3().setFromCenterAndSize(new V(siteX(c,p),h/2,siteZ(c,p)),new V(p.d,h,p.w)))
   })))return surveySite({road})
 }
 if(!town&&!panel&&!ride&&parcels.length){
  const target=pickProject(ray)
  if(target>=0)return surveying?surveySite({index:target,garden:true}):startLot(null,target)
 }
 if(town){
 if(panel)return closePanel()
 const target=pickProject(ray)
 if(mode!==2&&target>=0&&deckSpaces(parcels[target])&&!closedForWork(target))return enterGarage(target)
 if(target>=0)return surveying?surveySite({index:target}):startLot(null,target)
 if(mode!==3&&dir.y<-.01){
 const ground=pos.clone().addScaledVector(dir,-pos.y/dir.y)
 if(surveying){
  if(inspectGround(ground))return
 }else if(ground.x>=-120&&ground.x<=196&&abs(ground.z)<=112&&!land.some(rect=>overlap(rect,[ground.x,ground.z,.05,.05])))return startLot(ground)
 }
 let focus=pos.clone().addScaledVector(dir,dir.y<-.02?min(170,-pos.y/dir.y):12)
 const focusIndex=marks.reduce((idx,m,i)=>hypot(focus.x-m.x,focus.z-m.z)<hypot(focus.x-marks[idx].x,focus.z-marks[idx].z)?i:idx,0)
 if(mode)setMode(1,marks[focusIndex]);else{tabTown=0;openPanel('village')}
 return
 }
 for(let c of coords){
 let p=state.lots[c.id],h=p.style<4?4.2+3.18*p.h:p.style==7?6.4:deckSpaces(p)?10:facility(p,0)?(p.plan?p.h*3.5+.4:7.4):foodType(p,0)?5:.1
 let point=ray.intersectBox(new T.Box3().setFromCenterAndSize(new V(siteX(c,p),h/2,siteZ(c,p)),new V(p.d,h,p.w)),new V())
 if(point&&point.distanceTo(pos)<dist){dist=point.distanceTo(pos);hit=c.id}
 }
 if(mode!==2&&hit>=0&&!panel&&!tutorial&&!ride&&deckSpaces(state.lots[hit])&&!closedForWork(hit))return enterGarage(hit)
 if(hit>=0){
  if(surveying)return surveySite({index:hit})
  if(!draft||hit!==selected)navigateDesign(()=>editor(hit))
 }else if(panel)navigateDesign(()=>closePanel())
 else if(mode==0&&abs(pos.x+10)<9)openPanel('ride')
 else if(surveying&&dir.y<-.01&&inspectGround(groundAt(x,y)))return
 else note('Select a frontage in Alderton Quay, or open Build.')
}
for(const surface of [canvas,$('#stick')]){
 for(const type of ['contextmenu','selectstart','dragstart','dblclick','gesturestart'])
 surface.addEventListener(type,e=>e.preventDefault())
 surface.addEventListener('touchstart',e=>e.preventDefault(),{passive:false})
 surface.addEventListener('touchmove',e=>e.preventDefault(),{passive:false})
}
canvas.onpointerdown=e=>{
 e.preventDefault();if(e.button!==0)return
 if(sightseeing?.back)return stopSightseeing()
 if(window.getSelection()?.rangeCount)window.getSelection().removeAllRanges()
 dismiss()
 canvas.setPointerCapture(e.pointerId)
 // Keep the walking thumb out of the list of camera and pinch pointers.
 syncStick()
 if(stickMode==='floating'&&!stickPointer&&e.pointerType==='touch'&&
    e.clientX<innerWidth*.5&&e.clientY>innerHeight*.5){
  stickPointer={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}
  Object.assign(stick.style,{left:e.clientX+'px',top:e.clientY+'px',bottom:'auto',translate:'-50% -50%',visibility:''})
  return
 }
 const pointer={x:e.clientX,y:e.clientY,d:0,start:performance.now()}
 if(drawing&&!orbitDrag&&!review&&!viewing&&!drawing.list&&!pointers.size){
 const ground=groundAt(pointer.x,pointer.y),[x,z,w,d]=footprint(drawing.p)
 if(ground&&abs(ground.x-x)<=w&&abs(ground.z-z)<=d)pointer.grab={x:x-ground.x,z:z-ground.z}
 }
 pointers.set(e.pointerId,pointer);pinch=0
}
canvas.onpointermove=e=>{
 if(stickPointer?.id===e.pointerId)return steer(e)
 if(sightseeing?.back)return revealControls()
 let p=pointers.get(e.pointerId);if(!p)return
 let dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;p.d+=abs(dx)+abs(dy)
 if(pointers.size==2){let [a,b]=[...pointers.values()],d=hypot(a.x-b.x,a.y-b.y);if(pinch)zoomCity(pinch/max(1,d),(a.x+b.x)/2,(a.y+b.y)/2);pinch=d;a.d=b.d=10;a.grab=b.grab=null;return}
 dx=dragX(dx);dy=dragY(dy)
 if(escort){
  const speed=phoneMode&&e.pointerType==='touch'?phoneSettings.walkLook:'normal'
  const scale=speed==='slow'?.6:speed==='fast'?1.6:1
  if(p.d>=7)orbitResident(dx*.005*scale,dy*.005*scale)
  return
 }
 if(p.d<3)return
 if(excursion?.kind==='humpbacks'||excursion?.kind==='fishing'&&!excursion.cast)excursion.lookUntil=t+3
 if(sightseeing?.path)sightseeing.lookUntil=t+2.5
 if(roadTrip?.scenery)roadTrip.manual=true
 if(tutorial?.step===0&&p.d>22)lesson(1)
 const pan=(drawing||draft)&&!orbitDrag||mode===2&&!draft&&!drawing&&!state.north.trip&&!roadTrip&&!excursion&&!sightseeing
 if(pan&&!review&&!viewing&&!e.shiftKey){
 if(p.grab){
 if(p.d<7)return
 const q=groundAt(e.clientX,e.clientY)
 if(q)placeAt({x:q.x+p.grab.x,z:q.z+p.grab.z})
 return
 }
 const scale=radius*W/(innerWidth*f),a=azimuth,slope=max(.18,sin(tilt))
 aim.x=clamp(aim.x-scale*(dx*cos(a)-dy*sin(a)/slope),town===4?-224:town?-120:-101,town?196:cityLimits.east)
 aim.z=clamp(aim.z-scale*(dx*sin(a)+dy*cos(a)/slope),town===5?-267:town===4?-220:town?-112:cityLimits.north,town?112:cityLimits.south)
 return
 }
 // Scale rotation only. Map drags, object placement and pinches use screen distances.
 if(phoneMode&&e.pointerType==='touch'){
  const speed=mode===0?phoneSettings.walkLook:phoneSettings.aerialLook
  const scale=speed==='slow'?.6:speed==='fast'?1.6:1
  dx*=scale;dy*=scale
 }
 if(mode===0){if(state.north.trip?.guided&&(dx||dy))state.north.trip.guided=false;turnGoal+=dx*.0042;lookGoal=clamp(lookGoal-dy*.0042,-1.45,1.44)}
 else if(mode!==3){aerialStart=null;azimuth+=dx*.005;tilt=clamp(tilt+dy*.004,drawing?.41:.035,1.535)}
}
canvas.onpointerup=e=>{
 if(phoneHud?.wakeTap(e))return canvas.onpointercancel(e)
 if(stickPointer?.id===e.pointerId){
  const tap=!stickPointer.moved
  stick.onpointercancel()
  if(tap)inspect(e.clientX,e.clientY,true)
  return
 }
 const p=pointers.get(e.pointerId)
 pointers.delete(e.pointerId)
 if(!p||p.d>=7)return
 if(sightseeing)return stopSightseeing()
 if(photo&&performance.now()-p.start>540)capture()
 else inspect(e.clientX,e.clientY,e.pointerType==='touch')
}
canvas.onlostpointercapture=canvas.onpointercancel=e=>{
 pointers.delete(e.pointerId)
 if(stickPointer?.id===e.pointerId)stick.onpointercancel()
}
// An aerial handoff is free exploration. It never interrupts a journey or
// discards a draft, and revisiting the same town does not count a new arrival.
function atlasWalk(id,x,z){
 if(!Number.isInteger(id)||id<0||id>10)return
 if(!Number.isFinite(x)||!Number.isFinite(z))return explorePlace(id)
 const point=atlasLocal(id,x,z)
 if(id===1?point.x===-11&&point.z===-65:!point.x&&!point.z)return explorePlace(id)
 if(!atlasCamera(id,x,z))return
 landNearAim()
}
// A roof, harbour basin or runway can fill the centre of a close view.
// Search outward for a public spot facing the selection before falling back
// to the town entrance. Use the live walls, including player construction.
function landNearAim(){
 note('')
 const {x,z}=aim
 if(!blocked(x,z))return walkAt(x,z,aerialStart?.heading??yaw)
 for(let r=1;r<=42;r++){
  for(let i=0;i<24;i++){
   const angle=i*PI/12,u=x+sin(angle)*r,v=z+cos(angle)*r
   if(!blocked(u,v))return walkAt(u,v,-angle,.12)
  }
 }
 explorePlace(currentTown())
 note('No public path nearby · Arrived at the town entrance')
}
function atlasCamera(id,x,z){
 if(!Number.isInteger(id)||id<0||id>10||!Number.isFinite(x)||!Number.isFinite(z))return
 if(ride||roadTrip||excursion||escort||tutorial||changing||viewing||state.north.trip||cycling||drawing||draft||hallDraft||sightseeing||following)return note('Finish the current activity first.')
 const here=currentTown(),same=here===(id===1?0:id)
 const previous=same&&mode===2&&aerialStart
 if(!same)explorePlace(id)
 const point=atlasLocal(id,x,z)
 setMode(2)
 aerialStart=previous||{heading:same?yaw:0,pitch:1.09}
 aim.set(point.x,2,point.z)
 radius=planHeight;azimuth=yaw=turnGoal=0;tilt=PI/2;pitch=lookGoal=-tilt
 pos.set(aim.x,aim.y+radius,aim.z)
 pointers.clear();pinch=0;keys={};velocity.set(0,0,0)
 revealCamera(canvas)
 note((id>=8?northName(id):stopName(id))+' · Zoom in to walk')
 return true
}
function zoomCity(scale,cx=innerWidth/2,cy=innerHeight/2){
 if(!Number.isFinite(scale)||scale<=0||photo||viewing||following||sightseeing||ride||escort||roadTrip||excursion||landing||state.north.trip||mode===3)return
 if(!mode){
  if(scale<=1||panel||cycling||platform||onRoof||tutorial)return
  setMode(2);radius=46
  note('Drag to pan · Tap streets or land to inspect · Zoom out for map')
 }
 const free=!panel&&!drawing&&!draft&&!hallDraft&&!sketching&&!tutorial&&!cycling
 let next=radius*scale
 // A deliberate orbit remains available at its chosen framing. Zooming out
 // into a city-scale view releases the anchor without resetting the focus.
 if(free&&mode===1&&scale>1&&next>=cityRadius){
  mode=2;aerialStart=null;next=min(next,planHeight)
  note('City view · Drag to pan · Shift-drag to orbit')
 }
 if(free&&mode===2){
  if(next<12&&scale<1)return landNearAim()
  if(!aerialStart)aerialStart={heading:azimuth,pitch:tilt}
  // Keep the ground under the pinch midpoint or mouse fixed during descent.
  // Use the target orbit, not the rendered camera that eases behind it.
  if(scale<1&&tilt>.5&&f>0){
   const u=(cx/innerWidth-.5)*W/f,v=(.5-cy/innerHeight)*H/f
   const k=(radius-next)/max(.2,sin(tilt)-v*cos(tilt))
   aim.x+=k*(u*sin(tilt)*cos(azimuth)+v*sin(azimuth))
   aim.z+=k*(u*sin(tilt)*sin(azimuth)-v*cos(azimuth))
  }
  const angles=aerialAngles(aerialStart.heading,aerialStart.pitch,next)
  azimuth=angles.azimuth;tilt=angles.tilt
  if(next>planHeight&&scale>1){
   radius=planHeight;pointers.clear();pinch=0
   return openAtlas(cameraToAtlas(currentTown(),aim,innerHeight,innerWidth,next))
  }
 }
 radius=clamp(next,7,planHeight)
}
canvas.onwheel=e=>{
 e.preventDefault()
 zoomCity(wheelFactor(e,innerHeight),e.clientX,e.clientY)
}
const stick=$('#stick')
let stickPointer=null,stickMode='fixed'
function syncStick(){
 // Orbit and aerial plan retain the fixed pan stick so two fingers can zoom anywhere.
 const unavailable=panel||ride||escort||excursion||following||sightseeing||landing||photo||
  mode===3||roadTrip&&!roadTrip.walk||!viewing&&(drawing||review||sketching)
 const next=!phoneMode?'fixed':unavailable?'hidden':mode?'fixed':phoneSettings.stick
 if(next===stickMode)return
 stickMode=next
 stick.onpointercancel()
 stick.style.pointerEvents=next==='fixed'?'':'none'
}
function steer(e){
 const dx=e.clientX-stickPointer.x,dy=e.clientY-stickPointer.y,d=hypot(dx,dy)
 // Never start walking while tapping an apartment window or a cat.
 if(!stickPointer.moved&&d<7)return
 stickPointer.moved=true
 const scale=max(35,d)
 joy.x=dx/scale;joy.y=dy/scale
 const travel=innerHeight<=600?19:29
 stick.firstChild.style.transform='translate('+joy.x*travel+'px,'+joy.y*travel+'px)'
}
stick.onpointerdown=e=>{
 if(stickPointer||stickMode!=='fixed')return
 e.preventDefault();dismiss();stick.setPointerCapture(e.pointerId)
 const a=stick.getBoundingClientRect()
 stickPointer={id:e.pointerId,x:a.left+a.width/2,y:a.top+a.height/2,moved:true}
 steer(e)
}
stick.onpointermove=e=>{if(stickPointer?.id===e.pointerId)steer(e)}
stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=e=>{
 if(e&&stickPointer?.id!==e.pointerId)return
 stickPointer=null;joy={x:0,y:0}
 stick.firstChild.style.transform=''
 Object.assign(stick.style,{left:'',top:'',bottom:'',translate:'',visibility:stickMode==='fixed'?'':'hidden'})
}
let phoneCamera
function togglePhoto(){
 if(!photo)note('')
 closePanel();photo=!photo;if(gpu)resize();$('#hud').style.display=photo?'none':''
 if(phoneMode){
  if(photo)phoneCamera=openPhoneCamera({capture:share=>capture(undefined,false,share),close:togglePhoto})
  else{phoneCamera?.remove();phoneCamera=null}
 }
 if(!away()&&photo&&town&&!roadTrip&&!excursion){tour.remember(scenicView());save()}
 else if(photo&&!town&&!roadTrip&&excursion?.kind!=='humpbacks'){let seen=selected,best=Infinity
 for(let c of coords){let [u,v,d]=project(c.x,3,siteZ(c,cityProject(c.id))),score=abs(u-W/2)+abs(v-H/2)+d*.42
 if(d>0&&score<best){seen=c.id;best=score}}
 state.taste.photos[seen]=(state.taste.photos[seen]||0)+1;save()}
}
function download(href,name){let a=document.createElement('a');a.href=href;a.download=name;a.click()}
function photograph(source=snapshot(),forest=false){
 return {img:source.toDataURL('image/jpeg',forest ? .95 : .96),name:(forest?'Longwater-':'Alderton-')+Date.now()+'.jpg',place:forest?'Longwater':locationName()}
}
function capture(source,forest=false,share=false){
 const shot=photograph(source,forest)
 if(!forest)react('pleased',.72)
 if(phoneCamera&&!forest){
  offerPhoto(shot)
  return phoneCamera.save(shot.img,shot.name,download,share)
 }
 download(shot.img,shot.name)
 offerPhoto(shot,forest?forestWindow:document.body)
}
onkeydown=e=>{
 if(leavingDraft||finder.open)return
 if(!e.isComposing&&!e.repeat&&!e.altKey&&!e.target?.matches?.('input,textarea,select,[contenteditable]')&&
   (e.key==='/'&&!e.ctrlKey&&!e.metaKey||(e.ctrlKey||e.metaKey)&&e.code==='KeyK')&&
   !findButton.hidden&&!document.querySelector('dialog[open],#firstMachine')){
  e.preventDefault()
  return openFinder()
 }
 if(e.target?.id==='toolFilter'){
  if(e.key==='Escape'&&!e.isComposing){
   e.preventDefault()
   if(!e.target.value)return closePanel()
   e.target.value='';filterTools(e.target)
  }
  return
 }
 if(document.getElementById('lantern')?.open||mapsOpen()||atlasWindow.open)return
 if(away()){
  if(e.ctrlKey||e.metaKey||e.altKey)return
  if(e.code==='Escape')return photo?togglePhoto():closePanel()
  if(e.code==='KeyF')return capture()
  if(e.code==='KeyP')return togglePhoto()
  if(e.code==='KeyM')return action('north-board')
  keys[e.code]=true
  return
 }
 if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||importDialog.open||bookDialog.open||calendarDialog.open||document.querySelector('#rainLens')?.open)return
 if(e.code==='KeyR'&&!e.repeat&&!drawing&&!planning&&!regionWindow.open&&!forestWindow.open&&!e.target.matches('input,select,textarea'))return openBooks()
 if(sightseeing){
  if(e.code==='KeyF')return capture()
  if(e.code==='ShiftLeft'||e.code==='ShiftRight'){keys[e.code]=true;return}
  if(e.code==='Tab'){revealControls();return}
  if(e.target.matches('button')&&['Enter','Space'].includes(e.code))return
  if(e.code==='Escape'||/^(Arrow(Up|Down|Left|Right)|Key[WASD])$/.test(e.code)){
   stopSightseeing()
   if(e.code==='Escape')return
  }else return
 }
 if(escort){
  const step={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowUp:[0,.07],ArrowDown:[0,-.07]}[e.code]
  if(step){e.preventDefault();orbitResident(...step)}
  if(e.code==='Escape')endEscort(false)
  if(e.code==='KeyF')journalAction('snap')
  return
 }
 if(e.target.id==='buildingName'){
  if(e.isComposing)return
  if(e.key==='Enter'){e.preventDefault();e.target.blur();renameBuilding()}
  if(e.key==='Escape'){
   e.target.value=nameText(renameTarget()?.customName)
   editName(e.target);e.target.blur()
  }
  return
 }
 if(viewing){
  if(e.code==='Escape')leaveFlat()
  else if(e.target?.matches?.('select'))return
  else if(e.code==='KeyF')capture()
  else keys[e.code]=true
  return
 }
 if(regionWindow.open||planning)return
 if(excursion){if(e.code==='Escape')photo?togglePhoto():leaveOuting();if(e.code==='KeyP')togglePhoto();if(e.code==='KeyF')capture();return}
 if(roadTrip){
  if(panel==='coast'){if(e.code==='Escape')closePanel();return}
  if(roadTrip.walk||roadTrip.coast)keys[e.code]=true
  if((roadTrip.marine||roadTrip.scenery)&&e.code==='KeyP')togglePhoto()
  if((roadTrip.marine||roadTrip.scenery)&&e.code==='KeyF')capture()
  if(e.code==='Escape')photo?togglePhoto():action(roadTrip.boarding?'cancelCar':'skip')
  return
 }
 // Let a modal's own Escape handler close the overlay first.
 if(tutorial&&e.code==='Escape'){
  if(!e.repeat&&!e.defaultPrevented&&!document.querySelector('dialog[open]')?.open)endLesson()
  return
 }
 if(tutorial&&['KeyP','KeyM'].includes(e.code))return
 if(e.code=='Escape'){if(photo)togglePhoto();else if(panel)navigateDesign(()=>closePanel());else setMode(0);return}
 if(e.target.matches('input,select,textarea'))return
 if(review)return
 if(drawing&&['KeyR','Enter','KeyB'].includes(e.code)){
 if(!e.repeat&&!drawing.list&&e.code==='KeyR')plotAction('turn')
 if(!e.repeat&&!drawing.list&&e.code==='Enter'&&!e.target.matches('button'))plotAction('apply')
 return
 }
 if(!panel&&!cycling&&fieldOnFoot()&&(e.code==='KeyC'||e.code==='KeyE')){
  if(!e.repeat)action(e.code==='KeyC'?'crouch':'observe')
  return
 }
 keys[e.code]=true;if(e.repeat)return
 if(/^(Arrow(Up|Down|Left|Right)|Key[WASD])$/.test(e.code))dismiss()
 if(/^Digit[1-4]$/.test(e.code))navigateDesign(()=>setMode(Number(e.key)-1))
 if(e.code=='KeyP')navigateDesign(()=>togglePhoto())
 if(e.code=='KeyF')capture()
 if(e.code=='KeyM')action(ride?'exit':'ride')
 if(e.code=='KeyB'&&!draft)editor(selected)
 if(e.code=='KeyJ')action('postcards')
 if(e.code==='KeyU'&&!drawing&&!draft)action('ps-all')
}
onkeyup=e=>{keys[e.code]=false};onblur=()=>{keys={};pointers.clear();stick.onpointercancel();save()}
onresize=resize
function scenicView(){
 return {...context(),pos,landmarks:marks,photo,mode,project,W,H,note,react,garden:state.region.works[town]===1}
}
function stopName(i){return ports[i]?.name||towns[i][0]}
// Prepare the other station while boarding. Both districts reuse the
// same base addresses. Keep one packed copy outside the working heap,
// and retain the corresponding GPU entries until arrival or a rebuild.
function stationSnapshot(){
 return {town,world,walls,bookRooms,venueRooms,skyways,lights,lots,marks,parcels,land,sample,sampleBase,dirty,seed,ptr,
  bytes:new Uint8Array(mem,base,ptr-base).slice()}
}
function restoreStation(station){
 footways=null;neighbors=[];shoreWalks=null
 ;({town,world,walls,bookRooms,venueRooms,skyways,lights,lots,marks,parcels,land,sample,sampleBase,dirty,seed,ptr}=station)
 new Uint8Array(mem,base,station.bytes.length).set(station.bytes)
}
function prepareStation(j){
 const origin=stationSnapshot()
 try{
  town=j.to
  assembleDistrict()
  if(j.river&&!j.coast&&!j.train&&!j.walk)j.arrivalEV=localEV(j,true)
  j.staged=stationSnapshot()
  // Origin buffers are already on the device. Upload the destination
  // while its coordinates are still in the shared WebAssembly heap.
  uploadScene(origin.world,false)
 }finally{
  restoreStation(origin)
 }
}
function enterStation(j,target){
 if(town===target)return
 if(j.staged?.town!==target){town=target;build();return}
 const destination=j.staged
 j.staged=(j.walk||j.coast)&&!j.skip?stationSnapshot():null
 restoreStation(destination)
 if(town)dirty=true
 cacheKey=''
 lightDistrict()
}
// Route geometry occupies the unused tail of the district heap. Compact it
// only when bands change, preserving mesh identities for WebGL uploads.
// Rebuilding a district can move the tail, so revision is part of the key.
function streamRiver(j){
 const route=j.coast?coast:river
 const wanted=route.sections(j.s)
 const rail=!j.coast&&state.region.rail[4]
 const id=[revision,town,snowCover,rail,...wanted.map(o=>o.key)].join('/')
 if(j.window===id)return
 const next=new Map(),start=ptr
 const api={quad,tri,box,flat,wall,facade,sign,concrete,asphalt,paving,wood,win,leaves,snow:snowCover,rail,highway:j.road?.open,works:!!j.road&&!j.road.open,s:state,forest:state.longwater}
 try{
  const distance=o=>abs((o.i+.5)*route.span-j.s)
  wanted.sort((a,b)=>a.layer-b.layer||distance(a)-distance(b))
  for(const {key,i,layer} of wanted){
   let mesh=j.tiles.get(key)
   if(mesh?.rail!==rail)mesh=null
   if(!mesh||mesh.town!==town||mesh.snow!==snowCover){
    const rotate=!!mesh&&mesh.snow===snowCover
    if(!rotate)(j.coast?coastSection:river.section)(api,i,layer)
    const bytes=rotate?mesh.bytes:new Float32Array(data);data=[]
    if(rotate||town)for(let n=0;n<bytes.length;n+=20)for(let k=n;k<n+15;k+=5){
     bytes[k]=-bytes[k];bytes[k+2]=24+route.length-bytes[k+2]
    }
    mesh={bytes,town,rail,snow:snowCover,stream:true,n:bytes.length/20}
   }
   // If a heavily developed district leaves little room, keep the
   // road and sidewalk under the player before distant detail.
   if(ptr+mesh.bytes.byteLength>mem.byteLength)continue
   next.set(key,mesh)
   if(!mesh.n)continue
   mesh.p=allocate(mesh.bytes.byteLength)
   new Float32Array(mem,mesh.p,mesh.bytes.length).set(mesh.bytes)
   if(mesh.rad===undefined)prepare(mesh,true)
  }
 }finally{ptr=start}
 j.tiles=next;j.window=id;cacheKey=''
 j.scenery=Array.from(next.values()).filter(o=>o.n)
 uploadScene(world.concat(j.scenery),false)
}
function coastHud(j){
 const d=abs((j.to?coast.length:0)-j.s)
 const part=j.s<coast.first||j.s>=coast.length-coast.first?'':' · '+(coast.blockAt(j.s)+1)
 const detail=coast.district(j.s)+part+' · '+(d>=1000?(d/1000).toFixed(2)+' km':round(d)+' m')+(j.walk?'':' · '+round(j.speed*3.6)+' km/h')
 const pct=100*(1-d/coast.length)
 const pace=j.auto?'Stop':j.walk?'Auto-walk':'Cruise'
 const travel=$('#near .coast')
 if(travel&&travel.dataset.walk===String(j.walk)){
  for(const [selector,value] of [['small',detail],['span',stopName(j.to)],['[data-act=pace]',pace],['[data-act=walkPace]',walkPace()]]){
   const el=travel.querySelector(selector)
   if(el&&el.textContent!==value)el.textContent=value
  }
  travel.querySelector('.distance div').style.width=pct+'%'
  return lastNear
 }
 return '<div class="journey river coast" data-walk="'+j.walk+'"><small>'+detail+'</small><span>'+stopName(j.to)+'</span><div class="distance"><div style="width:'+pct+'%"></div></div>'+
  btn('pace',pace)+(j.walk?btn('walkPace',walkPace()):btn('lookAhead','Ahead'))+
  btn('coastSwitch',j.walk?'Drive':'Walk')+btn('reverseTrail','Turn back')+btn('coast','Build')+btn('skip','Arrive now')+'</div>'
}
function riverHud(j){
 if(j.coast)return coastHud(j)
 const d=abs((j.to?river.length:0)-j.s)
 const pct=round(100*(1-d/river.length))
 const detail=river.district(j.s)+' · '+(d>=1000?(d/1000).toFixed(1)+' km':round(d)+' m')
 const pace=j.walk?(j.auto?'Stop':'Auto-walk'):j.fast===1?'Speed up':'Normal speed'
 const view=j.train&&j.manual?'Scenic view':'Look ahead'
 const travel=$('#near .river')
 if(travel){
  const update=(selector,text)=>{
   const el=travel.querySelector(selector)
   if(el.textContent!==text)el.textContent=text
  }
  update('small',detail);update('span',stopName(j.to))
  update('[data-act=pace]',pace)
  if(j.walk)update('[data-act=walkPace]',walkPace())
  else update('[data-act=lookAhead]',view)
  travel.querySelector('.distance div').style.width=pct+'%'
  return lastNear
 }
 return '<div class="journey river"><small>'+detail+'</small><span>'+stopName(j.to)+'</span><div class="distance"><div style="width:'+pct+'%"></div></div>'+
  btn('pace',pace)+(j.walk?btn('walkPace',walkPace())+btn('reverseTrail','Turn back'):btn('lookAhead',view))+(j.train?btn('books','Read'):'')+btn('skip','Arrive now')+'</div>'
}
function finishRiver(j,back=false){
 if(photo)togglePhoto()
 if(back)j.to=j.to?0:j.coast?5:4
 enterStation(j,j.to)
 j.staged=null
 uploadScene(world,false)
 cacheKey='';keys={};stick.onpointercancel()
 if(j.walk||j.coast){
  // Hand back to free movement on the very same stretch of sidewalk.
  arrivalTime=-200;arrivalRail=false;roadTrip=null;state.location=town
  pipMemory.arrive(state,town)
  if(town&&!back)state.region.life[town].visits=(state.region.life[town].visits||0)+1
  walkAt(town?6.5:-6.72,12,0,.065)
  note(stopName(town));save();return
 }
 arrive()
}
// Use the local station frame for both the compressed and scenic approaches.
// Only the seconds spent inside the restriction are slowed. Fast travel stays instant.
function carPace(j,z){
 return !j.train&&!j.west&&trafficRestricted(state.region,town)&&z>=workZone.north&&z<=workZone.south ? .5 : 1
}
function riverStep(j,dt){
 const route=j.coast?coast:river,end=route.length
 if(j.coast&&panel==='coast')return
 if(j.skip)return finishRiver(j)
 const dir=j.to?1:-1
 const a=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x
 const b=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y
 if(j.walk){
  if(abs(a)+abs(b)>.08)j.auto=false
  const step=dt*walkSpeed(keys)/max(1,hypot(a,b))
  // Coast coordinates already include the road bend. Project the stick
  // relative to that tangent to keep a forward walk on the same verge.
  const heading=j.coast?yaw+river.bearing(coast.center,j.s):yaw
  const forward=j.auto?dir:(town?-1:1)*(sin(heading)*a-cos(heading)*b)
  const side=j.auto?0:(town?-1:1)*(cos(heading)*a+sin(heading)*b)
  const last=j.s
  j.s=clamp(j.s+step*forward,0,end)
  if(j.coast){
   // The covered Quay approach has supports between the lanes and footway.
   const edge=j.s<80||j.s>end-120?7.3:9.7
   let x=clamp(j.offset+step*side,-edge,edge)
   if(j.s>=43&&j.s<=61&&abs(abs(x)-5.6)<.55){
    if(abs(j.offset)<5.05||abs(j.offset)>6.15)x=j.offset
    else x=Math.sign(x)*(abs(x)<5.6?5.04:6.16)
   }
   j.offset=x
  }else j.offset=clamp(j.offset+step*side,-.51,.51)
  walkingSteps(abs(j.s-last),dt)
  if(j.s===(j.to?end:0))return finishRiver(j)
  if(j.s===(j.to?0:end)&&forward*dir<0)return finishRiver(j,true)
 }else if(j.coast){
  coast.drive(j,dt,b,a)
  if(j.s===(j.to?end:0))return finishRiver(j)
 }else{
  j.elapsed+=dt*j.fast*carPace(j,river.frame(town,0,j.s)[1])
  const distance=river.elapsedDistance(j.elapsed,j.duration)
  if(distance>=end)return finishRiver(j)
  j.s=dir===1?distance:end-distance
 }
 // Switch the district frame well outside the drawn range. Hysteresis
 // prevents repeated district builds when a walker doubles back.
 if(town?j.s<end/2-96:j.s>end/2+96){
  enterStation(j,town?0:j.coast?5:4)
  yaw+=PI;turnGoal+=PI
  if(j.heading!==undefined)j.heading+=PI
 }
 streamRiver(j)
 const fn=j.train?river.track:route.center
 const blend=j.road?.open?river.laneBlend(j.s):0
 const sidewalk=j.road?.open?clamp((j.s-72)/48)*clamp((2268-j.s)/48):0
 const x=fn(j.s)+(j.coast?j.offset:j.walk?-6.61-.49*sidewalk+j.offset:j.train?0:-(2.6-.9*blend)*dir)
 let [u,z]=route.frame(town,x,j.s)
 const angle=river.bearing(fn,j.s)
 j.spin=angle+(dir===(town?-1:1)?0:PI)
 if(j.ev&&z<=stationSeam(town)){
  const pose=evPose(town===j.from?j.ev:j.arrivalEV,z)
  u=pose.x;j.spin=pose.a
 }
 const forward=PI-j.spin
 // Track the bends. Dragging overrides the guided camera until reset.
 if(!j.walk&&!j.manual){
  const view=j.train?river.view(j.s,dir):null
  turnGoal=forward+(j.train?view.yaw:0)
  lookGoal=j.train?view.pitch:-.048
  if(j.heading===undefined){yaw=turnGoal;pitch=lookGoal}
 }else if(j.heading!==undefined){
  turnGoal+=angleDelta(forward,j.heading)
  if(!j.walk&&!j.train)turnGoal=forward+clamp(angleDelta(turnGoal,forward),-1.76,1.76)
 }
 j.heading=forward
 const glide=1-Math.exp(-dt*19)
 yaw+=angleDelta(turnGoal,yaw)*glide
 pitch=clamp(pitch+(lookGoal-pitch)*glide,j.walk?-1.42:-.53,j.walk?1.42:.53)
 pos.set(u,j.walk?1.67+.021*sin(bob*2):j.train?9.34:1.256,z)
}
function riverActors(j,push){
 if(j.coast)lanternScene.neon(j,town,t,state.minute,actors.lantern,push)
 const {spin,s}=j
 if(j.train){
  trainStop=false;trainZ=pos.z
  push(actors.observation,pos.x,0,pos.z,spin)
  if(!photo)trainCompanions(actors,push,t,pos.x,pos.z,spin,true)
  // Pip floats by the sill, leaving the observation window clear.
  if(!photo)drawPip(push,pos.x+cos(spin)*1.16+sin(spin)*.23,8.96+.04*sin(t*3),pos.z-sin(spin)*1.16+cos(spin)*.23,spin-2.1)
 }else if(!j.walk)push(actors.taxi,pos.x,0,pos.z,spin,pipCar.id)
 const route=j.coast?coast:river
 const trafficAt=[vehicleTraffic(state,0).ambient,vehicleTraffic(state,j.coast?5:4).ambient],next=[0,0]
 for(let i=0;i<(j.road?.open?36:18);i++){
  const dir=i%2?1:-1,outer=i>=18
  if((j.coast||!outer)&&!j.train&&!j.walk&&dir===(j.to?1:-1))continue
  const at=j.coast?coast.trafficPosition(j,i,dir,outer,t):cycle(i*route.length/18+dir*t*(outer?16:12),route.length)
  if(abs(at-s)>160||at<64||at>route.length-120||outer&&(j.coast?at<192||at>route.length-192:at<180||at>2160))continue
  const lane=outer?4.57:j.road?.open?2.52-.82*route.laneBlend(at):2.52
  const [x,z]=route.frame(town,route.center(at)-lane*dir,at)
  const a=river.bearing(route.center,at)+(dir===(town?-1:1)?0:PI)
  const side=at<route.length/2?0:1
  drawCar(push,trafficAt[side][next[side]++],x,.026,z,a)
 }
}
function localEV(j,arrival){
 const west=j.west,dir=j.river?(arrival?-1:1):j.dir
 const axis=west?-1:1
 const stop=j.river?12:axis*(arrival?j.dest:j.origin)
 const exit=j.river?stationSeam(town):axis*(arrival?j.origin:j.dest)
 const width=town?5:min(streetWidth,...Object.values(state.frontWidths||{}))
 return planEV({town,dir,west,stop,exit,width,arrival,river:j.river,wide:!!j.highway},
  roadside({world,walls,mem},west,dir,j.river))
}
function noPickup(){
 roadTrip=null
 note('Pip couldn’t find a clear pickup lane. Try another stop or use Fast travel.')
 updateNav()
}
function boardRegion(train,kind=''){
 const scenic=river.connects(town,travelTo)
 const walk=kind==='walk'||kind==='trailhead'
 const coastal=coast.connects(town,travelTo)&&(walk||kind==='drive')
 if(walk&&!scenic&&!coastal)return
 onRoof=false
 if(town>=6||travelTo>=6)return openMap(null,true)
 if(tutorial||roadTrip||ride)return note('Finish the current ride or practice first.')
 if(train&&![town,travelTo].every(i=>i<2||state.region.rail[i]))return note('Both stations must be open. Check rail progress on the map.')
 if(town===travelTo&&town)return
 undoLot=null
 following=false
 closePanel();dismiss();tour.stop();mode=platform=0;landing=null;leaving=ride=false;velocity.set(0,0,0);keys={}
 let hub=town?(town<4?1:0):(travelTo<4?1:0)
 let south=!town&&travelTo>=4
 let stop=town?12:train?(pos.z<-35?-65:12):clamp(pos.z,-88,41)
 if(!town&&south&&stop>18)stop=14
 let direction=town||south?1:-1
 const road=tripRoad(state.region,town,travelTo),delay=max(roadWeather(state,town).delay,roadWeather(state,travelTo).delay)
 let j=roadTrip={train,road,delay,from:town,to:travelTo,leg:0,hub,elapsed:0,boarding:!train,stop,direction,fast:1}
 if(kind==='fast'){
  town=j.to>=2?j.to:0;build();arrive();return
 }
 if(coastal){
  j.coast=j.river=true;j.tiles=new Map();j.walk=walk;j.boarding=false
  j.s=town?coast.length:0
  if(kind==='trailhead')j.s+=(town?-1:1)*(pos.z-12)
  j.offset=walk?-6.6:town?2.6:-2.6;j.speed=0
  prepareStation(j)
  yaw=turnGoal=PI;pitch=lookGoal=-.04;stick.onpointercancel()
  note(walk?'Walk on the verge or road · Build opens the nearest block':'W / S or stick up / down to accelerate and brake · A / D to steer')
  updateNav();return
 }
 if(!scenic&&!train&&road?.open)j.highway=road.number
 if(scenic){
  if(train||walk)prepareStation(j)
  j.river=true;j.tiles=new Map();j.walk=walk;j.offset=0
  j.s=town?river.length:0;j.duration=train?round(90*travelFactor(state,town,travelTo,true)):Math.round(150*(road?.factor??1)*(walk?1:delay*travelFactor(state,town,travelTo,false)))
  if(walk){
   j.boarding=false
   if(kind==='trailhead')j.s=town?river.length-(pos.z-12):pos.z-12
   yaw=turnGoal=PI;pitch=lookGoal=.025;stick.onpointercancel()
   note('Follow the path · Drag to look · Tap for a photo')
   updateNav();return
  }
  if(!train)j.stop=12
 }
 if(!train){
  startLeg()
  j.ev=localEV(j,false)
  if(!j.ev)return noPickup()
  if(!j.west&&j.ev.stop!==j.stop){j.stop=j.ev.stop;startLeg()}
  if(j.west)walkAt(-110.75,52.17,2.06,-.235)
  else walkAt(-6.28*direction,j.stop+2.75,direction*.77,-.235)
  note('Pip booked a driverless EV to '+stopName(travelTo)+'.')
 }else{
 yaw=turnGoal=1.48;pitch=lookGoal=-.038
 tone(554,.046,.68);tone(831,.043,.8,.24)
 startLeg()
 }
 updateNav()
}
function startLeg(){
 const j=roadTrip
 if(j.river){j.elapsed=0;return}
 j.dir=town?(j.leg?-1:1):((j.leg?j.from:j.to)<4?-1:1)*(j.leg?-1:1)
 j.origin=j.leg?(town?534:j.dir>0?-111:62):j.stop
 j.dest=j.leg?(town?12:j.to===1?-65:12):town?534:j.dir>0?62:-111
 j.duration=town?(j.train?20:26):Math.max(4.3,abs(j.dest-j.origin)/12)
 // The Stillwater end of the Port Ellis road follows the east–west bridge.
 j.west=town===4&&(!j.train||forkAge()>=spanSeconds)&&(j.from===5||j.to===5)
 if(j.west){
  const end=j.train?-127:-108
  j.origin=j.leg?-236:end;j.dest=j.leg?end:-236;j.duration=11
  if(j.train)yaw=turnGoal=.09
 }
 if(!j.train)j.duration*=(j.road?.factor??1)*(j.delay??1)
 j.duration*=travelFactor(state,j.from,j.to,j.train)
 j.elapsed=0;j.z=j.origin
 if(!j.train&&!j.boarding){yaw=turnGoal=j.west?-j.dir*PI/2:j.dir<0?0:PI;pitch=lookGoal=-.055}
}
async function crossing(){
 const j=roadTrip
 if(!j||changing)return
 changing=true
 loadText(stopName(j.to),j.marine?(j.air?'Island Air  /  Floatplane':'Inside Passage  /  Ferry'):j.train?'Sound Line  /  '+routes[j.to||j.from]:'Autonomous EV  /  Connecting road',22)
 landingCard.classList.remove('gone')
 await new Promise(done=>setTimeout(done,280))
 try{
 loadText(stopName(j.to),'Approaching '+stopName(j.to),55)
 await painted()
 town=j.to>=2?j.to:0;build()
 j.leg=1
 if(j.marine){j.elapsed=0;j.frame=true}
 else{
  startLeg()
  if(!j.train)j.ev=localEV(j,true)
  if(j.skip)j.elapsed=1e4
 }
 if(j.train)yaw=turnGoal=j.west?.09:town?1.49:-1.49
 loadText(stopName(j.to),j.marine?(j.air?'Island Air  /  Floatplane':'Inside Passage  /  Ferry'):j.train?'Sound Line  /  On board':(j.road?.open?'Highway '+j.road.number:'Route '+roadBetween(j.from,j.to))+'  /  On board',100)
 await painted()
 }catch(err){
 console.error(err);town=0;state.location=0;roadTrip=null;build();walkAt(-6.38,10.4,.506,.087);note('Trip interrupted. Returned to Alderton Quay.')
 }
 last=performance.now();changing=false
 if(roadTrip===j&&drivingTrip(j)&&!j.ev){
  arrive()
  note('The arrival lane was blocked. Pip arranged a transfer to the station.')
 }
}
function arrive(){
 if(cycling&&cycling.town!==town){cycling=false;nearDock=null}
 const j=roadTrip;roadTrip=null;arrivalTime=j.west?-200:t;arrivalRail=j.train;state.location=town
 arrivalEV=j.arrivalEV||j.ev||null
 pipMemory.arrive(state,town)
 // The rural approach is shared by several routes. Retire the trip's
 // signs and lane layout before the next departure from this town.
 if(town&&j.highway){dirty=true;dirtyAt=0}
 const credit=j.marine&&j.air?flightCredit(awardFlight(state,j,j.depart)):''
 if(j.airport&&town===5){
  state.region.life[5].visits=(state.region.life[5].visits||0)+1
  arrivalTime=-200;arrivalRail=false
  if(photo)togglePhoto()
  airportVisit('entry');pipSays('Port Ellis Regional. Departures are straight ahead.'+credit);save();return
 }
 if(j.marine){
  arrivalTime=-200;arrivalRail=false
  if(photo)togglePhoto()
  if(town)state.region.life[town].visits=(state.region.life[town].visits||0)+1
  visitDock(j.air);pipSays('Welcome to '+stopName(town)+'.'+credit);save();return
 }
 if(town){
 if(j.west)walkAt(-108,61.9,-1.19,.02)
 else walkAt(6.56,20,.67,.06)
 state.region.life[town].visits=(state.region.life[town].visits||0)+1
 }else{
 let z=j.to===1?-65:12
 trainTime=j.to===1?2:(state.transit===2?16:state.transit?19:26)+2
 walkAt(-6.46,z-1,.63,.06)
 }
 react('pleased',1.4)
 note(stopName(j.to)+(town?' · Open Explore for local projects and walks.':' · Welcome back.'))
 save();updateNav()
}
function journeyStep(dt){
 const j=roadTrip
 if(j.marine)return seaStep(j,dt)
 if(j.river&&!j.boarding)return riverStep(j,dt)
 j.elapsed+=dt*j.fast*(j.boarding?1:carPace(j,j.z??j.origin))
 if(j.boarding)return
 let u=clamp((j.elapsed-(j.train?1:.55))/j.duration)
 let v=j.leg?1-(1-u)**1.5:u**1.5
 let z=j.origin+(j.dest-j.origin)*v
 j.z=z
 const pose=j.train?null:evPose(j.ev,j.west?-z:z)
 if(pose){
  j.spin=pose.a
  const forward=PI-pose.a
  turnGoal=forward+clamp(angleDelta(turnGoal,forward),-1.76,1.76)
 }
 yaw+=angleDelta(turnGoal,yaw)*(1-Math.exp(-dt*19));pitch=clamp(pitch+(lookGoal-pitch)*(1-Math.exp(-dt*19)),-.49,.44)
 if(j.west&&j.train)pos.set(z,4.16,46)
 else if(j.train)pos.set(-11,9.34,z)
 else pos.set(pose.x,j.west?1.321:1.256,pose.z)
 if(u===1){if(j.leg)arrive();else crossing()}
}
function journeyActors(push){
 let j=roadTrip
 if(!j)return
 if(j.marine)return vessel(push,j)
 if(j.river&&!j.boarding)return riverActors(j,push)
 if(j.boarding){
 const s=j.ev.stop+(j.ev.approach-j.ev.stop)*(1-clamp(j.elapsed/2.45))**2
 const {x,z,a}=evPose(j.ev,s)
 drawCar(push,pipCar,x,j.west?.088:.023,z,a)
 }else if(j.train){
 trainStop=false;trainZ=pos.z
 if(j.west)push(actors.cabin,pos.x,-5.18,46,-j.dir*PI/2)
 else push(actors.cabin,-11,0,pos.z+1.03)
 const angle=yaw+.41
 drawPip(push,pos.x+sin(angle)*1.19,pos.y-.16+.042*sin(t*3),pos.z-cos(angle)*1.19,-angle)
 }else push(actors.taxi,pos.x,j.west?.065:0,pos.z,j.spin,pipCar.id)
}
function tripProgress(j){
 const u=clamp((j.elapsed-(j.train?1:.55))/j.duration)
 return Math.round(j.from&&j.to>=2?50*(j.leg+u):j.from?(j.leg?80+20*u:80*u):(j.leg?20+80*u:20*u))
}
function tripHud(){
 let j=roadTrip
 if(!j)return ''
 if(j.marine)return seaHud(j)
 if(j.boarding)return btn('enterCar',j.elapsed<2.45?'Car approaching · '+stopName(j.to):'Get in · '+stopName(j.to),'',j.elapsed<2.45?'disabled':'')+btn('cancelCar','Cancel')
 if(j.river)return riverHud(j)
 let p=tripProgress(j)
 return '<div class="journey"><small>'+(j.train?'Sound Line':'Pip  /  Driverless EV')+' &nbsp; · &nbsp; '+p+'%</small><span>'+stopName(j.to)+'</span><div class="distance"><div style="width:'+p+'%"></div></div>'+btn('pace',j.fast===1?'Speed up':'Normal speed')+btn('books','Read')+btn('skip','Arrive now')+'</div>'
}
function railStatus(i){
 const work=railProgress(state.region,i)
 return work?stopName(i)+' · '+work.label+' · '+work.percent+'% · '+(work.held?'paused until the treasury covers $'+work.draw+'k a day.':'about '+work.time+' left.'):''
}
function timetable(){
 if(town>=6)return islandPanel()
 const choices=town?[town<4?1:0,town<4?0:1,2,3,4,5].filter(x=>x!==town):[2,3,4,5]
 if(!choices.includes(travelTo))travelTo=choices[0]
 const scenic=river.connects(town,travelTo)
 const gap=[town,travelTo].find(i=>i>=2&&!state.region.rail[i])
 const status=gap!==undefined&&railStatus(gap)
 const road=tripRoad(state.region,town,travelTo),delay=max(roadWeather(state,town).delay,roadWeather(state,travelTo).delay),seconds=round(150*(road?.factor??1)*delay*travelFactor(state,town,travelTo,false))
 const slow=[town,travelTo].filter(i=>trafficRestricted(state.region,i))
 return '<small>Regional travel</small><h2>'+ (town?dayTrips[town]:'Alderton')+'</h2><label>Destination<select id="destination" aria-label="Destination">'+choices.map(i=>'<option value="'+i+'" '+(travelTo===i?'selected':'')+'>'+stopName(i)+'</option>').join('')+'</select></label><p>'+towns[travelTo][6]+'</p>'+
 btn('fastTravel','Fast travel to '+stopName(travelTo),'primary')+
 (coast.connects(town,travelTo)?'<hr><small>Coast Road · 3.07 km</small><p>Rural stretches have grass shoulders. Drive with WASD or the stick, or choose Cruise.</p>'+btn('coastDrive','Drive the whole road','action')+btn('coastWalk','Walk the whole road · 28 min','action')+btn('coast','Develop Coast Road','action'):'')+
 (scenic?'<hr><small>Mill River · 2.4 km</small><p>Cross the rainforest and the Mill River valley. Tap for photo mode or choose Arrive now at any time.</p>':'')+
 (gap===undefined&&state.region.stations[travelTo]?.name?row('Arrive at',state.region.stations[travelTo].name):'')+
 (gap===undefined?btn('regionalRail',scenic?'Scenic train · '+(travelFactor(state,town,travelTo,true)===1?'1 min 30 s':round(90*travelFactor(state,town,travelTo,true))+' s'):'Board train to '+stopName(travelTo),'action'):
  status?'<p id="railStatus" data-stop="'+gap+'">'+status+'</p>'+btn('fund','View rail construction on Map','action'):btn('fund','Design station & extend rail','action'))+
 (slow.length?'<p>Rail works · Slow traffic near '+slow.map(stopName).join(' and ')+'. Fast travel is unaffected.</p>':'')+
 (road?'<p>Highway '+road.number+' · '+(road.open?'Car time down '+road.saving+'%':road.saving?'Roadworks · allow 15% longer':'Bypass under construction')+'.</p>':'')+
 (delay>1?row('Weather delay','+'+round(100*(delay-1))+'%'):'')+row('Pip’s electric car',plate(pipCar.id))+
 btn('orderCar',scenic?'Scenic EV · '+floor(seconds/60)+' min '+seconds%60+' s':'Ask Pip for an autonomous EV','action')+
 (scenic?btn('trail','Walk the whole route · 22 min','action'):'')+
 (ports[town]?btn('passage','Inside Passage · Ferries','action'):'')+btn('buses','Draw bus routes','action')+btn('bikes','Bike lanes & bike share','action')+
 '<p>Drag to look around on board. Pip can arrange a car even without rail service.</p>'+
 (town?(state.region.rail[town]?btn(platform?'down':'townlift',platform?'Lift to street':'Explore the platform','action'):''):platform>=1000?'<hr><small>Skywalk</small>'+bridges.prompt(skyways,pos,platform,btn,''):'<hr><small>Sound Line  /  Local</small><p>North Basin &nbsp; — &nbsp; Alderton Quay · Every '+[52,38,32][state.transit]+' s</p>'+btn('board','Ride to the next stop','action')+btn(platform?'down':'lift',platform?'Lift to street':'Explore the platform','action'))
}
const localActions={
 dry:['Cover the market walk',115],direct:['Divert foot traffic',0],early:['Move first train to 04:45',0],sunseat:['Add benches in sunlight',16],
 rack:['Install secure bike parking',24],crossing:['Finish sidewalk and crossing',62],tables:['Set out communal tables',11],entry:['Add a second station entrance',110],filtered:['Filter through traffic',0]
}
function villagePanel(){
 if(town>=6)return islandPanel()
 let a=context(),l=a.life,s=settlement(state.region,town)
 a.roadDemand=metrics.roadAccess[town].demand
 let h='<small>Local planning · '+dateStr()+'</small><h2>'+dayTrips[town]+'</h2><div class="tabs">'+['Explore','Build','Daily life'].map((x,i)=>btn('vtab'+i,x,tabTown===i?'active':'')).join('')+'</div>'
 let projectButton=k=>{
 const [title,cost]=localActions[k],owned=l[k]
 if(owned&&cost)return row(title,'Built')
 return btn('local-'+k,(owned?({direct:'Reopen the shortcut',early:'Restore 06:30 train',filtered:'Reopen through road'}[k]):title)+(cost?' · '+money(cost):''),'action')
 }
 if(town===5)h+=btn('airport','Explore Port Ellis Airport','primary')+btn('departures','Flight board','action')
 if(tabTown<2)h+=btn('housing','Housing & residents','action')+btn('newLot','Build anywhere','primary')+(parcels.length?btn('lots','My projects · '+parcels.length,'action'):'')+'<hr>'
 if(town===5)h+=btn('north-board','Longwater towns · Flights & ferries','primary')+btn('mapsNorth','Illustrated maps','action')+btn('passage','Inside Passage · Ferries','action')
 if(tabTown<2)h+=btn('groceries','Grocery stores & supermarkets','action')+btn('buses','Draw bus routes','action')+btn('bikes','Bike lanes & bike share','action')
 if(streetWorks(a.railPhase)&&a.keepOpen&&tabTown<2)h+='<p>Station works stay behind the curb. Cars and buses run at normal speed.</p>'
 else if(streetWorks(a.railPhase)&&tabTown<2)h+='<p>Main Street is slow until rail testing begins. '+(l.filtered?'Willow Lane is closed to through traffic.':'Drivers are cutting through Willow Lane. Filtering it halves the satisfaction penalty.')+'</p>'+(tabTown===0&&!l.filtered?projectButton('filtered'):'')
 if(town===4&&tabTown<2){
  h+=forkAge()>=0?btn('forkView',forkAge()<spanSeconds?'Watch the West Fork build':'Watch trains at West Fork','action'):
    a.rail?btn('forkBuild','Build West Fork rail bridge · $185k','action'):btn('metro',a.railPhase>=0?'West Fork awaits rail · View Map':'Extend rail to unlock West Fork','action')
  h+=btn('hydro','Stillwater Hydropower','action')
  h+=btn('millSite','Design beneath the glacier','action')
 }
 if(tabTown===0){
 h+=row('Town residents',metrics.populations[town].toLocaleString())+row('Train service',a.rail?'Connected':a.railPhase>=0?'Under construction':'No rail')+
 (a.rail?row('Daily riders',(a.life.riders||0).toLocaleString())+'<p>'+events[s.stage]+'. '+(s.stage<3?'Next · '+events[s.stage+1]+' in '+Math.ceil(milestones[s.stage+1]-a.age)+' days.':s.units<64?'The station quarter has '+s.units+' homes. Eight more follow every six months, up to 64.':'The station quarter is complete.')+'</p>':a.railPhase>=0?'<p>'+railStatus(town)+'</p>':'<p>Connecting the town to rail will bring commuters, shops and housing.</p>')+
 btn('scenic','Take the long way with Pip','primary')+btn('ride','Travel to another town','action')+'<hr><small>Field trips</small>'+
 (town===5?btn('pierWalk','Walk the floatplane pier','action')+btn('flight','Follow a flight over the Sound','action'):btn('watchMoose','Moose watching · valley verge','action'))+
 (town===4?btn('westWalk','Walk the West Fork Bridge','action'):'')+([3,4].includes(town)?btn('glacier','Glacier overlook','action'):'')+'<hr><small>Places to explore</small><p>Inspect a landmark from above, then choose Walk to land nearby.</p>'
 marks.forEach(({name,x,z},i)=>h+=btn('mark'+i,name+' · '+round(hypot(pos.x-x,pos.z-z))+' m','action'))
 }else if(tabTown===1){
 h+='<small>Station green</small><p>Choose a local project for the green. A new project replaces the previous one.</p>'
 ;['Meadow','Community orchard','Pave the shortcut','Cottages'].forEach((n,i)=>{h+=i===a.project?row(n,'Current'):btn('work'+i,n+' · '+money([12,66,40,240][i]),'action')})
 h+='<hr><small>Foot traffic</small><p>'+pathInfo(a)+'</p>'+projectButton('dry')+projectButton('direct')+'<hr><small>School & commuting</small><p>'+schoolInfo(a)+'</p>'+projectButton('rack')+projectButton('crossing')+'<p>'+quietInfo(a)+'</p>'+projectButton('filtered')+btn('metro','Map · Subdivisions & rail','action')
 }else{
 h+='<small>Visit at a different time</small><div class="buttons">'+['Dawn','School run','Lunch','Friday market','Hockey','Last ferry'].map((x,i)=>i===5&&town!==5?'':btn('atTime'+i,x)).join('')+'</div><p>School run and Friday market advance through any intervening days. Lunch also clears the sky.</p><hr><small>Bakery & lunch steps</small><p>'+bakeryInfo(a)+'</p>'+projectButton('early')+projectButton('sunseat')+'<hr><small>Friday market'+(town===5?' & ferry':'')+'</small><p>'+marketInfo(a)+'</p>'+projectButton('tables')+(town===5?projectButton('entry'):'')+'<hr><p>'+quietInfo(a)+'</p><p>'+schoolInfo(a)+'</p>'+btn('vtab1','Change streets and paths','action')
 }
 return h
}
function refreshTown(){
 const a=context();a.dt=0
 for(let tick of [marketTick,schoolTick,bakeryTick,pathTick,quietTick])tick(a)
 build();metrics=survey();if(mode===0&&!platform&&!excursion&&!onRoof&&blocked(pos.x,pos.z))walkAt(pos.x,pos.z,yaw,pitch)
 if(panel)show();save()
}
function townAction(id){
 if(id==='backPier'||id==='pierWalk'){tour.stop();return returnPier()}
 if(id==='flight'&&town===5){
 tour.stop();setMode(3);following=true;flightOffset=120*Math.floor(t/120)+25-t;return
 }
 if(id==='glacier'){
 tour.stop();return town===3?walkAt(59,-51,0,.30):walkAt(40.5,-21,0,.30)
 }
 if(id==='watchMoose'){
 tour.stop()
 wildlifeActors({...context(),pos:{x:6,y:1.67,z:-60},wildlife:actors.wildlife,push:(o,x,y,z)=>{
 if(o===actors.wildlife[0].torso)walkAt(7.92,z+10,Math.atan2(x-7.92,10),-.05)
 }})
 return
 }
 if(id==='scenic'){closePanel();if(mode||platform)walkAt(6.5,14,1.38);tour.start();return}
 if(id.startsWith('vtab')){tabTown=+id.at(-1);show();$('#panel').scrollTop=0;return}
 if(id.startsWith('mark'))return setMode(1,marks[+id.slice(4)])
 if(id.startsWith('atTime')){
 const i=+id.at(-1),weekday=state.day%7
 const days=i===3?(8-weekday)%7:i===1&&weekday>=2&&weekday<=3?4-weekday:0
 if(days)advanceDays(days)
 setClockMinute([321,485,739,1050,1080,1310][i])
 if(i===2)state.weather=2
 refreshTown();note(['Dawn','School run','Lunch','Friday evening','Evening play','Last ferry'][i]);return
 }
 const r=state.region,l=r.life[town]
 if(id.startsWith('work')){
 const i=+id.at(-1)
 if(i===r.works[town]||!spend([12,66,40,240][i]))return
 r.works[town]=i;settlementChange(state,town);history(dayTrips[town]+' · '+['Meadow restored','Orchard planted','Shortcut paved','Cottages opened'][i],'project')
 }else if(id.startsWith('local-')){
 const k=id.slice(6),[title,cost]=localActions[k]
 if((cost&&l[k])||!spend(cost))return
 l[k]=!l[k];history(dayTrips[town]+' · '+(l[k]?title:'Reversed · '+title))
 }
 refreshTown()
}

function exitTrain(){react('curious',2);let z=trainZ<-26?-65:12;walkAt(-8.32,z+2,.92,.03);note(z<0?'North Basin':'Alderton Quay')}
function spend(cost){if(cost>state.cash){note('Insufficient municipal funds');return false}state.cash-=cost;return true}
// Regional decisions share the live ledger. Freeze time while surveying the map.
const alderFunded=()=>state.region.rail[2]||state.region.railWork[2]!=null
function regionChange(id,v,option=0){
 let r=state.region,change
 if(id==='stationDesign'){
  if(!Number.isInteger(v)||v<2||v>5)return 'No regional station here.'
  r.stations[v]=stationDesign(option)
  if(roadTrip?.staged?.town===v)roadTrip.staged=null
  if(town===v&&(r.rail[v]||railPhase(r,v)>=2))build()
  return save()?'Station design applied.':saveMessages[saveStatus]
 }
 const alignment=option
 if(id==='marine'){
  const {from,to,level}=v,i=match(from,to)
  if(tutorial||i==null)return 'Unavailable.'
  const cost=lineCost(r.sea,i,level)
  if(!spend(cost))return 'Insufficient funds.'
  setService(r,i,level,from)
  change=stopName(from)+' — '+stopName(to)+(level?' · Ferry service scheduled':' · Sailings suspended')
  history(change);metrics=survey();save()
  return change
 }
 if(id==='fundHighway'||id==='removeHighway'){
  if(tutorial)return 'Finish practice first.'
  const index=Number.isInteger(v)?v:v.index,link='h'+index
  const plan=id==='fundHighway'&&roads[index]?regionalQuote(state,link,alignment):null
  if(plan){
   const error=capacityError(state.longwater,plan)
   if(error)return error
   if(state.cash<plan.cost)return 'Insufficient municipal funds.'
   state.cash-=plan.cost
  }
  const result=highwayDecision(state,v,id==='removeHighway',{coords,lease:metrics.housing.lease})
  if(result.error){state.cash+=plan?.cost||0;return result.error}
  if(plan){
   state.cash+=plan.cost
   startWork(state,plan)
  }else{
   const w=state.longwater.works.find(v=>v.link===link&&v.retired==null)
   if(w)retireWork(state,w,true)
  }
  refresh(state)
  change=result.message+(plan?.cost?' · Longwater +$'+plan.cost+'k':'')
  if(result.changedLand){
   previous=state.previous=null;undoLot=null
   syncPeople(state,coords);refresh(state);build()
  }
  buildTravel(state,roster(state),coords)
  history(change,'project');metrics=survey();save();return change
 }
 if(id=='roads'||id=='auto'){
 r[id]=v;change=id=='auto'?'Autonomous fleet share set to '+v*25+'%.':'Regional land use changed to '+['transit first','mixed access','car dependent'][v]+'.'
 }else{
 let [name,,,,,cost]=towns[v]
 if(tutorial&&!alderFunded()&&(v!==2||id==='estate')&&state.cash-(id=='estate'?135:cost)<410)return 'Pip reserved funds for the Alder Flats connection.'
 if(id=='estate'){
 if(r.estates[v]>=3)return 'No more land available.'
 const k=r.estates[v],x=26+36*k
 if(corridors(v,r.grid[v]).some(b=>overlap(b,[x,86,15,23])))return 'A street project crosses this subdivision. Reroute it first.'
 if(r.plots[v].some(p=>overlap(footprint(p),[x,86,15,23])))return 'Local projects occupy this subdivision. Move them first or keep building by hand.'
 if(state.cash<135)return 'Insufficient funds. Return to the city to earn revenue.'
 const plan=regionalQuote(state,'e'+v+k)
 const reason=startWork(state,plan)
 if(reason)return reason
 state.cash-=135
 if(v===town)undoLot=null
 r.estates[v]++;settlementChange(state,v);change=name+' added 42 houses on seven hectares.'
 }else{
 const plan=regionalQuote(state,'r'+v,alignment)
 if(!r.rail[v]&&r.railWork[v]==null){
  const reason=capacityError(state.longwater,plan)
  if(reason)return reason
  if(state.cash<cost+plan.cost)return 'Insufficient funds. Return to the city to earn revenue.'
 }
 const error=fundRail(state,v,id==='railOpen'?1:0)
 if(error)return error
 startWork(state,plan)
 refresh(state)
 change=name+' rail funded · '+(id==='railOpen'?'Main Street stays open':'Shoulder closure')+' · $'+dailyDraw(r,v)+'k a day'
 }
 }
 history(change,id==='estate'?'project':undefined);syncPeople(state,coords);metrics=survey();if(town){dirty=true;dirtyAt=0}else if(id==='auto'&&state.lots.some(station))build();save()
 return change
}
const forestWindow=$('#longwater')
function lanternSite(){
 if(tutorial||mode||ride||roadTrip||excursion||escort||cycling||sightseeing||drawing||draft||changing||following||landing||platform)return
 if(viewing)return viewing.room.home&&viewing.bay!=null&&state.lantern.owned.length?'shelf':null
 if(away()){
  const n=state.north
  if(!n.trip)return lantern.northern[northernSites(n)[closestNorth(n,pos)]?.name]
 }else if(pos.y<3)return lantern.street(town,pos,nearby(town,pos.x,pos.z)?.key)
}
function localLantern(){
 const key=lanternSite()
 return key?btn('lantern',lantern.sites[key].label):''
}
function openLantern(){
 const key=lanternSite()
 if(!key)return
 keys={};velocity.set(0,0,0);stick.onpointercancel();pointers.clear()
 openCollection(state,key,{save,muted,tone,home:viewing?.room.home?.seed,
  rebuild:()=>{build();metrics=survey()},
  done:changed=>{last=performance.now();keys={};if(changed&&!save())note(saveMessages[saveStatus])}
 })
}
function machineLinks(key){
 const m=state.firstMachine
 if(!m?.enabled)return ''
 let h=''
 if(['stacks','wings','light','iceprint','lift'].includes(key)&&!m.region.found.includes(key))h+=btn('machineRegion','Investigate · 1938 record','action')
 if(machine.met(m)&&['iceprint','salt','berry'].includes(key)&&!m.wider.found.includes(key))h+=btn('machineWider','Examine the stone with Pip','action')
 return h
}
function openCase(page){
 if(tutorial||ride||changing||escort||excursion||roadTrip||cycling||viewing||away()||sightseeing||draft||drawing)return note('Finish this activity before opening the casebook.')
 closePanel();dismiss();keys={};velocity.set(0,0,0);stick.onpointercancel()
 machine.open(state,{page,town,unmuted:!muted,save,near:nearby(town,pos.x,pos.z)?.key,
  walk:key=>action('walk-'+key),
  go:lead=>forestVisit({lead}),
  done(failed){last=performance.now();keys={};metrics=survey();if(failed)note(saveMessages[saveStatus])}
 })
}
function forestVisit(mode='explore',backToMap){
 if(tutorial||roadTrip||escort||excursion||ride||changing||viewing)return note('Finish the current journey or practice first.')
 closePanel();dismiss();keys={};velocity.set(0,0,0);stick.onpointercancel()
 if(audio&&!muted)audio.suspend()
 openForest(forestWindow,state,town,mode,{
  unmuted:!muted,
  backToMap,returnAtlas:openAtlas,
  northern:()=>northShow('board'),
  person:id=>action('ps-'+id),
  returnMap:(link,style)=>openMap(link[0]==='h'?roads[+link[1]].a:+link[1],false,link[0]==='h',{link,style}),
  save,record:history,people:()=>roster(state),staff:()=>refresh(state),guide:()=>openBooks(15),
  snap:c=>capture(c,true),
  close:()=>{
   last=performance.now();metrics=survey();keys={}
   if(audio&&!muted)audio.resume()
   if(!save())note(saveMessages[saveStatus])
  }
 })
}
// Free exploration changes the viewpoint, never the simulation clock or a booked trip.
function explorePlace(id){
 if(!Number.isInteger(id)||id<0||id>10)return
 if(ride||roadTrip||excursion||escort||tutorial||changing||viewing||state.north.trip||cycling)return note('Finish the current activity first.')
 dismiss();hideTip();northReset();undoLot=null
 const north=id>=8
 town=state.location=north?5:id===1?0:id
 state.north.at=north?id:5;state.north.visit=0
 northNavigation();build()
 if(north)northGo(0)
 else{
  pipMemory.arrive(state,town)
  if(town>=6)walkAt(-73,0,PI/2)
  else if(town)walkAt(6.56,20,.67,.06)
  else walkAt(-6.46,id===1?-65:11,.63,.06)
 }
 updateNav();save()
}
const atlasWindow=$('#worldAtlas')
function openAtlas(options={}){
 if(atlasWindow.open||leavingDraft)return
 if(tutorial)return openMap(null,false,false,null,'network')
 if(ride||roadTrip||excursion||escort||changing||viewing||state.north.trip||cycling||sightseeing||following)return note('Finish the current activity before opening the atlas.')
 if(dirtyDesign())return navigateDesign(()=>openAtlas(options))
 closePanel();dismiss();keys={};pointers.clear();velocity.set(0,0,0);stick.onpointercancel()
 showAtlas(atlasWindow,state,options,{
  coords,planFor,metrics,date:dateStr(),town:currentTown(),pos:mode===2?aim:pos,
  commit(message){
   refresh(state);history(message,'project');metrics=survey()
   return save()?'':saveMessages[saveStatus]
  },
  leave(){last=performance.now();keys={}},
  advance:planAdvance,visit:atlasWalk,camera:atlasCamera,forest:forestVisit,resume:openAtlas,
  region:(id,view)=>openMap(id,view==='ferries',false,null,view),
  regional:(link,style)=>openMap(link[0]==='h'?roads[+link[1]].a:+link[1],false,link[0]==='h',{link,style}),
  preview(id,x,z){
   if(id>=2&&id<8&&atlasCamera(id,x,z))startLot(atlasLocal(id,x,z))
  },
  inspect(id,index,x,z){
   if(!atlasCamera(id,x,z))return
   if(id<8&&Number.isInteger(index)&&(id?parcels:state.lots)[index])surveySite({index})
  },
  coast(index,edit){
   if(!Number.isInteger(index)||index<0||index>=coast.blocks*8)return
   if(away()||town!==0)explorePlace(0)
   travelTo=5
   boardRegion(false,'walk')
   if(!roadTrip?.coast)return
   roadTrip.s=coast.first+12+24*floor(index/2)
   roadTrip.offset=index%2?6.6:-6.6
   yaw=turnGoal=index%2?PI/2:-PI/2
   if(edit){
    Object.assign(coastView,{block:floor(index/8),lot:floor(index%8/2),side:index%2,scope:0,kind:1})
    openPanel('coast')
   }
  },
  north:()=>northShow('board')
 })
}
const regionWindow=$('#region')
function openMap(target,marine=false,highways=false,survey=null,view='local'){
 closePanel();dismiss();keys={};velocity.set(0,0,0);stick.onpointercancel()
 if(!atlas)atlas=createMap(regionWindow,()=>({state,coords,region:state.region,cash:state.cash,year:new Date(Date.UTC(2042,10,13+state.day)).getUTCFullYear(),metrics,current:currentTown(),pos,planFor,previewStation,tutorial:!!tutorial,seconds:state.seconds,speed:state.speed}),regionChange,(i,district,backToMap)=>{
 last=performance.now()
 if(i===-8)return northShow('board')
 if(i===-7)return openAtlas({focus:district})
 if(i===-6)return explorePlace(district)
 if(i===-5)return forestVisit(district,backToMap)
 if(i===-4)return airportAction('airport')
 if(i===-3)return marineAction(district)
 if(i===-2)return planner(district)
 if(town>=6&&i>=0)return openMap(null,true)
 if(i>=0&&!tutorial){
 if(town===i&&town)action('town')
 else if(town||i>1){travelTo=i;if(ride)exitTrain();openPanel('ride')}
 else if(i===0)action('station');else walkAt(-7,-62,.5,.09)
 }
 if(tutorial?.step===5&&alderFunded())lesson(6)
 })
 atlas(target??(tutorial?.step===5?2:town|| (pos.z<-48?1:0)),marine,highways,survey,view)
}
const practiceExit=()=>tutorial?btn('endlesson','Exit practice','practiceExit'):''
function lesson(step){
 tutorial.step=step
 let [text,button,target]=[
 [phoneMode?'Drag across the sky to look around. Drag from the lower left to walk. This is a practice copy of the Quay.':'I’ve made a practice copy of the Quay. Drag across the sky to look around. Your own city is safe.','Show me the site','site'],
 ['See that parking lot across the road? Select Build to work on Terminal Yard.','Open Design','site'],
 ['Choose a residential design. A detached house works, too.','Preview cedar lofts','cedar'],
 ['The forecast shows homes and rent. Adjust the design, then scroll down and choose Commission.','Commission this design','build'],
 ['The crew is on site. When the work is done, we’ll walk over together.','',''],
 ['Open Map, select Alder Flats and fund rail. Check the construction schedule, then close the map.','Open Map','map'],
 ['The line is funded. Works take months, and each midnight draws a share of the cost. Trains and the drop in car trips come after testing. In your city, advance the calendar with the clock.','Return to my city','end']
 ][step]
 let guide=$('#guide')
 guide.hidden=false
 guide.scrollTop=0
 guide.innerHTML='<small>'+icon('pip')+' Pip &nbsp; / &nbsp; Practice '+(step+1)+' of 7</small><p>'+text+'</p>'+(button?btn('guide'+target,button,'action'):'')
 react('curious',.9)
}
function startLesson(){
 if(tutorial){closePanel();return lesson(tutorial.step)}
 dismiss();closePanel();save()
 tutorial={real:state,town,site:selected,where:pos.clone(),yaw,pitch,step:0}
 // The practice site belongs to the Quay even when opened via regional search.
 town=0
 state=init();restoreCity(state);state.cash=3000;previous=null;streetWidth=5;selected=2
 metrics=survey();build();mode=0;walkAt(-6.38,10.4,.506,.087);lesson(0)
}
function endLesson(){
 if(!tutorial)return
 const copy=tutorial
 if(regionWindow.open)regionWindow.close()
 if(viewing)leaveFlat()
 keys={};pointers.clear();stick.onpointercancel();aerialStart=null
 closePanel();state=copy.real;town=copy.town;applySplits(state,defaults,coords,siteNames);selected=copy.site;previous=state.previous||null
 streetWidth=state.street;metrics=survey();tutorial=null;$('#guide').hidden=true
 build();mode=0;walkAt(copy.where.x,copy.where.z,copy.yaw,copy.pitch);note('Back in '+(dayTrips[town]||'Alderton Quay')+' · Original city restored')
}
function guideAction(id){
 if(id=='guideend')return endLesson()

 if(id=='guidesite'){if(tutorial.step>=4)return lesson(tutorial.step);editor(2);lesson(2);return}
 if(id=='guidecedar'){
 if(!draft||selected!==2)editor(2)
 delete draft.plan
 Object.assign(draft,{style:1,mat:1,h:5,cover:true,trees:3,light:true});page=0;focusSite();build();show();lesson(3)
 }
 if(id=='guidebuild'){
 if(selected!==2||!draft||draft.style==6)return guideAction('guidecedar')
 submit()
 }
}

function setSeason(view){
 if(!state.sound)restoreSeason(state)
 state.sound.view=view
 if(view===1)state.weather=2
 if(view===6)state.weather=4
 if(view!==6&&state.weather===4)state.weather=0
 metrics=survey()
 build();save();show()
}
let recentSight=null,nextLook=0,nextEntry=0
function fieldOnFoot(){
 return !sightseeing&&!mode&&!platform&&!onRoof&&!landing&&!ride&&!escort&&!roadTrip&&!tutorial&&!viewing&&!drawing&&!following&&!excursion
}
function nearbyLife(){
 if(!fieldOnFoot())return []
 const score=o=>{
  const dx=o.x-pos.x,dz=o.z-pos.z
  const dist=hypot(dx,dz),dot=dx*sin(yaw)-dz*cos(yaw)
  // Shore notes describe the entire tidal strip west of the staff.
  if(o.id==='stillwater-ice'||o.id.startsWith('moraine-')||o.id==='stillwater-basin')return 4
  if(o.id.startsWith('strand-'))return (abs(dz)<3?4:18)+max(0,-dx)
  return dist>2&&dot<dist*.48?Infinity:dist-dot*.35
 }
 return nature.sights(state,town,pos,t,neighbors).filter(o=>Number.isFinite(score(o))).sort((a,b)=>score(a)-score(b))
}
function observeLife(){
 if(!fieldOnFoot()){recentSight=null;return}
 if(t<nextLook)return
 nextLook=t+.4
 const seen=nearbyLife()
 recentSight=seen.length?{d:town,x:pos.x,z:pos.z,title:seen[0].title}:null
 if(seen.length&&t>=nextEntry){nature.record(state,town,seen);nextEntry=t+1.25}
}
function fieldPrint(){
 const source=snapshot(),print=document.createElement('canvas')
 const ratio=min(320/source.width,320/source.height,1)
 print.width=max(1,round(source.width*ratio));print.height=max(1,round(source.height*ratio))
 print.getContext('2d').drawImage(source,0,0,print.width,print.height)
 for(const q of [.78,.6,.42,.26]){
  const data=print.toDataURL('image/jpeg',q)
  if(data.length<=32768)return data
 }
 return ''
}
function natureAction(id){
 const visit=(x,z,dir,slope)=>{
  tour.stop();following=false;recentSight=null;nextLook=0
  walkAt(x,z,dir,slope)
 }
 const go=(d,...point)=>{
  if(![0,2,3,4,5,6,7].includes(d))return
  if(town!==d){town=state.location=d;arrivalTime=-200;arrivalRail=false;build()}
  visit(...point);save()
 }
 const api={pos,t,mode,yaw,pitch,crouched,setCrouch,onFoot:fieldOnFoot(),walkAt:visit,go,note,build,save,show,close:closePanel,snapshot:fieldPrint}
 if(id==='observe'){
  if(rainLife.focus(state,town,pos,t)){
   crouchHere(true)
   keys={};velocity.set(0,0,0)
   return rainLife.inspect(state,town,api)
  }
  return openPanel(nearbyLife().length||recentSight?'naturalist':'nature')
 }
 if(nature.action(id,state,town,api,nearbyLife())){
  metrics=survey();save()
  if(panel)show()
 }
}
function action(id){
 if(leavingDraft)return
 if(id==='phonePet'){
  const point=catPoint()
  if(point)inspect(point.x,point.y)
  return
 }
 if(id.startsWith('phoneLease-')){
  if(!fieldOnFoot()||panel||cycling)return
  const unit=phoneLease()
  if(unit&&id==='phoneLease-'+unit.index+'-'+unit.lease)openLease(unit)
  return
 }
 if(id==='down'&&platform>=1000)id='sky-leave'
 if(platform>=1000&&(id==='lift'||id==='board'))return note('Take the skywalk lift first.')
 if(id.startsWith('sky-')&&!town&&!ride&&!viewing&&!roadTrip&&!excursion){
  const a=bridges.travel(id,skyways,pos,platform)
  if(!a)return note('Skywalk closed')
  walkAt(a.x,a.z,a.yaw)
  if(a.platform){
   landing=null;platform=a.platform;pos.set(a.x,a.y,a.z)
   turnGoal=yaw=a.yaw;lookGoal=pitch=0;updateNav()
  }
  return
 }
 if(id==='endlesson')return endLesson()
 if(id==='findGame')return openFinder()
 if(id==='findMore')return openFinder($('#toolFilter').value)
 if(id==='signToggle'){
  signMode=!signMode;setSignLabel()
  try{localStorage.setItem('atr.signs',signMode?'on':'off')}catch{}
  return
 }
 if(id.startsWith('jump-'))return jumpTo(id.slice(5))
 if(id==='lantern')return openLantern()
 if(id==='shareView')return sharePhoto(photograph())
 if(id==='shareLast')return sharePhoto()
 if(!tutorial&&!away()&&(id==='plan'||id==='cityView'&&!panel&&!mode))note('Drag to pan · Tap a street or plot to inspect')
 if(id==='cityView'&&!panel)return mode===2&&aerialStart?landNearAim():setMode(mode?0:2)
 if(panel==='inspect'){
  const {index,point,garden,road}=inspection
  if(id==='editStreet'&&road?.editable)return editGrid(road.link)
  if(id==='developPoint'&&point&&groundUse(point)?.open)return startLot(point)
  if(id==='walkPoint'&&point&&!blocked(point.x,point.z))return walkAt(point.x,point.z)
  if(id.startsWith('nearSite-')&&point&&!town&&coords[+id.slice(9)])return surveySite({index:+id.slice(9)})
  if(id==='editProperty')return town||garden?startLot(null,index):editor(index)
  if(id==='walkProperty'){
   if(town||garden)return visitLot(parcels[index])
   const c=coords[index]
   return walkAt(c.x+sin(c.angle)*13,siteZ(c,cityProject(index)),-c.angle,.13)
  }
 }
 if(id==='firstMachine'||id==='machineRegion'||id==='machineWider')return openCase(id==='machineRegion'?'region':id==='machineWider'?'wider':'home')
 if(id==='startPlace')return explorePlace(+$('#startTown').value)
 if(id==='values')return openMap(town,false,false,null,'values')
 if(id==='newSettlement')return openAtlas({settle:true})
 if(id==='worldMap')return openAtlas()
 if(id==='panDrag'){orbitDrag=!orbitDrag;return show()}
 if(id==='recenter')return focusSite()
 if(id==='spinLeft'||id==='spinRight'){azimuth+=id==='spinLeft'?-.45:.45;return}
 if((draft||drawing)&&!viewing&&/^(close|views|explore|manage|metro|office|economy|weather|pip|buildMenu|walk|orbit|plan|film|camera|design|grid|ride|postcards|parking|lot-list|lot-walk|lot-next|newLot|plantList|lot-edit[0-9]+)$/.test(id)&&dirtyDesign()){
  const target=id==='lot-walk'?{...drawing.p}:null
  return navigateDesign(()=>{
   if(target)return visitLot(target)
   if(id==='lot-list')return startLot(null,-1,true)
   if(id.startsWith('lot-edit'))return startLot(null,+id.slice(8))
   if(id!=='close'&&id!=='design')action(id)
  })
 }
 if(id==='mapsNorth'||id==='mapsSound'){
  keys={};stick.onpointercancel();pointers.clear()
  return openMaps(id==='mapsNorth'?'longwater':'sound')
 }
 if(/^(?:airOps(?:-|$)|airHotel$|airCheckIn$|airline$|redeemAir$|outside(?:-|$))/.test(id))return aviationAction(id)
 if(id.startsWith('north-')){
  if(changing||tutorial||roadTrip||escort||excursion||ride||viewing||sightseeing)return note('Finish this journey or practice first.')
  return northAction(id.slice(6))
 }
 if(away()&&!['close','sound','export','walkPace'].includes(id)){
  if(id==='views'){
   if(state.north.trip)return capture()
   return mode?northGo(state.north.visit):setMode(2)
  }
  if(id==='metro')return northShow('chart')
  if(id==='economy')return northShow('life')
  return northAction('settings')
 }
 if(id==='books'||id.startsWith('read-'))return openBooks(+id.slice(5)||undefined)
 if(id==='walkPace'){
  cycleWalkPace()
  const control=$('#panel [data-act=walkPace]')
  if(control)(control.lastElementChild||control).textContent=walkPace()
  return
 }
 if(sightseeing){
  if(id==='watchStop')stopSightseeing()
  else if(id==='watchNext'&&sightseeing.back){nextView();revealControls()}
  return
 }
 // Explore can open mid-descent. Apply the stance at street level.
 if(id==='crouch'&&landing&&panel==='explore'){
  closePanel()
  return setCrouch(!crouched)
 }
 if(id==='crouch'||id==='observe'){
  if(!fieldOnFoot()||cycling)return
  dismiss()
  if(id==='observe')return natureAction(id)
  if(panel==='explore')closePanel()
  crouchHere(!crouched)
  return
 }
 if(viewing){
  if(id==='playCat'&&viewing.room.cat){
   if(playCat(viewing.room.cat,t)){
    viewing.stopPurr?.();viewing.stopPurr=null
    if(!muted){tone(1318,.018,.1);tone(1760,.014,.12,.11)}
    // Aim at the cat, retaining the player's chosen position in the room.
    const head=viewing.catParts?.at(-1)
    if(head){
     const [,x,y,z]=head
     yaw=turnGoal=Math.atan2(x-pos.x,pos.z-z)
     pitch=lookGoal=Math.atan2(y-pos.y,hypot(x-pos.x,z-pos.z))
    }
   }
  }
  else if(id==='garageEntry'&&viewing.garage)standInGarage()
  else if(id==='flatLobby')visitLobby()
  else if(id==='toFlat')updateFlat()
  else if(id==='readNotes'){
   const label=$('#lobbyText')
   label.textContent=label.textContent?'':viewing.room.notes.map(lines=>lines.join(' ')).join('\n')
   $('#flat [data-act="readNotes"]').textContent=label.textContent?'Hide notes':'Read notes'
  }
  else if(id==='flatKitchen'&&!viewing.garage){
   const r=viewing.room
   standInFlat(false)
   const [targetX,targetZ]=r.world(-r.X+1.4,-r.Z+.4)
   const [x,z]=r.world(-r.X+1.95,-r.Z+1.54)
   // Stay on the entry side of any furniture in the smaller layouts.
   for(let n=20;n>0;n--)r.step(pos,(x-pos.x)/n,(z-pos.z)/n)
   yaw=turnGoal=Math.atan2(targetX-pos.x,pos.z-targetZ)
   pitch=lookGoal=-Math.atan2(.5,hypot(targetX-pos.x,targetZ-pos.z))
   $('#kitchenLabel').textContent=r.food.name+' · '+r.food.product
  }
  else if(id==='flatPhoto')capture()
  else if(id==='flatBack')leaveFlat()
  else if(id==='flatDesign'){
   const i=viewing.index
   leaveFlat()
   return town?startLot(null,i):editor(i)
  }
  else if(id==='flatWindow'||id==='flatDoor')standInFlat(id==='flatWindow')
  return
 }
 if(changing)return
 if(!roadTrip&&!excursion&&id.startsWith("ps-"))return journalAction(id.slice(3))
 if(escort)return
 if(!tutorial)celebrate(discover(state,{act:id,town}))
 if(id==='deferIdea'||id==='dismissIdea'){
  const idea=shownIdea
  if(!idea||panel!=='pip')return
  const g=state.guide
  if(id==='deferIdea'){g.later=idea.id;g.resume=g.elapsed+300}
  else g.muted.push(idea.id)
  save();return show()
 }
 if(id==='pipWorks'||id.startsWith('pipWorks-')||id==='pipLives'||id.startsWith('pipLife-')){
  if(ride||roadTrip||excursion||tutorial)return note('Return to the street to visit the Pips.')
  if(id==='pipWorks')return openPanel(id)
  if(id.startsWith('pipWorks-'))return pipWorks.action(state,town,id,{pos,walkAt,note,show,save})
  record(state,'pipLives')
  return pipStreet.action(state,town,id,{pos,walkAt,note,save,blocked,t,
   input:()=>$('#pipName')?.value,
   show:()=>{if(panel!=='pipLives')openPanel('pipLives');else show();$('#panel').scrollTop=0}})
 }
 if(id==='tipToggle'){tipsOn=!tipsOn;try{localStorage.setItem('atr.tips',tipsOn?'on':'off')}catch{}if(!tipsOn)hideTip();return show()}
 if(id==='postcards'){if(tutorial)return note('Finish practice to open your postcards.');if(roadTrip||excursion)return note('Postcards open when you arrive.');return panel==='postcards'?show():openPanel('postcards')}
 if(id.startsWith('card-')){
  if(tutorial||roadTrip||excursion)return
  const p=postcard(id.slice(5))
  return p&&goTo(p)
 }
 if(!tutorial&&(!roadTrip||roadTrip.coast)&&!excursion){
  if(id==='coast'){
   if(roadTrip){
    coastView.scope=1
    if(!coastView.kind)coastView.kind=1
    roadTrip.auto=false;roadTrip.speed=0;keys={};stick.onpointercancel()
    coastView.block=coast.blockAt(roadTrip.s)
    coastView.lot=clamp(floor((roadTrip.s-coast.first-coastView.block*coast.span)/24),0,3)
   }
   return openPanel('coast')
  }
  if(panel==='coast'){
   if(id==='close')return closePanel()
   if(id.startsWith('front-')){
    coastView.block=Number(id.slice(6));return show()
   }
   if(id==='coastApply'){
    const gaps=coast.frontage(state.region).gaps
    const q=coast.develop(state,coastView)
    if(!q)return note('Check the cost and available sites.')
    for(const d of [0,5])settlementChange(state,d)
    metrics=survey()
    if(roadTrip){roadTrip.tiles.clear();roadTrip.window='';streamRiver(roadTrip)}
    const linked=gaps&&!coast.frontage(state.region).gaps
    const message=linked?'Coast Road · Alderton and Port Ellis now share a continuous street.':
     'Coast Road · '+coast.plans[coastView.kind].name+' · '+q.ids.length+(q.ids.length===1?' site':' sites')
    history(message,'project');note(message);save();return show()
   }
  }
  if(!roadTrip&&(town===0||town===5)&&['coastWalk','coastDrive','coastHead'].includes(id)){
   travelTo=town?0:5
   return boardRegion(false,id==='coastDrive'?'drive':id==='coastHead'?'trailhead':'walk')
  }
 }
 if(roadTrip){
 const j=roadTrip
 if(j.marine){
  if(id==='camera')return togglePhoto()
  if(id==='depart'){state.region.sea.clock+=j.wait;j.wait=0}
  if(id==='view'){j.view=!j.view;j.frame=true}
  if(id==='skip')j.skip=true
  if(id==='pace')j.fast=j.fast===1?3:1
  return
 }
 if(j.river&&!j.boarding){
  if(id==='skip')j.skip=true
  if(j.coast&&id==='coastSwitch'){
   j.walk=!j.walk;j.speed=0;j.auto=false;j.manual=false;j.heading=undefined
   j.offset=(j.walk?7.1:2.6)*(j.to?-1:1)
   keys={};stick.onpointercancel()
   turnGoal=(j.to===town?0:PI)-river.bearing(coast.center,j.s);lookGoal=-.04
   return
  }
  if(id==='pace'){
   if(j.coast){j.auto=!j.auto;if(!j.auto)j.speed=0}
   else if(j.walk)j.auto=!j.auto
   else j.fast=j.fast===1?3:1
  }
  if(id==='reverseTrail'&&(j.walk||j.coast)){
   j.to=j.to?0:j.coast?5:4;j.heading=undefined
   if(j.coast&&!j.walk){j.offset=-j.offset;j.speed=0;j.manual=false}
   turnGoal=(j.to===town?0:PI)-river.bearing(j.coast?coast.center:river.center,j.s);lookGoal=.025
  }
  if(id==='lookAhead'){
   if((j.train||j.coast)&&j.manual)j.manual=false
   else{j.manual=true;turnGoal=j.heading;lookGoal=0}
  }
  return
 }
 if(id==='enterCar'&&j.boarding&&j.elapsed>=2.45){
  if(j.river){
   prepareStation(j)
   if(!j.arrivalEV)return noPickup()
  }else if(town&&j.highway){
   build()
   j.ev=localEV(j,false)
   if(!j.ev)return noPickup()
  }
  j.boarding=false;startLeg();journeyStep(0)
 }
 if(id==='cancelCar'&&j.boarding){roadTrip=null;note('Car cancelled')}
 if(id==='pace')j.fast=j.fast===1?3:1
 if(id==='skip'){j.fast=1;j.elapsed=1e4;j.skip=true}
 return
 }
 if(id==='shuttle'&&town===4&&forkAge()>=spanSeconds)return startOuting('shuttle')
 if(excursion){
  if(id==='leaveOuting')return leaveOuting()
  if(excursion.kind==='fishing'){
   const e=excursion
   if(id==='camera')return togglePhoto()
   if(id==='fishReel'&&e.cast){
    if(e.result){
     e.cast=fishery.cast(state,town);e.start=t;e.result=null;e.release=null;e.reset=true
     waterSound(710)
    }else if(fishery.reel(state,e,t))waterSound(1210)
    save()
   }
   if(!e.cast&&id==='fishHaul'&&t-e.start>=16&&t-e.start<24&&e.haul==null){
    e.haul=t;e.view='deck';e.reset=true;waterSound(990)
   }
   if(!e.cast&&id==='fishView'){e.view=e.view==='follow'?'deck':'follow';e.reset=true}
   return
  }
  if(excursion.kind==='humpbacks'){
   if(id==='camera')return togglePhoto()
   if(id==='glass'||id==='watchBoat'){
    const view=id==='glass'?'glass':'follow'
    excursion.view=excursion.view===view?'deck':view
    excursion.reset=true;excursion.lookUntil=0;f=focalLength()
   }
   return
  }
  if(excursion.kind==='airliner'){
   if(id==='seat'){
    const {seat,wing}=excursion
    excursion.seat=!seat&&!wing
    excursion.wing=!!(seat&&state.airline.wing)
    excursion.reset=true
   }
   if(id==='quickFlight')excursion.speed=excursion.speed===1?4:1
   return
  }
  if(id==='requestStop'&&excursion.line){
   if(localBus(excursion.line).stopped)return leaveOuting()
   excursion.request=!excursion.request
  }
  return
 }
 if(id.startsWith('fish-'))return fishingAction(id.slice(5))
 if(id==='screensaver')return startSightseeing()
 if(id.startsWith('loop-'))return startSightseeing(Number(id.slice(5)))
 if(!tutorial&&id!=='design')record(state,id)
 if(id==='cruiseDay'&&!tutorial){
  if(!season(state).call)setSeason(4)
  return action('field')
 }
 if(id.startsWith('nature-')&&!tutorial)return natureAction(id)
 if(id==='field'){
  fieldKey=''
  if(panel==='field'){show();$('#panel').scrollTop=0;return}
 }
 if(id==='seeHockey'&&!town&&!tutorial){
  setClockMinute(1067)
  metrics=survey()
  walkAt(14,1.9,1.46,-.12)
  return pipSays('The net key goes back to Hollis at nine.')
 }
 if(['watchCall','shoreWalk','shipReturn'].includes(id)&&!tutorial&&season(state).call){
  const [,start,end]=calls.find(row=>row[0]===town)
  const inland=town>=2&&town<=4,walk=id==='shoreWalk',back=id==='shipReturn'
  setClockMinute(town===7?(start+end)/2:walk?(start+end)/2:back?end-9:start+9)
  coachOffset=(back?28:17)-t
  metrics=survey()
  tour.stop();following=false
  walkAt(...(town===7?[-42,63,-1.58,.06]:shoreViews[town][walk?1:0]))
  return pipSays(town===7?'Only the flashes reach the shore.':walk?'Follow the pennants to find the guides.':
   back?(inland?'The coaches are heading back to Port Ellis.':'The last groups are heading aboard.'):
   inland?'Watch for the gold excursion coach.':'The first tours are coming down the gangway.')
 }
 if(!tutorial&&(id.startsWith('walk-')||id.startsWith('notice-'))){
  const spot=byWalk[id.split('-')[1]]
  if(!spot||spot.d!==town)return
  if(id.startsWith('walk-')){
   tour.stop();following=false
   // Leave room for the counter and its customers in a portrait viewport.
   const {x,z,yaw:dir,key}=spot
   const side=({green:-3.25,market:-1.1,exchange:-.95,debate:.9,music:-4.15,arcade:-4.15,porch:-.9,hotel:-.96,eastbank:1.38,gauge:-2.05,wings:1.41,lift:1.5,light:2})[key]||0
   const back=['pier','clock','green','basin','gauge','light','lift'].includes(key)?0:2.5
   const dx=x-sin(dir)*back+cos(dir)*side,dz=z+cos(dir)*back+sin(dir)*side
   const tilt=key==='iceprint'?.105:['clock','pier'].includes(key)?.10:-.09
   if(blocked(dx,dz))walkAt(x,z,dir,tilt)
   else walkAt(dx,dz,dir,tilt)
   return pipSays(spot.pip)
  }
  if(nearby(town,pos.x,pos.z)!==spot)return
  fieldKey=spot.key
  celebrate(discover(state,{town,onStreet:true,x:pos.x,z:pos.z}))
  return openPanel('field')
 }
 if(!town&&!tutorial&&id.startsWith('proposal-')){
  const option=yardOptions[Number(id.slice(9))]
  if(!option)return
  closePanel();editor(2)
  if(draft.protected||state.jobs.some(j=>j.i===2))return
  delete draft.plan;delete draft.sideShift
  Object.assign(draft,{mat:0,layout:0,offices:0,reserve:0,cover:false,art:false,fountain:false,roof:false,light:true},option[1])
  focusSite();build();show();$('#panel').scrollTop=0
  return
 }
 if(id==='forestry')return forestVisit('forestry')
 if(id==='repairs'||/^repair-[0-2]$/.test(id)){
  if(tutorial||ride||roadTrip||excursion||cycling)return note('Finish your trip or practice before visiting the crew.')
  if(id==='repairs')return openPanel('repairs')
  const index=Number(id.at(-1)),job=repairJobs(town,streetWidth)[index]
  tour.stop();following=false
  if(job.kind==='board')walkAt(job.x+2.12,job.z-.76,-PI/2-.27,-.52)
  else walkAt(job.x+.76,job.z+2.12,-.27,-.52)
  repairPreview={town,state,index,at:t}
  note('Public works · '+job.label+' · 30 s preview')
  return
 }
 if(id==='forestRangers')return forestVisit('rangers')
 if(id==='listeningStation')return forestVisit('station')
 if(id==='longwater'||id==='forestLand')return forestVisit(id==='forestLand'?'build':'explore')
 if(panel==='population'&&!tutorial){
  if(id.startsWith('zone-')){
   toggleZone(state,id);save();show()
   return
  }
  if(id.startsWith('census-')||id.startsWith('censusTown-')){
   if(id.startsWith('census-'))censusView.tab=Number(id.at(-1))
   else censusView.town=Number(id.at(-1))
   show();$('#panel').scrollTop=0;return
  }
 }
 if(panel==='roadEnvironment'&&id==='soundWall'&&town<6&&!tutorial){
  const result=toggleBarrier(state,town)
  if(!result.startsWith('Insufficient')){build();metrics=survey();history(result,'project');save()}
  note(result);show();return
 }
 if(panel==='hearing'&&id.startsWith('pledge-')&&!tutorial){
  if(promiseTransport(state,town,+id.slice(7))){
   history((dayTrips[town]||'Alderton')+' · Transport promise due in 45 days','detail')
   save();show();$('#panel').scrollTop=0
  }
  return
 }
 if(!tutorial&&!review&&['economy','plots','design'].includes(panel)){
  if((id==='fundCash'||id==='fundLoan')&&scheme()){
   financed=id==='fundLoan'
   return drawing?plotStatus():refreshDesk()
  }
  if(id.startsWith('bondReview-')){
   bondReview=Number(id.slice(11))
   return show()
  }
  if(id.startsWith('bondIssue-')&&bondReview&&Number(id.slice(10))===bondReview){
   if(!issueBond(state,bondReview))return note('Check the borrowing limit and missed payments.')
   const text='Municipal bond issued · +'+money(bondReview)
   bondReview=0;history(text,'detail');note(text);metrics=survey();save();show();return
  }
  if(id==='retireDebt'&&panel==='economy'){
   const balance=debt(state).balance
   if(!balance||!confirm('Pay '+roadMoney(balance)+' now to clear all outstanding loans, including fixed fees?'))return
   if(!repayAll(state))return note('Insufficient cash to clear all loans.')
   history('All loans repaid · '+roadMoney(balance),'detail');metrics=survey();save();show();return
  }
 }
 if(id==='cars'||id==='cars-all'){
  carPage=inspectedCar=0
  if(panel==='cars'){show();$('#panel').scrollTop=0;return}
 }
 if(panel==='cars'&&(id==='cars-next'||id==='cars-prev')){
  carPage=Math.max(0,carPage+(id==='cars-next'?1:-1));show();$('#panel').scrollTop=0;return
 }
 if(panel==='buildMenu'&&!tutorial){
  if(id.startsWith('category-')){
   const heading=$('#'+id)
   heading.focus({preventScroll:true})
   heading.scrollIntoView({block:'start'})
   return
  }
  if(id.startsWith('property-')){
   const i=Number(id.slice(9))
   if(town)return startLot(null,i)
   return editor(i)
  }
  if(id==='railProjects')return openMap(town||2)
  if(id==='newBuilding'||id==='green-4'||id==='green-5'){
   const style=id==='newBuilding'?1:Number(id.at(-1))
   if(town)return startLot(null,-1,false,preset(style))
   const i=state.lots.findIndex((p,j)=>p.style===6&&!lotUse(p)&&!coords[j].frontage&&!p.protected&&
    !occupiedGarden(j)&&!exitAt(state.region,0,p,j)&&!state.jobs.some(job=>job.i===j))
   if(i<0)return note('Choose an existing property to replace, then select '+styles[style]+' under Design.')
   editor(i)
   Object.assign(draft,{style,mat:1,trees:preset(style).trees,light:true,art:false,fountain:false})
   focusSite();build();show()
   return
  }
 }
 if(id.startsWith('community-'))return communityAction(id.slice(10))
 if(id==='population')Object.assign(censusView,{town:-1,year:-1,tab:0})
 if(hubs.includes(id)||id.startsWith('voice-')){
  if(tutorial&&id==='buildMenu')return action('design')
  if(tutorial&&id!=='views')return note('Exit practice to explore your own city.')
  neighborIndex=id.startsWith('voice-')?Number(id.slice(6)):-1
  return openPanel(neighborIndex>=0?'neighbors':id)
 }
 if(id==='nursery'||id==='plantList'||id==='plantMore'){
  const design=id==='plantMore'?undoLot.at:{...preset(10),...fresh()}
  return startLot(null,-1,id==='plantList',design)
 }
 if(!town&&id==='lot-undo'&&!drawing&&undoLot)return undoLocal()
 if(!town&&drawing&&id.startsWith('lot-'))return plotAction(id.slice(4))
 if(id==='firstSite')return editor(2)
 if(id==='insideHome'&&!town){
  const free=i=>state.lots[i].style<4&&!state.jobs.some(j=>j.i===i)
  const i=free(selected)?selected:state.lots.findIndex((_,i)=>free(i))
  if(i<0)return action('design')
  editor(i);return action('walkFlat')
 }
 if(id.startsWith('desks-')){
  const i=+id.slice(6),r=town===5?ellisOffice:bookRoom(state.lots[i],coords[i])
  const {x,z}=point(r,0,r.d/2+4.7)
  tour.stop();dismiss();following=false
  return walkAt(x,z,-r.angle,.036)
 }
 if(id==='east'){
  if(town)return startLot({x:town>=6?146:174,z:12})
  const i=state.lots.findIndex((p,i)=>i>=24&&p.style===6&&!lotUse(p)&&!p.protected&&!state.jobs.some(j=>j.i===i))
  return editor(i<0?24:i)
 }
 if(['airport','airportCar','airportTrain','airportPlane','departures','coffeeBreak','airStation','fly6','fly7','soundFlight'].includes(id)||id.startsWith('terminal-'))return airportAction(id)
 if(id==='passage'||town>=6&&['ride','station','regionalRail','orderCar','buses','bikes'].includes(id))return tutorial?note('Finish practice first.'):openMap(null,true)
 if(id==='wharf'&&ports[town])return beginHall()
 if(id==='applyHall'&&hallDraft)return applyHall()
 if(id==='airHome'&&town>=6)return startSailing(5,true)
 if(town>=6&&id.startsWith('shore')){
  const m=marks[+id.slice(5)]
  if(m){
   tour.stop()
   if(m.name==='Pocket park'||m.name==='The Dry Sock')return walkAt(m.x,m.z,PI/2,m.name==='Pocket park'?-.045:.015)
   if(m.name==='Bellhaven Shipyard')return walkAt(-69.2,46,.87,.215)
   if(m.name.endsWith('Light'))return walkAt(-40,town===6?-51:51,town===6?.22:PI-.22,.32)
   return walkAt(m.x,m.z,m.x< -45||m.x>0?PI/2:-1.48,.04)
  }
 }
 if(id.startsWith('eco-')||id==='dining'||id.startsWith('dining-')||id.startsWith('menus-')||id==='commerce'||id==='shopSite'||/^(offer|shopVisit|invite|dineIn)-/.test(id))return shopAction(id)
 if(id==='groceries'||id.startsWith('food-'))return groceryAction(id)
 if(id==='yard'||id==='hydro'){
  if(tutorial)return note('Finish practice to manage regional works.')
  if(panel!==id)openPanel(id)
  $('#panel').scrollTop=0
  return
 }
 if(panel==='yard'||panel==='hydro'){
  if(id==='worksTrip'&&town<6&&town!==4){travelTo=4;return openPanel('ride')}
  if(id==='worksWalk'){
   tour.stop();following=false
   return town===6?walkAt(-69.2,46,.87,.215):walkAt(30,-67,.59,.2)
  }
  if(id.startsWith('invest-')){
   const key=id.slice(7),report=order(state,key)
   if(!report)return note('Insufficient funds or project unavailable.')
   history(report,['trawler','tug'].includes(key)?'detail':'project')
   if((town===6&&['yard','shop'].includes(key))||(town===4&&['plant','second','storage'].includes(key)))build()
   metrics=survey();save();show();note(report)
   return
  }
 }
 if(id==='housing'||id==='petition'){housingPage=id==='petition'?2:0;return openPanel('housing')}
 if(id.startsWith('hLeases')){tenantSite=+id.slice(7);show();$('#panel').scrollTop=0;return}
 if(id.startsWith('hPage')){tenantSite=-1;housingPage=+id.slice(5);show();$('#panel').scrollTop=0;return}
 if(id.startsWith('hSite')){const i=+id.slice(5);closePanel();town?startLot(null,i):editor(i);$('#panel').scrollTop=0;return}
 if(id.startsWith('hBus')){const i=+id.slice(4);return planner(town,town?parcels[i]:coords[i])}
 if(id==='sketch')return sketch()
 if(id==='walkGarage')return enterGarage(currentSite(),true)
 if(id.startsWith('visitGarage-'))return enterGarage(Number(id.slice(12)))
 if(id==='walkFlat')return enterFlat()

 if(id==='hAccept'){scheme().reserve=shares.indexOf(20);show();$('#panel').scrollTop=0;return}
 if(id==='hRevise'){show();$('#panel').scrollTop=0;return}
 if(id==='hProceed'&&review){
  const command=JSON.parse(review).at(-1)
  if(command==='lot-remove')drawing.confirm=true
  return action(command)
 }
 if(id==='buses')return planner()
 if(id==='grid')return editGrid()
 if((id==='placeEV'||id==='placeGas')&&!tutorial&&town<6){
  const fuel=id==='placeEV'?1:2
  if(town)return startLot(null,-1,false,{...preset(6),fuel})
  const i=state.lots.findIndex((p,i)=>!coords[i].frontage&&p.style===6&&!lotUse(p)&&!p.protected&&!occupiedGarden(i)&&!state.jobs.some(j=>j.i===i))
  if(i<0)return note('No free lots. Choose a site in Design, then Surface lot → Lot use.')
  editor(i);setUse(draft,fuel);focusSite();build();show();return
 }
 if(id==='highways'&&!tutorial)return openMap(town,false,true)
 if(id==='bikes')return bikes()
 if(id==='unlockBike'&&nearDock&&!cycling){
  if(docked(nearDock.d,state.minute)<1)return note('No bikes left at this dock. Try the next one along the lane.')
  cycling={town,dock:nearDock.d}
  state.region.bikes.rides++
  tone(1320,.03,.12);tone(1760,.025,.1,.09)
  save();updateNav()
  return note(wet>.6?'Bike unlocked · Wet roads, so brake early. Return it at any dock.':'Bike unlocked · Return it at any dock in '+(dayTrips[town]||'Alderton')+'.')
 }
 if(id==='dockBike'&&cycling){
  cycling=false;tone(990,.03,.12);updateNav()
  return note('Bike returned. '+state.region.bikes.rides+' bike-share trip'+(state.region.bikes.rides===1?'':'s')+' so far.')
 }
 if(id==='boardBus'&&stopLine)return startOuting('bus',stopLine.l)
 if(id==='humpbacks'&&whales.grounds[town]&&!tutorial){
  if(cycling)return note('Return your bike before boarding.')
  return startOuting(id)
 }
 if(!town&&(id==='orca'||id==='ferry'))return startOuting(id)
 if(town===4&&id==='millSite'){
  lastDesign={...preset(1),r:3,roof:true,shop:1,trees:2,w:17,d:17}
  return startLot({x:61,z:-51})
 }
 if(town===4&&id==='forkBuild'&&forkAge()<0&&state.region.rail[4]){
  if(!state.speed)return note('Resume the clock to build the bridge.')
  if(corridors(4,state.region.grid[4]).some(b=>overlap(b,[-116,47,11,5])))return note('Reroute the street on the west approach first.')
  if(state.region.plots[4].some(p=>overlap(footprint(p),[-116,47,11,5])))return note('Move the project on the west approach first.')
  if(!spend(185))return
  state.region.life[4].viaduct=state.seconds
  history('West Fork · Rail crossing under construction');build();save()
  return startOuting('fork')
 }
 if(town===4&&id==='forkView')return startOuting('fork')
 if(id==='fund'){closePanel();openMap(town&&!state.region.rail[town]?town:travelTo);return}
 if(id==='millRiver'&&(town===0||town===4)){travelTo=town?0:4;return action('ride')}
 if(id==='fastTravel')return boardRegion(false,'fast')
 if(id==='trailhead'){travelTo=town?0:4;return boardRegion(false,'trailhead')}
 if(id==='trail')return boardRegion(false,'walk')
 if(id==='regionalRail'||id==='orderCar')return boardRegion(id==='regionalRail')
 if(id==='town'||id==='design'&&town){tabTown=0;return openPanel('village')}
 if(town){
 if(id==='westWalk'&&town===4){tour.stop();return walkAt(-119,52.18,-PI/2,.062)}
 if(id==='westRoute'&&town===4){travelTo=5;return openPanel('ride')}
 if(id==='moreLots')return startLot()
 if(id==='walkLot'&&undoLot)return visitLot(undoLot.at)
 if(id==='undoLots'&&undoLot)return undoLocal()
 if(id==='newLot'||id==='lots')return startLot(null,-1,id==='lots')
 if(id.startsWith('lot-'))return plotAction(id.slice(4))
 if(id==='station'){travelTo=town<4?1:0;return openPanel('ride')}
 if((id==='townlift'||id==='pierlift')&&state.region.rail[town]){
  closePanel();mode=0;platform=12;landing=null
  pos.set(-15.1,9.43,id==='pierlift'?-4:8)
  // Look along a custom platform, even with a train right beside the lift.
  yaw=turnGoal=state.region.stations[town]?PI+.23:1.55
  pitch=lookGoal=.02;updateNav();return
 }
 if(id==='down')return walkAt(-12.77,9,1.56)
 if(id==='scenic'||/^(flight|backPier|pierWalk|watchMoose|glacier|work|mark|vtab|atTime|local-)/.test(id))return townAction(id)
 }
 if(id=='lesson')return startLesson()
 if(id=='metro'||id=='guidemap'){if(tutorial&&tutorial.step<5)return note('Finish the practice home first.');return openAtlas()}
 if(tutorial){
 if(id.startsWith('guide'))return guideAction(id)
 if(id=='design'&&tutorial.step<3)return guideAction('guidesite')
 if(['camera','import','export','save','protect','demo','delegate','weather','tier','fleet','transit','road','board'].includes(id)||id.startsWith('move'))return note('Exit practice to use this control.')
 }
 if(id==='recenterCamera'&&phoneMode&&panel==='views'&&mode!==3&&!landing)return recenterCamera()
 let idx=navActs.indexOf(id)
 if(idx>=0&&idx<4)return setMode(idx)
 if(['office','mail','weather','economy','pip'].includes(id))return openPanel(id)
 if(id=='close')return closePanel()
 if(id==='dismiss'){
  dismiss()
  if(phoneMode&&phoneSettings.stick==='floating'&&!message.textContent)
   note('Drag from the lower left to walk. Drag elsewhere to look.')
  return
 }
 if(id=='design')return panel=='design'?closePanel():editor(selected)
 if(id=='camera'){note('');togglePhoto();return}
 if(id==='sound'){
  react('open',.6);soundToggle()
  if(panel==='office')$('#panel [data-act=sound]').textContent=muted?'Enable sound':'Mute sound'
  return
 }
 if(id=='save')return note(save()&&saveStatus==='ok'?'City saved on this device':saveMessages[saveStatus])
 if(id==='resetSlot'&&recovery){
  if(!confirm('Replace the unreadable save with the current city and enable autosave? This cannot be undone.'))return
  const original=recovery
  try{
   if(!slotCurrent()||localStorage.getItem(original.key)!==original.raw)return reportStorage('conflict')
   // Replace atomically. A quota failure must leave the damaged bytes intact.
   recovery=null
   if(!storeCity(state)){
    recovery=original
    reportStorage('recovery')
    return note('Could not reset the save. The original file is still protected.')
   }
   show();return note('Current city saved. Autosave is on.')
  }catch{return note('Storage unavailable. The original file is still protected.')}
 }
 if(id==='export'||id==='rawCity'&&recovery){
  const original=id==='rawCity'
  const url=URL.createObjectURL(new Blob([original?recovery.raw:JSON.stringify(state)],{type:'application/json'}))
  download(url,original?'Alderton-Unreadable.json':'Alderton-City.json')
  setTimeout(()=>URL.revokeObjectURL(url),60000)
  return
 }
 if(id==='reloadCity'&&saveStatus==='conflict'){
  if(confirm('Reload the saved city? Any changes in this tab will be lost. Export first to keep them.'))location.reload()
  return
 }
 if(id=='import')return recovery||saveStatus==='conflict'?note(saveMessages[saveStatus]):$('#file').click()
 if(id=='water')return walkAt(-60,12,-1.09,.08)
 if(id=='station')return walkAt(-6.38,10.4,.506,.087)
 if(id=='ride'){if(town&&travelTo===town)travelTo=town<4?1:0;if(ride)return action('exit');return openPanel('ride')}
 if(id=='down')return walkAt(-8.32,platform+1,.89)
 if(id=='lift'){
 closePanel();mode=0;ride=false;landing=null;platform=pos.z<-40?-65:12
 pos.set(-14.76,9.43,platform+9);turnGoal=yaw=.26;lookGoal=pitch=-.02;updateNav();return
 }
 if(id=='board'){
 closePanel();mode=0;platform=0;landing=null;ride=true;departed=false;leaving=true;trainTime=pos.z<-40?5:(state.transit==2?16:state.transit?19:26)+5
 yaw=turnGoal=-PI/2;pitch=lookGoal=-.04;updateNav();note('Sound Line · Alighting at the next stop');return
 }
 if(id=='exit'){if(trainStop)exitTrain();else leaving=true;return}
 if(id.startsWith('advance-'))return planAdvance(id.slice(8))
 if(id==='nextSeason')return setSeason((state.sound?.view||0)%6+1)
 if(id==='aurora'){
  setClockMinute(1380);state.weather=2;rainLife.trackWeather(state);metrics=survey()
  if(ride){closePanel();turnGoal=-1.15;lookGoal=.28}
  else{
   const {x,z}=lookouts[town]
   tour.stop();following=false
   walkAt(x,z,-1.24,town>=5?.24:town?.35:.155)
  }
  return
 }
 if(id=='dusk'){setClockMinute(1067);state.weather=0;rainLife.trackWeather(state);if(mode===1)districtOrbit();metrics=survey();show();return}
 if(id.startsWith('pipsite'))return editor(+id.slice(7),true)
 if(id=='previous'&&tutorial)return note('Exit practice to see your city history.')
 if(id=='previous'){
  const o=previous
  editor(o.i)
  if(!draft.protected){
   draft={...o.p,protected:false,customName:draft.customName}
   reconcile(draft,state.lots[o.i],0)
  }
  focusSite();build();show();return
 }
 if(id.startsWith('page')){page=+id.slice(4);show();return}
 if(id=='suggest'||id=='proposal')return propose(id=='suggest'?'Pip':preferred)
 if(id=='resetDraft')return editor(selected)
 if(id==='rename')return renameBuilding()
 if(id==='resumeDesk'&&draft){state.speed=1;save();show();return}
 if(['alignLeft','alignCenter','alignRight'].includes(id)&&draft&&!draft.split){
  placeSide(draft,coords[selected].frontage||18,id)
  syncSideFields(draft);refreshDesk();build();return
 }
 if(id==='split'&&draft&&draft.w<=10&&!coords[selected].frontage){
  if(draft.split)delete draft.split
  else{draft.split=true;delete draft.sideShift}
  syncSideFields(draft);refreshDesk();build();return
 }
 if(id=='submit')return submit()
 if(id=='demo'){delete draft.sideShift;delete draft.plan;delete draft.edge;delete draft.split;draft.set=0;Object.assign(draft,{style:6,trees:0,roof:false,art:false,fountain:false,cover:false,light:false});focusSite();build();show();return}
 if(id=='protect'){
 if(exitAt(state.region,0,state.lots[selected],selected))return note('Retire the highway before editing this site.')
 let o=state.lots[selected];o.protected=!o.protected;state.taste.kept[selected]=o.protected
 history(cityName(selected)+(o.protected?' entered the preservation register.':' was released from protection.'));closePanel()
 }
 if(id.startsWith('move')){
 const j=relocationTarget(selected),p=state.lots[selected]
 if(j<0||j!==+id.slice(4))return note('This site is no longer available for the original building.')
 if(!spend(160))return
 const vacant=state.lots[j]
 state.lots[selected]={...vacant,d:min(siteDepth(selected),vacant.d)}
 state.lots[j]=p
 const books=state.housing.areas[0].sites
 ;[books[selected],books[j]]=[books[j],books[selected]]
 handover(state,coords,survey().housing.lease,0,j,cityName(j))
 syncPeople(state,coords)
 history((p.customName||siteNames[selected])+' moved to '+siteNames[j]+'.');closePanel();editor(j)
 }
 if(id==='road'&&draft){
  if(streetWidth===state.street)return note('Choose a different road width first.')
  if(!spend(90))return
  state.street=streetWidth;history('Street section revised to '+streetWidth*2+' m.');note('Street works complete.')
  curbDraft=state.frontWidths[selected]??streetWidth
  build()
 }
 if(id==='frontRoad'){
  if(!draft||![4,5,6].includes(curbDraft)||!frontageRoad(coords[selected],state.region.grid[0]))return
  if(curbDraft===(state.frontWidths[selected]??state.street))return note('Choose a different width first.')
  if(!spend(12))return
  state.frontWidths[selected]=curbDraft
  history(cityName(selected)+' · Road half-width changed to '+curbDraft+' m.')
  build();metrics=survey();save();note('Frontage updated · '+cityName(selected));return
 }
 if(id=='fleet'&&spend(210))state.fleet++
 if(id=='tier'&&state.tier<3&&spend(350))state.tier++
 if(id=='transit'&&ride)return note('Wait until you reach the platform to change service.')
 if(id=='transit'&&state.transit<2&&spend(240)){state.transit++;syncPeople(state,coords);history('An additional train entered service.');state.scandal+=3}
 if(id=='delegate'){
 let row=state.lots.map((p,i)=>i).filter(i=>!coords[i].frontage&&!state.lots[i].protected&&!occupiedGarden(i)&&!state.jobs.find(j=>j.i==i)).sort((a,b)=>state.lots[a].trees-state.lots[b].trees).slice(0,3)
 if(available()<3||row.length<3)return note('Three available crews and three unprotected sites required.')
 if(spend(490))for(const i of row){
  const p=state.lots[i]
  const design={...p,style:p.style==6?4:p.style,trees:5,cover:p.style<4,light:true,art:true,roof:p.style<4}
  state.jobs.push({i,bot:1,left:9+i%5,p:commissionRecord(design,'Robotics')})
 }
 build()
 }
 metrics=survey();award();if(panel)show();save()
}
document.addEventListener('click',e=>{let b=e.target.closest('[data-act]');if(b)action(b.dataset.act)})
let rebuildPending=false
document.addEventListener('change',e=>{
 if(e.target.id==='leftGap'||e.target.id==='rightGap')delete e.target.dataset.opposite
 if(e.target.id==='buildingName'&&drawing?.index===-1)makeSample()
})
// Search every action, including the build catalog's existing properties.
// Rebuild on open so this follows the current town, property names and live roster.
const finder=$('#finder'),findButton=$('#findGame')
findButton.innerHTML=icon('search')
function searchIndex(){
 const items=[],seen=new Set(),here=away()?state.north.at:town
 const add=(...args)=>items.push(indexEntry(...args))
 const townName=id=>id>=8?northName(id):id===1?'North Basin':dayTrips[id]||'Alderton Quay'
 const tool=(id,name,symbol,group,keywords='')=>{
  seen.add(id)
  add(name,group,symbol,()=>action(id),id,keywords)
 }
 tool('worldMap','World map','plan','Travel','atlas towns places directions')
 add('Send feedback','Open feedback form','mail',()=>$('#giveFeedback').click(),'','bug report suggestions contact')
 if(away()){
  tool('north-board','Flights & ferries','boat','Travel')
  tool('north-guide','Local guide','walk','Explore')
  tool('north-life','Town & supplies','home','Town')
  tool('north-people','Meet the locals','people','Town')
  tool('mapsNorth','Illustrated maps','plan','Explore')
  tool('north-settings','Travel controls','setup','Settings','help sound save')
  villages[here].locals.forEach((p,i)=>add(p.name,'Resident · '+p.job,'people',()=>northAction('meet'+i)))
 }else{
  tool('explore','Explore','walk','Tools','travel activities landmarks')
  tool('buildMenu','Build','design','Tools','construction architecture design')
  tool('manage','Manage','treasury','Tools','city services')
  tool('pip','Pip','pip','Guide')
  tool('views','Views','camera','Tools','camera photo modes')
  tool('weather','Weather & time','clock','Controls')
  tool('office','Controls & saves','setup','Settings')
  tool('ps-all','Resident directory','people','Pip')
  tool('postcards','Postcards','book','Pip','collectibles discoveries')
  tool('pipLives','Meet the Pips','pip','Pip','robots friends')
  tool('pipWorks','Pip workshops & charging','pip','Pip','robots battery maintenance')
  tool('naturalist','Field journal','book','Pip','wildlife sightings')
  tool('lesson','Practice with Pip','walk','Guide','tutorial walkthrough')
  tool('aurora','Northern lights','aurora','Visit lookout at 23:00','aurora borealis')
  for(const [source,label,symbol] of [['explore','Explore','walk'],['buildMenu','Build','design'],['manage','Manage','treasury'],['views','Views','camera']]){
   items.push(...menuEntries(hubPanel(source),label,symbol,id=>{
    if(source==='buildMenu')openPanel(source)
    action(id)
   },seen))
  }
 }
 // Offer the same editable sites as the mixed-use desk, never a protected
 // property or a construction job. Opening the preview does not commission it.
 const editable=(p,i)=>p&&!p.protected&&!state.jobs.some(j=>j.i===i)&&(p.style<4||vacantSite(p))
 const site=editable(state.lots[selected],selected)?selected:state.lots.findIndex(editable)
 if(site>=0)add('Freeform architecture','Alderton Quay · '+address(0,site),'design',()=>{
  if(here!==0)explorePlace(0)
  editor(site)
  sketch()
 },'architecture','floors layers skywalks skyways bridges blueprints reclad starter designs sketchbook')
 const lanternKey=lanternSite()
 if(lanternKey)tool('lantern',lantern.sites[lanternKey].label,'book','Nearby','little lantern rescue')
 add('Last Chance','Go to the ghost town','pin',()=>forestVisit('ruins'),'','bunker gold rush mines telegraph bridge')
 for(const id of [here,...[0,1,2,3,4,5,6,7,8,9,10].filter(d=>d!==here)]){
  const name=townName(id)
  add(name,'Go to town','pin',()=>explorePlace(id),'',id===0?'Alderton Quay':id>=8?'Longwater':'Alderton Sound')
  if(id===1)continue
  for(const target of destinations(id,{at:id})){
   const extra=id<8?localWalks[id].find(p=>p.go===target.go)?.name:''
   add(target.name,'Go to · '+name,target.symbol,()=>{
    if(id!==here)explorePlace(id)
    jumpTo(target.go)
   },target.go,extra||'')
  }
 }
 // Resolve survey coordinates only when a map result is selected.
 function locate(name,kind,index,keywords=''){
  if(!name)return
  add(name,'Locate on map · Longwater','pin',()=>{
   const p=atlasPlaces(state).find(point=>point.id===kind+'-'+index)
   if(p)openAtlas({selected:p,x:p.x,z:p.z,scale:.45})
  },'',keywords)
 }
 forestRegions.forEach(([name,label],i)=>locate(name,'site',i,label))
 state.longwater.pins.forEach((p,i)=>locate(p.name,'pin',i))
 state.longwater.projects.forEach((p,i)=>{if(p.village)locate(p.name,'settlement',p.x+'-'+p.z);else locate(p.name,'project',i)})
 for(const book of bookTitles)add(book.title,'Book · '+book.author,'book',()=>openBooks(book.id),'',book.genre)
 if(!away()){
  for(const p of roster(state).values()){
   if(p.name&&p.id>0)add(p.name,'Resident · '+(p.job||townName(p.d)),'people',()=>journalAction(String(p.id)))
  }
 }
 return items
}
function openFinder(initial=''){
 if(!canJump()||planning||landing||document.querySelector('dialog[open],#firstMachine'))return
 keys={};pointers.clear();stick.onpointercancel()
 showFinder(finder,searchIndex(),icon,initial,item=>{
  dismiss()
  if(panel)closePanel()
  item.run()
 })
}

function filterTools(input){
 const root=input.parentElement,query=input.value.trim().toLowerCase()
 let found=false
 for(const button of root.querySelectorAll('button:not(.findMore)')){
  const heading=button.closest('section')?.querySelector('h3')?.textContent||''
  const words=button.textContent+' '+heading+' '+(button.dataset.search||'')
  button.hidden=!!query&&(!!button.closest('.buildShortcuts')||!words.toLowerCase().includes(query))
  if(!button.hidden)found=true
 }
 for(const section of root.querySelectorAll('.quick,section,details')){
  const any=!!section.querySelector('button:not([hidden])')
  section.hidden=!any
  if(section.tagName==='DETAILS'){
   if(query){
    section.dataset.beforeSearch??=String(section.open)
    section.open=any
   }else if(section.dataset.beforeSearch!==undefined){
    section.open=section.dataset.beforeSearch==='true'
    delete section.dataset.beforeSearch
   }
  }
 }
 root.querySelector('.findMore').hidden=!query||!canJump()
 root.classList.toggle('filtering',!!query)
 root.querySelector('[role=status]').hidden=found
}
document.addEventListener('input',e=>{
 if(e.target?.id==='toolFilter')return filterTools(e.target)
 let a=e.target,id=a.id,n=+a.value
 if(id==='invertX'||id==='invertY'){
  if(!setDragOption(id,a.checked))note('Camera settings apply until you reload. Device storage unavailable.')
  return
 }
 if(panel==='coast'&&id.startsWith('coast-')){
  coastView[id.slice(6)]=n
  if(coastView.scope&&coastView.kind===0)coastView.scope=0
  show();return
 }
 if(panel==='parking'&&id.startsWith('park-')&&!tutorial){
  const ratio=id==='park-minimum'&&a.type==='range'
  const error=changeParking(state,town,id,n,ratio)
  if(error)note(error)
  else{
   syncPeople(state,coords);metrics=survey()
   if(id==='park-curb')build()
   history((dayTrips[town]||'Alderton')+' · Parking policy updated','detail');save()
  }
  if(ratio&&!error){
   a.nextElementSibling.textContent=(n/20).toFixed(2)
   $('#permitExample').textContent=minimumExample(n/20)
  }
  else show()
  return
 }
 if(panel==='population'&&(id==='censusTown'||id==='censusYear')){
  censusView[id==='censusTown'?'town':'year']=n
  show();$('#panel').scrollTop=0;return
 }
 if(phoneMode&&id.startsWith('phone-')){
  const key=id.slice(6)
  if(setPhoneOption(phoneSettings,key,n)&&key==='performance')applyPhonePerformance()
  return
 }
 if(id==='residentSearch'){
  const caret=a.selectionStart
  journal.search=a.value;journal.page=0;show()
  const input=$('#residentSearch');input.focus({preventScroll:true});input.setSelectionRange(caret,caret)
  return
 }
 if(id==='residentNote')return
 if(id==='buildingName')return editName(a)
 if(viewing){
  if(viewing.garage){
   if(id==='garageLevel'&&viewing.levels[n]){viewing.level=n;updateGarage()}
   return
  }
  if(id==='floorLevel')viewing.level=residentialLevels(viewing.p)[n]
  else if(id==='facing')viewing.side=viewing.sides[n]
  else if(id==='unitBay')viewing.bay=n
  else return
  return updateFlat()
 }
 if(hallDraft&&id.startsWith('hall-')){
  hallDraft[id.slice(5)]=id==='hall-bays'?n+2:n
  build();show();return
 }
 if(a.type=='range')a.nextElementSibling.textContent=n
 if(drawing&&id.startsWith('lot-')){plotInput(id.slice(4),a.type==='checkbox'?a.checked:n);return}
 if(id==='deal'&&panel==='commerce'){econView=econView.replace(/-\d+$/,'-'+n);show();return}
 if(id=='destination'){travelTo=n;show();return}
 if(id==='parcel'){
  a.value=String(selected)
  if(n!==selected)navigateDesign(()=>editor(n))
  return
 }
 if(id=='quality'){quality=[0,410000,710000,1010000,1750000][n];try{localStorage.setItem('rain.graphics',quality)}catch{}resize();return}
 if(id=='designer'){preferred=['Self','Studio','Artist','Pip','Robotics'][n];show();return}
 if(id==='soundSeason')return setSeason(n)
 if(id=='weather'){state.weather=n;rainLife.trackWeather(state);metrics=survey();save();return}
 if(id=='hour'){setClockMinute(n*60);metrics=survey();return}
 if(id=='speed'){state.speed=[0,1,5,60][n];save();return}
 if(id=='file')return
 if(!draft)return
 if(id==='style'&&(n===styles.length||coords[selected].frontage&&n>=4))return show()
 if(id==='edge')draft.edge=n
 if(id==='set'){
  if(!n)delete draft.edge
  else if(draft.edge==null||minimumDepth[draft.edge]>n)draft.edge=0
  draft.d=min(draft.d,siteDepth(selected)+1-n)
  if($('#d')){$('#d').value=draft.d;if($('#d').nextElementSibling)$('#d').nextElementSibling.textContent=draft.d}
 }
 if((id==='w'&&n>10)||(id==='style'&&n>=4))delete draft.split
 if(id==='style'&&n>=4){delete draft.sideShift;delete draft.edge;draft.set=0}
 if(id==='w'||id==='leftGap'||id==='rightGap'){
  const span=coords[selected].frontage||18
  // Hold the opposite edge throughout a drag, including half-metre steps.
  if(id!=='w'&&a.dataset)a.dataset.opposite??=sideGaps(draft,span)[id==='leftGap'?1:0]
  placeSide(draft,span,id,n,a.dataset?.opposite)
  syncSideFields(draft);updateFittings(draft,'w')
 }
 else if(id==='frontWidth')curbDraft=n
 else if(id==='street')streetWidth=n
 else if(id==='garage-bays'&&draft.style<4){setStalls(draft,n);updateFittings(draft,id)}
 else if(id==='garage'&&draft.style<4)setStalls(draft,n*4)
 else if(id==='parkingUse'&&draft.style===6)setUse(draft,n)
 else if(id==='roof')setRoof(draft,n)
 else if(id==='cover')setWalk(draft,n)
 else if(['layout','offices'].includes(id)||Object.hasOwn(draft,id)){
 draft[id]=a.type=='checkbox'?a.checked:n
 updateFittings(draft,id)
 if(id=='style'){setUse(draft,0);if(n>=4)setStalls(draft,0);delete draft.plan;draft.mat=n%4;if(foodType(draft,0))storeDefaults(draft);if(facility(draft,0))communityDefaults(draft);if(n==7)Object.assign(draft,{mat:1,w:16,d:14,set:0,trees:2,art:false,fountain:false});if(n==6)Object.assign(draft,{art:false,fountain:false,trees:0,light:false});if(n>=4){setWalk(draft,0);setRoof(draft,0)}if(n!=6)draft.light=true;if(tutorial)lesson(n<4||n==7?3:2)}
 }
 if(!rebuildPending){rebuildPending=true;requestAnimationFrame(()=>{rebuildPending=false;build()})}
 if(id=="style"||id=="h"||id==='parkingUse')focusSite();if(["style","parkingUse","garage"].includes(id))show()
 else{
 if($('#leaseInfo'))$('#leaseInfo').innerHTML=leaseInfo(draft)
 refreshDesk()
 }
})
document.addEventListener('change',async e=>{
 if(e.target.id!='file'||!e.target.files[0])return
 try{
 let f=e.target.files[0];e.target.value=''
 if(f.size>16*1024*1024)return note('City file exceeds the 16 MiB import limit.')
 let s=parseCity(await f.text())
 if(!validCity(s))throw 0
 if(tutorial){note('Leave practice before loading a city file.');return}
 if(recovery||saveStatus==='conflict')return note(saveMessages[saveStatus])
 if(importDialog.open)return
 const reset=restoreFinance(s)
 // An import preview must never move the current city's parcels.
 restoreCity(s,coords.map(c=>({...c})))
 if(!await confirmImport(s,reset))return note('Import cancelled. Current city unchanged.')
 if(!storeCity(s,true)){
  if(saveStatus==='conflict')return note(saveMessages.conflict)
  const why=saveStatus==='session'?'This tab is in session-only mode.':'Browser storage is full or unavailable.'
  if(!confirm(why+' Open the file for this session only? This replaces your current game in this tab. Your browser save stays unchanged. Export before leaving to keep progress.'))
   return note('Import cancelled. Current city unchanged.')
  // Keep this tab isolated even after a quota or permission change.
  reportStorage('session')
  releaseSlot?.();releaseSlot=null
 }
 applySplits(s,defaults,coords,siteNames)
 rememberAddresses(s,coords)
 selected=min(selected,coords.length-1)
 state=s;tour.stop();following=false;cycling=false;nearDock=null;undoLot=null;town=[2,3,4,5,6,7].includes(s.location)?s.location:0;previous=s.previous||null;streetWidth=s.street;metrics=survey();build();if(away()){northNavigation();northGo(state.north.visit)}else if(town===5&&state.region.life[5].airport)airportVisit('entry');else if(town>=6)visitDock();else if(town)walkAt(6.56,20,.67,.06);else walkAt(-6.38,10.4,.506,.087)
 note(saveStatus==='session'?saveMessages.session:'Saved city loaded')
 }catch{note('This city file could not be read.')}
})

let lastBeat=-1,ambientChord
let propNoise,propPan,audio,master,rainGain,waves,rail,wind,railPan,noiseBuffer,traffic,musicAt=4,hornAt=14,lastAnnounce=-20
function noise(freq,q,pan=0){
 let src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain(),p=audio.createStereoPanner()
 filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=q
 src.buffer=noiseBuffer;src.loop=true;gain.gain.value=0;p.pan.value=pan;src.connect(filter).connect(gain).connect(p).connect(master);src.start(0,Math.random()*2)
 return [gain.gain,p.pan]
}
function tone(hz,amount,duration,delay=0,pan=0,type='sine'){
 if(muted||!audio)return
 let s=audio.createOscillator(),g=audio.createGain(),p=audio.createStereoPanner(),a=audio.currentTime+delay
 p.pan.value=clamp(pan,-1,1);s.type=type;s.frequency.value=hz
 g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(amount,a+min(duration*.19,.15));g.gain.exponentialRampToValueAtTime(.0001,a+duration)
 s.connect(g).connect(p).connect(master);s.start(a);s.stop(a+duration+.1)
}
function jayCall(){
 if(muted||!audio)return
 const voice=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime
 voice.type='triangle'
 voice.frequency.setValueAtTime(2100,start)
 voice.frequency.exponentialRampToValueAtTime(830,start+.6)
 gain.gain.setValueAtTime(.0001,start)
 gain.gain.exponentialRampToValueAtTime(.044,start+.08)
 gain.gain.exponentialRampToValueAtTime(.0001,start+.63)
 voice.connect(gain).connect(master);voice.start();voice.stop(start+.64)
}
function footstep(){
 if(muted||!audio)return
 tone(pos.x<-55?132:abs(pos.x)<5?67:97,.073,.145,0,bob%6>.3?.15:-.15,'triangle')
 let s=audio.createBufferSource(),g=audio.createGain(),a=audio.currentTime;s.buffer=noiseBuffer;g.gain.setValueAtTime(.022+wet*.036,a);g.gain.exponentialRampToValueAtTime(.0001,a+.11);s.connect(g).connect(master);s.start(a,Math.random(),.14)
}
function soundToggle(){
 if(!audio){
 audio=new AudioContext();master=audio.createGain();master.connect(audio.destination)
 noiseBuffer=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate)
 let arr=noiseBuffer.getChannelData(0);for(let j=0;j<arr.length;j++)arr[j]=Math.random()*2-1
 ;[propNoise,propPan]=noise(105,3);[rainGain]=noise(3800,.6);[waves]=noise(490,.7,-.63);[rail,railPan]=noise(185,1);[wind]=noise(290,.55,.42);[traffic]=noise(670,1.8)
 }
 audio.resume();muted=!muted;master.gain.setTargetAtTime(muted?0:.66,audio.currentTime,.08)
 if(muted)window.speechSynthesis?.cancel();else{tone(880,.043,.23);tone(1175,.022,.25,.135)}
}
function soundscape(){
 if(!audio||muted)return
 const hasTrain=!away()&&town<6&&Number.isFinite(trainZ)&&(!town||state.region.rail[town])
 let a=audio.currentTime,pan=hasTrain?clamp((trainZ-pos.z)/26*sin(yaw)+(-11-pos.x)/19*cos(yaw),-1,1):0
 const airportInside=away()?insideNorth(state.north,pos.x,pos.z):town===5&&(covered(pos)||excursion?.kind==='airliner')
 let prop=away()?(aloft(state.north)?.34:atSea(state.north)?.16:0):0
 if(!away()&&town===5){
  const s=clockEA(),[x,y,z]=airliner(s),dist=hypot(pos.x-x,pos.z-z,pos.y-y)
  prop=(s<15.5?.08:.8)/(1+dist/23)*(airportInside?.54:1)
  propPan.setTargetAtTime(clamp(((x-pos.x)*cos(yaw)+(z-pos.z)*sin(yaw))/max(20,dist),-1,1),a,.12)
 }
 const industry=state.region.industry
 const hydro=town===4&&industry.plant?clamp(1-hypot(pos.x-40.5,pos.z+79)/45):0
 const lift=town===6&&industry.job&&state.speed?clamp(1-hypot(pos.x+56,pos.z-35)/34):0
 if(lift||hydro){
  const dx=(lift?-56:40.5)-pos.x,dz=(lift?35:-79)-pos.z
  propPan.setTargetAtTime(clamp((dx*cos(yaw)+dz*sin(yaw))/18,-1,1),a,.14)
  prop=hydro*.39+lift*(.28+.16*sin(t*4))
 }
 propNoise.setTargetAtTime(prop,a,.18)
 rainGain.setTargetAtTime((state.weather===4?0:wet)*(viewing||airportInside||insideStore()||pos.y<4&&venueRooms.some(({room})=>inBookRoom(room,pos))||ride||roadTrip?.train||roadTrip&&!roadTrip.walk&&!roadTrip.boarding?.032:pos.x<-5&&pos.x>-15?.11:.167),a,.22)
 wind.setTargetAtTime(.08+.06*sin(t*.46),a,.33)
 traffic.setTargetAtTime(away()?0:roadSound(state,town,pos.x,pos.z),a,.35)
 waves.setTargetAtTime(atSea(state.north)?.35:hydro?hydro*.68:town&&town!==5&&town!==6?0:(.34+.09*sin(t*1.5))*clamp((-pos.x-25)/36),a,.16)
 rail.setTargetAtTime(roadTrip?.river&&roadTrip.train ? .56 : hasTrain?(trainStop?.12:.74)/(1+hypot(trainZ-pos.z,pos.x+11)/12):0,a,.18);railPan.setTargetAtTime(roadTrip?.river?0:pan,a,.1)
 if(hasTrain&&!roadTrip&&trainStop&&t>lastAnnounce+13&&hypot(trainZ-pos.z,pos.x+11)<20){
 lastAnnounce=t;tone(660,.08,1.1);tone(494,.06,1.35,.33)
 if(ride&&'speechSynthesis'in window){let s=new SpeechSynthesisUtterance('Sound Line. Next stop, '+(trainDir>0?'Alderton Quay':'North Basin'));s.volume=.32;s.rate=.91;s.lang='en-US';speechSynthesis.speak(s)}
 }
 if((!town||town===5)&&t>hornAt){hornAt=t+44;tone(86,.081,5,0,-.72);tone(129,.035,4.5,0,-.72)}
 if(t>musicAt){
 musicAt=t+7.8
 ambientChord=pick([[146.83,220,329.63,369.99],[110,164.81,246.94,329.63],[130.81,196,293.66,329.63],[98,146.83,246.94,293.66]])
 ambientChord.forEach((hz,j)=>{let delay=[0,.25,1.82,3.16][j];tone(hz,.043,6.4,delay,j*.19-.3);tone(hz*2,.014,3.4,delay);tone(hz*1.003,.012,8,delay,.4,'triangle')})
 }
 // Emit only the current beat, so leaving a doorway never queues a song.
 const beat=floor(t/.4875)
 if(ambientChord&&beat!==lastBeat&&!mode&&!viewing&&!ride&&!roadTrip&&!drawing&&pos.y<4){
  lastBeat=beat
  if(!away()&&state.minute>=1260&&state.minute<1320&&playBeat(localDay(state,town,coords),beat,pos,tone))return
  venueMusic(away()?(state.north.trip?[]:villages[state.north.at]?.venues||[]):venueRooms,state.minute,t,pos,yaw,closedForWork,ambientChord,tone)
 }
}
let profile=phoneMode?phoneProfiles[phoneSettings.performance]:null
let frameDue=profile&&framePacer(profile.fps)
function startingBudget(){
 return profile?(gpu?profile.gpu:profile.software).start:gpu?800000:165000
}
let reduced=false,lastActive=-10,autoBudget=startingBudget(),tuneTime=0,sampleTime=0,samples=0
function applyPhonePerformance(){
 if(!phoneMode)return
 profile=phoneProfiles[phoneSettings.performance]
 frameDue=framePacer(profile.fps)
 samples=sampleTime=tuneTime=0
 autoBudget=startingBudget()
 if(!quality&&!photo)resize()
}
try{let setting=Number(localStorage.getItem('rain.graphics'));if([0,410000,710000,1010000,1750000].includes(setting))quality=setting}catch{}
function pixelBudget(){
 if(gpu)return photo?Math.max(1010000,quality||autoBudget):quality||autoBudget
 if(reduced)return quality?quality*.34:autoBudget
 return quality||710000
}
function adapt(now,dt,active){
 if(quality||photo||document.hidden||(!gpu&&!active))return
 samples++;sampleTime+=dt
 if(sampleTime<.75||now<tuneTime)return
 const rate=samples/sampleTime
 // A steady 24 fps on battery saver is success, not a missed 28 fps target.
 const limits=profile&&(gpu?profile.gpu:profile.software)
 const slow=profile?profile.fps*.88:28,fast=profile?profile.fps*.97:47
 const next=clamp(autoBudget*(rate<slow?.72:rate>fast?1.21:1),limits?.min??(gpu?275000:108000),limits?.max??(gpu?1430000:285000))
 samples=sampleTime=0;tuneTime=now+1400
 if(next!==autoBudget){autoBudget=next;resize()}
}
let lastFrameDuration=0,last=0,fps=0,frameCount=0,timer=0,departed=false,first=true
// A failed draw used to end the only animation chain while audio and the
// HUD stayed live. Retry on the next frame, never replay the failed time step.
let frameFailures=0,frameStage=''
function loop(now){
 if(frameDue&&!frameDue(now)){requestAnimationFrame(loop);return}
 try{
  frameStage='simulation'
  updateFrame(now)
  frameFailures=0
 }catch(error){
  console.error('After the Rain · '+frameStage,error)
  last=0;cacheKey=''
  if(++frameFailures>=3){
   const dialog=document.createElement('dialog')
   dialog.id='sceneRecovery'
   dialog.setAttribute('aria-labelledby','sceneError')
   dialog.innerHTML=feedbackButton+'<h2 id="sceneError">Scene paused</h2>'+
    '<p>Try resuming here. Reloading returns to your last save and discards unsaved changes.</p>'+
    '<p class="incident"></p><button class="primary">Resume</button><button class="action">Reload last save</button>'
   dialog.querySelector('.incident').textContent=stopName(town)+' · '+frameStage+' · '+String(error?.message||error).slice(0,160)
   document.body.append(dialog)
   dialog.querySelector('.primary').onclick=()=>dialog.close()
   dialog.querySelector('.action').onclick=()=>location.reload()
   dialog.onclose=()=>{dialog.remove();frameFailures=0;last=0;requestAnimationFrame(loop)}
   dialog.showModal()
   return
  }
 }
 requestAnimationFrame(loop)
}
function updateFrame(now){
 if(finder.open||sharingPhoto()||document.getElementById('lantern')?.open||document.getElementById('firstMachine')||mapsOpen()||changing||importDialog.open||bookDialog.open||calendarDialog.open||document.querySelector('#rainLens')?.open||regionWindow.open||atlasWindow.open||forestWindow.open||planning){timer=now;frameCount=0;last=now;return}
 let dt=last?min(.32,(now-last)*.001):.016;last=now
 lastFrameDuration=dt;t+=dt;frameCount++
 if(now-timer>2000){fps=round(frameCount*1000/(now-timer));frameCount=0;timer=now;const label=$('#frameRate');if(label)label.textContent=fps+' fps'}
 if(state.north.trip){if(panel!=='north'||!spruceRoute(routesNorth[state.north.trip.id]))northRun(dt)}
 else if(!leavingDraft&&!viewing&&!review&&!sketching&&panel!=='people'&&panel!=='north'&&panel!=='outside'&&panel!=='airOps'&&excursion?.kind!=='fishing')simulate(dt)
 if(snowCover!==(state.weather===4)||streetSeason!==streetKey())build()
 wet=[.86,.17,0,1,.12][state.weather]
 // A compressed dawn watch leaves the civic calendar and payroll untouched.
 const skyMinute=excursion?.kind==='fishing'&&!excursion.cast?270+3*(t-excursion.start):state.minute
 light=.13+.87*clamp(.65+.82*cos((skyMinute-770)*PI/720))
 trainTime+=dt
 let before=pos.clone(),head=yaw,view=pitch
 if(escort)residentCamera(dt);else if(roadTrip)journeyStep(dt);else if(excursion)outingCamera(dt);else camera(dt)
 if(changing)return
 if((crouched||kneeBend)&&((!fieldOnFoot()&&!landing)||cycling)){setCrouch(false);kneeBend=0}
 // Avoid fetching the illustrated maps at startup or on distant flyovers.
 if(!mode&&ports[town]){
  const port=ports[town]
  if(!away()&&abs(pos.x-port.hall)<24&&abs(pos.z-port.berth[1])<20)boards.approach(town===5?1:0)
  if((town===5||atSea(state.north))&&!aloft(state.north)&&(away()||pos.z< -113)){
   boards.approach(0);boards.approach(1)
  }
 }
 frameStage='street activity'
 moveActors(dt)
 if(!away())observeLife()
 if(pos.distanceTo(before)>.001||abs(head-yaw)+abs(view-pitch)>.00035)lastActive=t
 adapt(now,dt,t-lastActive<.2)
 if(!gpu){
 let reduce=t-lastActive<.22&&!photo
 if(reduce!=reduced){reduced=reduce;resize()}
 }
 if(!trainStop)departed=true
 else{if(departed&&ride&&leaving)exitTrain();departed=false}
 frameStage='drawing'
 render()
 frameStage='controls'
 syncStick();status();updateSigns()
 phoneHud?.update(phoneSettings.fade&&fieldOnFoot()&&!panel&&!photo&&!cycling)
 soundscape();if(!away()&&!escort&&!sightseeing)postcardTick()
 if(!away()&&!viewing&&town&&!roadTrip&&!escort)tour.tick(scenicView())
 if(first||!landingCard.classList.contains('gone')){
  landingCard.classList.add('gone')
  if(first)window.dispatchEvent(new Event('atr-ready'))
  first=false
 }
}
if(away()){northNavigation();northGo(state.north.visit)}
else if(town>=6){pos.set(-73,1.67,0);turnGoal=yaw=PI/2;pitch=lookGoal=.04}
else if(town===5&&state.region.life[5].airport)airportVisit('entry')
else if(town){pos.set(6.56,1.67,20);turnGoal=yaw=.67;pitch=lookGoal=.058}
if(resumed)dismiss()
if(treasuryReset)note('Treasury reset once to $2 million. Tap the balance for income and bonds.')
if(saveStatus==='conflict'||recovery)note(saveMessages[saveStatus])
else if(unreadableSave)note('Your saved city could not be read, so a new city was started.')
// A page restored from the back-forward cache may have missed storage events.
addEventListener('pagehide',()=>{
 if(!document.hidden)save()
 releaseSlot?.();releaseSlot=null
})
addEventListener('pageshow',async e=>{
 if(!e.persisted||saveStatus==='conflict'||saveStatus==='session')return
 releaseSlot=await claimCitySlot(saveKey,document.defaultView)
 if(!releaseSlot)reportStorage('conflict')
 else checkSlot()
})
document.addEventListener('visibilitychange',()=>{last=0;samples=sampleTime=0;if(document.hidden){save();audio?.suspend()}else if(!muted&&!forestWindow.open)audio?.resume()})
const phoneHud=phoneMode&&document.defaultView?installPhoneHud($('#hud'),canvas):null
if(phoneMode&&document.defaultView)installSheets({panel:$('#panel'),current:()=>panel,close:()=>action('close'),editing:()=>!!(draft||drawing||hallDraft||review||tutorial)})
resize();updateNav();requestAnimationFrame(loop)

import assert from 'node:assert/strict'
import {drivingPath,drivingPose} from '../public/after-the-rain/roadRoutes.js'
import {emptyGrid} from '../public/after-the-rain/streetGrid.js'
import {onStreets} from '../public/after-the-rain/bus.js'

const grid=emptyGrid()
for(const d of [0,2,3,4,5]){
 const trip={fromX:12,fromZ:-48,x:147,z:45,d,car:14,search:0}
 const path=drivingPath(trip,grid)
 assert.ok(path.length>1&&onStreets(d,path,grid))
 const search=drivingPath({...trip,search:4},grid)
 assert.ok(search.length>path.length&&onStreets(d,search,grid))
 for(let i=0;i<=30;i++){
  const p=drivingPose(trip,i/30,grid)
  assert.ok(Number.isFinite(p.x+p.z+p.a)&&p.car===14)
 }
}
const trip={fromX:51,fromZ:-44,x:51,z:-6,d:0}
assert.equal(drivingPath(trip,grid).length,2)
grid[0]=[[51,-50,51,0,'walk']]
assert.ok(onStreets(0,drivingPath(trip,grid),grid))
console.log('Resident driving routes follow the street graph, respect pedestrianization and search for parking')

const {test}=require('node:test');const assert=require('node:assert/strict');
const {toLatLng}=require('../map-locations');
test('map marker uses real latitude and longitude in Leaflet order',()=>{
 assert.deepEqual(toLatLng([131.842,43.073]),[43.073,131.842]);
 assert.deepEqual(toLatLng([158.25,52.97]),[52.97,158.25]);
 assert.throws(()=>toLatLng([181,20]));assert.throws(()=>toLatLng([90,91]));
});
test('nearby visible points are grouped without changing their real coordinates',()=>{
 const {groupNearby}=require('../map-locations');
 const points=[{id:'bor',coords:[65.45,57.22]},{id:'par',coords:[158.25,52.97]},{id:'nal',coords:[158.5,53.35]}];
 const overview=groupNearby(points,p=>({x:p.coords[0],y:p.coords[1]}),2);
 assert.deepEqual(overview.map(g=>g.map(p=>p.id)),[['bor'],['par','nal']]);
 assert.deepEqual(points[1].coords,[158.25,52.97]);
 const closer=groupNearby(points,p=>({x:p.coords[0]*100,y:p.coords[1]*100}),2);
 assert.deepEqual(closer.map(g=>g.map(p=>p.id)),[['bor'],['par'],['nal']]);
});

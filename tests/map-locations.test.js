const {test}=require('node:test');const assert=require('node:assert/strict');
const {toLatLng}=require('../map-locations');
test('map marker uses real latitude and longitude in Leaflet order',()=>{
 assert.deepEqual(toLatLng([131.842,43.073]),[43.073,131.842]);
 assert.deepEqual(toLatLng([158.25,52.97]),[52.97,158.25]);
 assert.throws(()=>toLatLng([181,20]));assert.throws(()=>toLatLng([90,91]));
});

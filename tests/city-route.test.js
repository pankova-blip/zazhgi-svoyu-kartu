const {test}=require('node:test');
const assert=require('node:assert/strict');
const {buildRequest,normalizeRoute}=require('../api/city-route');
test('airport route starts after arrival with an airport buffer and schedule enabled',()=>{
 const p=buildRequest({transport:'avia',arrival:'2026-12-25T18:00:00+10:00',to:'Владивосток, VVO'});
 assert.equal(p.start_time,Date.parse('2026-12-25T19:00:00+10:00')/1000);
 assert.equal(p.enable_schedule,true); assert.equal(p.source.point.lat,43.378574);
});
test('unknown arrival location is not silently treated as airport',()=>{
 assert.throws(()=>buildRequest({transport:'avia',arrival:'2026-12-25T18:00:00+10:00',to:'Артём'}));
});
test('preserves actual movements and excludes geometry and missing routes',()=>{
 const result=normalizeRoute([{total_duration:1200,movements:[{type:'passage',waypoint:{name:'Аэропорт'},routes:[{names:['107'],subtype_name:'автобус'}],waiting_duration:300,alternatives:[{geometry:'private'}]},{type:'walkway',waypoint:{comment:'пешком 500 м'}}]}]);
 assert.equal(result.movements[0].name,'Аэропорт'); assert.equal(result.movements[0].routes[0],'автобус 107'); assert.equal(result.movements[1].comment,'пешком 500 м'); assert.equal(JSON.stringify(result).includes('geometry'),false);
 assert.equal(normalizeRoute([]),null);
});

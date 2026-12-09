const {test}=require('node:test');const assert=require('node:assert/strict');
const {flightDates,selectReturnFlights}=require('../lib/return-flight');
test('search dates follow airport local day across midnight',()=>{
 const arrival=Date.parse('2026-12-25T23:10:00+10:00')/1000;
 assert.deepEqual(flightDates(arrival),['2026-12-26','2026-12-27']);
});
test('only flights from VVO departing at least two hours after airport arrival survive',()=>{
 const arrival=Date.parse('2026-12-25T20:08:00+10:00')/1000;
 const offer=(departure,from='Владивосток — Кневичи (VVO)')=>({departure_at:departure,arrival_at:'2026-12-26T05:00:00+03:00',legs:[{from,to:'Москва — Шереметьево (SVO)',segments:[{voyage_no:'SU-1'}]}],price:{amount:12000,currency:'RUB'},search_results_url:'https://avia.tutu.ru/example'});
 const result=selectReturnFlights([offer('2026-12-25T22:07:00+10:00'),offer('2026-12-25T22:08:00+10:00'),offer('2026-12-26T00:01:00+10:00','другой аэропорт'),offer('bad')],arrival);
 assert.equal(result.length,1);assert.equal(result[0].departure,'2026-12-25T22:08:00+10:00');assert.equal(result[0].flight_numbers[0],'SU-1'); assert.equal(result[0].flight_legs[0].number,'SU-1');
});

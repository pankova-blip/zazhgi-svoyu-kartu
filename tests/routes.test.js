const {test} = require('node:test');
const assert = require('node:assert/strict');
const {validate, normalize, connectTrains, connectBuses} = require('../api/route.js');
test('rejects unknown destinations and malformed dates', () => {
  assert.throws(() => validate({origin:'Москва', place:'other', date:'2026-12-24'}));
  assert.throws(() => validate({origin:'Москва', place:'toString', date:'2026-12-24'}));
  assert.throws(() => validate({origin:'Москва', place:'__proto__', date:'2026-12-24'}));
  assert.throws(() => validate({origin:'Москва', place:'kiv', date:'wrong'}));
});
test('matches a bus only after arrival and required transfer time', () => {
  const first={transport:'railway',arrival:'2026-12-25T10:00:00+03:00'};
  const buses=[{departure_at:'2026-12-25T11:00:00+03:00',arrival_at:'2026-12-25T12:10:00+03:00',legs:[{from:'Автовокзал',to:'ост. Сопоха'}],price:{amount:480,currency:'RUB'},search_results_url:'https://bus.tutu.ru/example'}, {departure_at:'2026-12-25T12:15:00+03:00',arrival_at:'2026-12-25T13:20:00+03:00',legs:[{from:'Автовокзал',to:'ост. Сопоха'}],search_results_url:'https://bus.tutu.ru/example'}];
  const matched=connectBuses(first,buses);
  assert.equal(matched.length,1); assert.equal(matched[0].departure,buses[1].departure_at);
  assert.equal(matched[0].buffer_minutes,135); assert.equal(matched[0].transport,'bus');
});
test('returns only sourced offer details and preserves partial outages', () => {
  const result = normalize({variants:[{transport:'railway',price:{amount:1914.62,currency:'RUB'},departure_at:'2026-12-24T20:10:00+03:00',arrival_at:'2026-12-25T10:02:00+03:00',legs:[{from:'Москва',to:'Петрозаводск'}],search_results_url:'https://www.tutu.ru/example'}],meta:{from:{name:'Москва'},to:{name:'Петрозаводск'},unavailable:[{mode:'avia',reason:'upstream'}]}});
  assert.equal(result.offers[0].price.amount,1914.62);
  assert.equal(result.offers[0].url,'https://www.tutu.ru/example?utm_source=zazhgi-kartu&utm_medium=mcp');
  assert.equal(result.unavailable.length,1);
});
test('does not present a fallback city when the origin is unresolved', () => {
  assert.throws(() => normalize({variants:[{search_results_url:'https://tutu.ru/'}],meta:{geo:{origin:{kind:'unresolved'}}}}), /уточни город/i);
});
test('connects only later trains with a conservative transfer window', () => {
  const first={transport:'railway',arrival:'2026-12-25T10:00:00+03:00'};
  const trains=[{departure_at:'2026-12-25T11:30:00+03:00',arrival_at:'2026-12-25T13:00:00+03:00',legs:[{from:'Финляндский вокзал',to:'Ладожское Озеро'}],search_results_url:'https://tutu.ru/rasp'}, {departure_at:'2026-12-25T12:15:00+03:00',arrival_at:'2026-12-25T13:35:00+03:00',legs:[{from:'Финляндский вокзал',to:'Ладожское Озеро'}],search_results_url:'https://tutu.ru/rasp'}];
  const connected=connectTrains(first,trains);
  assert.equal(connected.length,1);
  assert.equal(connected[0].departure,trains[1].departure_at);
  assert.equal(connected[0].buffer_minutes,135);
  assert.deepEqual(connectTrains({...first,arrival:null},trains),[]);
});

test('rejects a resolved origin that does not match the requested city', () => {
  assert.throws(() => normalize({meta:{from:{name:'Новый Уренгой'},to:{name:'Владивосток'}},variants:[]}, {origin:'Москва, Московская область',destination:'Владивосток'}), /город отправления/i);
});
test('accepts a matching origin with a region qualifier', () => {
  const result=normalize({meta:{from:{name:'Москва'},to:{name:'Владивосток'}},variants:[]}, {origin:'Москва, Московская область',destination:'Владивосток'});
  assert.equal(result.from.name,'Москва');
});

test('retries an ambiguous response and only returns the matching cities', async () => {
  const {searchVerified}=require('../api/route');
  let calls=0;
  const search=async()=> ++calls===1 ? {meta:{geo:{origin:{kind:'unresolved'}}},variants:[]} : {meta:{from:{name:'Москва'},to:{name:'Владивосток'}},variants:[]};
  const result=await searchVerified(search,{origin:'Москва',destination:'Владивосток'});
  assert.equal(result.from.name,'Москва');
  assert.equal(calls,2);
});
test('never accepts a different city even after retry', async () => {
  const {searchVerified}=require('../api/route'); let calls=0;
  await assert.rejects(searchVerified(async()=>{calls++;return {meta:{from:{name:'Новый Уренгой'},to:{name:'Владивосток'}},variants:[]}}, {origin:'Москва',destination:'Владивосток'}), /город отправления/i);
  assert.equal(calls,2);
});

test('retries once after a temporary search timeout', async () => {
  const {searchVerified}=require('../api/route'); let calls=0;
  const result=await searchVerified(async()=>{if(++calls===1)throw new Error('upstream');return {meta:{from:{name:'Москва'},to:{name:'Владивосток'}},variants:[]}}, {origin:'Москва',destination:'Владивосток'});
  assert.equal(result.from.name,'Москва'); assert.equal(calls,2);
});

test('maps Irbenskiy lighthouse to Kaliningrad for trip search', () => {
  const args=validate({origin:'Москва',place:'irb',date:'2026-12-24'});
  assert.equal(args.destination,'Калининград');
  assert.equal(args.origin,'Москва');
});

test('maps Blue Lakes and Upper Bor to their gateway cities', () => {
  assert.equal(validate({origin:'Москва',place:'blu',date:'2026-12-24'}).destination,'Казань');
  assert.equal(validate({origin:'Москва',place:'bor',date:'2026-12-24'}).destination,'Тюмень');
});

test('maps Altai, Kamchatka and Baikal places to verified gateway cities', () => {
  const expected={kor:'Горно-Алтайск',tel:'Горно-Алтайск',par:'Петропавловск-Камчатский',nal:'Петропавловск-Камчатский',bai:'Улан-Удэ'};
  for(const [place,destination] of Object.entries(expected)) assert.equal(validate({origin:'Москва',place,date:'2026-12-24'}).destination,destination);
});

test('preserves sourced flight segments and separate-ticket warning for outbound offers', () => {
  const result=normalize({variants:[{transport:'avia',is_multi_pnr:true,segments_count:2,search_results_url:'https://avia.tutu.ru/example',legs:[{from:'Москва',to:'Владивосток',segments:[{voyage_no:'U6-261',from:'Москва',to:'Екатеринбург',departure_at:'2026-12-24T10:00:00+03:00',arrival_at:'2026-12-24T14:30:00+05:00'},{voyage_no:'U6-571',from:'Екатеринбург',to:'Владивосток',departure_at:'2026-12-24T19:10:00+05:00',arrival_at:'2026-12-25T07:15:00+10:00'}]}]}],meta:{}});
  assert.equal(result.offers[0].self_transfer,true);
  assert.deepEqual(result.offers[0].flight_legs.map(x=>[x.number,x.from,x.to]),[['U6-261','Москва','Екатеринбург'],['U6-571','Екатеринбург','Владивосток']]);
  assert.equal(result.offers[0].flight_legs[1].departure,'2026-12-24T19:10:00+05:00');
});

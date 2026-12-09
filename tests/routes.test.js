const {test} = require('node:test');
const assert = require('node:assert/strict');
const {validate, normalize, connectTrains, connectBuses} = require('../api/route.js');
test('rejects unknown destinations and malformed dates', () => {
  assert.throws(() => validate({origin:'Москва', place:'other', date:'2026-12-24'}));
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

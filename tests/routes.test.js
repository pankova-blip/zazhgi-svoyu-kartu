const {test} = require('node:test');
const assert = require('node:assert/strict');
const {validate, normalize, connectTrains} = require('../api/route.js');
test('rejects unknown destinations and malformed dates', () => {
  assert.throws(() => validate({origin:'Москва', place:'other', date:'2026-12-24'}));
  assert.throws(() => validate({origin:'Москва', place:'kiv', date:'wrong'}));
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

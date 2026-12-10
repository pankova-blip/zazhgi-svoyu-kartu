const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

// Exercise the real planner with a deferred response, as happens on a slow connection.
test('changing the origin while a search is pending discards its response', async () => {
  const listeners = new Map();
  const node = () => ({children: [], listeners: {}, append(...x) { this.children.push(...x); }, replaceChildren(...x) { this.children = x; }, setAttribute() {}, addEventListener(type, cb) { this.listeners[type] = cb; }, focus() {}});
  const origin = node(), place = node(), date = node(), button = node(), output = node(), form = node(), box = node();
  origin.value = 'Москва'; origin.name = 'origin'; place.value = 'kiv'; date.value = '2026-12-24';
  form.elements = {origin, place, date}; form.querySelector = () => button;
  box.querySelector = s => s === 'form' ? form : output; box.scrollIntoView = () => {};
  const document = {head: {appendChild() {}}, createElement: tag => tag === 'section' ? box : node(), querySelector: () => ({after() {}}), addEventListener(type, cb) { listeners.set(type, cb); }};
  let resolveResponse;
  const fetch = () => new Promise(resolve => { resolveResponse = resolve; });
  vm.runInNewContext(fs.readFileSync('route-planner.js', 'utf8'), {document, fetch, AbortController, Date, Intl, Object, String, Number, Math, matchMedia: () => ({matches: true})});
  const search = form.listeners.submit({preventDefault() {}});
  origin.value = 'Казань';
  if (form.listeners.input) form.listeners.input({target: origin});
  resolveResponse({ok: true, json: async () => ({from: {name: 'Москва'}, to: {name: 'Петрозаводск'}, offers: []})});
  await search;
  assert.equal(output.children.length, 0, 'old Moscow results must not remain after the origin changes');
});

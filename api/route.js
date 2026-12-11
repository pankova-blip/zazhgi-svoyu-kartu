const places = {tok:'Владивосток', irb:'Калининград', blu:'Казань', bor:'Тюмень', osi:'Санкт-Петербург', kiv:'Петрозаводск', kor:'Горно-Алтайск', tel:'Горно-Алтайск', par:'Петропавловск-Камчатский', nal:'Петропавловск-Камчатский', bai:'Улан-Удэ'};
function validate(body) {
  if (!body || typeof body.origin !== 'string' || body.origin.trim().length < 2 || body.origin.length > 80 || !Object.hasOwn(places,body.place) || !/^\d{4}-\d{2}-\d{2}$/.test(body.date || '')) throw new Error('Проверь город отправления, место и дату.');
  const parsed = new Date(body.date + 'T00:00:00Z');
  if (Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0,10) !== body.date) throw new Error('Проверь дату поездки.');
  const today = new Date().toLocaleDateString('en-CA', {timeZone:'Europe/Moscow'});
  if (body.date < today) throw new Error('Выбери сегодняшнюю или будущую дату.');
  return {origin:body.origin.trim(), destination:places[body.place], departure_date:body.date, adults:1, page_size:6};
}
function tagged(raw) {
  try { const u=new URL(raw); if (u.protocol!=='https:' || !(u.hostname==='tutu.ru'||u.hostname.endsWith('.tutu.ru'))) return null; const tags=[]; if(!u.searchParams.has('utm_source'))tags.push('utm_source=zazhgi-kartu'); if(!u.searchParams.has('utm_medium'))tags.push('utm_medium=mcp'); const [base,...fragment]=raw.split('#'); return base+(tags.length?(base.includes('?')?'&':'?')+tags.join('&'):'')+(fragment.length?'#'+fragment.join('#'):''); } catch { return null; }
}
function normalize(data, requested) {
  if (data.meta?.geo?.origin || data.meta?.geo?.destination) throw new Error('Уточни город и регион: Туту не смог однозначно определить направление.');
  const city = value => String(value || '').split(',')[0].trim().toLocaleLowerCase('ru-RU').replaceAll('ё','е').replace(/\s+/g,' ');
  if (requested && (!city(data.meta?.from?.name) || city(data.meta.from.name) !== city(requested.origin))) throw new Error('Уточни город отправления: найденный город не совпал с запросом.');
  if (requested && city(data.meta?.to?.name) !== city(requested.destination)) throw new Error('Уточни город назначения: найденный город не совпал с запросом.');
  return {from:data.meta?.from, to:data.meta?.to, unavailable:data.meta?.unavailable || [], geo:data.meta?.geo, offers:(data.variants || []).map(v=>({transport:v.transport, price:v.price, departure:v.departure_at, arrival:v.arrival_at, from:v.legs?.[0]?.from, to:v.legs?.[0]?.to, url:tagged(v.search_results_url), segments:v.segments_count, self_transfer:v.is_multi_pnr===true, flight_legs:v.transport==='avia'?(v.legs?.[0]?.segments||[]).map(s=>({number:s.voyage_no,from:s.from,to:s.to,departure:s.departure_at,arrival:s.arrival_at})):[]})).filter(v=>v.url)};
}
async function searchVerified(search,args) {
  for (let attempt=0; attempt<2; attempt++) {
    try { return normalize(await search('search_multitransport',args),args); }
    catch(e) { if (attempt===1) throw e; }
  }
}
function connectLocal(first,trains,mode) {
  const arrival=Date.parse(first.arrival || '');
  if (!Number.isFinite(arrival)) return [];
  const minimum=first.transport==='avia'?180:120;
  return trains.map(t=>{const departure=Date.parse(t.departure_at || '');return {transport:mode,departure:t.departure_at,arrival:t.arrival_at,from:t.legs?.[0]?.from,to:t.legs?.[0]?.to,price:t.price,url:tagged(t.search_results_url || t.checkout_url),buffer_minutes:(departure-arrival)/60000,minimum};}).filter(t=>t.url && t.from && t.to && (mode!=='bus'||/сопоха/i.test(t.to)) && Number.isFinite(t.buffer_minutes) && t.buffer_minutes>=minimum && t.buffer_minutes<=24*60).sort((a,b)=>a.buffer_minutes-b.buffer_minutes).slice(0,2);
}
const connectTrains=(first,trains)=>connectLocal(first,trains,'etrain');
const connectBuses=(first,buses)=>connectLocal(first,buses,'bus');
async function mcp(name,args) {
  const response=await fetch('https://mcp.tutu.ru/mcp',{method:'POST',headers:{'content-type':'application/json','accept':'application/json, text/event-stream'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}}),signal:AbortSignal.timeout(20000)});
  if(!response.ok) throw new Error('upstream');
  const rpc=await response.json();
  if(rpc.error || rpc.result?.isError) throw new Error('upstream');
  return JSON.parse(rpc.result.content.find(x=>x.type==='text').text);
}
async function handler(req,res) {
  if (req.method!=='POST') return res.status(405).json({error:'Используй поиск через форму.'});
  let args; try { args=validate(req.body); } catch(e) { return res.status(400).json({error:e.message}); }
  try {
    const result=await searchVerified(mcp,args);
    if(['osi','kiv'].includes(req.body.place) && result.offers.length){
      const isTrain=req.body.place==='osi';
      const dates=[...new Set(result.offers.flatMap(o=>{const ms=Date.parse(o.arrival||'');if(!Number.isFinite(ms))return [];return [0,1].map(d=>new Date(ms+d*86400000).toLocaleDateString('en-CA',{timeZone:'Europe/Moscow'}));}))];
      const pages=await Promise.allSettled(dates.map(date=>mcp(isTrain?'search_etrain':'search_bus',{origin:isTrain?'Санкт-Петербург':'Петрозаводск',destination:isTrain?'Ладожское Озеро':'Сопоха, Республика Карелия',departure_date:date,sort:'departure_asc',page_size:30})));
      const valid=p=>p.status==='fulfilled' && (isTrain?(p.value?.meta?.from?.name==='Санкт-Петербург' && p.value?.meta?.to?.name?.includes('Ладожское Озеро')):(p.value?.meta?.from?.name==='Петрозаводск' && /сопоха/i.test(p.value?.meta?.to?.name||'') && /карели/i.test(p.value?.meta?.to?.region||'')));
      const failed=pages.some(p=>!valid(p) || p.value?.meta?.has_more);
      const local=pages.flatMap(p=>valid(p) ? p.value.offers || [] : []);
      result.offers.forEach(o=>{o.connections=isTrain?connectTrains(o,local):connectBuses(o,local);o.connections_kind=isTrain?'etrain':'bus';o.connections_incomplete=failed;});
    }
    return res.status(200).json(result);
  } catch(e) { if(e.message.startsWith('Уточни город')) return res.status(400).json({error:e.message}); return res.status(502).json({error:'Не удалось получить данные Туту. Попробуй ещё раз.'}); }
}
module.exports=handler; module.exports.validate=validate; module.exports.normalize=normalize; module.exports.connectTrains=connectTrains; module.exports.connectBuses=connectBuses;

module.exports.searchVerified=searchVerified;

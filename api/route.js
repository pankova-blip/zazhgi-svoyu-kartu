const places = {tok:'Владивосток', osi:'Санкт-Петербург', kiv:'Петрозаводск'};
function validate(body) {
  if (!body || typeof body.origin !== 'string' || body.origin.trim().length < 2 || body.origin.length > 80 || !places[body.place] || !/^\d{4}-\d{2}-\d{2}$/.test(body.date || '')) throw new Error('Проверь город отправления, место и дату.');
  const parsed = new Date(body.date + 'T00:00:00Z');
  if (Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0,10) !== body.date) throw new Error('Проверь дату поездки.');
  const today = new Date().toLocaleDateString('en-CA', {timeZone:'Europe/Moscow'});
  if (body.date < today) throw new Error('Выбери сегодняшнюю или будущую дату.');
  return {origin:body.origin.trim(), destination:places[body.place], departure_date:body.date, adults:1, page_size:6};
}
function tagged(raw) {
  try { const u=new URL(raw); if (u.protocol!=='https:' || !(u.hostname==='tutu.ru'||u.hostname.endsWith('.tutu.ru'))) return null; const tags=[]; if(!u.searchParams.has('utm_source'))tags.push('utm_source=zazhgi-kartu'); if(!u.searchParams.has('utm_medium'))tags.push('utm_medium=mcp'); const [base,...fragment]=raw.split('#'); return base+(tags.length?(base.includes('?')?'&':'?')+tags.join('&'):'')+(fragment.length?'#'+fragment.join('#'):''); } catch { return null; }
}
function normalize(data) {
  if (data.meta?.geo?.origin || data.meta?.geo?.destination) throw new Error('Уточни город и регион: Туту не смог однозначно определить направление.');
  return {from:data.meta?.from, to:data.meta?.to, unavailable:data.meta?.unavailable || [], geo:data.meta?.geo, offers:(data.variants || []).map(v=>({transport:v.transport, price:v.price, departure:v.departure_at, arrival:v.arrival_at, from:v.legs?.[0]?.from, to:v.legs?.[0]?.to, url:tagged(v.search_results_url), segments:v.segments_count})).filter(v=>v.url)};
}
async function handler(req,res) {
  if (req.method!=='POST') return res.status(405).json({error:'Используй поиск через форму.'});
  let args; try { args=validate(req.body); } catch(e) { return res.status(400).json({error:e.message}); }
  try {
    const response=await fetch('https://mcp.tutu.ru/mcp',{method:'POST',headers:{'content-type':'application/json','accept':'application/json, text/event-stream'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'search_multitransport',arguments:args}}),signal:AbortSignal.timeout(25000)});
    if(!response.ok) throw new Error('upstream');
    const rpc=await response.json();
    if(rpc.error || rpc.result?.isError) throw new Error('upstream');
    const data=JSON.parse(rpc.result.content.find(x=>x.type==='text').text);
    return res.status(200).json(normalize(data));
  } catch(e) { if(e.message.startsWith('Уточни город')) return res.status(400).json({error:e.message}); return res.status(502).json({error:'Не удалось получить данные Туту. Попробуй ещё раз.'}); }
}
module.exports=handler; module.exports.validate=validate; module.exports.normalize=normalize;

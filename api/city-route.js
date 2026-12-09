const AIRPORT={lat:43.378574,lon:132.14075};
// Точка у начала Токаревской кошки; путь по косе зависит от воды и погоды.
const COAST={lat:43.078664,lon:131.841401};
function buildRequest(input){
  if(input?.transport!=='avia'||typeof input.to!=='string'||!/\bVVO\b/i.test(input.to)) throw new Error('Городской маршрут доступен только от аэропорта Кневичи.');
  const arrival=Date.parse(input.arrival||'');
  if(!Number.isFinite(arrival)||!/([+-]\d\d:\d\d|Z)$/.test(input.arrival)) throw new Error('Не удалось определить время прибытия.');
  return {source:{point:AIRPORT},target:{point:COAST},transport:['pedestrian','bus','suburban_train','trolleybus','tram','shuttle_bus'],start_time:Math.floor(arrival/1000)+3600,enable_schedule:true,locale:'ru',max_result_count:1};
}
function normalizeRoute(routes){
  const r=Array.isArray(routes)?routes[0]:null;
  if(!r||!Array.isArray(r.movements)||!Number.isFinite(r.total_duration))return null;
  return {duration:r.total_duration,movements:r.movements.map(m=>({type:m.type,name:m.waypoint?.name||'',comment:m.waypoint?.comment||'',routes:(m.routes||[]).map(x=>[x.subtype_name,(x.names||[]).join(' / ')].filter(Boolean).join(' ')),waiting:Number.isFinite(m.waiting_duration)?m.waiting_duration:null,distance:Number.isFinite(m.distance)?m.distance:null}))};
}
async function handler(req,res){
  if(req.method!=='POST')return res.status(405).json({error:'Используй поиск через форму.'});
  let payload;try{payload=buildRequest(req.body)}catch(e){return res.status(400).json({error:e.message})}
  if(!process.env.TWO_GIS_API_KEY)return res.status(503).json({error:'Городской маршрут временно недоступен.'});
  try{
    const response=await fetch('https://routing.api.2gis.com/public_transport/2.0?key='+encodeURIComponent(process.env.TWO_GIS_API_KEY),{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(15000)});
    if(response.status===204)return res.status(200).json({route:null});
    if(!response.ok)throw new Error('routing unavailable');
    const route=normalizeRoute(await response.json());
    return res.status(200).json({route,start_time:payload.start_time,buffer_minutes:60});
  }catch{return res.status(503).json({error:'2ГИС не вернул маршрут. Попробуй позже.'})}
}
module.exports=handler;module.exports.buildRequest=buildRequest;module.exports.normalizeRoute=normalizeRoute;

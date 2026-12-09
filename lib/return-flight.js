const BUFFER_SECONDS=2*60*60;
function flightDates(airportArrival){
 if(!Number.isFinite(airportArrival))throw new Error('Время прибытия не определено.');
 const earliest=airportArrival+BUFFER_SECONDS;
 return [0,1].map(day=>new Date((earliest+10*3600+day*86400)*1000).toISOString().slice(0,10));
}
function validUrl(raw){try{const u=new URL(raw);return u.protocol==='https:'&&(u.hostname==='tutu.ru'||u.hostname.endsWith('.tutu.ru'))?raw:null}catch{return null}}
function selectReturnFlights(offers,airportArrival){
 const min=(airportArrival+BUFFER_SECONDS)*1000;
 return offers.map(o=>({departure:o.departure_at,arrival:o.arrival_at,from:o.legs?.[0]?.from,to:o.legs?.[0]?.to,price:o.price,url:validUrl(o.search_results_url),flight_numbers:(o.legs?.[0]?.segments||[]).map(s=>s.voyage_no).filter(Boolean),flight_legs:(o.legs?.[0]?.segments||[]).map(s=>({number:s.voyage_no,from:s.from,to:s.to,departure:s.departure_at,arrival:s.arrival_at})),segments:o.segments_count,self_transfer:!!o.is_multi_pnr}))
  .filter(o=>o.url&&/\bVVO\b/i.test(o.from||'')&&/([+-]\d\d:\d\d|Z)$/.test(o.departure||'')&&Date.parse(o.departure)>=min)
  .sort((a,b)=>Date.parse(a.departure)-Date.parse(b.departure)).slice(0,4);
}
async function searchReturnFlights(destination,airportArrival){
 const dates=flightDates(airportArrival);
 const pages=await Promise.allSettled(dates.map(async departure_date=>{
  const response=await fetch('https://mcp.tutu.ru/mcp',{method:'POST',headers:{'content-type':'application/json',accept:'application/json, text/event-stream'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'search_avia',arguments:{origin:'VVO',destination,departure_date,adults:1,sort:'departure_asc',page_size:30}}}),signal:AbortSignal.timeout(20000)});
  if(!response.ok)throw new Error('tutu');const rpc=await response.json();if(rpc.error||rpc.result?.isError)throw new Error('tutu');const data=JSON.parse(rpc.result.content.find(c=>c.type==='text').text);if(data.meta?.from?.iata!=='VVO')throw new Error('airport');return data;
 }));
 const successes=pages.filter(p=>p.status==='fulfilled').map(p=>p.value);
 return {offers:selectReturnFlights(successes.flatMap(p=>p.offers||[]),airportArrival),dates,partial:successes.length<pages.length||successes.some(p=>p.meta?.has_more),unavailable:successes.length===0,destination:successes[0]?.meta?.to};
}
module.exports={flightDates,selectReturnFlights,searchReturnFlights,BUFFER_SECONDS};

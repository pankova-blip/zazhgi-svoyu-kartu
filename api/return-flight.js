const {searchReturnFlights}=require('../lib/return-flight');
async function handler(req,res){
 if(req.method!=='POST')return res.status(405).json({error:'Используй поиск через форму.'});
 const {destination,airport_arrival}=req.body||{};
 if(typeof destination!=='string'||destination.trim().length<2||destination.length>120||!Number.isFinite(airport_arrival)||airport_arrival<Date.now()/1000-86400||airport_arrival>Date.now()/1000+366*86400)return res.status(400).json({error:'Проверь город и время прибытия в аэропорт.'});
 try{return res.status(200).json(await searchReturnFlights(destination.trim(),airport_arrival))}catch{return res.status(503).json({error:'Не удалось получить обратные рейсы Туту. Попробуй позже.'})}
}
module.exports=handler;

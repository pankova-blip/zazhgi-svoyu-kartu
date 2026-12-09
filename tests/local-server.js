const http=require('node:http'), fs=require('node:fs'), path=require('node:path');
const handlers={'/api/route':require('../api/route'),'/api/city-route':require('../api/city-route'),'/api/return-flight':require('../api/return-flight')};
http.createServer((req,res)=>{
 if(handlers[req.url] && req.method==='POST') {let body='';req.on('data',x=>body+=x);req.on('end',()=>{try{req.body=JSON.parse(body)}catch{req.body={}}res.status=n=>{res.statusCode=n;return res};res.json=x=>{res.setHeader('content-type','application/json');res.end(JSON.stringify(x))};handlers[req.url](req,res)});return;}
 const name=decodeURIComponent(req.url.split('?')[0]);const file=path.resolve(__dirname,'..','.'+(name==='/'?'/index.html':name));if(!file.startsWith(path.resolve(__dirname,'..')+path.sep)){res.writeHead(403).end();return}fs.readFile(file,(err,data)=>{if(err){res.writeHead(404).end();return}const ext=path.extname(file);res.setHeader('content-type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'})[ext]||'application/octet-stream');res.end(data)});
}).listen(8770,'127.0.0.1');

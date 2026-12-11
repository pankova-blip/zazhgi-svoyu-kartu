const {test}=require('node:test');const assert=require('node:assert/strict');
const backup=require('../memory-backup');
test('backup round trip preserves marks, wishes, captions and photo data',async()=>{
 const ids=['tok','par'];const photo=new Blob([Uint8Array.from([1,2,3,4])],{type:'image/png'});
 const raw=await backup.encode({visited:{tok:true},wished:{par:true},captions:{tok:'Море'},photos:[{id:'tok',file:photo}]},ids);
 const value=backup.decode(raw,ids);
 assert.deepEqual(value.visited,{tok:true});assert.deepEqual(value.wished,{par:true});assert.deepEqual(value.captions,{tok:'Море'});
 assert.equal(value.photos[0].file.type,'image/png');assert.deepEqual([...new Uint8Array(await value.photos[0].file.arrayBuffer())],[1,2,3,4]);
});
test('merge keeps existing captions and photos, and visited wins over wishes',()=>{
 const result=backup.merge({visited:{tok:true},wished:{},captions:{tok:'Моя подпись'},photos:[{id:'tok',file:new Blob(['existing'])}]},{visited:{par:true},wished:{tok:true},captions:{tok:'Другая',par:'Камчатка'},photos:[{id:'tok',file:new Blob(['incoming'])},{id:'par',file:new Blob(['new'])}]});
 assert.deepEqual(result.visited,{tok:true,par:true});assert.deepEqual(result.wished,{});assert.equal(result.captions.tok,'Моя подпись');assert.equal(result.captions.par,'Камчатка');assert.deepEqual(result.newPhotos.map(p=>p.id),['par']);
});
test('rejects invalid files and unknown places before import',()=>{
 assert.throws(()=>backup.decode('{broken',['tok']),/файл/i);
 assert.throws(()=>backup.decode(JSON.stringify({format:'zazhgi-backup',version:1,visited:['unknown'],wished:[],captions:{},photos:[]}),['tok']),/мест/i);
 assert.throws(()=>backup.decode(JSON.stringify({format:'zazhgi-backup',version:1,visited:[],wished:[],captions:{},photos:[{id:'tok',type:'text/html',data:'PHNjcmlwdD4='}]}),['tok']),/фото/i);
});

test('rejects malformed base64 without accepting an incomplete photo',()=>{
 const base={format:'zazhgi-backup',version:1,visited:[],wished:[],captions:{},photos:[{id:'tok',type:'image/png',data:'AA=A'}]};
 assert.throws(()=>backup.decode(JSON.stringify(base),['tok']),/фото/i);
});

/* Portable, user-initiated local backup. No network calls. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.MemoryBackup=factory()})(typeof window==='undefined'?globalThis:window,function(){
 const MAX_PHOTO=20*1024*1024,MAX_TOTAL=50*1024*1024,MAX_FILE=70*1024*1024;
 const types=new Set(['image/jpeg','image/png','image/webp','image/gif','image/avif']);
 const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 function allowed(id,ids){return typeof id==='string'&&ids.includes(id)}
 function base64(bytes){let text='';for(let i=0;i<bytes.length;i+=0x6000)text+=String.fromCharCode(...bytes.subarray(i,i+0x6000));return btoa(text)}
 function bytesFromBase64(text){if(typeof text!=='string'||text.length%4!==0||/[^A-Za-z0-9+/=]/.test(text)||/=/.test(text.slice(0,-2))||!/^[^=]*(?:={0,2})$/.test(text))throw new Error('Файл содержит повреждённое фото.');try{const raw=atob(text),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);return bytes}catch{throw new Error('Файл содержит повреждённое фото.')}}
 async function encode(state,ids){
  const photos=[];let total=0;
  for(const entry of state.photos||[]){if(!allowed(entry.id,ids)||!entry.file)throw new Error('Не удалось подготовить фото для копии.');const type=entry.file.type;if(!types.has(type))throw new Error('Формат одного из фото не поддерживается для переноса.');if(entry.file.size>MAX_PHOTO||(total+=entry.file.size)>MAX_TOTAL)throw new Error('Фото слишком большие для одной копии.');photos.push({id:entry.id,type,data:base64(new Uint8Array(await entry.file.arrayBuffer()))})}
  const captions={};for(const id of ids)if(typeof state.captions?.[id]==='string'&&state.captions[id])captions[id]=state.captions[id].slice(0,60);
  return JSON.stringify({format:'zazhgi-backup',version:1,created_at:new Date().toISOString(),visited:ids.filter(id=>state.visited?.[id]===true),wished:ids.filter(id=>state.wished?.[id]===true&&!state.visited?.[id]),captions,photos});
 }
 function decode(raw,ids){
  if(typeof raw!=='string'||raw.length>MAX_FILE)throw new Error('Файл копии слишком большой.');let data;try{data=JSON.parse(raw)}catch{throw new Error('Не удалось прочитать файл копии.')}
  if(!object(data)||data.format!=='zazhgi-backup'||data.version!==1||!Array.isArray(data.visited)||!Array.isArray(data.wished)||!object(data.captions)||!Array.isArray(data.photos))throw new Error('Это не поддерживаемый файл копии.');
  if([...data.visited,...data.wished,...Object.keys(data.captions),...data.photos.map(x=>x?.id)].some(id=>!allowed(id,ids)))throw new Error('В файле есть неизвестные места.');
  if(data.visited.length>ids.length||data.wished.length>ids.length||data.photos.length>ids.length||Object.keys(data.captions).length>ids.length)throw new Error('В файле слишком много записей.');
  const visited={},wished={},captions={},photos=[],seen=new Set();let total=0;
  for(const id of data.visited)visited[id]=true;for(const id of data.wished)if(!visited[id])wished[id]=true;
  for(const [id,value] of Object.entries(data.captions)){if(typeof value!=='string'||value.length>60)throw new Error('В файле есть некорректная подпись.');captions[id]=value}
  for(const p of data.photos){if(!object(p)||!types.has(p.type)||seen.has(p.id))throw new Error('В файле есть некорректное фото.');seen.add(p.id);if(typeof p.data!=='string'||p.data.length>Math.ceil(MAX_PHOTO/3)*4)throw new Error('Фото в файле слишком большое.');const bytes=bytesFromBase64(p.data);if(bytes.length>MAX_PHOTO||(total+=bytes.length)>MAX_TOTAL)throw new Error('Фото в файле слишком большие.');photos.push({id:p.id,file:new Blob([bytes],{type:p.type})})}
  return {visited,wished,captions,photos};
 }
 function merge(existing,incoming){const visited={...existing.visited,...incoming.visited},wished={...existing.wished,...incoming.wished},captions={...incoming.captions,...existing.captions};for(const id of Object.keys(visited))if(visited[id])delete wished[id];const current=new Set((existing.photos||[]).map(p=>p.id));return {visited,wished,captions,newPhotos:(incoming.photos||[]).filter(p=>!current.has(p.id))}}
 return {encode,decode,merge,MAX_FILE};
});

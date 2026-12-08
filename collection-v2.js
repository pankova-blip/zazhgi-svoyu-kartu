// Demo: Natural Earth is a simplified overview, not a navigation map.
const count = document.getElementById('progressText');
count.textContent = '0 из 3 маяков';
document.querySelector('.map-details p').textContent = 'Выбери точку на карте и узнай историю маяка. В демо можно зажечь первый огонёк — у Токаревского маяка.';
const sampleNote = document.querySelector('.footer');
sampleNote.textContent = 'Демонстрационная концепция · Туту · Три маяка — предварительная подборка';
const css = document.createElement('style');
css.textContent = `.map-visual svg{width:94%;max-width:620px;opacity:1}.map-visual .pin{display:none}.earth-pin{cursor:pointer;stroke:#e9e9ff;stroke-width:2;fill:#9dacc1}.earth-pin:focus{outline:none;stroke:#ffd882;stroke-width:4}.is-lit .earth-pin.main{fill:#ffd378;filter:drop-shadow(0 0 9px #ffbd52)}.is-lit .progress-line span{width:33.333%}.extra-places{max-width:1360px;margin:0 auto;padding:0 6% 80px}.extra-places h2{margin-bottom:28px}.place-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.place-list article{background:#fff;border-radius:20px;padding:26px}.place-list h3{margin:12px 0;font-size:23px}.place-list p{color:#625e73;line-height:1.55}.place-list a{color:#5d4bd0;font-weight:650}.place-list small{display:block;color:#777387;margin-top:18px;line-height:1.4}.map-note{max-width:65%}@media(max-width:750px){.place-list{grid-template-columns:1fr}.extra-places{padding:0 20px 60px}.map-note{max-width:55%}}`;
document.head.appendChild(css);
const next = document.createElement('section');
next.className = 'extra-places'; next.id = 'more-places';
next.innerHTML = `<div class="eyebrow">Коллекция продолжается</div><h2>Следующий огонь — где?</h2><div class="place-list"><article><span class="chip">КАЛИНИНГРАД · МУЗЕЙ</span><h3>Плавучий маяк «Ирбенский»</h3><p>Маяк, который когда-то выходил в море. Сегодня его историю хранит Музей Мирового океана.</p><a href="https://world-ocean.ru/irbenskij" target="_blank" rel="noopener">Узнать историю ↗</a><small>Перед поездкой проверь часы работы и условия посещения на сайте музея.</small></article><article><span class="chip">ЛЕНИНГРАДСКАЯ ОБЛАСТЬ · ЛАДОГА</span><h3>Осиновецкий маяк</h3><p>Маяк у Ладожского озера и место рядом с Дорогой жизни.</p><a href="https://areal-travel-spb.ru/putevoditel/leningradskaya-oblast/osinovetskij-mayak-kak-posetit/" target="_blank" rel="noopener">Узнать о месте ↗</a><small>Территория маяка закрыта. Точку обзора и зимний подход нужно уточнить перед поездкой.</small></article></div>`;
document.getElementById('memory').before(next);
const label = document.querySelector('.map-note');
label.innerHTML = 'Обзорная карта · <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener" style="color:#d7deee">Natural Earth ↗</a>';
Promise.resolve().then(()=>{
 if(!window.russiaGeometry)throw Error('missing geometry');
 const svg=document.querySelector('.map-visual svg');svg.setAttribute('viewBox','0 0 600 245');svg.removeAttribute('aria-hidden');svg.setAttribute('role','group');svg.setAttribute('aria-label','Обзорная карта с тремя маяками');
 const x=lon=>(lon<0?lon+360:lon)-19; const xp=lon=>x(lon)*3.46; const yp=lat=>(83-lat)*5.05;
 const path=window.russiaGeometry.coordinates.flatMap(poly=>poly.map(ring=>ring.map((point,i)=>`${i?'L':'M'}${xp(point[0]).toFixed(1)},${yp(point[1]).toFixed(1)}`).join(' ')+' Z')).join(' ');
 svg.innerHTML=`<path d="${path}" fill="#748aa4" stroke="#c2d0df" stroke-width="1" stroke-linejoin="round"/>`;
 const points=[{lon:131.842,lat:43.073,name:'Токаревский, Владивосток',id:'place',main:true},{lon:20.5038,lat:54.7062,name:'Ирбенский, Калининград',id:'irbensky'},{lon:31.034,lat:60.133,name:'Осиновецкий, Ладога',id:'osinovets'}];
 for(const point of points){let circle=document.createElementNS('http://www.w3.org/2000/svg','circle');circle.setAttribute('cx',xp(point.lon));circle.setAttribute('cy',yp(point.lat));circle.setAttribute('r','7');circle.setAttribute('class','earth-pin'+(point.main?' main':''));circle.setAttribute('tabindex','0');circle.setAttribute('role','button');circle.setAttribute('aria-label',point.name);const go=()=>document.getElementById(point.id).scrollIntoView({behavior:'instant',block:'start'});circle.addEventListener('click',go);circle.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});svg.appendChild(circle)}
}).catch(()=>{label.textContent='Схематичная карта · временный вид';document.querySelector('.map-visual .pin').style.display='flex'});
document.getElementById('visit').addEventListener('click',()=>{count.textContent='1 из 3 маяков'});

// Temporary presentation prototype: source-backed photograph, map and example route.
const actualPhoto = 'https://upload.wikimedia.org/wikipedia/commons/c/c4/%D0%9C%D0%B0%D1%8F%D0%BA_%D0%A2%D0%BE%D0%BA%D0%B0%D1%80%D0%B5%D0%B2%D1%81%D0%BA%D0%BE%D0%B3%D0%BE%2C_%D0%9F%D1%80%D0%B8%D0%BC%D0%BE%D1%80%D1%81%D0%BA%D0%B8%D0%B9_%D0%BA%D1%80%D0%B0%D0%B9%2C_%D0%92%D0%BB%D0%B0%D0%B4%D0%B8%D0%B2%D0%BE%D1%81%D1%82%D0%BE%D0%BA.jpg';
const photoSource = 'https://commons.wikimedia.org/wiki/File:%D0%9C%D0%B0%D1%8F%D0%BA_%D0%A2%D0%BE%D0%BA%D0%B0%D1%80%D0%B5%D0%B2%D1%81%D0%BA%D0%BE%D0%B3%D0%BE,_%D0%9F%D1%80%D0%B8%D0%BC%D0%BE%D1%80%D1%81%D0%BA%D0%B8%D0%B9_%D0%BA%D1%80%D0%B0%D0%B9,_%D0%92%D0%BB%D0%B0%D0%B4%D0%B8%D0%B2%D0%BE%D1%81%D1%82%D0%BE%D0%BA.jpg';
const realPhoto = document.querySelector('.place-img');
realPhoto.style.backgroundImage = `linear-gradient(0deg,rgba(8,19,43,.3),transparent 40%),url("${actualPhoto}")`;
realPhoto.querySelector('.credit').innerHTML = `Фото: <a href="${photoSource}" target="_blank" rel="noopener" style="color:white">Guseva Svetlana · CC BY-SA 4.0 ↗</a>`;
const map = document.querySelector('.map-visual');
// OpenStreetMap tiles returned 403 in the review environment; preserve the clearly labelled schematic and link to exact coordinates instead.
const locationLink = document.createElement('a');
locationLink.href = 'https://www.openstreetmap.org/?mlat=43.072833&mlon=131.842#map=13/43.0728/131.842';
locationLink.target = '_blank'; locationLink.rel = 'noopener';
locationLink.textContent = 'Маяк на настоящей карте ↗';
locationLink.style.cssText = 'position:absolute;right:18px;bottom:17px;color:#e3ddff;font-size:12px;z-index:2';
map.appendChild(locationLink);
const route = document.querySelector('.actions a');
route.href = 'https://avia.tutu.ru/f/Moskva/Vladivostok/';
route.textContent = 'Авиабилеты Москва → Владивосток ↗';
const hotelLink = document.createElement('a');
hotelLink.className = 'btn secondary';
hotelLink.href = 'https://hotel.tutu.ru/c_russia/vladivostok/';
hotelLink.target = '_blank'; hotelLink.rel = 'noopener';
hotelLink.textContent = 'Отели во Владивостоке ↗';
route.after(hotelLink);
document.querySelector('.actions + .toast + .note').innerHTML = 'Билеты показаны на примере вылета из Москвы. Отели — по всему Владивостоку: расположение относительно маяка проверь на карте при выборе. <a href="https://visit-primorye.ru/what-to-do/mayak-tokarevskogo" target="_blank" rel="noopener">О маяке и условиях прохода ↗</a>';

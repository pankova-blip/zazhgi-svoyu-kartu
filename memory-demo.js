// Demo-only: keep the two boolean flags on this browser, never store the photo.
const memoryKey = 'tutu-ogni-demo-v1';
let memory = { saved: false, visited: false };
let canPersist = true;
try { const stored = JSON.parse(localStorage.getItem(memoryKey) || '{}'); memory = { saved: stored.saved === true, visited: stored.visited === true }; }
catch (_) { canPersist = false; }
const saveButton = document.getElementById('save');
const visitButton = document.getElementById('visit');
const saveInfo = document.getElementById('saveStatus');
const visitInfo = document.getElementById('status');
function renderMemory() {
 if (memory.saved) { saveButton.textContent = '♥ В планах'; saveInfo.textContent = canPersist ? 'Маяк сохранён в этом браузере.' : 'Маяк сохранён только до закрытия страницы.'; }
 if (memory.visited) {
  document.body.classList.add('is-lit');
  document.getElementById('headerProgress').textContent = 'Мои огоньки · 1';
  document.getElementById('progressText').textContent = '1 из 3 маяков';
  document.getElementById('cardLabel').textContent = document.getElementById('preview').hidden ? 'Первый огонь · Владивосток' : 'Твоё воспоминание · Владивосток';
  visitButton.textContent = 'Огонёк зажжён ✦';
  visitInfo.textContent = canPersist ? 'Огонёк сохранён в этом браузере. Фото нужно добавить заново после обновления.' : 'Огонёк сохранён только до закрытия страницы.';
 }
}
function persistMemory() { try { localStorage.setItem(memoryKey, JSON.stringify(memory)); } catch (_) { canPersist = false; } renderMemory(); }
saveButton.addEventListener('click', () => { memory.saved = true; persistMemory(); });
visitButton.addEventListener('click', () => {
 memory.visited = true;
 persistMemory();
 const panel = document.getElementById('mapPanel');
 const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 panel.classList.remove('just-lit');
 panel.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'center' });
 window.setTimeout(() => panel.classList.add('just-lit'), reduced ? 0 : 650);
});
renderMemory();
const noPhoto = document.createElement('button');
noPhoto.type = 'button'; noPhoto.className = 'btn secondary';
noPhoto.textContent = 'Демо без загрузки фото';
noPhoto.style.margin = '20px 0 0 10px';
visitButton.after(noPhoto);
noPhoto.addEventListener('click', () => visitButton.click());
const reset = document.createElement('button');
reset.type = 'button'; reset.className = 'btn secondary'; reset.style.margin = '20px 0 0 10px';
reset.textContent = 'Начать демо заново';
noPhoto.after(reset);
reset.addEventListener('click', () => {
 memory = { saved: false, visited: false };
 try { localStorage.removeItem(memoryKey); } catch (_) { canPersist = false; }
 document.body.classList.remove('is-lit');
 document.getElementById('mapPanel').classList.remove('just-lit');
 document.getElementById('headerProgress').textContent = 'Мои огоньки · 0';
 document.getElementById('progressText').textContent = '0 из 3 маяков';
 document.getElementById('cardLabel').textContent = 'Здесь появится твоё воспоминание';
 document.getElementById('preview').hidden = true;
 document.getElementById('photo').value = '';
 saveButton.textContent = '♡ Хочу увидеть'; saveInfo.textContent = '';
 visitButton.textContent = 'Я здесь была · зажечь огонёк ✦'; visitInfo.textContent = 'Демо начато заново.';
});

// A deliberately illustrative journey: no live availability or automatic routing.
const journeyStyle = document.createElement('style');
journeyStyle.textContent = `
.journey { margin: 28px 0; padding: clamp(24px, 4vw, 48px); border-radius: 26px; background: radial-gradient(circle at 85% 15%, #45547b 0, transparent 35%), #15233e; color: #fff; box-shadow: 0 20px 50px #15233e20; }
.journey-kicker { color: #ffcf82; font-size: 12px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }
.journey h3 { font-size: clamp(26px, 3vw, 36px); margin: 8px 0; line-height: 1.15; }
.journey-intro, .journey-note { color: #d3dbeb; font-size: 14px; }
.journey-steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin: 22px 0; }
.journey-step { position: relative; border-top: 2px solid #ffcc78; padding: 23px 16px 18px; background: #ffffff0d; border-radius: 0 0 12px 12px; }
.journey-step:before { content: ''; position: absolute; top: -7px; left: 16px; width: 12px; height: 12px; border-radius: 50%; background: #ffce80; box-shadow: 0 0 15px #ffbf5d; }
.journey-step strong, .journey-step span { display: block; }
.journey-step span { color: #d3dbeb; font-size: 14px; margin-top: 7px; }
.journey-links { display: flex; gap: 10px; flex-wrap: wrap; }
.journey-links a { background: #ffce80; color: #15233e; padding: 11px 16px; border-radius: 10px; text-decoration: none; font-weight: 700; }
.journey-links a:focus-visible { outline: 3px solid white; outline-offset: 3px; }
@media(max-width:750px) { .journey { padding: 22px; } .journey-steps { grid-template-columns: 1fr; } }
`;
document.head.appendChild(journeyStyle);
const journeySection = document.createElement('section');
journeySection.className = 'journey';
journeySection.setAttribute('aria-label', 'Пример маршрута к Токаревскому маяку');
journeySection.innerHTML = `<div class="journey-kicker">От мечты к поездке</div><h3>Один огонёк — целое путешествие</h3><p class="journey-intro">Пример: из Москвы к Токаревскому маяку во Владивостоке</p><div class="journey-steps"><div class="journey-step"><strong>1 · До города</strong><span>Выбери билет до Владивостока. Для других направлений могут подойти поезд или автобус.</span></div><div class="journey-step"><strong>2 · К маяку</strong><span>От остановки «Маяк» — пешком к косе. Можно рассмотреть автобус или аренду авто; проверь последний участок отдельно.</span></div><div class="journey-step"><strong>3 · Остаться подольше</strong><span>Найди жильё во Владивостоке, а после поездки зажги свой огонёк.</span></div></div><div class="journey-links"><a href="https://avia.tutu.ru/f/Moskva/Vladivostok/" target="_blank" rel="noopener">Билеты до Владивостока ↗</a><a href="https://hotel.tutu.ru/c_russia/vladivostok/" target="_blank" rel="noopener">Отели во Владивостоке ↗</a></div><p class="journey-note">Это пример, а не построенный маршрут: доступность транспорта, дорогу к косе и зимние условия нужно уточнить перед поездкой. Электрички и другие виды транспорта зависят от направления.</p>`;
journeySection.querySelector('.journey-links').insertAdjacentHTML('beforeend', '<a href="https://avto.tutu.ru/" target="_blank" rel="noopener">Аренда авто ↗</a>');
const journeyList = document.querySelector('.unified-list');
function enrichJourneys() {
  journeyList.querySelectorAll('.unified-card').forEach(card => {
    if (card.querySelector('.route-extra')) return;
    const extras = document.createElement('div');
    extras.className = 'route-extra';
    const links = [];
    if (card.id === 'u-osi') links.push(['Электричка до Ладожского Озера', 'https://www.tutu.ru/spb/rasp.php?st1=20600&st2=55005']);
    if (card.id === 'u-kiv') links.push(['Поезд Москва — Петрозаводск', 'https://www.tutu.ru/poezda/Moskva/Petrozavodsk/']);
    if (card.id === 'u-tel' || card.id === 'u-kor') links.push(['Автобус Горно-Алтайск — Артыбаш', 'https://bus.tutu.ru/raspisanie/gorod_Gorno-Altajsk/gorod_Artybash/']);
    links.push(['Аренда авто: выбрать город', 'https://avto.tutu.ru/']);
    extras.innerHTML = '<strong>Другие способы добраться</strong><p>Проверь доступность на даты поездки и последний участок пути.</p>' + links.map(([label, url]) => `<a href="${url}" target="_blank" rel="noopener">${label} ↗</a>`).join('');
    card.querySelector('.unified-body').appendChild(extras);
  });
  journeySection.hidden = !journeyList.querySelector('#u-tok');
}
journeyStyle.textContent += `.journey[hidden]{display:none}.route-extra{margin-top:20px;padding-top:16px;border-top:1px solid #e3e1ee;font-size:13px}.route-extra p{margin:6px 0}.route-extra a{display:block;margin:8px 0;font-weight:700}`;
journeyList.before(journeySection);
new MutationObserver(enrichJourneys).observe(journeyList, {childList:true});
enrichJourneys();

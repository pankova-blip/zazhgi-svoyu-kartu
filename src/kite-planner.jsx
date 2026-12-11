import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { Button } from '@tutu/kite/Button';
import { TextField } from '@tutu/kite/TextField';
import { SelectField } from '@tutu/kite/SelectField';
import { AssetsLink } from '@tutu/kite/AssetsLink';
import { IconsLink } from '@tutu/order-icons';

// The existing planner owns form submission and results; Kite progressively replaces controls.
const form = document.querySelector('.planner-form');
if (form) {
  const oldInput = form.querySelector('input[name="origin"]');
  const oldButton = form.querySelector('button[type="submit"]');
  const nativePlace = form.querySelector('select[name="place"]');
  if (oldInput && oldButton && nativePlace) {
    const inputHost = document.createElement('div');
    const buttonHost = document.createElement('div');
    const selectHost = document.createElement('div');
    inputHost.className = 'kite-origin';
    buttonHost.className = 'kite-submit';
    selectHost.className = 'kite-place';
    oldInput.closest('label').replaceWith(inputHost);
    oldButton.replaceWith(buttonHost);
    const oldLabel = nativePlace.closest('label');
    oldLabel.before(selectHost);
    oldLabel.hidden = true;
    oldLabel.style.display = 'none';
    nativePlace.tabIndex = -1;
    const items = Array.from(nativePlace.options, option => ({value: option.textContent, hiddenValue: option.value}));
    function PlaceSelect() {
      const [value, setValue] = React.useState(items.find(item => item.hiddenValue === nativePlace.value)?.value || '');
      React.useEffect(() => {
        const update = () => setValue(items.find(item => item.hiddenValue === nativePlace.value)?.value || '');
        nativePlace.addEventListener('change', update);
        document.addEventListener('plan-place', update);
        return () => { nativePlace.removeEventListener('change', update); document.removeEventListener('plan-place', update); };
      }, []);
      return <SelectField label="Куда" value={value} items={items} onValueSelect={item => {
        nativePlace.value = item.hiddenValue;
        nativePlace.dispatchEvent(new Event('change', {bubbles: true}));
      }} />;
    }
    flushSync(() => createRoot(inputHost).render(<><AssetsLink /><IconsLink /><TextField label="Откуда" name="origin" defaultValue="Москва" maxLength={80} required /></>));
    flushSync(() => createRoot(selectHost).render(<PlaceSelect />));
    flushSync(() => createRoot(buttonHost).render(<Button type="submit" color="primary" fullWidth>Найти поездку</Button>));
  }
}

// A small Kite island lets the existing map keep its rendering and keyboard behaviour.
window.mountWishButton = (host, active, onToggle) => {
  const root = createRoot(host);
  flushSync(() => root.render(<Button type="button" size={300} color="primary" aria-pressed={active} onClick={onToggle}>{active ? 'В планах ✓' : 'Хочу посетить'}</Button>));
  return () => root.unmount();
};

window.mountVisitButton = (host, visited, onVisit) => {
  const root = createRoot(host);
  flushSync(() => root.render(<Button type="button" size={500} color="primary" data-kite-visit="true" onClick={onVisit}>{visited ? 'Огонёк зажжён' : 'Я здесь была · зажечь'}</Button>));
  return () => root.unmount();
};

window.mountPostcardCaption = (host, value, onCaption) => {
  const root = createRoot(host);
  flushSync(() => root.render(<TextField label="Подпись к открытке" placeholder="Например: море и я" defaultValue={value} maxLength={60} onChange={event => onCaption(event.target.value)} />));
  return () => root.unmount();
};

window.mountBackupActions = (host, onExport, onImport) => {
  const root = createRoot(host);
  flushSync(() => root.render(<><Button data-kite-backup="true" type="button" size={400} color="secondary" onClick={onExport}>Скачать копию</Button><Button data-kite-backup="true" type="button" size={400} color="secondary" onClick={onImport}>Открыть копию</Button></>));
  return () => root.unmount();
};

window.mountCollectionTabs = (host, items, selected, onSelect) => {
  const root = createRoot(host);
  flushSync(() => root.render(<>{items.map(item => <Button key={item.id} type="button" size={400} color={item.id === selected ? 'primary' : 'secondary'} aria-pressed={item.id === selected} onClick={() => onSelect(item.id)}>{item.title}</Button>)}</>));
  return () => root.unmount();
};
document.dispatchEvent(new Event('kite-ready'));

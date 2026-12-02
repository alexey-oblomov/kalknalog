import './style.css';
import { track } from './analytics';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('Не найден контейнер #app');

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function render(root: HTMLElement): void {
  const page = el('main', 'page');

  page.append(el('p', 'eyebrow', 'kalknalog.ru'));

  const h1 = el('h1', 'title');
  h1.append('Калькулятор налогов ', el('span', 'title__accent', 'для ИП и самозанятых'));
  page.append(h1);

  page.append(
    el(
      'p',
      'lead',
      'Сравнение режимов налогообложения, взносы и лимиты — всё считается в браузере, без регистрации и без отправки данных на сервер.',
    ),
  );

  const status = el('p', 'status');
  status.setAttribute('role', 'status');

  const button = el('button', 'cta', 'Сообщить о запуске');
  button.type = 'button';
  button.addEventListener('click', () => {
    track('cta_click', { place: 'hero' });
    status.textContent = 'Спасибо, что зашли. Кнопка пока не подключена — это заглушка этапа 0.';
  });
  page.append(button, status);

  const footer = el('footer', 'footer');
  const disclaimer = el(
    'p',
    'footer__note',
    'Сервис не является юридической или налоговой консультацией. Цифры носят справочный характер.',
  );
  footer.append(disclaimer);
  page.append(footer);

  root.replaceChildren(page);
}

render(app);

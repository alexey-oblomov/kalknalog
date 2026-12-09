import { Layout } from '../components/Layout';
import { Seo } from '../components/Seo';

/**
 * ЧЕРНОВИК. Перед публикацией: проверить у юриста, дополнить перечень
 * фактически обрабатываемых данных и подать уведомление в Роскомнадзор.
 */
export function Privacy() {
  return (
    <>
      <Seo
        title="Политика обработки персональных данных"
        path="/privacy/"
        description="Какие данные собирает сайт и что с ними происходит."
      />
      <Layout>
        <h1 className="mb-2 text-3xl font-semibold">Политика обработки персональных данных</h1>
        <p className="mb-8 text-sm text-slate-400">
          Редакция от [дата]. Черновик: реквизиты не заполнены.
        </p>

        <div className="space-y-6 text-slate-300">
          <section>
            <h2 className="mb-2 text-lg font-semibold">1. Кто обрабатывает данные</h2>
            <p className="text-slate-400">
              Оператор — [ФИО / ИНН], контакт для обращений: [e-mail].
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold">2. Какие данные собираются</h2>
            <p className="text-slate-400">
              Аналитические данные о посещении: IP-адрес, тип устройства и браузера, страницы и
              время визита, источник перехода. Мы не требуем регистрацию и не собираем паспортные
              данные, а содержимое расчётов остаётся в браузере пользователя.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold">3. Зачем</h2>
            <p className="text-slate-400">
              Чтобы понимать, какие страницы используются, находить ошибки и улучшать сервис.
              Данные не используются для рекламы третьих лиц и не продаются.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold">4. Cookies и аналитика</h2>
            <p className="text-slate-400">
              Сайт использует файлы cookie и счётчик Яндекс.Метрики. Обработка выполняется согласно
              политике Яндекса; отключить cookies можно в настройках браузера.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold">5. Сроки и передача</h2>
            <p className="text-slate-400">
              Данные хранятся не дольше, чем нужно для целей выше, и не передаются третьим лицам,
              кроме поставщиков инфраструктуры и аналитики, действующих по поручению оператора.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold">6. Права субъекта</h2>
            <p className="text-slate-400">
              Вы можете запросить сведения об обработке, потребовать уточнения или удаления данных,
              отозвать согласие — письмом на [e-mail]. Ответ предоставляется в сроки, установленные
              законом.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold">7. Изменения</h2>
            <p className="text-slate-400">
              Актуальная редакция всегда доступна на этой странице; дата редакции указана сверху.
            </p>
          </section>
        </div>
      </Layout>
    </>
  );
}
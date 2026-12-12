import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { track } from '../../analytics';
import {
  DEFAULT_CALCULATOR_INPUT,
  calculateTaxes,
  type CalculationResult,
  type CalculatorInput,
  type ModeResult,
  type NpdPayer,
  type TaxStatus,
} from '../../domain/tax/calculate';
import { RATES_2026 } from '../../domain/tax/rates2026';
import { Button } from '../Button';
import { formatMoney, formatPercent, revenueBucket } from './format';

const FIELD =
  'rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-base text-slate-100 outline-none transition focus:border-teal-300';

const asNumber = (event: ChangeEvent<HTMLInputElement>): number =>
  Number(event.target.value) || 0;
const toPercent = (rate: number): number => Math.round(rate * 1000) / 10;
const fromPercent = (value: number): number => value / 100;

export function Calculator() {
  const [input, setInput] = useState<CalculatorInput>(DEFAULT_CALCULATOR_INPUT);
  const [submitted, setSubmitted] = useState(false);
  const started = useRef(false);
  const result = useMemo(() => calculateTaxes(input), [input]);

  function markStarted(
    status: TaxStatus = input.status,
    employees: number = input.employees,
  ): void {
    if (started.current) return;
    started.current = true;
    track('calc_started', { status, employees: employees > 0 });
  }

  function update<K extends keyof CalculatorInput>(key: K, value: CalculatorInput[K]): void {
    markStarted();
    setInput((previous) => ({ ...previous, [key]: value }));
  }

  function changeStatus(status: TaxStatus): void {
    markStarted(status, status === 'selfEmployed' ? 0 : input.employees);
    setInput((previous) => ({
      ...previous,
      status,
      employees: status === 'selfEmployed' ? 0 : previous.employees,
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    markStarted();
    setSubmitted(true);
    track('calc_result', {
      best: result.best?.id ?? 'none',
      revenue_bucket: revenueBucket(input.revenue),
      status: input.status,
      employees: input.employees > 0,
    });
  }

  return (
    <section
      id="calculator"
      aria-labelledby="calculator-title"
      className="mt-16 scroll-mt-8 rounded-3xl border border-slate-800 p-6 sm:p-8"
    >
      <h2 id="calculator-title" className="text-2xl font-semibold">
        Калькулятор налогов
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-slate-400">
        Сравните четыре режима на одних и тех же цифрах. Расчёт справочный и не заменяет
        налоговую консультацию.
      </p>

      <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-2">
          <label htmlFor="calc-status" className="text-sm text-slate-400">
            Статус
          </label>
          <select
            id="calc-status"
            className={FIELD}
            value={input.status}
            onChange={(event) => changeStatus(event.target.value as TaxStatus)}
          >
            <option value="ip">ИП</option>
            <option value="selfEmployed">Самозанятый без ИП</option>
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="calc-revenue" className="text-sm text-slate-400">
            Годовой доход, ₽
          </label>
          <input
            id="calc-revenue"
            className={FIELD}
            type="number"
            inputMode="numeric"
            min={0}
            step={1000}
            value={input.revenue}
            onChange={(event) => update('revenue', asNumber(event))}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="calc-expenses" className="text-sm text-slate-400">
            Расходы за год, ₽
          </label>
          <input
            id="calc-expenses"
            className={FIELD}
            type="number"
            inputMode="numeric"
            min={0}
            step={1000}
            value={input.expenses}
            onChange={(event) => update('expenses', asNumber(event))}
          />
          <span className="text-xs text-slate-500">Учитываются только в УСН 15%.</span>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="calc-employees" className="text-sm text-slate-400">
            Сотрудников
          </label>
          <input
            id="calc-employees"
            className={FIELD}
            type="number"
            inputMode="numeric"
            min={0}
            max={130}
            step={1}
            value={input.employees}
            disabled={input.status === 'selfEmployed'}
            onChange={(event) => update('employees', Math.floor(asNumber(event)))}
          />
          {input.status === 'selfEmployed' ? (
            <span className="text-xs text-slate-500">Самозанятый не может нанимать работников.</span>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="calc-npd-payer" className="text-sm text-slate-400">
            Доходы по НПД
          </label>
          <select
            id="calc-npd-payer"
            className={FIELD}
            value={input.npdPayer}
            onChange={(event) => update('npdPayer', event.target.value as NpdPayer)}
          >
            <option value="legalEntities">От юрлиц и ИП — 6%</option>
            <option value="individuals">От физлиц — 4%</option>
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="calc-patent-potential" className="text-sm text-slate-400">
            Потенциальный доход по патенту, ₽
          </label>
          <input
            id="calc-patent-potential"
            className={FIELD}
            type="number"
            inputMode="numeric"
            min={0}
            step={1000}
            value={input.patentPotentialIncome}
            onChange={(event) => update('patentPotentialIncome', asNumber(event))}
          />
          <span className="text-xs text-slate-500">
            Возьмите в калькуляторе ФНС для своего региона и вида деятельности.
          </span>
        </div>

        <details className="rounded-xl border border-slate-800 p-4 sm:col-span-2">
          <summary className="cursor-pointer text-sm font-semibold text-slate-200">
            Ставки и допущения
          </summary>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-2">
              <label htmlFor="calc-usn-income-rate" className="text-sm text-slate-400">
                УСН «доходы», %
              </label>
              <input
                id="calc-usn-income-rate"
                className={FIELD}
                type="number"
                min={1}
                max={6}
                step={0.1}
                value={toPercent(input.usnIncomeRate)}
                onChange={(event) =>
                  update('usnIncomeRate', fromPercent(asNumber(event)))
                }
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="calc-usn-profit-rate" className="text-sm text-slate-400">
                УСН «доходы минус расходы», %
              </label>
              <input
                id="calc-usn-profit-rate"
                className={FIELD}
                type="number"
                min={5}
                max={15}
                step={0.1}
                value={toPercent(input.usnProfitRate)}
                onChange={(event) =>
                  update('usnProfitRate', fromPercent(asNumber(event)))
                }
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="calc-patent-rate" className="text-sm text-slate-400">
                Патент, %
              </label>
              <input
                id="calc-patent-rate"
                className={FIELD}
                type="number"
                min={0}
                max={6}
                step={0.1}
                value={toPercent(input.patentRate)}
                onChange={(event) => update('patentRate', fromPercent(asNumber(event)))}
              />
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Регионы могут снижать ставки. Если у вас другая — поставьте свою.
          </p>
        </details>

        <div className="sm:col-span-2">
          <Button type="submit" className="w-full sm:w-auto">
            Рассчитать
          </Button>
        </div>
      </form>

      {submitted ? (
        <Results result={result} />
      ) : (
        <p className="mt-6 text-sm text-slate-400">
          Введите цифры и нажмите «Рассчитать» — покажем налог, взносы и итог по каждому режиму.
        </p>
      )}
    </section>
  );
}

function Results({ result }: { result: CalculationResult }) {
  return (
    <div className="mt-10" aria-live="polite">
      {result.best ? (
        <p role="status" className="rounded-2xl border border-teal-300/40 bg-teal-300/5 p-4">
          Выгоднее: <strong>{result.best.title}</strong> — {formatMoney(result.best.total)} в год
        </p>
      ) : (
        <p role="status" className="rounded-2xl border border-amber-300/40 p-4 text-amber-200">
          Ни один режим не подходит под введённые условия. Проверьте статус, доход и сотрудников.
        </p>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {result.modes.map((mode) => (
          <ModeCard key={mode.id} mode={mode} best={result.best?.id === mode.id} />
        ))}
      </div>

      {result.warnings.length > 0 ? (
        <ul className="mt-6 space-y-2 text-sm text-amber-200">
          {result.warnings.map((warning) => (
            <li key={warning}>• {warning}</li>
          ))}
        </ul>
      ) : null}

      <p className="mt-6 text-xs text-slate-500">
        Расчёт справочный: не учитывает НДС, взносы за сотрудников и особенности региона.
        Не является налоговой консультацией.
      </p>

      <details className="mt-4 text-sm text-slate-400">
        <summary className="cursor-pointer">Источники и допущения</summary>
        <ul className="mt-3 space-y-2">
          {RATES_2026.sources.map((source) => (
            <li key={source.url}>
              <a
                className="underline hover:text-slate-200"
                href={source.url}
                target="_blank"
                rel="noreferrer"
              >
                {source.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-slate-500">
          НПД: вычет 10 000 ₽; УСН 6%: уменьшение на взносы до 100% без работников и до 50% с
          работниками; УСН 15%: взносы в расходах и минимальный налог 1%; патент: 6% от
          потенциального дохода с уменьшением на взносы.
        </p>
      </details>
    </div>
  );
}

function ModeCard({ mode, best }: { mode: ModeResult; best: boolean }) {
  return (
    <article
      aria-label={mode.title}
      className={[
        'rounded-2xl border p-5',
        best ? 'border-teal-300/60 bg-teal-300/5' : 'border-slate-800',
      ].join(' ')}
    >
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-base font-semibold">{mode.title}</h3>
        {best ? (
          <span className="text-xs uppercase tracking-wide text-teal-300">выгоднее</span>
        ) : null}
      </div>

      {mode.available ? (
        <>
          <p className="mt-3 text-3xl font-semibold">{formatMoney(mode.total)}</p>
          <p className="text-xs text-slate-500">в год: налог и взносы</p>

          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-slate-500">Налог</dt>
              <dd>{formatMoney(mode.tax)}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Взносы</dt>
              <dd>{formatMoney(mode.contributions)}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Эффективная ставка</dt>
              <dd>{formatPercent(mode.effectiveRate)}</dd>
            </div>
          </dl>

          {mode.warnings.length > 0 ? (
            <ul className="mt-4 space-y-1 text-xs text-slate-500">
              {mode.warnings.map((warning) => (
                <li key={warning}>• {warning}</li>
              ))}
            </ul>
          ) : null}
        </>
      ) : (
        <ul className="mt-4 space-y-2 text-sm text-slate-400">
          {mode.reasons.map((reason) => (
            <li key={reason}>• {reason}</li>
          ))}
        </ul>
      )}
    </article>
  );
}

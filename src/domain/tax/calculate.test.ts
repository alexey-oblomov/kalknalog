import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CALCULATOR_INPUT,
  calculateTaxes,
  type CalculatorInput,
  type ModeResult,
} from './calculate';
import { RATES_2026 } from './rates2026';

const input = (overrides: Partial<CalculatorInput> = {}): CalculatorInput => ({
  ...DEFAULT_CALCULATOR_INPUT,
  ...overrides,
});

function mode(result: ReturnType<typeof calculateTaxes>, id: ModeResult['id']): ModeResult {
  const found = result.modes.find((item) => item.id === id);
  if (!found) throw new Error(`Нет режима ${id}`);
  return found;
}

describe('calculateTaxes: структура', () => {
  it('возвращает четыре режима и год ставок', () => {
    const result = calculateTaxes(input());

    expect(result.year).toBe(2026);
    expect(result.modes.map((item) => item.id)).toEqual([
      'npd',
      'usnIncome',
      'usnProfit',
      'patent',
    ]);
  });

  it('нулевой доход не ломает расчёт', () => {
    const result = calculateTaxes(input());

    expect(mode(result, 'npd').tax).toBe(0);
    expect(mode(result, 'usnIncome').tax).toBe(0);
    expect(mode(result, 'usnIncome').contributions).toBe(57_390);
    expect(mode(result, 'usnProfit').tax).toBe(0);
    expect(mode(result, 'usnIncome').effectiveRate).toBe(0);
  });
});

describe('НПД', () => {
  it('1 млн от юрлиц: 6% минус вычет 10 000', () => {
    const result = calculateTaxes(input({ revenue: 1_000_000 }));

    expect(mode(result, 'npd').tax).toBe(50_000);
    expect(mode(result, 'npd').total).toBe(50_000);
    expect(mode(result, 'npd').contributions).toBe(0);
  });

  it('1 млн от физлиц: 4% минус вычет 10 000', () => {
    const result = calculateTaxes(
      input({ revenue: 1_000_000, npdPayer: 'individuals' }),
    );

    expect(mode(result, 'npd').tax).toBe(30_000);
  });

  it('маленький доход: вычет не делает налог отрицательным', () => {
    const result = calculateTaxes(input({ revenue: 100_000 }));

    expect(mode(result, 'npd').tax).toBe(0);
  });

  it('лимит 2,4 млн: ровно на границе доступен, выше — нет', () => {
    const onLimit = calculateTaxes(input({ revenue: 2_400_000 }));
    const overLimit = calculateTaxes(input({ revenue: 2_400_001 }));

    expect(mode(onLimit, 'npd').available).toBe(true);
    expect(mode(onLimit, 'npd').tax).toBe(134_000);
    expect(mode(overLimit, 'npd').available).toBe(false);
    expect(mode(overLimit, 'npd').reasons.join(' ')).toMatch(/2,4 млн/);
  });

  it('с наёмными работниками НПД недоступен', () => {
    const result = calculateTaxes(input({ revenue: 1_000_000, employees: 1 }));

    expect(mode(result, 'npd').available).toBe(false);
    expect(mode(result, 'npd').reasons.join(' ')).toMatch(/наёмными работниками/);
  });

  it('самозанятому без ИП НПД доступен', () => {
    const result = calculateTaxes(input({ status: 'selfEmployed', revenue: 1_000_000 }));

    expect(mode(result, 'npd').available).toBe(true);
  });
});

describe('УСН «доходы»', () => {
  it('1 млн без работников: налог полностью закрыт взносами', () => {
    const result = calculateTaxes(input({ revenue: 1_000_000 }));
    const usn = mode(result, 'usnIncome');

    expect(usn.tax).toBe(0);
    expect(usn.contributions).toBe(64_390);
    expect(usn.total).toBe(64_390);
  });

  it('2 млн: взносы уменьшают налог, но не ниже нуля', () => {
    const result = calculateTaxes(input({ revenue: 2_000_000 }));
    const usn = mode(result, 'usnIncome');

    expect(usn.tax).toBe(45_610);
    expect(usn.contributions).toBe(74_390);
    expect(usn.total).toBe(120_000);
  });

  it('1 млн с работником: уменьшение ограничено 50%', () => {
    const result = calculateTaxes(input({ revenue: 1_000_000, employees: 1 }));
    const usn = mode(result, 'usnIncome');

    expect(usn.tax).toBe(30_000);
    expect(usn.contributions).toBe(64_390);
    expect(usn.total).toBe(94_390);
  });

  it('300 тыс.: налог 18 000 закрыт фиксированным взносом', () => {
    const result = calculateTaxes(input({ revenue: 300_000 }));
    const usn = mode(result, 'usnIncome');

    expect(usn.tax).toBe(0);
    expect(usn.contributions).toBe(57_390);
  });

  it('1% с превышения ограничен 321 818', () => {
    const result = calculateTaxes(input({ revenue: 50_000_000 }));
    const usn = mode(result, 'usnIncome');

    expect(usn.contributions).toBe(379_208);
  });

  it('выше 490,5 млн УСН недоступна', () => {
    const result = calculateTaxes(input({ revenue: 490_500_001 }));

    expect(mode(result, 'usnIncome').available).toBe(false);
    expect(mode(result, 'usnIncome').reasons.join(' ')).toMatch(/490,5 млн/);
  });

  it('больше 130 сотрудников УСН недоступна', () => {
    const result = calculateTaxes(input({ revenue: 1_000_000, employees: 131 }));

    expect(mode(result, 'usnIncome').available).toBe(false);
  });

  it('130 сотрудников — ещё доступна', () => {
    const result = calculateTaxes(input({ revenue: 1_000_000, employees: 130 }));

    expect(mode(result, 'usnIncome').available).toBe(true);
  });

  it('самозанятому без ИП УСН недоступна', () => {
    const result = calculateTaxes(input({ status: 'selfEmployed', revenue: 1_000_000 }));

    expect(mode(result, 'usnIncome').available).toBe(false);
    expect(mode(result, 'usnIncome').reasons.join(' ')).toMatch(/только ИП/);
  });
});

describe('УСН «доходы минус расходы»', () => {
  it('1 млн дохода и 600 тыс. расходов', () => {
    const result = calculateTaxes(input({ revenue: 1_000_000, expenses: 600_000 }));
    const usn = mode(result, 'usnProfit');

    expect(usn.contributions).toBe(58_390);
    expect(usn.tax).toBe(51_241.5);
    expect(usn.total).toBe(109_631.5);
  });

  it('расходы больше доходов: минимальный налог 1%', () => {
    const result = calculateTaxes(input({ revenue: 1_000_000, expenses: 2_000_000 }));
    const usn = mode(result, 'usnProfit');

    expect(usn.contributions).toBe(57_390);
    expect(usn.tax).toBe(10_000);
    expect(usn.total).toBe(67_390);
  });

  it('пониженная ставка 5%', () => {
    const result = calculateTaxes(
      input({ revenue: 1_000_000, expenses: 600_000, usnProfitRate: 0.05 }),
    );

    expect(mode(result, 'usnProfit').tax).toBe(17_080.5);
  });

  it('1% считается с прибыли, а не с выручки', () => {
    const result = calculateTaxes(input({ revenue: 1_000_000, expenses: 600_000 }));

    expect(mode(result, 'usnProfit').contributions).toBe(58_390);
  });

  it('с работниками предупреждает, что их взносы не учтены', () => {
    const result = calculateTaxes(input({ revenue: 1_000_000, employees: 1 }));

    expect(mode(result, 'usnProfit').warnings.join(' ')).toMatch(/за сотрудников/);
  });
});

describe('Патент', () => {
  it('потенциальный доход 600 тыс.: налог закрыт взносами', () => {
    const result = calculateTaxes(
      input({ revenue: 1_000_000, patentPotentialIncome: 600_000 }),
    );
    const patent = mode(result, 'patent');

    expect(patent.available).toBe(true);
    expect(patent.tax).toBe(0);
    expect(patent.contributions).toBe(60_390);
    expect(patent.total).toBe(60_390);
  });

  it('с работником уменьшение ограничено 50%', () => {
    const result = calculateTaxes(
      input({ revenue: 1_000_000, employees: 1, patentPotentialIncome: 600_000 }),
    );
    const patent = mode(result, 'patent');

    expect(patent.tax).toBe(18_000);
    expect(patent.contributions).toBe(60_390);
    expect(patent.total).toBe(78_390);
  });

  it('1% считается с потенциального дохода', () => {
    const result = calculateTaxes(input({ patentPotentialIncome: 600_000 }));

    expect(mode(result, 'patent').contributions).toBe(60_390);
  });

  it('без потенциального дохода патент не считается', () => {
    const result = calculateTaxes(input({ revenue: 1_000_000 }));

    expect(mode(result, 'patent').available).toBe(false);
    expect(mode(result, 'patent').reasons.join(' ')).toMatch(/потенциальный доход/);
  });

  it('выше 20 млн патент недоступен', () => {
    const result = calculateTaxes(
      input({ revenue: 20_000_001, patentPotentialIncome: 600_000 }),
    );

    expect(mode(result, 'patent').available).toBe(false);
    expect(mode(result, 'patent').reasons.join(' ')).toMatch(/20 млн/);
  });

  it('больше 15 сотрудников патент недоступен', () => {
    const result = calculateTaxes(
      input({ employees: 16, patentPotentialIncome: 600_000 }),
    );

    expect(mode(result, 'patent').available).toBe(false);
  });

  it('15 сотрудников — ещё доступен', () => {
    const result = calculateTaxes(
      input({ employees: 15, patentPotentialIncome: 600_000 }),
    );

    expect(mode(result, 'patent').available).toBe(true);
  });

  it('самозанятому без ИП патент недоступен', () => {
    const result = calculateTaxes(
      input({ status: 'selfEmployed', patentPotentialIncome: 600_000 }),
    );

    expect(mode(result, 'patent').available).toBe(false);
  });
});

describe('лучший режим', () => {
  it('на 1 млн выгоднее НПД', () => {
    const result = calculateTaxes(input({ revenue: 1_000_000 }));

    expect(result.best?.id).toBe('npd');
    expect(result.best?.total).toBe(50_000);
  });

  it('на 2 млн с дешёвым патентом выгоднее патент', () => {
    const result = calculateTaxes(
      input({ revenue: 2_000_000, patentPotentialIncome: 300_000 }),
    );

    expect(result.best?.id).toBe('patent');
    expect(result.best?.total).toBe(57_390);
  });

  it('на 3 млн УСН 6% и патент равны — берём первый', () => {
    const result = calculateTaxes(
      input({ revenue: 3_000_000, patentPotentialIncome: 3_000_000 }),
    );

    expect(result.best?.id).toBe('usnIncome');
    expect(result.best?.total).toBe(180_000);
  });

  it('если все режимы недоступны, лучшего нет', () => {
    const result = calculateTaxes(input({ status: 'selfEmployed', revenue: 3_000_000 }));

    expect(result.best).toBeNull();
  });
});

describe('границы и защита', () => {
  it('отрицательные доходы и расходы приводятся к нулю', () => {
    const result = calculateTaxes(
      input({ revenue: -1, expenses: -1, employees: -1, patentPotentialIncome: -1 }),
    );

    expect(mode(result, 'npd').tax).toBe(0);
    expect(mode(result, 'usnIncome').contributions).toBe(57_390);
  });

  it('дробные сотрудники округляются вниз', () => {
    const result = calculateTaxes(input({ revenue: 1_000_000, employees: 2.9 }));

    expect(mode(result, 'usnIncome').tax).toBe(30_000);
  });

  it('ставки зажимаются в допустимый диапазон', () => {
    const result = calculateTaxes(
      input({
        revenue: 1_000_000,
        expenses: 600_000,
        usnIncomeRate: 0.5,
        usnProfitRate: 0.01,
        patentRate: 0.5,
        patentPotentialIncome: 600_000,
      }),
    );

    expect(mode(result, 'usnIncome').tax).toBe(0);
    expect(mode(result, 'usnProfit').tax).toBe(17_080.5);
    expect(mode(result, 'patent').tax).toBe(0);
  });

  it('эффективная ставка считается от дохода', () => {
    const result = calculateTaxes(input({ revenue: 1_000_000 }));

    expect(mode(result, 'usnIncome').effectiveRate).toBe(6.4);
  });

  it('предупреждает про НДС выше 20 млн', () => {
    const result = calculateTaxes(input({ revenue: 20_000_001 }));

    expect(result.warnings.join(' ')).toMatch(/НДС/);
  });

  it('предупреждает про взносы за сотрудников', () => {
    const result = calculateTaxes(input({ revenue: 1_000_000, employees: 1 }));

    expect(result.warnings.join(' ')).toMatch(/за сотрудников/);
  });

  it('предупреждает, что патент не рассчитан', () => {
    const result = calculateTaxes(input({ revenue: 1_000_000 }));

    expect(result.warnings.join(' ')).toMatch(/патент/i);
  });

  it('объясняет, что самозанятому доступен только НПД', () => {
    const result = calculateTaxes(input({ status: 'selfEmployed', revenue: 1_000_000 }));

    expect(result.warnings.join(' ')).toMatch(/только НПД/);
  });
});

describe('ставки 2026', () => {
  it('все источники — https и не пустые', () => {
    expect(RATES_2026.sources.length).toBeGreaterThanOrEqual(6);

    for (const source of RATES_2026.sources) {
      expect(source.url).toMatch(/^https:\/\//);
      expect(source.label.length).toBeGreaterThan(5);
    }
  });

  it('фиксированные взносы и 1% совпадают с опубликованными', () => {
    expect(RATES_2026.fixedContributions).toBe(57_390);
    expect(RATES_2026.additionalContributionCap).toBe(321_818);
  });
});

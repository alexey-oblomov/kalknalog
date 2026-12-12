import { RATES_2026 } from './rates2026';

export type TaxStatus = 'ip' | 'selfEmployed';
export type NpdPayer = 'individuals' | 'legalEntities';
export type ModeId = 'npd' | 'usnIncome' | 'usnProfit' | 'patent';

export interface CalculatorInput {
  status: TaxStatus;
  revenue: number;
  expenses: number;
  employees: number;
  npdPayer: NpdPayer;
  patentPotentialIncome: number;
  usnIncomeRate: number;
  usnProfitRate: number;
  patentRate: number;
}

export interface ModeResult {
  id: ModeId;
  title: string;
  available: boolean;
  reasons: string[];
  tax: number;
  contributions: number;
  total: number;
  effectiveRate: number;
  warnings: string[];
}

export interface CalculationResult {
  year: number;
  modes: ModeResult[];
  best: ModeResult | null;
  warnings: string[];
}

export const DEFAULT_CALCULATOR_INPUT: CalculatorInput = {
  status: 'ip',
  revenue: 0,
  expenses: 0,
  employees: 0,
  npdPayer: 'legalEntities',
  patentPotentialIncome: 0,
  usnIncomeRate: 0.06,
  usnProfitRate: 0.15,
  patentRate: 0.06,
};

const nonNegative = (value: number): number => (Number.isFinite(value) ? Math.max(0, value) : 0);
const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));
const rate = (value: number, min: number, max: number, fallback: number): number =>
  Number.isFinite(value) ? clamp(value, min, max) : fallback;
const roundMoney = (value: number): number => Math.round(value * 100) / 100;
const roundPercent = (value: number): number => Math.round(value * 10) / 10;

/** Фиксированный взнос плюс 1% с базы свыше 300 000 ₽, но не выше предела. */
function ownContributions(base: number): number {
  const extra = Math.max(0, base - RATES_2026.additionalContributionThreshold);
  return (
    RATES_2026.fixedContributions +
    Math.min(extra * RATES_2026.additionalContributionRate, RATES_2026.additionalContributionCap)
  );
}

/**
 * Считает четыре режима на одних и тех же цифрах.
 *
 * Допущения:
 * - расчёт за год, без НДС;
 * - взносы за сотрудников не учитываются, но лимит уменьшения 50% применяется;
 * - на НПД вычет 10 000 ₽ вычитается из налога;
 * - патент считается по введённому потенциальному доходу.
 */
export function calculateTaxes(rawInput: CalculatorInput): CalculationResult {
  const input: CalculatorInput = {
    ...rawInput,
    revenue: nonNegative(rawInput.revenue),
    expenses: nonNegative(rawInput.expenses),
    employees: Math.floor(nonNegative(rawInput.employees)),
    patentPotentialIncome: nonNegative(rawInput.patentPotentialIncome),
    usnIncomeRate: rate(
      rawInput.usnIncomeRate,
      RATES_2026.usn.incomeRateMin,
      RATES_2026.usn.incomeRateMax,
      RATES_2026.usn.incomeRate,
    ),
    usnProfitRate: rate(
      rawInput.usnProfitRate,
      RATES_2026.usn.profitRateMin,
      RATES_2026.usn.profitRateMax,
      RATES_2026.usn.profitRate,
    ),
    patentRate: rate(
      rawInput.patentRate,
      RATES_2026.patent.rateMin,
      RATES_2026.patent.rateMax,
      RATES_2026.patent.rate,
    ),
  };

  const npdRate = RATES_2026.npd.rates[input.npdPayer] ?? RATES_2026.npd.rates.legalEntities;

  const makeMode = (
    id: ModeId,
    title: string,
    tax: number,
    contributions: number,
    reasons: string[],
    warnings: string[],
  ): ModeResult => {
    const total = tax + contributions;
    return {
      id,
      title,
      available: reasons.length === 0,
      reasons: [...reasons],
      tax: roundMoney(tax),
      contributions: roundMoney(contributions),
      total: roundMoney(total),
      effectiveRate: input.revenue > 0 ? roundPercent((total / input.revenue) * 100) : 0,
      warnings: [...warnings],
    };
  };

  const npdReasons: string[] = [];
  if (input.employees > 0) {
    npdReasons.push('НПД нельзя применять с наёмными работниками.');
  }
  if (input.revenue > RATES_2026.npd.limit) {
    npdReasons.push('Доход выше 2,4 млн ₽ — НПД недоступен.');
  }
  const npdTax = Math.max(0, input.revenue * npdRate - RATES_2026.npd.deduction);
  const npd = makeMode('npd', 'НПД', npdTax, 0, npdReasons, [
    'Вычет 10 000 ₽ уменьшает налог, пока не израсходован.',
    'НПД нельзя совмещать с УСН или патентом.',
  ]);

  const usnReasons: string[] = [];
  if (input.status !== 'ip') {
    usnReasons.push('УСН доступна только ИП.');
  }
  if (input.revenue > RATES_2026.usn.revenueLimit) {
    usnReasons.push('Доход выше 490,5 млн ₽ — УСН недоступна.');
  }
  if (input.employees > RATES_2026.usn.maxEmployees) {
    usnReasons.push('Больше 130 сотрудников — УСН недоступна.');
  }

  const usnContributions = ownContributions(input.revenue);
  const usnTaxBefore = input.revenue * input.usnIncomeRate;
  const usnReductionCap = input.employees > 0 ? usnTaxBefore * 0.5 : usnTaxBefore;
  const usnTax = Math.max(0, usnTaxBefore - Math.min(usnContributions, usnReductionCap));
  const usnWarnings: string[] = [];
  if (input.revenue > RATES_2026.usn.vatWarningThreshold) {
    usnWarnings.push('Доход выше 20 млн ₽: на УСН может возникнуть НДС, расчёт без НДС.');
  }
  if (input.employees > 0) {
    usnWarnings.push('Взносы за сотрудников не учтены; уменьшение налога ограничено 50%.');
  }
  const usnIncome = makeMode(
    'usnIncome',
    'УСН «доходы» 6%',
    usnTax,
    usnContributions,
    usnReasons,
    usnWarnings,
  );

  const usnProfitContributions = ownContributions(Math.max(0, input.revenue - input.expenses));
  const usnProfitBase = Math.max(
    0,
    input.revenue - input.expenses - usnProfitContributions,
  );
  const usnProfitTax = Math.max(
    usnProfitBase * input.usnProfitRate,
    input.revenue * RATES_2026.usn.minTaxRate,
  );
  const usnProfitWarnings: string[] = [];
  if (input.revenue > RATES_2026.usn.vatWarningThreshold) {
    usnProfitWarnings.push('Доход выше 20 млн ₽: на УСН может возникнуть НДС, расчёт без НДС.');
  }
  if (input.employees > 0) {
    usnProfitWarnings.push('Взносы за сотрудников не учтены: они входят в расходы.');
  }
  if (input.expenses >= input.revenue && input.revenue > 0) {
    usnProfitWarnings.push('Расходы не меньше доходов: заплатите минимальный налог 1%.');
  }
  const usnProfit = makeMode(
    'usnProfit',
    'УСН «доходы минус расходы» 15%',
    usnProfitTax,
    usnProfitContributions,
    usnReasons,
    usnProfitWarnings,
  );

  const patentReasons: string[] = [];
  if (input.status !== 'ip') {
    patentReasons.push('Патент доступен только ИП.');
  }
  if (input.revenue > RATES_2026.patent.revenueLimit) {
    patentReasons.push('Доход выше 20 млн ₽ — патент недоступен.');
  }
  if (input.employees > RATES_2026.patent.maxEmployees) {
    patentReasons.push('Больше 15 сотрудников — патент недоступен.');
  }
  if (input.patentPotentialIncome <= 0) {
    patentReasons.push('Укажите потенциальный доход по патенту.');
  }
  const patentContributions = ownContributions(input.patentPotentialIncome);
  const patentTaxBefore = input.patentPotentialIncome * input.patentRate;
  const patentReductionCap = input.employees > 0 ? patentTaxBefore * 0.5 : patentTaxBefore;
  const patentTax = Math.max(
    0,
    patentTaxBefore - Math.min(patentContributions, patentReductionCap),
  );
  const patentWarnings: string[] = [
    'Потенциальный доход зависит от региона и вида деятельности; возьмите его из калькулятора ФНС.',
  ];
  if (input.employees > 0) {
    patentWarnings.push('Взносы за сотрудников не учтены; уменьшение ограничено 50%.');
  }
  const patent = makeMode(
    'patent',
    'Патент',
    patentTax,
    patentContributions,
    patentReasons,
    patentWarnings,
  );

  const modes = [npd, usnIncome, usnProfit, patent];
  const best = modes
    .filter((mode) => mode.available)
    .reduce<ModeResult | null>(
      (winner, mode) => (winner === null || mode.total < winner.total ? mode : winner),
      null,
    );

  const warnings = new Set<string>();
  if (input.status === 'selfEmployed') {
    warnings.add('Самозанятый без ИП может применять только НПД.');
  }
  if (input.employees > 0) {
    warnings.add('Взносы за сотрудников не учитываются: для УСН и патента это может менять сумму.');
  }
  if (input.revenue > RATES_2026.usn.vatWarningThreshold) {
    warnings.add('При доходе выше 20 млн ₽ на УСН может возникнуть НДС; расчёт его не учитывает.');
  }
  if (input.revenue > RATES_2026.npd.limit) {
    warnings.add('НПД недоступен: доход выше 2,4 млн ₽.');
  }
  if (input.revenue > RATES_2026.patent.revenueLimit) {
    warnings.add('Патент недоступен: доход выше 20 млн ₽.');
  }
  if (input.patentPotentialIncome <= 0) {
    warnings.add('Патент не рассчитан: укажите потенциальный доход.');
  }

  return {
    year: RATES_2026.year,
    modes,
    best,
    warnings: [...warnings],
  };
}

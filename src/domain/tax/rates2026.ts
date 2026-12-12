/**
 * Ставки, лимиты и взносы РФ на 2026 год.
 *
 * Один источник правды для калькулятора. Числа сверены с официальными
 * публикациями ФНС и СФР; ссылки — в `sources`. При смене года файл
 * пересобирается целиком, а не правится точечно.
 */
export type RateSource = {
  label: string;
  url: string;
};

export const RATES_2026 = {
  year: 2026,

  /** Совокупный фиксированный взнос ИП «за себя». */
  fixedContributions: 57_390,

  /** 1% с дохода свыше 300 000 ₽. */
  additionalContributionThreshold: 300_000,
  additionalContributionRate: 0.01,
  additionalContributionCap: 321_818,

  npd: {
    /** Предел дохода на НПД. */
    limit: 2_400_000,
    rates: {
      individuals: 0.04,
      legalEntities: 0.06,
    },
    /** Единовременный вычет, уменьшающий сам налог. */
    deduction: 10_000,
  },

  usn: {
    revenueLimit: 490_500_000,
    /** Порог, выше которого на УСН может возникнуть НДС. */
    vatWarningThreshold: 20_000_000,
    maxEmployees: 130,
    incomeRate: 0.06,
    incomeRateMin: 0.01,
    incomeRateMax: 0.06,
    profitRate: 0.15,
    profitRateMin: 0.05,
    profitRateMax: 0.15,
    /** Минимальный налог на УСН «доходы минус расходы». */
    minTaxRate: 0.01,
  },

  patent: {
    revenueLimit: 20_000_000,
    maxEmployees: 15,
    rate: 0.06,
    rateMin: 0,
    rateMax: 0.06,
  },

  sources: [
    {
      label: 'СФР: фиксированные взносы ИП и 1% в 2026 году',
      url: 'https://sfr.gov.ru/employers/IP_i_samozanyatym/',
    },
    {
      label: 'ФНС: УСН с 2026 года — лимиты 490,5 млн и ставки 6/15%',
      url: 'https://data.nalog.ru/rn66/news/activities_fts/16605343/',
    },
    {
      label: 'ФНС: патент 2026 — лимит 20 млн и уменьшение на взносы',
      url: 'https://www.nalog.gov.ru/rn51/news/seminar/16610477/',
    },
    {
      label: 'ФНС: уменьшение налога на УСН и патенте, лимит 50% с работниками',
      url: 'https://www.nalog.gov.ru/rn93/news/activities_fts/16633718/',
    },
    {
      label: 'ФНС: НПД — ставки 4/6% и лимит 2,4 млн',
      url: 'https://npd.nalog.ru/',
    },
    {
      label: 'ФНС: вычет НПД 10 000 ₽ уменьшает налог',
      url: 'https://data.nalog.ru/rn87/news/activities_fts/16643940/',
    },
    {
      label: '1С: 1% на УСН «доходы минус расходы» считается с прибыли',
      url: 'https://its.1c.ru/db/content/socsec23/src/100200_%d0%bf_%d0%b8%d0%bf%20%d1%83%d1%81%d0%bd%20%d0%b4-%d1%80_2026.htm',
    },
    {
      label: 'Главбух: 1% на патенте считается с потенциального дохода',
      url: 'https://www.glavbukh.ru/izmeneniya_2017/art/390875',
    },
  ],
} as const;

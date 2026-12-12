const money = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
const percent = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });

export const formatMoney = (value: number): string => `${money.format(Math.round(value))} ₽`;

export const formatPercent = (value: number): string => `${percent.format(value)}%`;

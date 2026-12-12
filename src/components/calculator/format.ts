const money = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
const percent = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });

export const formatMoney = (value: number): string => `${money.format(Math.round(value))} ₽`;

export const formatPercent = (value: number): string => `${percent.format(value)}%`;

/** В аналитику уходит диапазон, а не точный доход: это персональные данные. */
export function revenueBucket(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '0';
  if (value <= 300_000) return 'до 300 тыс.';
  if (value <= 2_400_000) return '300 тыс. — 2,4 млн';
  if (value <= 20_000_000) return '2,4 — 20 млн';
  return 'больше 20 млн';
}

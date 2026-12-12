import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { track } from '../../analytics';
import { Calculator } from './Calculator';
import { formatMoney, formatPercent, revenueBucket } from './format';

vi.mock('../../analytics', () => ({ track: vi.fn() }));

beforeEach(() => {
  vi.mocked(track).mockClear();
});

async function typeInto(label: string, value: string): Promise<void> {
  const field = screen.getByLabelText(label);
  await userEvent.clear(field);
  await userEvent.type(field, value);
}

async function submit(): Promise<void> {
  await userEvent.click(screen.getByRole('button', { name: 'Рассчитать' }));
}

function card(name: string): HTMLElement {
  return screen.getByRole('article', { name });
}

describe('Calculator: форма', () => {
  it('показывает поля и не показывает результат до отправки', () => {
    render(<Calculator />);

    expect(screen.getByRole('heading', { level: 2, name: 'Калькулятор налогов' })).toBeInTheDocument();
    expect(screen.getByLabelText('Статус')).toBeInTheDocument();
    expect(screen.getByLabelText('Годовой доход, ₽')).toBeInTheDocument();
    expect(screen.getByLabelText('Расходы за год, ₽')).toBeInTheDocument();
    expect(screen.getByLabelText('Сотрудников')).toBeInTheDocument();
    expect(screen.getByLabelText('Доходы по НПД')).toBeInTheDocument();
    expect(screen.getByLabelText('Потенциальный доход по патенту, ₽')).toBeInTheDocument();
    expect(screen.getByText(/Введите цифры и нажмите/)).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('по умолчанию стоит ИП и доходы от юрлиц', () => {
    render(<Calculator />);

    expect(screen.getByLabelText('Статус')).toHaveValue('ip');
    expect(screen.getByLabelText('Доходы по НПД')).toHaveValue('legalEntities');
  });

  it('показывает ставки 6/15/6 в дополнительных полях', () => {
    render(<Calculator />);

    expect(screen.getByLabelText('УСН «доходы», %')).toHaveValue(6);
    expect(screen.getByLabelText('УСН «доходы минус расходы», %')).toHaveValue(15);
    expect(screen.getByLabelText('Патент, %')).toHaveValue(6);
  });
});

describe('Calculator: расчёт', () => {
  it('на 1 млн от юрлиц выгоднее НПД — 50 000 ₽', async () => {
    render(<Calculator />);
    await typeInto('Годовой доход, ₽', '1000000');
    await submit();

    expect(screen.getByRole('status')).toHaveTextContent(/Выгоднее: НПД/);
    expect(screen.getByRole('status')).toHaveTextContent(/50\s*000\s*₽/);

    const npd = card('НПД');
    expect(within(npd).getAllByText(/50\s*000\s*₽/).length).toBeGreaterThan(0);
  });

  it('на 1 млн от физлиц НПД — 30 000 ₽', async () => {
    render(<Calculator />);
    await typeInto('Годовой доход, ₽', '1000000');
    await userEvent.selectOptions(screen.getByLabelText('Доходы по НПД'), 'individuals');
    await submit();

    expect(screen.getByRole('status')).toHaveTextContent(/30\s*000\s*₽/);
  });

  it('на 2 млн УСН «доходы» — 120 000 ₽ с учётом взносов', async () => {
    render(<Calculator />);
    await typeInto('Годовой доход, ₽', '2000000');
    await submit();

    const usn = card('УСН «доходы» 6%');
    expect(within(usn).getByText(/120\s*000\s*₽/)).toBeInTheDocument();
    expect(within(usn).getByText(/45\s*610\s*₽/)).toBeInTheDocument();
    expect(within(usn).getByText(/74\s*390\s*₽/)).toBeInTheDocument();
  });

  it('с сотрудником НПД становится недоступен', async () => {
    render(<Calculator />);
    await typeInto('Годовой доход, ₽', '1000000');
    await typeInto('Сотрудников', '1');
    await submit();

    const npd = card('НПД');
    expect(within(npd).getByText(/наёмными работниками/)).toBeInTheDocument();
  });

  it('самозанятому без ИП УСН и патент недоступны, сотрудники выключены', async () => {
    render(<Calculator />);
    await userEvent.selectOptions(screen.getByLabelText('Статус'), 'selfEmployed');

    expect(screen.getByLabelText('Сотрудников')).toBeDisabled();
    await submit();

    expect(within(card('УСН «доходы» 6%')).getByText(/только ИП/)).toBeInTheDocument();
    expect(within(card('Патент')).getByText(/только ИП/)).toBeInTheDocument();
  });

  it('патент с потенциальным доходом 600 тыс. — 60 390 ₽', async () => {
    render(<Calculator />);
    await typeInto('Годовой доход, ₽', '1000000');
    await typeInto('Потенциальный доход по патенту, ₽', '600000');
    await submit();

    const patent = card('Патент');
    expect(within(patent).getAllByText(/60\s*390\s*₽/).length).toBeGreaterThan(0);
  });

  it('выше 2,4 млн предупреждает, что НПД недоступен', async () => {
    render(<Calculator />);
    await typeInto('Годовой доход, ₽', '3000000');
    await submit();

    expect(screen.getAllByText(/НПД недоступен/).length).toBeGreaterThan(0);
    expect(within(card('НПД')).getByText(/2,4 млн/)).toBeInTheDocument();
  });

  it('после отправки результат обновляется без повторной кнопки', async () => {
    render(<Calculator />);
    await typeInto('Годовой доход, ₽', '1000000');
    await submit();

    await typeInto('Годовой доход, ₽', '2000000');

    expect(screen.getByRole('status')).toHaveTextContent(/110\s*000\s*₽/);
  });

  it('отправляет событие calc_result с лучшим режимом и диапазоном дохода', async () => {
    render(<Calculator />);
    await typeInto('Годовой доход, ₽', '1000000');
    await submit();

    expect(track).toHaveBeenCalledWith('calc_result', {
      best: 'npd',
      revenue_bucket: '300 тыс. — 2,4 млн',
      status: 'ip',
      employees: false,
    });

    const props = vi
      .mocked(track)
      .mock.calls.find(([event]) => event === 'calc_result')?.[1];
    expect(props).not.toHaveProperty('revenue');
  });

  it('отправляет calc_started один раз при первом вводе', async () => {
    render(<Calculator />);
    await typeInto('Годовой доход, ₽', '1000000');
    await typeInto('Годовой доход, ₽', '2000000');

    const started = vi
      .mocked(track)
      .mock.calls.filter(([event]) => event === 'calc_started');
    expect(started).toHaveLength(1);
    expect(started[0][1]).toEqual({ status: 'ip', employees: false });
  });

  it('показывает предупреждения по условиям', async () => {
    render(<Calculator />);
    await typeInto('Годовой доход, ₽', '3000000');
    await submit();

    expect(screen.getAllByText(/доход выше 2,4 млн/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/патент не рассчитан/i).length).toBeGreaterThan(0);
  });
});

describe('Calculator: форматирование', () => {
  it('деньги и проценты в русском формате', () => {
    expect(formatMoney(50_000)).toMatch(/50\s*000\s*₽/);
    expect(formatPercent(6.4)).toBe('6,4%');
  });

  it('доход уходит в аналитику диапазоном, а не точной суммой', () => {
    expect(revenueBucket(0)).toBe('0');
    expect(revenueBucket(100_000)).toBe('до 300 тыс.');
    expect(revenueBucket(1_000_000)).toBe('300 тыс. — 2,4 млн');
    expect(revenueBucket(5_000_000)).toBe('2,4 — 20 млн');
    expect(revenueBucket(50_000_000)).toBe('больше 20 млн');
  });

  it('блок результата объявлен для скринридера', async () => {
    const { container } = render(<Calculator />);
    await submit();

    expect(container.querySelector('[aria-live="polite"]')).toBeInTheDocument();
  });
});

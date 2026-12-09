import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('рендерит переданный текст', () => {
    render(<Button>Сохранить</Button>);

    expect(screen.getByRole('button', { name: 'Сохранить' })).toBeInTheDocument();
  });

  it('вызывает обработчик клика', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Жми</Button>);

    await userEvent.click(screen.getByRole('button', { name: 'Жми' }));

    expect(onClick).toHaveBeenCalledOnce();
  });

  it('по умолчанию type=button, чтобы случайно не отправить форму', () => {
    render(<Button>Жми</Button>);

    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
  });

  it('в состоянии disabled не вызывает обработчик', async () => {
    const onClick = vi.fn();
    render(
      <Button onClick={onClick} disabled>
        Жми
      </Button>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Жми' }));

    expect(onClick).not.toHaveBeenCalled();
  });

  it('по умолчанию использует стили primary', () => {
    render(<Button>Жми</Button>);

    expect(screen.getByRole('button').className).toContain('bg-teal-300');
  });

  it('secondary не тащит стили primary', () => {
    render(<Button variant="secondary">Жми</Button>);

    const className = screen.getByRole('button').className;
    expect(className).toContain('border-slate-600');
    expect(className).not.toContain('bg-teal-300');
  });

  it('сохраняет внешний className', () => {
    render(<Button className="w-full">Жми</Button>);

    expect(screen.getByRole('button').className).toContain('w-full');
  });
});

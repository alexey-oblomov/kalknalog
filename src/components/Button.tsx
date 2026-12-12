import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  children: ReactNode;
};

type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  variant?: Variant;
  children: ReactNode;
};

const BASE =
  'inline-flex items-center justify-center rounded-xl px-5 py-3 text-base font-semibold transition disabled:cursor-not-allowed disabled:opacity-50';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-teal-300 text-teal-950 hover:bg-teal-200',
  secondary: 'border border-slate-600 text-slate-100 hover:border-slate-400',
};

export function Button({
  variant = 'primary',
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={[BASE, VARIANTS[variant], className].join(' ').trim()} {...rest}>
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = 'primary',
  className = '',
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <a className={[BASE, VARIANTS[variant], className].join(' ').trim()} {...rest}>
      {children}
    </a>
  );
}

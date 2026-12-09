import type { ReactNode } from 'react';
import site from '../site.json';

type LayoutProps = {
  children: ReactNode;
};

/**
 * Каркас страницы: шапка, основной блок, подвал.
 * Ссылки на оферту и политику ПД ведут на страницы, которых пока нет —
 * их создаём на этапе 1 вместе с приёмом платежей (см. README).
 */
export function Layout({ children }: LayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-5 py-4">
          <a href="/" className="text-lg font-semibold">
            {site.name}
          </a>
          <nav className="flex gap-4 text-sm text-slate-400">
            <a href="/oferta/" className="hover:text-slate-200">
              Оферта
            </a>
            <a href="/privacy/" className="hover:text-slate-200">
              Политика ПД
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12">{children}</main>

      <footer className="border-t border-slate-800">
        <div className="mx-auto w-full max-w-3xl px-5 py-6 text-sm text-slate-400">
          <p>© {new Date().getFullYear()} {site.name}</p>
        </div>
      </footer>
    </div>
  );
}

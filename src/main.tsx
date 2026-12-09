import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { initErrorTracking, installGlobalErrorHandlers } from './lib/errors';
import './index.css';

const container = document.getElementById('root');
if (!container) throw new Error('Не найден контейнер #root');

// Без VITE_SENTRY_DSN SDK не грузится, но ошибки всё равно уходят в Метрику.
installGlobalErrorHandlers();
void initErrorTracking();

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
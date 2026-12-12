import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { App } from './App';
import { getData, setData } from './lib/storage';
import { updateProgress } from './lib/session';

// Dev-server-only hook for exercising timer warnings and expiry; removed from production builds.
if (import.meta.env.DEV) Object.assign(window, { __sim: { getData, setData, updateProgress } });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AdoptionPanel } from './AdoptionPanel';
import './demo.css';

const root = createRoot(document.getElementById('root')!);
root.render(
  <StrictMode>
    <AdoptionPanel />
  </StrictMode>,
);

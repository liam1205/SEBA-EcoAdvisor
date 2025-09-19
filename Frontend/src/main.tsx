import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.scss';
import './index.css';
import App from './App.tsx';
import { BrowserRouter } from 'react-router-dom';
import 'primereact/resources/themes/lara-light-blue/theme.css';

import 'primeicons/primeicons.css';

createRoot(document.getElementById('root')!).render(
    <BrowserRouter>
        <StrictMode>
            <App />
        </StrictMode>
    </BrowserRouter>
);

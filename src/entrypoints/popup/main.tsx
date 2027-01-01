import { Toast } from '@base-ui/react/toast';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import '@/assets/tailwind.css';
import './style.css';

ReactDOM.createRoot(document.getElementById('app')!).render(
    <React.StrictMode>
        <Toast.Provider>
            <App />
        </Toast.Provider>
    </React.StrictMode>
);

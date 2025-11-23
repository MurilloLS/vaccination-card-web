import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';

import { AuthProvider } from './context/AuthContext.tsx'; 
import AppRouter from './router/AppRouter.tsx';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
        {/* O Roteador gerencia a navegação e a proteção das telas */}
        <AppRouter /> 
    </AuthProvider>
  </React.StrictMode>,
);
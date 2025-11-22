import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';
// Importação do Provider
import { AuthProvider } from './context/AuthContext.tsx'; 

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {/* Envolvemos a App no AuthProvider para que o contexto de sessão seja global */}
    <AuthProvider>
        <App />
    </AuthProvider>
  </React.StrictMode>,
);
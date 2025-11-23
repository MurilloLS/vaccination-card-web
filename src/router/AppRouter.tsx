import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; 

import DefaultLayout from '../components/common/DefaultLayout'; 

import DashboardPage from '../pages/DashboardPage';
import VaccineCatalogPage from '../pages/VaccineCatalogPage';
import PersonCardPage from '../pages/PersonCardPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import NotFoundPage from '../pages/NotFoundPage';



// Componente de Carregamento Simples (Pode personalizar)
const LoadingScreen = () => (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 text-indigo-600">
        <svg className="animate-spin h-8 w-8 mr-3" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12"r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        Carregando sessão...
    </div>
);

// Componente para rotas que exigem autenticação
const ProtectedRoute: React.FC<{ element: React.ReactNode }> = ({ element }) => {
    const { isAuthenticated, loading } = useAuth(); // Pegamos o loading

    if (loading) return <LoadingScreen />; // Espera...

    return isAuthenticated ? <DefaultLayout>{element}</DefaultLayout> : <Navigate to="/login" replace />;
};


// Componente para rotas que exigem Admin
const AdminRoute: React.FC<{ element: React.ReactNode }> = ({ element }) => {
    const { isAuthenticated, isAdmin, loading } = useAuth(); // Pegamos o loading

    if (loading) return <LoadingScreen />; // Espera...
    
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    if (!isAdmin) return <Navigate to="/" replace />;
    
    return <DefaultLayout>{element}</DefaultLayout>;
};

const AppRouter: React.FC = () => {
    return (
        <BrowserRouter>
            <Routes>
                {/* -------------------- Rotas Públicas -------------------- */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                
                {/* -------------------- Rotas Protegidas (Geral: USER e ADMIN) -------------------- */}
                <Route path="/" element={<ProtectedRoute element={<DashboardPage />} />} />
                <Route path="/person/:id" element={<ProtectedRoute element={<PersonCardPage />} />} />

                {/* -------------------- Rotas Protegidas (Somente ADMIN) -------------------- */}
                <Route path="/catalog" element={<AdminRoute element={<VaccineCatalogPage />} />} />

                {/* -------------------- Catch-all (404) -------------------- */}
                <Route path="*" element={<NotFoundPage />} />
            </Routes>
        </BrowserRouter>
    );
};

export default AppRouter;
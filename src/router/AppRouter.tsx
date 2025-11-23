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


// Componente para rotas que exigem autenticação
const ProtectedRoute: React.FC<{ element: React.ReactNode }> = ({ element }) => {
    const { isAuthenticated } = useAuth();
    return isAuthenticated ? <DefaultLayout>{element}</DefaultLayout> : <Navigate to="/login" replace />;
};

// Componente para rotas que exigem Admin
const AdminRoute: React.FC<{ element: React.ReactNode }> = ({ element }) => {
    const { isAuthenticated, isAdmin } = useAuth();
    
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
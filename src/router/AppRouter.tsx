import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; 

import DashboardPage from '../pages/DashboardPage';
import VaccineCatalogPage from '../pages/VaccineCatalogPage';
import PersonCardPage from '../pages/PersonCardPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import NotFoundPage from '../pages/NotFoundPage'; // Página 404/Fallback




// --- Componentes de Proteção de Rotas (SRP) ---

interface ProtectedRouteProps {
    children?: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
    const { isAuthenticated } = useAuth();
    
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    
    return children ? <>{children}</> : <Outlet />;
};

const AdminRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
    const { isAdmin } = useAuth();
    
    if (!isAdmin) {
        return <Navigate to="/" replace />; 
    }

    return children ? <>{children}</> : <Outlet />;
};


// --- Roteador Principal ---

const AppRouter: React.FC = () => {
    return (
        <BrowserRouter>
            <Routes>
                {/* -------------------- Rotas Públicas -------------------- */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                
                {/* -------------------- Rotas Protegidas (Geral) -------------------- */}
                <Route element={<ProtectedRoute />}>
                    <Route path="/" element={<DashboardPage />} />
                    <Route path="/person/:id" element={<PersonCardPage />} />

                    {/* -------------------- Rotas Protegidas (Admin) -------------------- */}
                    {/* A tela do catálogo de vacinas é exclusiva do Admin */}
                    <Route path="/catalog" element={<AdminRoute><VaccineCatalogPage /></AdminRoute>} />
                </Route>

                {/* -------------------- Catch-all (404) -------------------- */}
                <Route path="*" element={<NotFoundPage />} />
            </Routes>
        </BrowserRouter>
    );
};

export default AppRouter;
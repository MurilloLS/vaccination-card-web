import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface NavLinkProps {
    to: string;
    label: string;
    icon: React.ReactNode;
}

const NavLink: React.FC<NavLinkProps> = ({ to, label, icon }) => {
    const location = useLocation();
    const isActive = location.pathname === to;
    
    // Classes Tailwind para o link ativo/inativo
    const baseClasses = "flex items-center px-4 py-2 rounded-lg transition-colors";
    const activeClasses = "bg-indigo-100 text-indigo-700 font-semibold";
    const inactiveClasses = "text-gray-600 hover:bg-gray-200";

    return (
        <Link to={to} className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses}`}>
            {icon}
            <span className="ml-3">{label}</span>
        </Link>
    );
};

const Sidebar: React.FC = () => {
    const { isAdmin } = useAuth(); // <--- CHAVE PARA O RBAC VISUAL

    return (
        <nav className="w-64 bg-white shadow-xl pt-4 fixed left-0 top-16 bottom-0 z-5 overflow-y-auto">
            <div className="px-4 space-y-2">
                {/* Link: Dashboard (Comum a todos) */}
                <NavLink 
                    to="/" 
                    label="Pacientes (Dashboard)"
                    icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M3 14h18m-9-4v8m-7-8h14"></path></svg>}
                />

                {/* Link: Catálogo (RBAC VISUAL) */}
                {isAdmin && (
                    <NavLink 
                        to="/catalog" 
                        label="Catálogo de Vacinas"
                        icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.46 9.208 5 7.5 5S4.168 5.46 3 6.253v13C4.168 18.46 5.832 18 7.5 18s3.332.46 4.5 1.253m0-13C13.168 5.46 14.792 5 16.5 5s3.332.46 4.5 1.253v13C19.832 18.46 18.168 18 16.5 18s-3.332.46-4.5 1.253"></path></svg>}
                    />
                )}
            </div>
            
            {/* Opcional: Footer de Role */}
            <div className="absolute bottom-0 w-full p-4 border-t text-center">
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${isAdmin ? 'bg-red-200 text-red-800' : 'bg-green-200 text-green-800'}`}>
                    PERFIL: {isAdmin ? 'ADMIN' : 'USER'}
                </span>
            </div>
        </nav>
    );
};

export default Sidebar;
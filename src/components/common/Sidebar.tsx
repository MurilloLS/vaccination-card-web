import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
    isOpen: boolean;
    closeSidebar: () => void;
}

interface NavLinkProps {
    to: string;
    label: string;
    icon: React.ReactNode;
    onClick?: () => void;
}

const NavLink: React.FC<NavLinkProps> = ({ to, label, icon, onClick }) => {
    const location = useLocation();
    const isActive = location.pathname === to;
    
    const baseClasses = "flex items-center px-4 py-3 rounded-lg transition-colors mb-1";
    const activeClasses = "bg-indigo-100 text-indigo-700 font-semibold";
    const inactiveClasses = "text-gray-600 hover:bg-gray-200 hover:text-gray-900";

    return (
        <Link to={to} onClick={onClick} className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses}`}>
            {icon}
            <span className="ml-3">{label}</span>
        </Link>
    );
};

const Sidebar: React.FC<SidebarProps> = ({ isOpen, closeSidebar }) => {
    const { isAdmin } = useAuth(); //

    return (
        <>
            {/* Overlay Escuro (Fundo Preto) - Só aparece no Mobile quando aberto */}
            <div 
                className={`fixed inset-0 z-30 bg-gray-900/50 transition-opacity lg:hidden ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={closeSidebar}
            />

            {/* A Barra Lateral em si */}
            <nav className={`
                fixed top-16 bottom-0 left-0 z-40 w-64 bg-white shadow-xl overflow-y-auto transition-transform duration-300 ease-in-out
                lg:translate-x-0 lg:static lg:z-auto lg:shadow-none lg:border-r lg:border-gray-200
                ${isOpen ? 'translate-x-0' : '-translate-x-full'}
            `}>
                <div className="px-4 py-6 space-y-2">
                    <NavLink 
                        to="/" 
                        label="Pacientes (Dashboard)"
                        onClick={closeSidebar}
                        icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M3 14h18m-9-4v8m-7-8h14"></path></svg>}
                    />

                    {isAdmin && (
                        <NavLink 
                            to="/catalog" 
                            label="Catálogo de Vacinas"
                            onClick={closeSidebar}
                            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.46 9.208 5 7.5 5S4.168 5.46 3 6.253v13C4.168 18.46 5.832 18 7.5 18s3.332.46 4.5 1.253m0-13C13.168 5.46 14.792 5 16.5 5s3.332.46 4.5 1.253v13C19.832 18.46 18.168 18 16.5 18s-3.332.46-4.5 1.253"></path></svg>}
                        />
                    )}
                </div>
                
                {/* Rodapé do Perfil */}
                <div className="absolute bottom-0 w-full p-4 border-t bg-white">
                    <span className={`inline-block w-full text-center text-xs font-bold px-2 py-1 rounded-full ${isAdmin ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                        PERFIL: {isAdmin ? 'ADMIN' : 'USER'}
                    </span>
                </div>
            </nav>
        </>
    );
};

export default Sidebar;
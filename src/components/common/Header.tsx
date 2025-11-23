import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

// Recebe a função para abrir/fechar o menu
interface HeaderProps {
    toggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ toggleSidebar }) => {
    const { signOut, user } = useAuth();
    const navigate = useNavigate();

    const handleSignOut = () => {
        signOut();
        navigate('/login', { replace: true });
    };

    return (
        <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-white shadow-md flex items-center justify-between px-4 sm:px-8">
            
            <div className="flex items-center">
                {/* BOTÃO HAMBÚRGUER NOVO */}
                <button 
                    onClick={toggleSidebar}
                    className="mr-4 p-2 rounded-md text-gray-600 hover:bg-gray-100 hover:text-indigo-600 focus:outline-none lg:hidden"
                    title="Abrir Menu"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path>
                    </svg>
                </button>

                <div className="text-xl font-bold text-indigo-600 truncate">
                    💉 Vaccination Card
                </div>
            </div>
            
            <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-600 hidden sm:inline">
                    Logado como: <span className="font-semibold">{user?.username}</span>
                </span>
                
                <button
                    onClick={handleSignOut}
                    className="flex items-center text-sm font-medium text-red-600 hover:text-red-800 transition duration-150"
                >
                    <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                    <span className="hidden sm:inline">Sair</span>
                </button>
            </div>
        </header>
    );
};

export default Header;
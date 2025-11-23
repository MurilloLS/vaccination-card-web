import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Header: React.FC = () => {
    const { signOut, user } = useAuth();
    const navigate = useNavigate();

    const handleSignOut = () => {
        signOut();
        navigate('/login', { replace: true });
    };

    return (
        <header className="fixed top-0 left-0 right-0 z-10 h-16 bg-white shadow-md flex items-center justify-between px-8">
            <div className="text-xl font-bold text-indigo-600">
                💉 Vaccination Card Web
            </div>
            
            <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-600 hidden sm:inline">
                    Logado como: <span className="font-semibold">{user?.username}</span>
                </span>
                
                <button
                    onClick={handleSignOut}
                    className="flex items-center text-sm font-medium text-red-600 hover:text-red-800 transition duration-150"
                >
                    <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                    Sair
                </button>
            </div>
        </header>
    );
};

export default Header;
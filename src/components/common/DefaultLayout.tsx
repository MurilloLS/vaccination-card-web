import React from 'react';
import Header from './Header';
import Sidebar from './Sidebar';

interface DefaultLayoutProps {
    children: React.ReactNode;
}

const DefaultLayout: React.FC<DefaultLayoutProps> = ({ children }) => {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Header (Topo) */}
            <Header /> 
            
            <div className="flex flex-1 pt-16"> {/* pt-16 é a altura do Header */}
                {/* Sidebar (Lateral) */}
                <Sidebar />
                
                {/* Conteúdo Principal */}
                <main className="flex-1 p-8 overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default DefaultLayout;
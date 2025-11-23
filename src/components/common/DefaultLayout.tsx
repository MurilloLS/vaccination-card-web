import React, { useState } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';

interface DefaultLayoutProps {
    children: React.ReactNode;
}

const DefaultLayout: React.FC<DefaultLayoutProps> = ({ children }) => {
    // Estado para controlar se o menu está aberto (no mobile)
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Passamos a função de toggle para o Header */}
            <Header toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} /> 
            
            <div className="flex flex-1 pt-16">
                {/* Passamos o estado para a Sidebar */}
                <Sidebar 
                    isOpen={isSidebarOpen} 
                    closeSidebar={() => setIsSidebarOpen(false)} 
                />
                
                {/* Conteúdo Principal */}
                <main className="flex-1 p-4 sm:p-8 overflow-y-auto w-full">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default DefaultLayout;
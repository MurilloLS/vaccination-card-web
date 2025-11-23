import React, { useState } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import { Toaster } from 'sonner'; 

interface DefaultLayoutProps {
    children: React.ReactNode;
}

const DefaultLayout: React.FC<DefaultLayoutProps> = ({ children }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Componente que renderiza os avisos */}
            <Toaster position="top-right" richColors expand={true} /> 

            <Header toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} /> 
            
            <div className="flex flex-1 pt-16">
                <Sidebar 
                    isOpen={isSidebarOpen} 
                    closeSidebar={() => setIsSidebarOpen(false)} 
                />
                
                <main className="flex-1 p-4 sm:p-8 overflow-y-auto w-full">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default DefaultLayout;
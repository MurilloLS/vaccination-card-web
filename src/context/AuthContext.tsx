import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { AuthResponseDto } from '../types'; 

// 1. Definição da Interface do Contexto
interface AuthContextType {
    user: AuthResponseDto | null;
    isAdmin: boolean;
    isAuthenticated: boolean;
    signIn: (username: string, token: string, role: 'ADMIN' | 'USER') => void; // Apenas simulação, a chamada real virá do hook
    signOut: () => void;
}

// Valores iniciais padrão
const initialAuthContext: AuthContextType = {
    user: null,
    isAdmin: false,
    isAuthenticated: false,
    signIn: () => {},
    signOut: () => {},
};

// 2. Criação do Contexto
const AuthContext = createContext<AuthContextType>(initialAuthContext);

// 3. Provedor do Contexto
interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    // Estado de sessão
    const [user, setUser] = useState<AuthResponseDto | null>(null);

    // Efeito para carregar a sessão do LocalStorage no início
    useEffect(() => {
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');

        if (storedToken && storedUser) {
            try {
                // Parse do usuário (precisa da role, que assumimos estar no JSON)
                const parsedUser: AuthResponseDto = JSON.parse(storedUser);
                
                setUser({
                    ...parsedUser,
                    token: storedToken,
                    // Garante que a role seja 'ADMIN' ou 'USER'
                    role: parsedUser.role === 'ADMIN' ? 'ADMIN' : 'USER'
                });
            } catch (e) {
                console.error("Failed to parse user data from localStorage", e);
                localStorage.clear(); // Limpa dados corrompidos
            }
        }
    }, []);

    // Função de Login
    const signIn = (
        username: string, 
        token: string, 
        role: 'ADMIN' | 'USER'
    ) => {
        // Simulação de autenticação (os dados virão do DTO real da API)
        const userData: AuthResponseDto = { id: 1, username, token, role };

        // Persistência: Armazena token e dados no LocalStorage
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));

        setUser(userData);
    };

    // Função de Logout
    const signOut = () => {
        localStorage.clear();
        setUser(null);
    };

    // Objeto de valor para o Provedor
    const value = {
        user,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'ADMIN', // A flag de segurança (RBAC)
        signIn,
        signOut,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// 4. Custom Hook de Consumo
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        // Garante que useAuth só é chamado dentro do AuthProvider
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { AuthResponseDto } from '../types'; 
// Importamos a função de API e a tipagem do request
import { login, type LoginRequest } from '../api/auth'; 

// 1. Definição da Interface do Contexto
interface AuthContextType {
    user: AuthResponseDto | null;
    isAdmin: boolean;
    isAuthenticated: boolean;
    signIn: (data: LoginRequest) => Promise<AuthResponseDto>; 
    signOut: () => void;
}

// 1. Adicionamos 'loading' à interface
interface AuthContextType {
    user: AuthResponseDto | null;
    isAdmin: boolean;
    isAuthenticated: boolean;
    loading: boolean; // <--- NOVO
    signIn: (data: LoginRequest) => Promise<AuthResponseDto>; 
    signOut: () => void;
}

const initialAuthContext: AuthContextType = {
    user: null,
    isAdmin: false,
    isAuthenticated: false,
    loading: true,
    signIn: () => Promise.reject(new Error('AuthContext não inicializado!')), 
    signOut: () => console.warn('signOut called before AuthProvider was mounted.'),
};

// 2. Criação do Contexto
const AuthContext = createContext<AuthContextType>(initialAuthContext);

// 3. Provedor do Contexto
interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<AuthResponseDto | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedToken = localStorage.getItem('token');
        const storedUserJson = localStorage.getItem('user');

        if (storedToken && storedUserJson) {
            try {
                const parsedUser: Omit<AuthResponseDto, 'token'> & { role: 'ADMIN' | 'USER' } = JSON.parse(storedUserJson);
                
                const fullUserData: AuthResponseDto = {
                    ...parsedUser,
                    token: storedToken,
                    role: parsedUser.role === 'ADMIN' ? 'ADMIN' : 'USER'
                };

                setUser(fullUserData);
            } catch (e) {
                console.error("Falha ao carregar dados do usuário do localStorage", e);
                localStorage.clear();
            }
        }
        setLoading(false);
    }, []);

    // Função de Login
    const signIn = async (data: LoginRequest): Promise<AuthResponseDto> => {
        try {
            const response = await login(data); 

            const role: 'ADMIN' | 'USER' = response.username === 'admin' ? 'ADMIN' : 'USER'; 
            
            const fullUserData: AuthResponseDto = {
                ...response,
                role: role,
            };

            localStorage.setItem('token', fullUserData.token);
            localStorage.setItem('user', JSON.stringify({ id: fullUserData.id, username: fullUserData.username, role: fullUserData.role })); 

            setUser(fullUserData);

            return fullUserData;

        } catch (error) {
            return Promise.reject(error);
        }
    };

    // Função de Logout
    const signOut = () => {
        localStorage.clear();
        setUser(null);
    };

    const value: AuthContextType = {
        user,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'ADMIN', 
        loading,
        signIn,
        signOut,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// 4. Custom Hook de Consumo
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
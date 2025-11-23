import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { login } from '../api/auth';
import { AxiosError } from 'axios';

// DTO de Request Local
interface LoginRequest {
    username: string;
    password: string;
}

const LoginPage: React.FC = () => {
    const [formData, setFormData] = useState<LoginRequest>({ username: '', password: '' });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const { signIn } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null); // Limpa erros anteriores
        setIsLoading(true);

        try {
            // A chamada ao signIn agora usa o serviço da API e atualiza o contexto
            await signIn(formData);
            
            // Redirecionamento após o login bem-sucedido
            navigate('/', { replace: true });

        } catch (err) {
            const axiosError = err as AxiosError;
            // Tratamento de erros: API C# retorna 401 para credenciais inválidas ou 400
            if (axiosError.response?.status === 401) {
                setError('Credenciais inválidas. Verifique seu usuário e senha.');
            } else if (axiosError.response?.data && typeof axiosError.response.data === 'object' && 'detail' in axiosError.response.data) {
                 // Tratamento de DomainException (se o GlobalExceptionHandler da API retornar 'detail')
                setError(String(axiosError.response.data.detail));
            } else {
                setError('Ocorreu um erro ao tentar conectar com a API.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 p-10 bg-white shadow-xl rounded-lg border border-gray-200">
                
                <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                    💉 Login - Carteira de Vacinação
                </h2>

                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <input type="hidden" name="remember" defaultValue="true" />
                    <div className="rounded-md shadow-sm -space-y-px">
                        <div>
                            <label htmlFor="username" className="sr-only">Usuário</label>
                            <input
                                id="username"
                                name="username"
                                type="text"
                                required
                                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                                placeholder="Usuário (Ex: admin, user)"
                                value={formData.username}
                                onChange={handleChange}
                            />
                        </div>
                        <div>
                            <label htmlFor="password" className="sr-only">Senha</label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                                placeholder="Senha (Ex: 123456)"
                                value={formData.password}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    {/* Exibição de Erro */}
                    {error && (
                        <div className="text-sm text-red-600 bg-red-100 p-3 rounded-md border border-red-200">
                            {error}
                        </div>
                    )}
                    
                    <div>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                        >
                            {isLoading ? 'Aguarde...' : 'Entrar'}
                        </button>
                    </div>

                    <div className="text-center">
                        <p className="text-sm">
                            Não tem conta? {' '}
                            <button
                                type="button"
                                onClick={() => navigate('/register')}
                                className="font-medium text-indigo-600 hover:text-indigo-500"
                            >
                                Cadastre-se
                            </button>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default LoginPage;
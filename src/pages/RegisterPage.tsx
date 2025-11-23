import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { register } from '../api/auth'; // Importa o serviço direto da API
import { AxiosError } from 'axios';

const RegisterPage: React.FC = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        confirmPassword: ''
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        // 1. Validação Local
        if (formData.password !== formData.confirmPassword) {
            setError("As senhas não conferem.");
            return;
        }

        if (formData.password.length < 6) {
            setError("A senha deve ter pelo menos 6 caracteres.");
            return;
        }

        setIsLoading(true);

        try {
            // 2. Chamada à API
            await register({ 
                username: formData.username, 
                password: formData.password 
            });
            
            setSuccess(true);
            // Redireciona após 2 segundos para o usuário ver a mensagem de sucesso
            setTimeout(() => {
                navigate('/login');
            }, 2000);

        } catch (err) {
            const axiosError = err as AxiosError;
            // Tratamento de erros da API (ex: Usuário já existe)
            if (axiosError.response?.status === 400) {
                const detail = (axiosError.response.data as any).detail || "Dados inválidos.";
                setError(detail);
            } else if (axiosError.response?.status === 409) {
                setError("Este nome de usuário já está em uso.");
            } else {
                setError("Falha ao registrar. Tente novamente mais tarde.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-50 to-blue-200 p-4">
            <div className="max-w-md w-full bg-white/90 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 overflow-hidden">
                
                <div className="bg-brand-600 p-8 text-center">
                    <h2 className="text-2xl font-bold text-white tracking-tight">Crie sua Conta</h2>
                    <p className="text-brand-100 mt-2 text-sm">Junte-se ao VaccinationCard</p>
                </div>

                <div className="p-8">
                    {success ? (
                        <div className="text-center py-8 animate-fade-in">
                            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
                                <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-medium text-gray-900">Cadastro realizado!</h3>
                            <p className="mt-2 text-sm text-gray-500">Redirecionando para o login...</p>
                        </div>
                    ) : (
                        <form className="space-y-5" onSubmit={handleSubmit}>
                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-600 ml-1">Usuário</label>
                                <input
                                    name="username"
                                    type="text"
                                    required
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 transition-all outline-none bg-gray-50 focus:bg-white"
                                    placeholder="Escolha um nome de usuário"
                                    value={formData.username}
                                    onChange={handleChange}
                                />
                            </div>
                            
                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-600 ml-1">Senha</label>
                                <input
                                    name="password"
                                    type="password"
                                    required
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 transition-all outline-none bg-gray-50 focus:bg-white"
                                    placeholder="Mínimo 6 caracteres"
                                    value={formData.password}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-gray-600 ml-1">Confirmar Senha</label>
                                <input
                                    name="confirmPassword"
                                    type="password"
                                    required
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 transition-all outline-none bg-gray-50 focus:bg-white"
                                    placeholder="Repita a senha"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                />
                            </div>

                            {error && (
                                <div className="flex items-center p-4 text-sm text-red-800 rounded-xl bg-red-50 border border-red-100" role="alert">
                                    <span className="font-medium">{error}</span>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-3.5 px-4 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-lg shadow-brand-500/30 transition-all transform active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center"
                            >
                                {isLoading ? 'Cadastrando...' : 'Criar Conta'}
                            </button>

                            <div className="text-center mt-4">
                                <p className="text-sm text-gray-600">
                                    Já tem uma conta?{' '}
                                    <button
                                        type="button"
                                        onClick={() => navigate('/login')}
                                        className="font-bold text-brand-600 hover:text-brand-800 transition-colors"
                                    >
                                        Fazer Login
                                    </button>
                                </p>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;
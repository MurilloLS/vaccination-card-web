import http from './http';
import type { AuthResponseDto } from '../types';

// DTOs de Request (Payloads)
export interface LoginRequest {
    username: string;
    password: string;
}

interface RegisterRequest {
    username: string;
    password: string;
}

// 1. Endpoint de Login
export async function login(data: LoginRequest): Promise<AuthResponseDto> {
    try {
        // Mapeamos a rota Auth/login da sua API C#
        const response = await http.post<AuthResponseDto>('/Auth/login', data);
        
        // Assumindo que o DTO retornado está completo (Id, Username, Token e Role)
        return {
            ...response.data,
            role: response.data.username === 'admin' ? 'ADMIN' : 'USER' 
        };

    } catch (error) {
        throw error;
    }
}

// 2. Endpoint de Registro
export async function register(data: RegisterRequest): Promise<void> {
    await http.post('/Auth/register', data);
}
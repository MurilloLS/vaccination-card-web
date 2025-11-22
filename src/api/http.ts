import axios from 'axios';

// URL Base da API C# (Assumindo a porta padrão de desenvolvimento)
const API_BASE_URL = 'http://localhost:5000/api'; 

const http = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    // Permite cookies e cabeçalhos de autenticação em requisições de origem cruzada
    withCredentials: true, 
});

// Interceptor para injetar o JWT em CADA requisição
http.interceptors.request.use(
    (config) => {
        // Obter o token do armazenamento local (onde o AuthContext irá salvá-lo)
        const token = localStorage.getItem('token'); 
        
        if (token) {
            // Padrão JWT: Bearer {token}
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default http;
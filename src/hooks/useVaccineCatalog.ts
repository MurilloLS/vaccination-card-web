import { useState, useCallback } from 'react';
import VaccineService from '../api/vaccine';
import type { VaccineDto, CreateVaccineRequest, UpdateVaccineRequest } from '../types';
import { useAuth } from '../context/AuthContext'; 
import { AxiosError } from 'axios';

interface VaccineState {
    data: VaccineDto[];
    loading: boolean;
    error: string | null;
}

const initialState: VaccineState = {
    data: [],
    loading: false,
    error: null,
};

export const useVaccineCatalog = () => {
    const [state, setState] = useState<VaccineState>(initialState);
    const { isAdmin } = useAuth(); 

    // 1. Função de Carregamento de Dados
    const fetchVaccines = useCallback(async () => {
        setState(prev => ({ ...prev, loading: true, error: null }));
        try {
            const vaccines = await VaccineService.getAll();
            setState(prev => ({ ...prev, data: vaccines, loading: false }));
        } catch (error) {
            console.error("Falha ao carregar catálogo de vacinas:", error);
            const axiosError = error as AxiosError;
            
            const errorMessage = axiosError.response?.status === 403 
                               ? "Acesso negado. Você não tem permissão para visualizar o catálogo."
                               : "Falha ao carregar o catálogo de vacinas.";
                               
            setState(prev => ({ ...prev, error: errorMessage, loading: false }));
        }
    }, []);

    // 2. Funções de Mutação (CRUD)

    const createVaccine = useCallback(async (data: CreateVaccineRequest) => {
        if (!isAdmin) throw new Error("Acesso negado: Somente administradores podem cadastrar vacinas.");
        
        try {
            const newVaccine = await VaccineService.create(data);
            setState(prev => ({
                ...prev,
                data: [...prev.data, newVaccine].sort((a, b) => a.name.localeCompare(b.name))
            }));
            return newVaccine;
        } catch (err) {
            throw err;
        }
    }, [isAdmin]);

    const updateVaccine = useCallback(async (id: number, data: UpdateVaccineRequest) => {
        if (!isAdmin) throw new Error("Acesso negado: Somente administradores podem editar vacinas.");
        
        try {
            await VaccineService.update(id, data);
            setState(prev => ({
                ...prev,
                data: prev.data.map(v => v.id === id ? { ...v, ...data, id } : v)
            }));
        } catch (err) {
            throw err;
        }
    }, [isAdmin]);
    
    const removeVaccine = useCallback(async (id: number) => {
        if (!isAdmin) throw new Error("Acesso negado: Somente administradores podem remover vacinas.");
        
        try {
            await VaccineService.remove(id);
            setState(prev => ({
                ...prev,
                data: prev.data.filter(v => v.id !== id)
            }));
        } catch (err) {
            throw err; 
        }
    }, [isAdmin]);

    return {
        ...state,
        fetchVaccines,
        createVaccine,
        updateVaccine,
        removeVaccine,
        isAdmin,
    };
};
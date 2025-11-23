import { useState, useCallback } from 'react';
import VaccineService from '../api/vaccine';
import { 
    type VaccineDto, 
    type CreateVaccineRequest, 
    type UpdateVaccineRequest,
    VACCINE_CATEGORY_MAP
} from '../types';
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

const getCategoryNameById = (id: number): string => {
    const entry = Object.entries(VACCINE_CATEGORY_MAP).find(([_, val]) => val === id);
    return entry ? entry[0] : 'Desconhecida';
};

export const useVaccineCatalog = () => {
    const [state, setState] = useState<VaccineState>(initialState);
    const { isAdmin } = useAuth(); 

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

    // --- CREATE ---
    const createVaccine = useCallback(async (data: CreateVaccineRequest) => {
        if (!isAdmin) throw new Error("Acesso negado.");
        
        try {
            const newVaccineFromApi = await VaccineService.create(data);
            
            // Se a API não devolveu o nome da categoria, nós o preenchemos manualmente usando o ID enviado
            const vaccineForState: VaccineDto = {
                ...newVaccineFromApi,
                category: getCategoryNameById(data.categoryId) 
            };

            setState(prev => ({
                ...prev,
                data: [...prev.data, vaccineForState].sort((a, b) => a.name.localeCompare(b.name))
            }));
            return newVaccineFromApi;
        } catch (err) {
            throw err;
        }
    }, [isAdmin]);

    // --- UPDATE ---
    const updateVaccine = useCallback(async (id: number, data: UpdateVaccineRequest) => {
        if (!isAdmin) throw new Error("Acesso negado.");
        
        try {
            await VaccineService.update(id, data);
            setState(prev => ({
                ...prev,
                data: prev.data.map(v => v.id === id ? { 
                    ...v, 
                    name: data.name,
                    category: getCategoryNameById(data.categoryId)
                } : v)
            }));
        } catch (err) {
            throw err;
        }
    }, [isAdmin]);
    
    const removeVaccine = useCallback(async (id: number) => {
        if (!isAdmin) throw new Error("Acesso negado.");
        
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
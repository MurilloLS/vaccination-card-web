import { useState, useCallback, useMemo } from 'react';
import PersonService from '../api/person';
import type { PersonDto, CreatePersonRequest, UpdatePersonRequest, GenderType } from '../types';
import { useAuth } from '../context/AuthContext'; // Para RBAC

interface PersonState {
    data: PersonDto[];
    loading: boolean;
    error: string | null;
}

interface FilterOptions {
    nameQuery: string;
    gender: GenderType | 'All';
}

const initialState: PersonState = {
    data: [],
    loading: false,
    error: null,
};

export const usePersonCRUD = () => {
    const [state, setState] = useState<PersonState>(initialState);
    const [filter, setFilter] = useState<FilterOptions>({ nameQuery: '', gender: 'All' });
    const { isAdmin } = useAuth();

    // 1. Função de Carregamento de Dados
    const fetchPersons = useCallback(async () => {
        setState(prev => ({ ...prev, loading: true, error: null }));
        try {
            const persons = await PersonService.getAll();
            setState(prev => ({ ...prev, data: persons, loading: false }));
        } catch (error) {
            console.error("Failed to fetch persons:", error);
            setState(prev => ({ ...prev, error: "Falha ao carregar a lista de pacientes.", loading: false }));
        }
    }, []);

    // 2. Funções de Mutação (Integração com a API)

    // 1. Criação de Pessoa
    const createPerson = useCallback(async (data: CreatePersonRequest) => {
        const newPerson = await PersonService.create(data);
        setState(prev => ({
            ...prev,
            data: [...prev.data, newPerson].sort((a, b) => a.name.localeCompare(b.name))
        }));
        return newPerson;
    }, []);

    // 2. Atualização de Pessoa
    const updatePerson = useCallback(async (id: number, data: UpdatePersonRequest) => {
        await PersonService.update(id, data);
        setState(prev => ({
            ...prev,
            data: prev.data.map(p => p.id === id ? { ...p, ...data, id } : p)
        }));
    }, []);

    const removePerson = useCallback(async (id: number) => {
        if (!isAdmin) throw new Error("Acesso negado: Somente administradores podem remover pessoas.");
        
        await PersonService.remove(id);
        setState(prev => ({
            ...prev,
            data: prev.data.filter(p => p.id !== id)
        }));
    }, [isAdmin]);

    // 3. Filtragem de Dados
    const filteredPersons = useMemo(() => {
        const { data } = state;
        const { nameQuery, gender } = filter;

        return data.filter(person => {
            const nameMatch = person.name.toLowerCase().includes(nameQuery.toLowerCase());
            const genderMatch = gender === 'All' || person.gender === gender;
            
            return nameMatch && genderMatch;
        });
    }, [state.data, filter]);

    return {
        ...state,
        filteredPersons,
        fetchPersons,
        createPerson,
        updatePerson,
        removePerson,
        filter,
        setFilter,
        isAdmin, // Exporta a flag de Admin para o componente
    };
};
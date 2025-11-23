import { useState, useCallback, useEffect, useMemo } from 'react';
import PersonService from '../api/person';
import VaccineService from '../api/vaccine';
import VaccinationService from '../api/vaccination';
import { getDoseStatus, getUniqueDoseTypes, isDoseInSchedule } from '../utils/vaccineRules';
import { useParams, useNavigate } from 'react-router-dom'; 
import { useAuth } from '../context/AuthContext';
import type { 
    PersonCardDto, 
    VaccineDto, 
    DoseType, 
    CreateVaccinationRequest, 
    UpdateVaccinationRequest,
    VaccinationDto,
    DoseStatus,
    UpdatePersonRequest 
} from '../types';

// --- Interfaces Locais ---

interface PersonCardState {
    personData: PersonCardDto | null;
    vaccineCatalog: VaccineDto[];
    loading: boolean;
    error: string | null;
}

const initialState: PersonCardState = {
    personData: null,
    vaccineCatalog: [],
    loading: false,
    error: null,
};

export interface VaccineMatrixItem extends VaccineDto {
    doses: { doseType: DoseType, status: DoseStatus, vaccination?: VaccinationDto, isApplicable: boolean }[];
}

// --- Hook ---

export const usePersonCard = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate(); 
    const personId = parseInt(id || '0');
    const [state, setState] = useState<PersonCardState>(initialState);
    const { isAdmin } = useAuth();
    
    const fetchData = useCallback(async () => {
        if (!personId) return;

        setState(prev => ({ ...prev, loading: true, error: null }));
        try {
            const [personCard, vaccineCatalog] = await Promise.all([
                PersonService.getCard(personId),
                VaccineService.getAll(),
            ]);

            setState(prev => ({ 
                ...prev, 
                personData: personCard, 
                vaccineCatalog, 
                loading: false 
            }));

        } catch (error) {
            console.error("Failed to fetch person card data:", error);
            setState(prev => ({ ...prev, error: "Falha ao carregar o cartão de vacinação.", loading: false }));
        }
    }, [personId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Ações de Pessoa
    const updatePersonData = useCallback(async (data: UpdatePersonRequest) => {
        if (!state.personData) return;
        await PersonService.update(state.personData.id, data);
        await fetchData(); 
    }, [state.personData, fetchData]);

    const deletePerson = useCallback(async () => {
        if (!state.personData) return;
        if (!isAdmin) throw new Error("Acesso negado.");
        await PersonService.remove(state.personData.id);
        navigate('/'); 
    }, [state.personData, isAdmin, navigate]);

    // --- Lógica da Matriz ---
    const vaccineMatrix = useMemo((): VaccineMatrixItem[] => {
        if (!state.personData || !state.vaccineCatalog) return [];

        const { personData, vaccineCatalog } = state;
        const personAge = personData.age;
        const history = personData.vaccinations;
        
        // 1. Pegamos todas as colunas (D1..R2)
        const allDoseTypes = getUniqueDoseTypes();

        return vaccineCatalog.map(vaccine => {
            // 2. Iteramos sobre as COLUNAS
            const doses = allDoseTypes.map(targetDose => {
                const status = getDoseStatus(personAge, history, vaccine, targetDose);
                const vaccination = history.find(v => v.vaccineId === vaccine.id && v.dose === targetDose);
                
                const isApplicable = isDoseInSchedule(vaccine.id, targetDose);

                return {
                    doseType: targetDose,
                    status,
                    vaccination: status === 'TOMADA' ? vaccination : undefined,
                    isApplicable
                };
            });

            return {
                ...vaccine,
                doses
            } as VaccineMatrixItem;
        });
    }, [state.personData, state.vaccineCatalog]);

    // Ações de Vacinação
    const registerDose = useCallback(async (data: Omit<CreateVaccinationRequest, 'personId'>) => {
        if (!state.personData) return;
        const fullData: CreateVaccinationRequest = { ...data, personId: state.personData.id };
        const newDose = await VaccinationService.create(fullData);
        setState(prev => ({
            ...prev,
            personData: prev.personData ? {
                ...prev.personData,
                vaccinations: [...prev.personData.vaccinations, newDose]
            } : null
        }));
        return newDose;
    }, [state.personData]);

    const updateDose = useCallback(async (id: number, data: UpdateVaccinationRequest) => {
        await VaccinationService.update(id, data);
        await fetchData(); 
    }, [fetchData]);

    const deleteDose = useCallback(async (id: number) => {
        if (!isAdmin) throw new Error("Acesso negado.");
        await VaccinationService.remove(id);
        setState(prev => ({
            ...prev,
            personData: prev.personData ? {
                ...prev.personData,
                vaccinations: prev.personData.vaccinations.filter(v => v.id !== id)
            } : null
        }));
    }, [isAdmin]);

    return {
        ...state,
        vaccineMatrix,
        registerDose,
        updateDose,
        deleteDose,
        updatePersonData,
        deletePerson,
        fetchData, 
        isAdmin
    };
};
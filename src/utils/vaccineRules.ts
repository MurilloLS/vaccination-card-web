import { DOSE_TYPES, type DoseType, type VaccinationDto, type VaccineDto, type DoseStatus } from '../types';

// --- Regras de Negócio do Calendário (Mapeamento Vacina -> Regra) ---

export interface VaccineRule {
    recommendedDoses: DoseType[];
    minAgeMonths?: number;
}

// 1. REGRA CORINGA
const DEFAULT_RULE: VaccineRule = {
    recommendedDoses: ['D1', 'D2', 'D3', 'R1', 'R2'],
    minAgeMonths: 0
};

// Regras Específicas
export const VACCINE_RULES: Record<number, VaccineRule> = {
    1: { recommendedDoses: ['D1', 'D2', 'D3', 'R1', 'R2'], minAgeMonths: 2 }, 
    2: { recommendedDoses: ['D1', 'D2', 'D3', 'R1', 'R2'], minAgeMonths: 0 },
    3: { recommendedDoses: ['D1'], minAgeMonths: 6 }, 
};

// --- Funções ---

/**
 * Verifica se uma dose faz parte do esquema vacinal da vacina (considerando regras e defaults).
 * Usado para distinguir "Bloqueado" de "Não Aplicável".
 */
export const isDoseInSchedule = (vaccineId: number, dose: DoseType): boolean => {
    const rules = VACCINE_RULES[vaccineId] || DEFAULT_RULE;
    return rules.recommendedDoses.includes(dose);
};

/**
 * Lógica pura para determinar o status de uma dose específica.
 */
export const getDoseStatus = (
    personAge: number, 
    vaccinationHistory: VaccinationDto[], 
    vaccine: VaccineDto,
    targetDose: DoseType
): DoseStatus => {
    const doseTaken = vaccinationHistory.find(v => v.vaccineId === vaccine.id && v.dose === targetDose);
    if (doseTaken) return 'TOMADA';

    const rules = VACCINE_RULES[vaccine.id] || DEFAULT_RULE;
    
    const personAgeInMonths = personAge * 12;
    if (rules.minAgeMonths !== undefined && personAgeInMonths < rules.minAgeMonths) {
        return 'VAZIA'; 
    }

    const { recommendedDoses } = rules;
    const targetDoseIndex = recommendedDoses.indexOf(targetDose);

    if (targetDoseIndex === -1) return 'VAZIA';
    
    if (targetDoseIndex === 0) {
        return 'FALTOSO';
    } else {
        const previousDoseType = recommendedDoses[targetDoseIndex - 1];
        const previousDoseTaken = vaccinationHistory.some(v => v.vaccineId === vaccine.id && v.dose === previousDoseType);
        
        if (previousDoseTaken) return 'FALTOSO';
    }
    
    return 'VAZIA';
};

export const getUniqueDoseTypes = (): DoseType[] => {
    return Object.values(DOSE_TYPES);
};
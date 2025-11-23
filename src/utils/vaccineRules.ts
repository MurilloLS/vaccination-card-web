import { DOSE_TYPES, type DoseType, type VaccinationDto, type VaccineDto, type DoseStatus } from '../types';

// --- Regras de Negócio (Mapeamento Estático) ---

export interface VaccineRule {
    recommendedDoses: DoseType[];
    minAgeMonths?: number;
}

// 1. REGRA CORINGA
const DEFAULT_RULE: VaccineRule = {
    recommendedDoses: ['D1', 'D2', 'D3', 'R1', 'R2'] 
};

// Regras Específicas (Opcional)
export const VACCINE_RULES: Record<number, VaccineRule> = {
    1: { recommendedDoses: ['D1', 'D2', 'D3', 'R1', 'R2'] }, 
};

// --- Funções ---

export const getDoseStatus = (
    personAge: number, 
    vaccinationHistory: VaccinationDto[], 
    vaccine: VaccineDto,
    targetDose: DoseType
): DoseStatus => {
    const doseTaken = vaccinationHistory.find(v => v.vaccineId === vaccine.id && v.dose === targetDose);
    if (doseTaken) return 'TOMADA';

    const rules = VACCINE_RULES[vaccine.id] || DEFAULT_RULE;
    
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
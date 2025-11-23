import type { DoseType, VaccinationDto, VaccineDto } from '../types';

// --- Regras de Negócio do Calendário (Mapeamento Vacina -> Regra) ---

export interface VaccineRule {
    recommendedDoses: DoseType[];
    minAgeMonths?: number;
}

export const VACCINE_RULES: Record<number, VaccineRule> = {
    // ID da Vacina 1: Exemplo de vacina de 2 doses
    1: { recommendedDoses: ['D1', 'D2'] }, 
    // ID da Vacina 2: Exemplo de vacina de 3 doses e 2 reforços (Ex: Hepatite B + Polio)
    2: { recommendedDoses: ['D1', 'D2', 'D3', 'R1', 'R2'], minAgeMonths: 0 }, 
};

// --- Funções de Lógica Pura ---

// Status de cada célula no Cartão
export type DoseStatus = 'TOMADA' | 'FALTOSO' | 'VAZIA';

/**
 * Lógica pura para determinar o status de uma dose específica de uma vacina para uma pessoa.
 * @param personAge Idade da pessoa em anos (simplificado).
 * @param vaccinationHistory O histórico de doses já tomadas pela pessoa.
 * @param vaccine A vacina em questão.
 * @param targetDose O tipo de dose (D1, D2, R1) que estamos checando.
 * @returns O status da dose: TOMADA, FALTOSO ou VAZIA.
 */
export const getDoseStatus = (
    personAge: number, 
    vaccinationHistory: VaccinationDto[], 
    vaccine: VaccineDto,
    targetDose: DoseType
): DoseStatus => {
    const doseTaken = vaccinationHistory.find(v => v.vaccineId === vaccine.id && v.dose === targetDose);
    if (doseTaken) {
        return 'TOMADA';
    }

    const rules = VACCINE_RULES[vaccine.id];
    if (!rules) {
        return 'VAZIA'; 
    }

    const { recommendedDoses } = rules;
    const targetDoseIndex = recommendedDoses.indexOf(targetDose);

    if (targetDoseIndex === -1) {
        return 'VAZIA';
    }
    
    if (targetDoseIndex === 0) {
        return 'FALTOSO';
    } else {
        const previousDoseType = recommendedDoses[targetDoseIndex - 1];
        
        const previousDoseTaken = vaccinationHistory.some(v => v.vaccineId === vaccine.id && v.dose === previousDoseType);
        
        if (previousDoseTaken) {
            return 'FALTOSO';
        }
    }
    return 'VAZIA';
};
import { DOSE_TYPES, type DoseType, type VaccinationDto, type VaccineDto, type DoseStatus } from '../types';

// Cria a lista de doses dinamicamente a partir do tipo central, garantindo consistência
const ALL_DOSES: DoseType[] = Object.values(DOSE_TYPES);

/**
 * Verifica se uma dose faz parte do esquema vacinal, baseado na propriedade maxDoses.
 */
export const isDoseInSchedule = (vaccine: VaccineDto, dose: DoseType): boolean => {
    const max = vaccine.maxDoses || 5; 
    const allowedDoses = ALL_DOSES.slice(0, max);
    return allowedDoses.includes(dose);
};

/**
 * Determina o status da dose (Verde, Vermelho, Cinza ou Traço).
 */
export const getDoseStatus = (
    // personAge removido pois não é mais usado
    vaccinationHistory: VaccinationDto[], 
    vaccine: VaccineDto,
    targetDose: DoseType
): DoseStatus => {
    const doseTaken = vaccinationHistory.find(v => v.vaccineId === vaccine.id && v.dose === targetDose);
    if (doseTaken) return 'TOMADA';

    if (!isDoseInSchedule(vaccine, targetDose)) {
        return 'VAZIA'; 
    }
    
    const targetDoseIndex = ALL_DOSES.indexOf(targetDose);
    
    if (targetDoseIndex === 0) return 'FALTOSO';
    
    const previousDoseType = ALL_DOSES[targetDoseIndex - 1];
    const previousDoseTaken = vaccinationHistory.some(v => v.vaccineId === vaccine.id && v.dose === previousDoseType);
        
    if (previousDoseTaken) return 'FALTOSO';
    
    return 'VAZIA'; 
};

export const getUniqueDoseTypes = (): DoseType[] => ALL_DOSES;
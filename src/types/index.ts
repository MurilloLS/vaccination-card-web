// Tipos de Domínio e DTOs (Baseado nos DTOs C#)

export const DOSE_TYPES = {
    Dose1: 'D1',
    Dose2: 'D2',
    Dose3: 'D3',
    Reforco1: 'R1',
    Reforco2: 'R2',
} as const; 

export type DoseType = typeof DOSE_TYPES[keyof typeof DOSE_TYPES];
export type GenderType = 'M' | 'F' | 'O'; 

export type DoseStatus = 'TOMADA' | 'FALTOSO' | 'VAZIA';

// --- MAPEAMENTO DE CATEGORIAS ---
export const VACCINE_CATEGORY_MAP: Record<string, number> = {
    'Carteina Nacional de Vacinação': 1,
    'Anti Rabica': 2,
    'BCG de Contato': 3,
    'Vacinas Particulares': 4,
    'Outras Vacinas': 5,
};
export const VACCINE_CATEGORIES = Object.keys(VACCINE_CATEGORY_MAP);
export type VaccineCategory = keyof typeof VACCINE_CATEGORY_MAP;

// --- DTOs de Resposta (GET) ---

export interface AuthResponseDto {
    id: number;
    username: string;
    token: string;
    role: 'ADMIN' | 'USER'; 
}

export interface PersonDto {
    id: number;
    name: string;
    age: number;
    gender: GenderType; 
}

export interface VaccineDto {
    id: number;
    name: string;
    category: string;
    categoryId: number;
    maxDoses: number;
}

export interface VaccinationDto {
    id: number;
    personId: number;
    personName: string;
    vaccineId: number;
    vaccineName: string; 
    dose: DoseType; 
    applicationDate: string; 
}

export interface PersonCardDto extends PersonDto {
    vaccinations: VaccinationDto[];
}

// --- DTOs de Requisição (POST/PUT) ---

export interface CreatePersonRequest {
    name: string;
    age: number;
    gender: GenderType;
}

export interface UpdatePersonRequest extends CreatePersonRequest {}

export interface CreateVaccineRequest {
    name: string;
    categoryId: number;
    maxDoses: number;
}

export interface UpdateVaccineRequest extends CreateVaccineRequest {}

export interface CreateVaccinationRequest {
    personId: number;
    vaccineId: number;
    dose: DoseType;
    applicationDate: string; 
    applicationLocation: string; 
}

export interface UpdateVaccinationRequest {
    dose: DoseType;
    applicationDate: string; 
    applicationLocation: string; 
    vaccineId: number;
}
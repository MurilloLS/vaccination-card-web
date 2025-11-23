// Tipos de Domínio e DTOs (Baseado nos DTOs C#)

// --- Tipos Base de Enumeração ---

export const DOSE_TYPES = {
    Dose1: 'D1',     // Tipo - 1 dose
    Dose2: 'D2',     // Tipo - 2 dose
    Dose3: 'D3',     // Tipo - 3 dose
    Reforco1: 'R1',  // Tipo - 1 reforço
    Reforco2: 'R2',  // Tipo - 2 reforço
} as const; 

export type DoseType = typeof DOSE_TYPES[keyof typeof DOSE_TYPES];
export type GenderType = 'M' | 'F' | 'O'; // Masculino, Feminino, Outro


export const VACCINE_CATEGORY_MAP: Record<string, number> = {
    'Carteina Nacional de Vacinação': 1, 
    'Anti Rabica': 2,   
    'BCG de Contato': 3,      
    'Vacinas Particulares': 4,      
    'Outras Vacinas': 5,
};

export const VACCINE_CATEGORIES = Object.keys(VACCINE_CATEGORY_MAP);

export type VaccineCategory = keyof typeof VACCINE_CATEGORY_MAP;

// Exportado globalmente para ser usado em hooks, utils e componentes
export type DoseStatus = 'TOMADA' | 'FALTOSO' | 'VAZIA';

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
}
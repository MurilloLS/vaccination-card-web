// Tipos de Domínio e DTOs (Baseado nos DTOs C#)

// Constante para DoseType (Baseado em src/VaccinationCard.Domain/Constantes/DoseType.cs)
export const DOSE_TYPES = {
    Dose1: 'D1', 
    Dose2: 'D2', 
    Dose3: 'D3', 
    Reforco1: 'R1', 
    Reforco2: 'R2',
} as const; // O 'as const' garante que são strings literais.

export type DoseType = typeof DOSE_TYPES[keyof typeof DOSE_TYPES];

// Baseado em AuthResponseDto.cs
export interface AuthResponseDto {
    id: number;
    username: string;
    token: string;
    // O Role (Permissão) geralmente é injetado ou decodificado do Token. 
    // Vamos incluí-lo para usarmos no AuthContext.
    role: 'ADMIN' | 'USER'; 
}

// Baseado em PersonDto.cs
export interface PersonDto {
    id: number;
    name: string;
    age: number;
    gender: 'M' | 'F' | 'O'; // 'O' para Outros
}

// Baseado em VaccineDto.cs
export interface VaccineDto {
    id: number;
    name: string;
    category: string; // Mapeado de 'Category' em C# para 'category' em TS (convenção camelCase)
}

// Baseado em VaccinationDto.cs
export interface VaccinationDto {
    id: number;
    personId: number;
    personName: string;
    vaccineId: number;
    vaccineName: string; 
    dose: DoseType; // Usando o tipo literal que definimos
    applicationDate: string; // Usamos string para representar DateTime (ISO 8601)
}

// Baseado em PersonCardDto.cs
export interface PersonCardDto extends PersonDto {
    vaccinations: VaccinationDto[];
}
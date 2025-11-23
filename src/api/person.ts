import http from './http';
import type { PersonDto, PersonCardDto, CreatePersonRequest, UpdatePersonRequest } from '../types';

export const PersonService = {
    
    // GET /Persons
    getAll: async (): Promise<PersonDto[]> => {
        const response = await http.get<PersonDto[]>('/Persons');
        return response.data;
    },

    // GET /Persons/{id}/card
    getCard: async (id: number): Promise<PersonCardDto> => {
        const response = await http.get<PersonCardDto>(`/Persons/${id}/card`);
        return response.data;
    },

    // POST /Persons
    create: async (data: CreatePersonRequest): Promise<PersonDto> => {
        const response = await http.post<PersonDto>('/Persons', data);
        return response.data;
    },

    // PUT /Persons/{id}
    update: async (id: number, data: UpdatePersonRequest): Promise<void> => {
        await http.put(`/Persons/${id}`, data);
    },

    // DELETE /Persons/{id}
    remove: async (id: number): Promise<void> => {
        await http.delete(`/Persons/${id}`);
    },
};

export default PersonService;
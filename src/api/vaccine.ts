import http from './http';
import type { VaccineDto, CreateVaccineRequest, UpdateVaccineRequest } from '../types';

export const VaccineService = {
    
    // GET /Vaccines
    getAll: async (): Promise<VaccineDto[]> => {
        const response = await http.get<VaccineDto[]>('/Vaccines');
        return response.data;
    },

    // POST /Vaccines
    create: async (data: CreateVaccineRequest): Promise<VaccineDto> => {
        const response = await http.post<VaccineDto>('/Vaccines', data);
        return response.data;
    },

    // PUT /Vaccines/{id}
    update: async (id: number, data: UpdateVaccineRequest): Promise<void> => {
        await http.put(`/Vaccines/${id}`, data);
    },

    // DELETE /Vaccines/{id}
    remove: async (id: number): Promise<void> => {
        await http.delete(`/Vaccines/${id}`);
    },
};

export default VaccineService;
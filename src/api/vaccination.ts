import http from './http';
import type { CreateVaccinationRequest, UpdateVaccinationRequest, VaccinationDto } from '../types';

export const VaccinationService = {
    
    // POST /Vaccinations
    create: async (data: CreateVaccinationRequest): Promise<VaccinationDto> => {
        const response = await http.post<VaccinationDto>('/Vaccinations', data);
        return response.data;
    },

    // PUT /Vaccinations/{id}
    update: async (id: number, data: UpdateVaccinationRequest): Promise<void> => {
        await http.put(`/Vaccinations/${id}`, data);
    },

    // DELETE /Vaccinations/{id}
    remove: async (id: number): Promise<void> => {
        await http.delete(`/Vaccinations/${id}`);
    },
};

export default VaccinationService;
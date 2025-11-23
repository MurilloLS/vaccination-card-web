import React, { useState, useEffect } from 'react';
import ModalWrapper from '../common/ModalWrapper';
import { useAuth } from '../../context/AuthContext';
import type { 
    DoseType, 
    VaccineDto, 
    VaccinationDto, 
    CreateVaccinationRequest, 
    UpdateVaccinationRequest 
} from '../../types';
import { AxiosError } from 'axios';

interface DoseContext {
    vaccine: VaccineDto;
    doseType: DoseType;
    existingDose?: VaccinationDto; 
}

interface ModalVaccinationFormProps {
    doseContext: DoseContext | null;
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void; 
    onRegister: (data: Omit<CreateVaccinationRequest, 'personId'>) => Promise<any>;
    onUpdate: (id: number, data: UpdateVaccinationRequest) => Promise<any>;
    onDelete: (id: number) => Promise<any>;
    vaccineCatalog: VaccineDto[];
    personId: number;
}

type VaccinationFormData = Omit<UpdateVaccinationRequest, 'personId'>;

const ModalVaccinationForm: React.FC<ModalVaccinationFormProps> = ({ 
    doseContext, 
    isOpen, 
    onClose, 
    onSuccess, 
    onRegister, 
    onUpdate, 
    onDelete, 
    personId 
}) => {
    const { isAdmin } = useAuth();
    const isEditing = !!doseContext?.existingDose;
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [formData, setFormData] = useState<VaccinationFormData>({
        dose: 'D1' as DoseType, 
        applicationDate: new Date().toISOString().split('T')[0], 
        applicationLocation: 'Clínica Padrão',
    });

    useEffect(() => {
        if (!doseContext || !isOpen) return;

        if (isEditing && doseContext.existingDose) {
            setFormData({
                dose: doseContext.existingDose.dose,
                applicationDate: doseContext.existingDose.applicationDate.split('T')[0],
                // Correção: A API não retorna o local, usamos um valor padrão/placeholder
                applicationLocation: 'Local não registrado (Editar para definir)', 
            });
        } else {
            // Modo de Registro
            setFormData({
                dose: doseContext.doseType,
                applicationDate: new Date().toISOString().split('T')[0],
                applicationLocation: 'Clínica Padrão',
            });
        }
        setError(null);
    }, [doseContext, isEditing, isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value as any }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!doseContext) return;
        
        setError(null);
        setIsLoading(true);

        const baseRequest = {
            dose: formData.dose,
            applicationDate: new Date(formData.applicationDate).toISOString(), 
            applicationLocation: formData.applicationLocation,
        };

        try {
            if (isEditing) {
                // PUT
                const id = doseContext.existingDose!.id;
                await onUpdate(id, baseRequest as UpdateVaccinationRequest);
                alert(`Dose ${doseContext.doseType} atualizada com sucesso!`);
            } else {
                // POST
                // Monta o objeto sem o personId, pois o hook o injeta.
                // Inclui o vaccineId que vem do contexto do clique.
                const registerPayload = {
                    ...baseRequest,
                    vaccineId: doseContext.vaccine.id,
                };

                await onRegister(registerPayload);
                alert(`Dose ${doseContext.doseType} registrada com sucesso!`);
            }

            onSuccess();
        } catch (err) {
            const axiosError = err as AxiosError;
            const errorDetail = (axiosError.response?.data as { detail?: string })?.detail || "Erro desconhecido na API.";
            setError(errorDetail);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleEstorno = async () => {
        if (!isAdmin || !isEditing || !doseContext?.existingDose) return;

        if (window.confirm(`ATENÇÃO ADMIN: Deseja realmente ESTORNAR a dose ${doseContext.doseType} de ${doseContext.vaccine.name}?`)) {
             setIsLoading(true);
             setError(null);
             try {
                 await onDelete(doseContext.existingDose.id);
                 alert(`Dose estornada com sucesso!`);
                 onSuccess();
             } catch (err) {
                 const axiosError = err as AxiosError;
                 const errorDetail = (axiosError.response?.data as { detail?: string })?.detail || "Erro desconhecido ao estornar dose.";
                 setError(errorDetail);
             } finally {
                 setIsLoading(false);
             }
        }
    };

    if (!doseContext) return null;
    
    const title = isEditing 
        ? `Editar Dose ${doseContext.doseType} de ${doseContext.vaccine.name}` 
        : `Registrar Nova Dose ${doseContext.doseType} de ${doseContext.vaccine.name}`;

    return (
        <ModalWrapper 
            isOpen={isOpen} 
            onClose={onClose} 
            title={title}
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex space-x-4">
                    <div className="flex-1">
                        <label htmlFor="dose" className="block text-sm font-medium text-gray-700">Tipo de Dose</label>
                        <input
                            type="text"
                            name="dose"
                            value={doseContext.doseType}
                            disabled
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-gray-100 font-semibold"
                        />
                    </div>
                    <div className="flex-1">
                        <label htmlFor="applicationDate" className="block text-sm font-medium text-gray-700">Data de Aplicação</label>
                        <input
                            type="date"
                            name="applicationDate"
                            id="applicationDate"
                            required
                            value={formData.applicationDate}
                            onChange={handleChange}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="applicationLocation" className="block text-sm font-medium text-gray-700">Local de Aplicação</label>
                    <input 
                        type="text"
                        name="applicationLocation"
                        id="applicationLocation"
                        required
                        value={formData.applicationLocation}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        placeholder="Ex: UBS Centro"
                    />
                </div>

                {error && (
                    <div className="text-sm text-red-700 bg-red-100 p-3 rounded-lg border border-red-200">
                        {error}
                    </div>
                )}

                <div className="flex justify-between pt-2 space-x-3">
                    {isAdmin && isEditing && (
                        <button
                            type="button"
                            onClick={handleEstorno}
                            disabled={isLoading}
                            className="px-4 py-2 text-sm font-medium rounded-md text-red-600 border border-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                            <span className='font-bold'>🔒</span> Estornar (DELETE)
                        </button>
                    )}
                    
                    <div className="flex justify-end space-x-3 ml-auto">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium rounded-md text-gray-700 hover:bg-gray-100"
                            disabled={isLoading}
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="px-4 py-2 text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
                        >
                            {isLoading ? 'Salvando...' : (isEditing ? 'Atualizar Dose' : 'Registrar Dose')}
                        </button>
                    </div>
                </div>
            </form>
        </ModalWrapper>
    );
};

export default ModalVaccinationForm;
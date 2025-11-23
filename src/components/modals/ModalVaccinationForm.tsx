import React, { useState, useEffect } from 'react';
import ModalWrapper from '../common/ModalWrapper';
import { useAuth } from '../../context/AuthContext';
import ConfirmationModal from './ConfirmationModal';
import type { 
    DoseType, 
    VaccineDto, 
    VaccinationDto, 
    CreateVaccinationRequest, 
    UpdateVaccinationRequest 
} from '../../types';
import { AxiosError } from 'axios';
import { toast } from 'sonner';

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

type VaccinationFormData = {
    dose: DoseType;
    applicationDate: string;
};

const ModalVaccinationForm: React.FC<ModalVaccinationFormProps> = ({ 
    doseContext, 
    isOpen, 
    onClose, 
    onSuccess, 
    onRegister, 
    onUpdate, 
    onDelete, 
}) => {
    const { isAdmin } = useAuth();
    const isEditing = !!doseContext?.existingDose;
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    const [isEstornoModalOpen, setIsEstornoModalOpen] = useState(false);

    const [formData, setFormData] = useState<VaccinationFormData>({
        dose: 'D1' as DoseType, 
        applicationDate: new Date().toISOString().split('T')[0], 
    });

    useEffect(() => {
        if (!doseContext || !isOpen) return;

        if (isEditing && doseContext.existingDose) {
            setFormData({
                dose: doseContext.existingDose.dose,
                applicationDate: doseContext.existingDose.applicationDate.split('T')[0],
            });
        } else {
            setFormData({
                dose: doseContext.doseType,
                applicationDate: new Date().toISOString().split('T')[0],
            });
        }
        setError(null);
    }, [doseContext, isEditing, isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!doseContext) return;
        
        setError(null);
        setIsLoading(true);

        const baseRequest = {
            dose: formData.dose,
            applicationDate: new Date(formData.applicationDate).toISOString(), 
            vaccineId: doseContext.vaccine.id
        };

        try {
            if (isEditing) {
                const id = doseContext.existingDose!.id;
                await onUpdate(id, baseRequest as UpdateVaccinationRequest);
                toast.success(`Dose ${doseContext.doseType} de ${doseContext.vaccine.name} atualizada com sucesso!`);
            } else {
                const registerPayload = {
                    ...baseRequest,
                    vaccineId: doseContext.vaccine.id,
                };
                await onRegister(registerPayload);
                toast.success(`Dose ${doseContext.doseType} de ${doseContext.vaccine.name} registrada com sucesso!`);
            }
            onSuccess();
        } catch (err) {
            const axiosError = err as AxiosError;
            const errorDetail = (axiosError.response?.data as { detail?: string })?.detail || "Erro desconhecido na API.";
            setError(errorDetail);
            toast.error(errorDetail);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleEstorno = () => {
        if (!isAdmin || !isEditing || !doseContext?.existingDose) return;
        setIsEstornoModalOpen(true);
    };

    // 2. NOVA FUNÇÃO: Executa a exclusão e usa Toasts
    const handleConfirmEstorno = async () => {
        if (!isAdmin || !isEditing || !doseContext?.existingDose) return;
        
        const doseId = doseContext.existingDose.id;
        const doseName = `${doseContext.doseType} de ${doseContext.vaccine.name}`;

        setIsLoading(true);
        setError(null);
        setIsEstornoModalOpen(false); // Fechar o modal de confirmação

        try {
            await onDelete(doseId);
            toast.success(`A dose ${doseName} foi estornada com sucesso!`);
            onSuccess();
            onClose(); // Fechar o modal principal
        } catch (err) {
            const axiosError = err as AxiosError;
            const errorDetail = (axiosError.response?.data as { detail?: string })?.detail || "Erro desconhecido ao estornar dose.";
            setError(errorDetail);
            toast.error(errorDetail);
        } finally {
            setIsLoading(false);
        }
    };

    if (!doseContext) return null;
    
    const title = isEditing 
        ? `Editar Dose ${doseContext.doseType} de ${doseContext.vaccine.name}` 
        : `Registrar Nova Dose ${doseContext.doseType} de ${doseContext.vaccine.name}`;

    return (
        <>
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
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-gray-100 font-semibold cursor-not-allowed"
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
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-indigo-500 focus:border-indigo-500"
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="text-sm text-red-700 bg-red-100 p-3 rounded-lg border border-red-200">
                            {error}
                        </div>
                    )}

                    <div className="flex justify-between pt-4 space-x-3 border-t mt-4">
                        {isAdmin && isEditing && (
                            <button
                                type="button"
                                onClick={handleEstorno} 
                                disabled={isLoading}
                                className="px-4 py-2 text-sm font-medium rounded-md text-red-600 border border-red-600 hover:bg-red-50 disabled:opacity-50 transition-colors"
                            >
                                <span className='font-bold mr-1'>🔒</span> Estornar
                            </button>
                        )}
                        
                        <div className="flex justify-end space-x-3 ml-auto">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 text-sm font-medium rounded-md text-gray-700 hover:bg-gray-100 transition-colors"
                                disabled={isLoading}
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="px-4 py-2 text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                            >
                                {isLoading ? 'Salvando...' : (isEditing ? 'Salvar Alterações' : 'Confirmar Aplicação')}
                            </button>
                        </div>
                    </div>
                </form>
            </ModalWrapper>

            {/* 3. NOVO ELEMENTO: Modal de Confirmação para Estorno */}
            {doseContext && isEditing && (
                <ConfirmationModal
                    isOpen={isEstornoModalOpen}
                    onClose={() => setIsEstornoModalOpen(false)}
                    onConfirm={handleConfirmEstorno}
                    title="Confirmar Estorno de Dose"
                    message={`ATENÇÃO ADMIN: Deseja realmente ESTORNAR a dose ${doseContext.doseType} de ${doseContext.vaccine.name}? Esta ação não pode ser desfeita.`}
                    confirmLabel="Estornar Dose"
                    variant="danger"
                />
            )}
        </>
    );
};

export default ModalVaccinationForm;
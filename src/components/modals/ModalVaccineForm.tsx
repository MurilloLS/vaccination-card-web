import React, { useState, useEffect, useCallback } from 'react';
import ModalWrapper from '../common/ModalWrapper';
import type { VaccineDto, CreateVaccineRequest } from '../../types';
import { AxiosError } from 'axios';

interface ModalVaccineFormProps {
    vaccineToEdit: VaccineDto | null;
    isOpen: boolean;
    onClose: () => void;
    // Função para lidar com POST ou PUT
    onSuccess: (data: CreateVaccineRequest, id?: number) => Promise<any>; 
    // Função para lidar com DELETE (passada do hook)
    onDelete: (id: number) => Promise<any>;
}

type VaccineFormData = CreateVaccineRequest;

const ModalVaccineForm: React.FC<ModalVaccineFormProps> = ({ vaccineToEdit, isOpen, onClose, onSuccess, onDelete }) => {
    const isEditing = !!vaccineToEdit;
    const [formData, setFormData] = useState<VaccineFormData>({
        name: '',
        category: '',
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Efeito para carregar dados se estiver em modo de Edição
    useEffect(() => {
        if (isEditing && vaccineToEdit) {
            setFormData({
                name: vaccineToEdit.name,
                category: vaccineToEdit.category,
            });
        } else {
            // Resetar formulário para criação
            setFormData({ name: '', category: '' });
        }
        setError(null);
    }, [isEditing, vaccineToEdit, isOpen]); 

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            if (!formData.name || !formData.category) {
                setError("Nome e Categoria são obrigatórios.");
                return;
            }

            const id = isEditing ? vaccineToEdit!.id : undefined;
            await onSuccess(formData, id); 

            alert(`Vacina ${isEditing ? 'atualizada' : 'cadastrada'} com sucesso!`);
            onClose();

        } catch (err) {
            const axiosError = err as AxiosError;
            // Captura de DomainException ou erros de validação (Backend C#)
            const errorDetail = (axiosError.response?.data as { detail?: string })?.detail || "Erro desconhecido ao salvar vacina na API.";
            setError(errorDetail);
        } finally {
            setIsLoading(false);
        }
    };
    
    // Handler para exclusão (DELETE)
    const handleDelete = async () => {
        if (!isEditing || !vaccineToEdit) return;
        
        if (window.confirm(`ATENÇÃO ADMIN: Deseja realmente excluir a vacina "${vaccineToEdit.name}"? Esta ação é irreversível.`)) {
             setIsLoading(true);
             setError(null);
             try {
                 await onDelete(vaccineToEdit.id);
                 alert(`Vacina "${vaccineToEdit.name}" excluída com sucesso!`);
                 onClose();
             } catch (err) {
                 const axiosError = err as AxiosError;
                 // Captura de DomainException do Backend (Ex: "Vacina em uso e não pode ser excluída.")
                 const errorDetail = (axiosError.response?.data as { detail?: string })?.detail || "Erro desconhecido ao excluir vacina.";
                 setError(errorDetail);
             } finally {
                 setIsLoading(false);
             }
        }
    };


    return (
        <ModalWrapper 
            isOpen={isOpen} 
            onClose={onClose} 
            title={isEditing ? `Editar Vacina: ${vaccineToEdit?.name}` : "Nova Vacina no Catálogo"}
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Campos (Nome e Categoria) */}
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">Nome da Vacina</label>
                    <input 
                        type="text" name="name" id="name" required
                        value={formData.name} onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        placeholder="Ex: Coronavac"
                    />
                </div>
                
                <div>
                    <label htmlFor="category" className="block text-sm font-medium text-gray-700">Categoria (Ex: Vírus Inativado)</label>
                    <input 
                        type="text" name="category" id="category" required
                        value={formData.category} onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        placeholder="Ex: COVID-19, Rotavírus, HPV, etc."
                    />
                </div>

                {/* Exibição de Erro */}
                {error && (
                    <div className="text-sm text-red-700 bg-red-100 p-3 rounded-lg border border-red-200">
                        {error}
                    </div>
                )}

                {/* Botões de Ação */}
                <div className="flex justify-between pt-2 space-x-3">
                    
                    {/* Botão de Excluir (Apenas em Edição e para o Admin) */}
                    {isEditing && (
                        <button
                            type="button"
                            onClick={handleDelete}
                            disabled={isLoading}
                            className="px-4 py-2 text-sm font-medium rounded-md text-red-600 border border-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                            <span className='font-bold'>🔒</span> Excluir Vacina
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
                            {isLoading ? 'Salvando...' : (isEditing ? 'Salvar Alterações' : 'Cadastrar Vacina')}
                        </button>
                    </div>
                </div>
            </form>
        </ModalWrapper>
    );
};

export default ModalVaccineForm;
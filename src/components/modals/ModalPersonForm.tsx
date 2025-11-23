import React, { useState, useEffect } from 'react';
import ModalWrapper from '../common/ModalWrapper';
import type { PersonDto, CreatePersonRequest } from '../../types';
import { AxiosError } from 'axios';
import { toast } from 'sonner';

interface ModalPersonFormProps {
    personToEdit: PersonDto | null;
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (data: CreatePersonRequest, id?: number) => Promise<any>; 
}

type PersonFormData = CreatePersonRequest;

const ModalPersonForm: React.FC<ModalPersonFormProps> = ({ personToEdit, isOpen, onClose, onSuccess }) => {
    const isEditing = !!personToEdit;
    const [formData, setFormData] = useState<PersonFormData>({
        name: '',
        age: 0,
        gender: 'M',
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (isEditing && personToEdit) {
            setFormData({
                name: personToEdit.name,
                age: personToEdit.age,
                gender: personToEdit.gender,
            });
        } else {
            setFormData({ name: '', age: 0, gender: 'M' });
        }
        setError(null); 
    }, [isEditing, personToEdit, isOpen]); 

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'age' ? parseInt(value) || 0 : value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            if (!formData.name || formData.age <= 0) {
                toast.warning("Por favor, preencha Nome e Idade corretamente.");
                return;
            }

            const id = isEditing ? personToEdit!.id : undefined;
            await onSuccess(formData, id); 

            toast.success(`Paciente ${isEditing ? 'atualizado' : 'cadastrado'} com sucesso!`);
            onClose(); 

        } catch (err) {
            const axiosError = err as AxiosError;
            const errorDetail = (axiosError.response?.data as { detail?: string })?.detail || "Erro desconhecido na API.";

            toast.error(errorDetail);
            setError(errorDetail);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <ModalWrapper 
            isOpen={isOpen} 
            onClose={onClose} 
            title={isEditing ? `Editar Paciente: ${personToEdit?.name}` : "Novo Cadastro de Paciente"}
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Campo Nome */}
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">Nome Completo</label>
                    <input 
                        type="text"
                        name="name"
                        id="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        placeholder="Ex: João da Silva"
                    />
                </div>
                
                <div className="flex space-x-4">
                    {/* Campo Idade */}
                    <div className="flex-1">
                        <label htmlFor="age" className="block text-sm font-medium text-gray-700">Idade</label>
                        <input
                            type="number"
                            name="age"
                            id="age"
                            required
                            min="0"
                            value={formData.age || ''}
                            onChange={handleChange}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            placeholder="0"
                        />
                    </div>

                    {/* Campo Gênero */}
                    <div className="flex-1">
                        <label htmlFor="gender" className="block text-sm font-medium text-gray-700">Gênero</label>
                        <select
                            name="gender"
                            id="gender"
                            required
                            value={formData.gender}
                            onChange={handleChange}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white"
                        >
                            <option value="M">Masculino</option>
                            <option value="F">Feminino</option>
                            <option value="O">Outro</option>
                        </select>
                    </div>
                </div>

                {/* Exibição de Erro */}
                {error && (
                    <div className="text-sm text-red-700 bg-red-100 p-3 rounded-lg border border-red-200">
                        {error}
                    </div>
                )}

                {/* Botões de Ação */}
                <div className="flex justify-end pt-2 space-x-3">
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
                        {isLoading ? 'Salvando...' : (isEditing ? 'Salvar Alterações' : 'Cadastrar Paciente')}
                    </button>
                </div>
            </form>
        </ModalWrapper>
    );
};

export default ModalPersonForm;
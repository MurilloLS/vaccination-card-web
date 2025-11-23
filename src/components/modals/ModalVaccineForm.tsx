import React, { useState, useEffect } from 'react';
import ModalWrapper from '../common/ModalWrapper';
import ConfirmationModal from './ConfirmationModal';
import { toast } from 'sonner';
import { 
    VACCINE_CATEGORIES, 
    VACCINE_CATEGORY_MAP, 
    type VaccineDto, 
    type CreateVaccineRequest 
} from '../../types'; 
import { AxiosError } from 'axios';
import { useAuth } from '../../context/AuthContext';

interface ModalVaccineFormProps {
    vaccineToEdit: VaccineDto | null;
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (data: CreateVaccineRequest, id?: number) => Promise<any>; 
    onDelete: (id: number) => Promise<any>;
}

interface FormState {
    name: string;
    categoryName: string; 
}

const ModalVaccineForm: React.FC<ModalVaccineFormProps> = ({ vaccineToEdit, isOpen, onClose, onSuccess, onDelete }) => {
    const { isAdmin } = useAuth();
    const isEditing = !!vaccineToEdit;
    
    const [formData, setFormData] = useState<FormState>({
        name: '',
        categoryName: '',
    });
    
    const [isLoading, setIsLoading] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);

    useEffect(() => {
        if (isEditing && vaccineToEdit) {
            setFormData({
                name: vaccineToEdit.name,
                categoryName: vaccineToEdit.category, 
            });
        } else {
            setFormData({ name: '', categoryName: VACCINE_CATEGORIES[0] }); 
        }
    }, [isEditing, vaccineToEdit, isOpen]); 

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            if (!formData.name || !formData.categoryName) {
                toast.warning("Nome e Categoria são obrigatórios.");
                setIsLoading(false);
                return;
            }
            const categoryId = VACCINE_CATEGORY_MAP[formData.categoryName];

            if (!categoryId) {
                toast.error("Categoria inválida ou não mapeada.");
                setIsLoading(false);
                return;
            }

            const payload: CreateVaccineRequest = {
                name: formData.name,
                categoryId: categoryId
            };

            const id = isEditing ? vaccineToEdit!.id : undefined;
            await onSuccess(payload, id); 

            toast.success(`Vacina ${isEditing ? 'atualizada' : 'cadastrada'} com sucesso!`);
            onClose();

        } catch (err) {
            const axiosError = err as AxiosError;
            const errorDetail = (axiosError.response?.data as { detail?: string })?.detail || "Erro desconhecido ao salvar vacina.";
            toast.error(errorDetail);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleDeleteClick = () => {
        if (!isEditing || !vaccineToEdit || !isAdmin) return;
        setDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!vaccineToEdit) return;
        
        setIsLoading(true);
        try {
            await onDelete(vaccineToEdit.id);
            toast.success(`Vacina "${vaccineToEdit.name}" excluída com sucesso!`);
            setDeleteModalOpen(false);
            onClose();
        } catch (err) {
            const axiosError = err as AxiosError;
            const errorDetail = (axiosError.response?.data as { detail?: string })?.detail || "Erro desconhecido ao excluir vacina.";
            toast.error(errorDetail);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <ModalWrapper 
                isOpen={isOpen} 
                onClose={onClose} 
                title={isEditing ? `Editar Vacina: ${vaccineToEdit?.name}` : "Nova Vacina no Catálogo"}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Campo Nome */}
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Nome da Vacina</label>
                        <input 
                            type="text" name="name" id="name" required
                            value={formData.name} onChange={handleChange}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="Ex: Coronavac"
                        />
                    </div>
                    
                    {/* Campo Categoria */}
                    <div>
                        <label htmlFor="categoryName" className="block text-sm font-medium text-gray-700">Categoria</label>
                        <select
                            name="categoryName"
                            id="categoryName"
                            required
                            value={formData.categoryName}
                            onChange={handleChange}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white focus:ring-indigo-500 focus:border-indigo-500"
                        >
                            <option value="" disabled>Selecione uma categoria</option>
                            {VACCINE_CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>

                    <div className="flex justify-between pt-4 space-x-3 border-t mt-6">
                        {isEditing && isAdmin && (
                            <button
                                type="button"
                                onClick={handleDeleteClick}
                                disabled={isLoading}
                                className="px-4 py-2 text-sm font-medium rounded-md text-red-600 border border-red-600 hover:bg-red-50 disabled:opacity-50 transition-colors"
                            >
                                Excluir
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
                                {isLoading ? 'Salvando...' : (isEditing ? 'Salvar Alterações' : 'Cadastrar Vacina')}
                            </button>
                        </div>
                    </div>
                </form>
            </ModalWrapper>

            <ConfirmationModal
                isOpen={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Confirmar Exclusão de Vacina"
                message={`ATENÇÃO: Deseja realmente excluir a vacina "${vaccineToEdit?.name}"?`}
                confirmLabel="Excluir Vacina"
                variant="danger"
            />
        </>
    );
};

export default ModalVaccineForm;
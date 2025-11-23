import React, { useEffect, useState, useCallback } from 'react';
import { useVaccineCatalog } from '../hooks/useVaccineCatalog';
import type { VaccineDto, CreateVaccineRequest } from '../types';
import ModalVaccineForm from '../components/modals/ModalVaccineForm';
import ConfirmationModal from '../components/modals/ConfirmationModal'; 
import { toast } from 'sonner';
import { AxiosError } from 'axios';

const VaccineCatalogPage: React.FC = () => {
    const { 
        loading, 
        error, 
        data: vaccines, 
        fetchVaccines, 
        createVaccine, 
        updateVaccine, 
        removeVaccine, 
        isAdmin 
    } = useVaccineCatalog();
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [vaccineToEdit, setVaccineToEdit] = useState<VaccineDto | null>(null);

    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [vaccineToDelete, setVaccineToDelete] = useState<{ id: number, name: string } | null>(null);

    useEffect(() => {
        if (isAdmin) { 
            fetchVaccines();
        }
    }, [fetchVaccines, isAdmin]);

    // --- Handlers do Modal de Cadastro/Edição ---
    const handleOpenCreateModal = () => {
        setVaccineToEdit(null);
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (vaccine: VaccineDto) => {
        setVaccineToEdit(vaccine);
        setIsModalOpen(true);
    };
    
    const handleCloseModal = () => {
        setIsModalOpen(false);
        setVaccineToEdit(null);
    };
    
    const handleSaveOrUpdate = useCallback(async (data: CreateVaccineRequest, id?: number) => {
        if (id) {
            await updateVaccine(id, data);
        } else {
            await createVaccine(data);
        }
    }, [updateVaccine, createVaccine]);

    // --- Handlers de Exclusão (Nova Lógica) ---
    const handleDeleteClick = (id: number, name: string) => {
        setVaccineToDelete({ id, name });
        setDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!vaccineToDelete) return;

        try {
            await removeVaccine(vaccineToDelete.id);
            toast.success(`Vacina "${vaccineToDelete.name}" excluída com sucesso!`);
        } catch (err) {
            const axiosError = err as AxiosError;
            const errorDetail = (axiosError.response?.data as { detail?: string })?.detail || "Erro desconhecido ao excluir vacina.";
            toast.error(errorDetail);
        } finally {
            setDeleteModalOpen(false);
            setVaccineToDelete(null);
        }
    };

    if (loading) {
        return <div className="p-8 text-center text-xl text-indigo-600">Carregando catálogo de vacinas...</div>;
    }

    if (error) {
        return <div className="p-8 text-center text-xl text-red-600 font-semibold">{error}</div>;
    }
    
    if (!isAdmin) {
        return <div className="p-8 text-center text-xl text-red-600">Acesso negado: Somente administradores podem ver este catálogo.</div>;
    }

    return (
        <div className="space-y-6">
            
            {/* Cabeçalho */}
            <header className="flex justify-between items-center pb-4 border-b border-gray-200">
                <h1 className="text-3xl font-bold text-gray-800">
                    🗄 Catálogo de Vacinas (Admin)
                </h1>
                
                <button
                    onClick={handleOpenCreateModal}
                    className="flex items-center px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition duration-150"
                >
                    <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                    Nova Vacina
                </button>
            </header>

            {/* Tabela */}
            <div className="bg-white shadow-xl rounded-lg overflow-hidden">
                {vaccines.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">Nenhuma vacina cadastrada.</div>
                ) : (
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/6">ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/3">Nome</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/3">Categoria</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-1/6">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {vaccines.map(vaccine => (
                                <tr key={vaccine.id} className="hover:bg-gray-50 transition duration-150">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{vaccine.id}</td>
                                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                                        {vaccine.name}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{vaccine.category}</td>
                                    
                                    {/* AÇÕES PADRONIZADAS (Igual PersonRow) */}
                                    <td className="px-6 py-4 text-right space-x-3 whitespace-nowrap">
                                        <button
                                            onClick={() => handleOpenEditModal(vaccine)}
                                            className="text-gray-500 hover:text-gray-700 font-medium text-sm"
                                            title="Editar Vacina"
                                        >
                                            Editar
                                        </button>
                                        
                                        <button
                                            onClick={() => handleDeleteClick(vaccine.id, vaccine.name)}
                                            className="text-red-600 hover:text-red-800 font-medium text-sm ml-3 transition-colors"
                                            title="Excluir Vacina"
                                        >
                                            Excluir
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Modal de Formulário */}
            <ModalVaccineForm
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                vaccineToEdit={vaccineToEdit}
                onSuccess={handleSaveOrUpdate}
                onDelete={removeVaccine}
            />

            {/* Modal de Confirmação de Exclusão */}
            <ConfirmationModal
                isOpen={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Confirmar Exclusão de Vacina"
                message={`ATENÇÃO: Deseja realmente excluir a vacina "${vaccineToDelete?.name}" do catálogo? Se houver doses registradas com esta vacina, a operação poderá falhar.`}
                confirmLabel="Excluir Vacina"
                variant="danger"
            />
        </div>
    );
};

export default VaccineCatalogPage;
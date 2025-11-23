import React, { useEffect, useState, useCallback } from 'react';
import { useVaccineCatalog } from '../hooks/useVaccineCatalog';
import type { VaccineDto, CreateVaccineRequest } from '../types';
import ModalVaccineForm from '../components/modals/ModalVaccineForm';

const VaccineCatalogPage: React.FC = () => {
    // 1. Consome o Custom Hook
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

    // 2. Efeito para Carregar Dados (só se for ADMIN)
    useEffect(() => {
        if (isAdmin) { 
            fetchVaccines();
        }
    }, [fetchVaccines, isAdmin]);

    // 3. Handlers do Modal
    const handleOpenCreateModal = () => {
        if (!isAdmin) return alert("Ação restrita a administradores.");
        setVaccineToEdit(null);
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (vaccine: VaccineDto) => {
        if (!isAdmin) return alert("Ação restrita a administradores.");
        setVaccineToEdit(vaccine);
        setIsModalOpen(true);
    };
    
    const handleCloseModal = () => {
        setIsModalOpen(false);
        setVaccineToEdit(null);
    };
    
    // 4. Função de Sucesso para o Modal (Gerencia POST ou PUT)
    const handleSaveOrUpdate = useCallback(async (data: CreateVaccineRequest, id?: number) => {
        if (id) {
            // É EDIÇÃO (PUT)
            await updateVaccine(id, data);
        } else {
            // É CRIAÇÃO (POST)
            await createVaccine(data);
        }
    }, [updateVaccine, createVaccine]);


    // 5. Função de Deleção (Passada diretamente para o Modal)
    const handleDeleteVaccine = useCallback(async (id: number) => {
        await removeVaccine(id);
    }, [removeVaccine]);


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
            
            {/* -------------------- Cabeçalho e Botão Novo -------------------- */}
            <header className="flex justify-between items-center pb-4 border-b border-gray-200">
                <h1 className="text-3xl font-bold text-gray-800">
                    🗄 Catálogo de Vacinas (Admin)
                </h1>
                
                <button
                    onClick={handleOpenCreateModal}
                    className="flex items-center px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition duration-150"
                    title="Cadastrar Nova Vacina no Catálogo"
                >
                    <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                    Nova Vacina
                </button>
            </header>


            {/* -------------------- Tabela de Vacinas -------------------- */}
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
                                    
                                    <td className="px-6 py-4 text-right space-x-3 whitespace-nowrap">
                                        <button
                                            onClick={() => handleOpenEditModal(vaccine)}
                                            className="text-red-600 hover:text-red-800 font-medium text-sm"
                                            title="Editar Vacina"
                                        >
                                            Editar (PUT/DELETE)
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* -------------------- Modal de Edição/Criação -------------------- */}
            <ModalVaccineForm
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                vaccineToEdit={vaccineToEdit}
                onSuccess={handleSaveOrUpdate} // Para POST e PUT
                onDelete={handleDeleteVaccine} // Para DELETE
            />
        </div>
    );
};

export default VaccineCatalogPage;
import React, { useEffect, useState, useCallback } from 'react';
import { usePersonCRUD } from '../hooks/usePersonCRUD';
import type { GenderType, PersonDto, CreatePersonRequest } from '../types';
import PersonRow from '../components/common/PersonRow';
import ModalPersonForm from '../components/modals/ModalPersonForm'; 
import ConfirmationModal from '../components/modals/ConfirmationModal';
import { toast } from 'sonner';

const DashboardPage: React.FC = () => {
    // 1. Consome o Custom Hook
    const { 
        loading, 
        error, 
        filteredPersons, 
        fetchPersons, 
        removePerson,
        createPerson, 
        updatePerson,
        filter, 
        setFilter,
    } = usePersonCRUD();
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [personToEdit, setPersonToEdit] = useState<PersonDto | null>(null);

    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [personToDelete, setPersonToDelete] = useState<{ id: number, name: string } | null>(null);

    // 2. Efeito para Carregar Dados
    useEffect(() => {
        fetchPersons();
    }, [fetchPersons]);

    // 3. Handlers de Abertura/Fechamento do Modal

    const handleOpenCreateModal = () => {
        setPersonToEdit(null); 
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (person: PersonDto) => {
        setPersonToEdit(person);
        setIsModalOpen(true);
    };
    
    const handleCloseModal = () => {
        setIsModalOpen(false);
        setPersonToEdit(null); 
    };

    // 4. Handler para Deleção
    const handleDeleteClick = (id: number, name: string) => {
        setPersonToDelete({ id, name });
        setDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!personToDelete) return;

        try {
            await removePerson(personToDelete.id);
            toast.success(`Paciente ${personToDelete.name} removido com sucesso.`);
            fetchPersons();
        } catch (err: any) {
            toast.error(`Erro na exclusão: ${err.message || "Erro desconhecido"}`);
        }
    };

    // 5. Função de Sucesso para o Modal (Gerencia POST ou PUT)
    const handleSaveOrUpdate = useCallback(async (data: CreatePersonRequest, id?: number) => {
        if (id) {
            await updatePerson(id, data);
        } else {
            await createPerson(data);
        }
    }, [updatePerson, createPerson]);

    // 6. Componente de Filtro (Embedado para agilidade)

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFilter(prev => ({ 
            ...prev, 
            [e.target.name]: e.target.value as GenderType | 'All' | string 
        }));
    };

    return (
        <div className="space-y-6">
            
            {/* -------------------- Cabeçalho e Botão Novo -------------------- */}
            <header className="flex justify-between items-center pb-4 border-b border-gray-200">
                <h1 className="text-3xl font-bold text-gray-800">📋 Listagem de Pacientes</h1>
                
                <button
                    onClick={handleOpenCreateModal} 
                    className="flex items-center px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition duration-150"
                >
                    <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                    Novo Paciente
                </button>
            </header>

            {/* -------------------- Seção de Filtros -------------------- */}
            <div className="flex space-x-4 bg-white p-4 rounded-lg shadow-md">
                <input
                    type="text"
                    name="nameQuery"
                    placeholder="Buscar por nome..."
                    value={filter.nameQuery}
                    onChange={handleFilterChange}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                />
                <select
                    name="gender"
                    value={filter.gender}
                    onChange={handleFilterChange}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                >
                    <option value="All">Todos os Gêneros</option>
                    <option value="M">Masculino</option>
                    <option value="F">Feminino</option>
                    <option value="O">Outros</option>
                </select>
            </div>


            {/* -------------------- Tabela de Resultados (Restante do código...) -------------------- */}
            <div className="bg-white shadow-xl rounded-lg overflow-hidden">
                {/* ... (Lógica de loading, error e sem resultados) ... */}
                {loading && (
                    <div className="p-4 text-center text-indigo-600 font-semibold">Carregando pacientes...</div>
                )}
                
                {error && (
                    <div className="p-4 text-center text-red-600 border-l-4 border-red-500 bg-red-50">{error}</div>
                )}
                
                {!loading && !error && filteredPersons.length === 0 && (
                    <div className="p-8 text-center text-gray-500">Nenhum paciente encontrado com o filtro atual.</div>
                )}
                
                {!loading && filteredPersons.length > 0 && (
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nome</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Idade</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Gênero</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredPersons.map(person => (
                                <PersonRow 
                                    key={person.id} 
                                    person={person} 
                                    onDelete={handleDeleteClick} 
                                    onEdit={handleOpenEditModal} 
                                />
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* -------------------- Modal de Edição/Criação -------------------- */}
            <ModalPersonForm
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                personToEdit={personToEdit}
                onSuccess={handleSaveOrUpdate} 
            />

            <ConfirmationModal
                isOpen={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Confirmar Exclusão"
                message={`Tem certeza que deseja excluir o paciente ${personToDelete?.name}? Esta ação é IRREVERSÍVEL.`}
                confirmLabel="Excluir Paciente"
                variant="danger"
            />
        </div>
    );
};

export default DashboardPage;
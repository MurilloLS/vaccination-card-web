import React, { useEffect, useState } from 'react';
import { usePersonCRUD } from '../hooks/usePersonCRUD';
import type { GenderType } from '../types';
import PersonRow from '../components/common/PersonRow';

const DashboardPage: React.FC = () => {
    // 1. Consome o Custom Hook (toda a lógica está aqui)
    const { 
        loading, 
        error, 
        filteredPersons, 
        fetchPersons, 
        removePerson,
        filter, 
        setFilter,
    } = usePersonCRUD();
    
    // Estado para o modal de exclusão (Para evitar criar o Modal agora, simularemos o fluxo)
    const [personToDelete, setPersonToDelete] = useState<{ id: number, name: string } | null>(null);
    const [personToEdit, setPersonToEdit] = useState<any>(null); // Usaremos 'any' por enquanto, pois o ModalForm não existe

    // 2. Efeito para Carregar Dados (ocorre uma vez)
    useEffect(() => {
        fetchPersons();
    }, [fetchPersons]);

    // 3. Handlers de Ações
    
    const handleDeleteClick = (id: number, name: string) => {
        // Fluxo de Confirmação (Simulando o Modal de Confirmação)
        if (window.confirm(`Tem certeza que deseja excluir o paciente ${name}? Esta ação é IRREVERSÍVEL.`)) {
            removePerson(id)
                .then(() => alert(`Paciente ${name} removido com sucesso!`))
                .catch(err => {
                    // Exibir DomainException do Backend ou erro de permissão
                    alert(`Erro na exclusão: ${err.message || "Erro desconhecido"}`);
                });
        }
    };

    const handleEditClick = (person: any) => {
        // Próximo passo: Abrir o ModalPersonForm (Simulando)
        alert(`Abrir Modal para edição de ${person.name}.`);
        setPersonToEdit(person); 
        // Aqui, futuramente, chamaremos o componente ModalPersonForm
    };

    // 4. Componente de Filtro (Embedado para agilidade)

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFilter(prev => ({ 
            ...prev, 
            [e.target.name]: e.target.value as GenderType | 'All' | string 
        }));
    };


    return (
        <div className="space-y-6">
            <header className="flex justify-between items-center pb-4 border-b border-gray-200">
                <h1 className="text-3xl font-bold text-gray-800">
                    📋 Listagem de Pacientes
                </h1>
                
                {/* Botão de Criação (POST /Persons) */}
                <button
                    onClick={() => handleEditClick(null)}
                    className="flex items-center px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition duration-150"
                >
                    <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                    Novo Paciente
                </button>
            </header>

            {/* Seção de Filtros */}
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


            {/* Tabela de Resultados */}
            <div className="bg-white shadow-xl rounded-lg overflow-hidden">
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
                                    onEdit={handleEditClick} 
                                />
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default DashboardPage;
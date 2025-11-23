import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { usePersonCard } from '../hooks/usePersonCard';
import { useParams } from 'react-router-dom';
import type { DoseStatus, DoseType, VaccineDto, VaccinationDto } from '../types';
import ModalVaccinationForm from '../components/modals/ModalVaccinationForm';
import { VACCINE_RULES, getUniqueDoseTypes } from '../utils/vaccineRules';

const PersonCardPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { 
        loading, 
        error, 
        personData, 
        vaccineMatrix, 
        registerDose, 
        updateDose, 
        deleteDose, 
        fetchData,
        isAdmin,
        vaccineCatalog 
    } = usePersonCard();
    
    // Estado do Modal
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [doseContext, setDoseContext] = useState<{ vaccine: VaccineDto, doseType: DoseType, existingDose?: VaccinationDto } | null>(null);

    // 1. Agrupamento por Categoria
    const groupedMatrix = useMemo(() => {
        const groups = new Map<string, typeof vaccineMatrix>();
        
        vaccineMatrix.forEach(item => {
            const categoryName = item.category || 'Outras';
            if (!groups.has(categoryName)) {
                groups.set(categoryName, []);
            }
            groups.get(categoryName)?.push(item);
        });
        return Array.from(groups.entries());
    }, [vaccineMatrix]);
    
    const [activeCategory, setActiveCategory] = useState<string | null>(groupedMatrix[0]?.[0] || null);

    useEffect(() => {
        if (groupedMatrix.length > 0 && !activeCategory) {
            setActiveCategory(groupedMatrix[0][0]);
        }
    }, [groupedMatrix, activeCategory]);

    // Definição do Handler de Fechamento (Correção do Erro de Escopo)
    const handleCloseModal = useCallback(() => {
        setIsModalOpen(false);
        setDoseContext(null);
    }, []);

    const handleCellClick = (vaccine: VaccineDto, doseType: DoseType, existingDose?: VaccinationDto) => {
        if (!isAdmin && existingDose) {
            alert("Usuários não-Admin só podem visualizar doses registradas.");
            return;
        }
        setDoseContext({ vaccine, doseType, existingDose });
        setIsModalOpen(true);
    };

    const handleSuccess = () => {
        setIsModalOpen(false);
        fetchData();
    };

    if (loading) {
        return <div className="p-8 text-center text-xl text-indigo-600">Carregando Cartão de Vacinação...</div>;
    }
    
    if (error || !personData) {
        return <div className="p-8 text-center text-xl text-red-600 font-semibold">{error || "Pessoa não encontrada."}</div>;
    }

    const statusClasses: Record<DoseStatus, string> = {
        TOMADA: 'bg-green-500 text-white',
        FALTOSO: 'bg-red-500 text-white cursor-pointer hover:bg-red-600',
        VAZIA: 'bg-gray-200 text-gray-500 cursor-pointer hover:bg-gray-300',
    };
    
    const genderLabels: Record<string, string> = { M: 'Masculino', F: 'Feminino', O: 'Outro' };

    return (
        <div className="space-y-6">
            {/* Cabeçalho */}
            <div className="bg-white p-6 shadow-xl rounded-lg border border-gray-200">
                <h1 className="text-3xl font-extrabold text-indigo-600 flex justify-between items-center">
                    {personData.name}
                    <button
                        onClick={() => alert(`Abrir modal de edição para ${personData.name}`)}
                        className="text-sm font-medium text-gray-500 hover:text-gray-700"
                    >
                        Editar Dados
                    </button>
                </h1>
                <p className="text-gray-600 mt-1">
                    **Idade:** {personData.age} anos | **Gênero:** {genderLabels[personData.gender]} | **Total de Doses:** {personData.vaccinations.length}
                </p>
            </div>

            {/* Matriz */}
            <div className="bg-white shadow-xl rounded-lg">
                <nav className="flex space-x-1 border-b border-gray-200 p-2">
                    {groupedMatrix.map(([categoryName]) => (
                        <button
                            key={categoryName}
                            onClick={() => setActiveCategory(categoryName)}
                            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
                                activeCategory === categoryName
                                    ? 'bg-white text-indigo-600 border-b-2 border-indigo-600'
                                    : 'text-gray-500 hover:bg-gray-100'
                            }`}
                        >
                            {categoryName}
                        </button>
                    ))}
                </nav>

                <div className="p-4 overflow-x-auto">
                    {activeCategory && (
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/4">Vacina</th>
                                    {/* Gera cabeçalhos dinamicamente (D1, D2, etc.) */}
                                    {getUniqueDoseTypes().map(dose => (
                                        <th key={dose} className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            {dose}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {groupedMatrix.find(([name]) => name === activeCategory)?.[1].map(matrixItem => (
                                    <tr key={matrixItem.id} className="hover:bg-indigo-50 transition duration-150">
                                        <td className="px-4 py-4 font-medium text-gray-900 whitespace-nowrap">
                                            {matrixItem.name}
                                        </td>
                                        {matrixItem.doses.map(dose => (
                                            <td key={dose.doseType} className="px-4 py-2 text-center">
                                                <div
                                                    className={`inline-block w-full px-2 py-1 rounded-full text-xs font-bold ${statusClasses[dose.status]} transition-colors duration-150`}
                                                    title={dose.status === 'TOMADA' ? `Tomada em: ${dose.vaccination?.applicationDate.split('T')[0]}` : `Status: ${dose.status}`}
                                                    onClick={() => (dose.status !== 'VAZIA' || dose.doseType === 'D1' ) && handleCellClick(matrixItem, dose.doseType, dose.vaccination)}
                                                >
                                                    {dose.status === 'TOMADA' ? 'OK' : (dose.status === 'FALTOSO' ? 'FALTA' : '-')}
                                                </div>
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Modal */}
            <ModalVaccinationForm
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                doseContext={doseContext}
                onRegister={registerDose}
                onUpdate={updateDose}
                onDelete={deleteDose}
                onSuccess={handleSuccess}
                vaccineCatalog={vaccineCatalog} 
                personId={personData!.id} 
            />
        </div>
    );
};

export default PersonCardPage;
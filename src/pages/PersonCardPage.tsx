import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { usePersonCard } from '../hooks/usePersonCard';
import type { DoseStatus, DoseType, VaccineDto, VaccinationDto, CreatePersonRequest } from '../types';
import ModalVaccinationForm from '../components/modals/ModalVaccinationForm';
import ModalPersonForm from '../components/modals/ModalPersonForm';
import ConfirmationModal from '../components/modals/ConfirmationModal';
import { getUniqueDoseTypes } from '../utils/vaccineRules';
import { toast } from 'sonner';

const PersonCardPage: React.FC = () => {
    const { 
        loading, 
        error, 
        personData, 
        vaccineMatrix, 
        registerDose, 
        updateDose, 
        deleteDose,
        updatePersonData, 
        deletePerson,    
        fetchData,
        isAdmin,
        vaccineCatalog 
    } = usePersonCard();
    
    // Estados dos Modais
    const [isDoseModalOpen, setIsDoseModalOpen] = useState(false);
    const [isEditPersonModalOpen, setIsEditPersonModalOpen] = useState(false);
    const [isDeletePersonModalOpen, setIsDeletePersonModalOpen] = useState(false);
    
    const [doseContext, setDoseContext] = useState<{ vaccine: VaccineDto, doseType: DoseType, existingDose?: VaccinationDto } | null>(null);

    const groupedMatrix = useMemo(() => {
        const groups = new Map<string, typeof vaccineMatrix>();
        vaccineMatrix.forEach(item => {
            const categoryName = item.category || 'Outras';
            if (!groups.has(categoryName)) groups.set(categoryName, []);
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

    // --- HANDLERS ---

    const handleCloseDoseModal = useCallback(() => {
        setIsDoseModalOpen(false);
        setDoseContext(null);
    }, []);

    const handleCellClick = (vaccine: VaccineDto, doseType: DoseType, existingDose?: VaccinationDto) => {
        if (!isAdmin && existingDose) {
            toast.info("Apenas administradores podem editar doses já aplicadas."); 
            return;
        }
        setDoseContext({ vaccine, doseType, existingDose });
        setIsDoseModalOpen(true);
    };

    const handleDoseSuccess = () => {
        setIsDoseModalOpen(false);
        fetchData();
    };

    const handleUpdatePerson = async (data: CreatePersonRequest) => {
        await updatePersonData(data);
        setIsEditPersonModalOpen(false);
    };

    const handleConfirmDeletePerson = async () => {
        try {
            await deletePerson();
            toast.success("Paciente excluído. Redirecionando...");
        } catch (err: any) {
            toast.error(err.message || "Erro ao excluir paciente.");
        } finally {
            setIsDeletePersonModalOpen(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-xl text-indigo-600">Carregando Cartão de Vacinação...</div>;
    if (error || !personData) return <div className="p-8 text-center text-xl text-red-600 font-semibold">{error || "Pessoa não encontrada."}</div>;

    const statusClasses: Record<DoseStatus, string> = {
        TOMADA: 'bg-green-500 text-white shadow-sm',
        FALTOSO: 'bg-red-50 text-red-600 border border-red-200 cursor-pointer hover:bg-red-100 font-semibold',
        VAZIA: 'bg-gray-100 text-gray-400 cursor-pointer hover:bg-gray-200 border border-gray-200',
    };
    
    const genderLabels: Record<string, string> = { M: 'Masculino', F: 'Feminino', O: 'Outro' };
    const genderIcons: Record<string, string> = { M: '👨', F: '👩', O: '👤' };

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            {/* --- CABEÇALHO DO CARTÃO --- */}
            <div className="bg-white p-6 shadow-lg rounded-2xl border border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                        {personData.name}
                    </h1>
                    
                    <div className="flex flex-wrap gap-3 mt-3">
                        <div className="inline-flex items-center px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-sm font-medium border border-blue-100">
                            <span className="mr-1.5">🎂</span>
                            {personData.age} anos
                        </div>

                        <div className="inline-flex items-center px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-sm font-medium border border-purple-100">
                            <span className="mr-1.5">{genderIcons[personData.gender] || '👤'}</span>
                            {genderLabels[personData.gender]}
                        </div>

                        <div className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-sm font-medium border border-emerald-100">
                            <span className="mr-1.5">💉</span>
                            {personData.vaccinations.length} doses registradas
                        </div>
                    </div>
                </div>

                <div className="flex space-x-3 w-full sm:w-auto">
                    <button
                        onClick={() => setIsEditPersonModalOpen(true)}
                        className="flex-1 sm:flex-none items-center justify-center px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                    >
                        ✏️ Editar Dados
                    </button>

                    {isAdmin && (
                        <button
                            onClick={() => setIsDeletePersonModalOpen(true)}
                            className="flex-1 sm:flex-none items-center justify-center px-4 py-2 bg-red-50 border border-red-200 rounded-lg shadow-sm text-sm font-medium text-red-700 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                        >
                            🗑️ Excluir Paciente
                        </button>
                    )}
                </div>
            </div>

            {/* --- MATRIZ DE VACINAS --- */}
            <div className="bg-white shadow-xl rounded-2xl border border-gray-100 overflow-hidden">
                <nav className="flex space-x-1 bg-gray-50/50 p-2 overflow-x-auto">
                    {groupedMatrix.map(([categoryName]) => (
                        <button
                            key={categoryName}
                            onClick={() => setActiveCategory(categoryName)}
                            className={`whitespace-nowrap px-5 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 ${
                                activeCategory === categoryName
                                    ? 'bg-white text-indigo-600 shadow-md ring-1 ring-black/5'
                                    : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                            }`}
                        >
                            {categoryName}
                        </button>
                    ))}
                </nav>

                <div className="overflow-x-auto">
                    {activeCategory && (
                        <table className="min-w-full divide-y divide-gray-100">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider w-1/3">
                                        Vacina
                                    </th>
                                    {getUniqueDoseTypes().map(dose => (
                                        <th key={dose} className="px-4 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">
                                            {dose}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-100">
                                {groupedMatrix.find(([name]) => name === activeCategory)?.[1].map(matrixItem => (
                                    <tr key={matrixItem.id} className="hover:bg-gray-50/80 transition-colors">
                                        <td className="px-6 py-4 text-sm font-semibold text-gray-800 whitespace-nowrap">
                                            {matrixItem.name}
                                        </td>
                                        {matrixItem.doses.map((dose, idx) => (
                                            <td key={`${matrixItem.id}-${dose.doseType}-${idx}`} className="px-2 py-3 text-center">
                                                
                                                {/* CONDICIONAL VISUAL: Aplicável vs Não Aplicável */}
                                                {dose.isApplicable ? (
                                                    <button
                                                        disabled={dose.status === 'VAZIA' && dose.doseType !== 'D1'} 
                                                        onClick={() => (dose.status !== 'VAZIA' || dose.doseType === 'D1' || isAdmin ) && handleCellClick(matrixItem, dose.doseType, dose.vaccination)}
                                                        className={`
                                                            inline-flex items-center justify-center h-8 w-12 rounded-lg text-xs font-bold transition-all duration-200 border
                                                            ${statusClasses[dose.status]}
                                                            ${(dose.status === 'VAZIA' && !isAdmin) ? 'opacity-60 cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400' : 'hover:scale-105 active:scale-95'}
                                                        `}
                                                        title={dose.status === 'TOMADA' ? `Aplicado em: ${dose.vaccination?.applicationDate.split('T')[0]}` : (dose.status === 'VAZIA' ? 'Bloqueado (Aguarde a dose anterior ou idade)' : 'Clique para registrar')}
                                                    >
                                                        {/* ÍCONES DENTRO DO BOTÃO */}
                                                        {dose.status === 'TOMADA' && 'OK'}
                                                        {dose.status === 'FALTOSO' && '!'}
                                                        {dose.status === 'VAZIA' && (
                                                            <span className="text-[10px]">🔒</span>
                                                        )}
                                                    </button>
                                                ) : (
                                                    <span className="text-gray-300 font-light select-none" title="Dose não aplicável para esta vacina">
                                                        —
                                                    </span>
                                                )}

                                            </td>
                                        ))}
                                    </tr>
                                ))}
                        </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* --- MODAIS --- */}
            <ModalVaccinationForm
                isOpen={isDoseModalOpen}
                onClose={handleCloseDoseModal}
                doseContext={doseContext}
                onRegister={registerDose}
                onUpdate={updateDose}
                onDelete={deleteDose}
                onSuccess={handleDoseSuccess}
                vaccineCatalog={vaccineCatalog} 
                personId={personData.id} 
            />

            <ModalPersonForm
                isOpen={isEditPersonModalOpen}
                onClose={() => setIsEditPersonModalOpen(false)}
                personToEdit={personData}
                onSuccess={(data) => handleUpdatePerson(data)} 
            />

            <ConfirmationModal
                isOpen={isDeletePersonModalOpen}
                onClose={() => setIsDeletePersonModalOpen(false)}
                onConfirm={handleConfirmDeletePerson}
                title="Excluir Paciente"
                message={`ATENÇÃO: Tem certeza que deseja excluir o paciente ${personData.name} e TODO o seu histórico de vacinas? Esta ação não pode ser desfeita.`}
                confirmLabel="Sim, Excluir"
                cancelLabel="Cancelar"
                variant="danger"
            />
        </div>
    );
};

export default PersonCardPage;
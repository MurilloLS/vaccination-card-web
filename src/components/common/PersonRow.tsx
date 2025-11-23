import React from 'react';
import type { PersonDto } from '../../types';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface PersonRowProps {
    person: PersonDto;
    onDelete: (id: number, name: string) => void;
    onEdit: (person: PersonDto) => void; 
}

const PersonRow: React.FC<PersonRowProps> = ({ person, onDelete, onEdit }) => {
    const navigate = useNavigate();
    const { isAdmin } = useAuth(); // RBAC para exclusão
    
    // Mapeamento de cor e ícone para Gênero
    const genderMap = {
        M: { color: 'text-blue-500', label: 'Masc.', icon: '👨' },
        F: { color: 'text-pink-500', label: 'Fem.', icon: '👩' },
        O: { color: 'text-gray-500', label: 'Outro', icon: '👤' },
    };
    const genderInfo = genderMap[person.gender] || genderMap.O;

    return (
        <tr className="border-b hover:bg-indigo-50 transition duration-150">
            {/* Nome e Idade */}
            <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                {person.name}
            </td>
            <td className="px-6 py-4 text-gray-600">{person.age} anos</td>
            
            {/* Gênero */}
            <td className="px-6 py-4">
                <span className={`inline-flex items-center text-sm font-medium ${genderInfo.color}`}>
                    {genderInfo.icon} {genderInfo.label}
                </span>
            </td>

            {/* Coluna de Ações */}
            <td className="px-6 py-4 text-right space-x-3 whitespace-nowrap">
                
                {/* 1. Botão Ver Cartão (Ação Primária) */}
                <button
                    onClick={() => navigate(`/person/${person.id}`)}
                    className="text-indigo-600 hover:text-indigo-900 font-medium text-sm"
                    title="Ver Cartão de Vacinação"
                >
                    Ver Cartão
                </button>
                
                {/* 2. Botão Editar (Modal) */}
                <button
                    onClick={() => onEdit(person)}
                    className="text-gray-500 hover:text-gray-700 font-medium text-sm ml-3"
                    title="Editar Dados Pessoais"
                >
                    Editar
                </button>

                {/* 3. Botão Excluir (RBAC DE AÇÃO - Somente ADMIN) */}
                {isAdmin && (
                    <button
                        onClick={() => onDelete(person.id, person.name)}
                        className="text-red-600 hover:text-red-800 font-medium text-sm ml-3 transition-colors"
                        title="Excluir Pessoa e seu Histórico (Apenas Admin)"
                    >
                        Excluir
                    </button>
                )}
            </td>
        </tr>
    );
};

export default PersonRow;
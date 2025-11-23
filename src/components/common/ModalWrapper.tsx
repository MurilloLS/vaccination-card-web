import React, { useRef, useEffect, useCallback } from 'react';

interface ModalWrapperProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
}

const ModalWrapper: React.FC<ModalWrapperProps> = ({ isOpen, onClose, title, children }) => {
    const modalRef = useRef<HTMLDivElement>(null);

    const handleEscape = useCallback((event: KeyboardEvent) => {
        if (event.key === 'Escape') {
            onClose();
        }
    }, [onClose]);

    useEffect(() => {
        if (isOpen) {
            document.addEventListener('keydown', handleEscape, false);
            document.body.style.overflow = 'hidden'; 
        } else {
            document.removeEventListener('keydown', handleEscape, false);
            document.body.style.overflow = 'unset'; 
        }

        return () => {
            document.removeEventListener('keydown', handleEscape, false);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, handleEscape]);

    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 z-50 overflow-y-auto bg-gray-900 bg-opacity-50 transition-opacity flex items-center justify-center p-4"
            onClick={onClose} 
        >
            <div 
                ref={modalRef} 
                className="bg-white rounded-xl shadow-2xl max-w-lg w-full transform transition-all duration-300 scale-100 opacity-100"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Cabeçalho do Modal */}
                <header className="px-6 py-4 border-b flex justify-between items-center">
                    <h3 className="text-xl font-semibold text-gray-800">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </header>

                {/* Conteúdo do Modal (onde o formulário irá) */}
                <div className="p-6">
                    {children}
                </div>
            </div>
        </div>
    );
};

export default ModalWrapper;
import React, { useState } from 'react';
import { cuestionariosApi } from '../api/cuestionario';
import { Question } from '../types';

interface Props {
    onClose: () => void;
    onImportSuccess: () => void;
}

export const ImportQuestionsModal: React.FC<Props> = ({ onClose, onImportSuccess }) => {
    const [jsonText, setJsonText] = useState('');
    const [preview, setPreview] = useState<Question[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handlePreview = () => {
        try {
            const parsed = JSON.parse(jsonText);
            if (!Array.isArray(parsed)) {
                setError("El formato JSON debe ser un array de preguntas.");
                return;
            }
            setPreview(parsed);
            setError(null);
        } catch (e) {
            setError("JSON inválido. Por favor revisa la sintaxis.");
            setPreview(null);
        }
    };

    const handleImport = async () => {
        if (!preview) return;
        setIsSubmitting(true);
        try {
            await cuestionariosApi.importQuestions(preview);
            onImportSuccess();
        } catch (error) {
            console.error("Error importando:", error);
            setError("Ocurrió un error al importar. Verifica que los datos sean correctos.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
                <div className="p-6 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                    <h2 className="text-xl font-bold text-gray-800">Importar Preguntas</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
                
                <div className="p-6 overflow-y-auto flex-grow">
                    <p className="text-sm text-gray-600 mb-4">Pega el array JSON con las preguntas a importar. El sistema detectará duplicados automáticamente y no los insertará.</p>
                    
                    {error && <div className="bg-red-50 text-red-600 p-3 rounded mb-4 text-sm border border-red-200">{error}</div>}

                    <textarea 
                        className="w-full h-48 p-3 border border-gray-300 rounded focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                        placeholder="[{ 'type': 'TEST', 'text': '...', 'options': [...] }]"
                        value={jsonText}
                        onChange={(e) => setJsonText(e.target.value)}
                    ></textarea>

                    <div className="mt-4 flex justify-end">
                        <button 
                            onClick={handlePreview}
                            className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded font-medium transition"
                        >
                            Ver Preview
                        </button>
                    </div>

                    {preview && (
                        <div className="mt-6 border-t border-gray-200 pt-4">
                            <h3 className="font-semibold text-gray-800 mb-3">Preview ({preview.length} preguntas detectadas)</h3>
                            <ul className="space-y-2 max-h-40 overflow-y-auto bg-gray-50 p-3 rounded border border-gray-200">
                                {preview.map((q, idx) => (
                                    <li key={idx} className="text-sm text-gray-700 pb-2 border-b border-gray-200 last:border-0 truncate">
                                        <span className="font-bold mr-2">[{q.type}]</span> {q.text}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>

                <div className="p-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
                    <button onClick={onClose} className="px-4 py-2 text-gray-600 bg-white hover:bg-gray-100 border border-gray-300 rounded font-medium transition">Cancelar</button>
                    <button 
                        onClick={handleImport} 
                        disabled={!preview || isSubmitting}
                        className={`px-4 py-2 text-white rounded font-medium shadow-sm transition ${!preview || isSubmitting ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
                    >
                        {isSubmitting ? 'Importando...' : 'Confirmar e Importar'}
                    </button>
                </div>
            </div>
        </div>
    );
};

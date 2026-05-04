import React, { useState } from 'react';
import { Question, QuestionType } from '../../types/questions';

interface Props {
    initialData?: Question;
    onSave: (question: Partial<Question>) => void;
    onCancel: () => void;
}

export const QuestionForm: React.FC<Props> = ({ initialData, onSave, onCancel }) => {
    const [type, setType] = useState<QuestionType>(initialData?.type || 'TEST');
    const [text, setText] = useState(initialData?.text || '');
    const [topic, setTopic] = useState(initialData?.topic || '');
    const [options, setOptions] = useState<string[]>(initialData?.options || ['', '']);
    const [correctAnswers, setCorrectAnswers] = useState<string[]>(initialData?.correctAnswers || []);

    const handleOptionChange = (index: number, value: string) => {
        const newOptions = [...options];
        newOptions[index] = value;
        setOptions(newOptions);
    };

    const addOption = () => setOptions([...options, '']);
    const removeOption = (index: number) => {
        const newOptions = options.filter((_, i) => i !== index);
        setOptions(newOptions);
    };

    const toggleCorrectAnswer = (option: string) => {
        if (correctAnswers.includes(option)) {
            setCorrectAnswers(correctAnswers.filter(ans => ans !== option));
        } else {
            if (type === 'TEST' || type === 'TRUE_FALSE') {
                setCorrectAnswers([option]); // single answer
            } else {
                setCorrectAnswers([...correctAnswers, option]); // multiple choice can have many
            }
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        let finalOptions = options;
        if (type === 'OPEN') finalOptions = [];
        if (type === 'TRUE_FALSE') finalOptions = ['Verdadero', 'Falso'];
        
        onSave({
            id: initialData?.id,
            type,
            text,
            topic,
            options: finalOptions.filter(o => o.trim() !== ''),
            correctAnswers
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
                <div className="p-6 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-gray-800">{initialData ? 'Editar Pregunta' : 'Nueva Pregunta'}</h2>
                    <button onClick={onCancel} className="text-gray-500 hover:text-gray-700">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
                
                <div className="p-6 overflow-y-auto flex-grow">
                    <form id="question-form" onSubmit={handleSubmit} className="space-y-5">
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Pregunta</label>
                                <select 
                                    value={type} 
                                    onChange={(e) => setType(e.target.value as QuestionType)}
                                    className="w-full p-2 border border-gray-300 rounded focus:ring-blue-500"
                                >
                                    <option value="TEST">Test (Opción Única)</option>
                                    <option value="MULTIPLE_CHOICE">Opción Múltiple</option>
                                    <option value="TRUE_FALSE">Verdadero / Falso</option>
                                    <option value="OPEN">Abierta / Desarrollo</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Tema (Opcional)</label>
                                <input 
                                    type="text" 
                                    value={topic}
                                    onChange={(e) => setTopic(e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded focus:ring-blue-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Enunciado</label>
                            <textarea 
                                required
                                rows={3}
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                                className="w-full p-2 border border-gray-300 rounded focus:ring-blue-500"
                            ></textarea>
                        </div>

                        {(type === 'TEST' || type === 'MULTIPLE_CHOICE') && (
                            <div className="bg-gray-50 p-4 rounded border border-gray-200">
                                <label className="block text-sm font-medium text-gray-700 mb-3">Opciones y Respuestas Correctas</label>
                                <div className="space-y-3">
                                    {options.map((option, index) => (
                                        <div key={index} className="flex items-center gap-3">
                                            <input 
                                                type={type === 'TEST' ? 'radio' : 'checkbox'} 
                                                name="correctAnswer"
                                                checked={correctAnswers.includes(option) && option !== ''}
                                                onChange={() => toggleCorrectAnswer(option)}
                                                disabled={option.trim() === ''}
                                                className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                                            />
                                            <input 
                                                type="text" 
                                                value={option}
                                                onChange={(e) => handleOptionChange(index, e.target.value)}
                                                placeholder={`Opción ${index + 1}`}
                                                className="flex-grow p-2 border border-gray-300 rounded focus:ring-blue-500 text-sm"
                                            />
                                            {options.length > 2 && (
                                                <button type="button" onClick={() => removeOption(index)} className="text-red-500 hover:text-red-700 p-1">
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                                <button type="button" onClick={addOption} className="mt-3 text-sm text-blue-600 font-medium hover:underline flex items-center">
                                    + Añadir opción
                                </button>
                            </div>
                        )}

                        {type === 'TRUE_FALSE' && (
                            <div className="bg-gray-50 p-4 rounded border border-gray-200">
                                <label className="block text-sm font-medium text-gray-700 mb-3">Respuesta Correcta</label>
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input 
                                            type="radio" 
                                            name="tf_answer" 
                                            checked={correctAnswers.includes('Verdadero')}
                                            onChange={() => setCorrectAnswers(['Verdadero'])}
                                            className="h-4 w-4 text-blue-600"
                                        />
                                        <span>Verdadero</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input 
                                            type="radio" 
                                            name="tf_answer" 
                                            checked={correctAnswers.includes('Falso')}
                                            onChange={() => setCorrectAnswers(['Falso'])}
                                            className="h-4 w-4 text-blue-600"
                                        />
                                        <span>Falso</span>
                                    </label>
                                </div>
                            </div>
                        )}
                        
                    </form>
                </div>

                <div className="p-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
                    <button type="button" onClick={onCancel} className="px-4 py-2 text-gray-600 bg-white hover:bg-gray-100 border border-gray-300 rounded font-medium transition">Cancelar</button>
                    <button type="submit" form="question-form" className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded font-medium shadow-sm transition">
                        Guardar Pregunta
                    </button>
                </div>
            </div>
        </div>
    );
};

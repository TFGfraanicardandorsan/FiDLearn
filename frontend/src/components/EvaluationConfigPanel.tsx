import React, { useEffect, useState } from 'react';
import { cuestionariosApi } from '../features/cuestionarios/api/cuestionario';
import { QuestionBank, EvaluationConfig } from '../features/cuestionarios/types';

// ESTO VA PARA COMPONENTES SE USA DENTRO DE TAREAS EN ASIGNATURA DETAILS, POR LO TANTO IRA EN TAREAS
interface Props {
    config: EvaluationConfig;
    onChange: (config: EvaluationConfig) => void;
}

export const EvaluationConfigPanel: React.FC<Props> = ({ config, onChange }) => {
    const [availableBanks, setAvailableBanks] = useState<QuestionBank[]>([]);

    useEffect(() => {
        cuestionariosApi.fetchBanks().then(response => setAvailableBanks(response.data || []));
    }, []);

    const handleBankSelection = (bankId: string, isSelected: boolean) => {
        let newBankConfigs = [...config.bankConfigs];
        if (isSelected) {
            newBankConfigs.push({ questionBankId: bankId });
        } else {
            newBankConfigs = newBankConfigs.filter(bc => bc.questionBankId !== bankId);
        }
        onChange({ ...config, bankConfigs: newBankConfigs });
    };

    const handleQuestionCountChange = (bankId: string, count: number | undefined) => {
        const newBankConfigs = config.bankConfigs.map(bc => {
            if (bc.questionBankId === bankId) {
                return { ...bc, questionCount: count };
            }
            return bc;
        });
        onChange({ ...config, bankConfigs: newBankConfigs });
    };

    return (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-5 mt-4">
            <h3 className="text-lg font-semibold text-blue-900 mb-3">Configuración de Examen / Evaluación</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Total de Preguntas en Examen</label>
                    <input 
                        type="number" 
                        min="1"
                        value={config.totalQuestions}
                        onChange={e => onChange({...config, totalQuestions: parseInt(e.target.value) || 10})}
                        className="w-full p-2 border border-gray-300 rounded focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>
                <div className="flex items-center gap-4 mt-6">
                    <label className="flex items-center cursor-pointer">
                        <input 
                            type="checkbox" 
                            className="form-checkbox h-5 w-5 text-blue-600 rounded" 
                            checked={config.useQuestionBank}
                            onChange={e => onChange({...config, useQuestionBank: e.target.checked})}
                        />
                        <span className="ml-2 text-sm font-medium text-gray-700">Usar Banco de Preguntas</span>
                    </label>
                    <label className="flex items-center cursor-pointer">
                        <input 
                            type="checkbox" 
                            className="form-checkbox h-5 w-5 text-blue-600 rounded" 
                            checked={config.randomMode}
                            onChange={e => onChange({...config, randomMode: e.target.checked})}
                        />
                        <span className="ml-2 text-sm font-medium text-gray-700">Orden Aleatorio</span>
                    </label>
                </div>
            </div>

            {config.useQuestionBank && (
                <div className="bg-white p-4 rounded border border-blue-100 shadow-sm">
                    <h4 className="font-medium text-gray-800 mb-3">Bancos Disponibles</h4>
                    {availableBanks.length === 0 ? (
                        <p className="text-sm text-gray-500">No hay bancos de preguntas creados.</p>
                    ) : (
                        <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                            {availableBanks.map(bank => {
                                const isSelected = config.bankConfigs.some(bc => bc.questionBankId === bank.id);
                                const currentConfig = config.bankConfigs.find(bc => bc.questionBankId === bank.id);
                                
                                return (
                                    <div key={bank.id} className={`flex items-center justify-between p-3 rounded border ${isSelected ? 'border-blue-500 bg-blue-50/30' : 'border-gray-200 hover:bg-gray-50'}`}>
                                        <div className="flex items-center">
                                            <input 
                                                type="checkbox" 
                                                className="form-checkbox h-4 w-4 text-blue-600"
                                                checked={isSelected}
                                                onChange={e => handleBankSelection(bank.id, e.target.checked)}
                                            />
                                            <div className="ml-3">
                                                <p className="text-sm font-semibold text-gray-800">{bank.name}</p>
                                                <p className="text-xs text-gray-500">{bank.topic || 'General'} • {bank.questions?.length || 0} preguntas</p>
                                            </div>
                                        </div>
                                        
                                        {isSelected && (
                                            <div className="flex items-center">
                                                <label className="text-xs text-gray-600 mr-2">Extraer:</label>
                                                <input 
                                                    type="number"
                                                    placeholder="Todas"
                                                    min="1"
                                                    value={currentConfig?.questionCount || ''}
                                                    onChange={e => handleQuestionCountChange(bank.id, e.target.value ? parseInt(e.target.value) : undefined)}
                                                    className="w-20 p-1 text-sm border border-gray-300 rounded focus:ring-blue-500"
                                                />
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

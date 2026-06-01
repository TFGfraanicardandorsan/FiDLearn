import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { cuestionariosApi } from '../api/cuestionario';
import { QuestionBank, Question } from '../types';
import { ImportQuestionsModal } from '../components/ImportQuestionsModal';
import { QuestionForm } from '../components/QuestionForm';

export default function QuestionBankDetailPage() {
    const { id } = useParams<{ id: string }>();
    const [bank, setBank] = useState<QuestionBank | null>(null);
    const [loading, setLoading] = useState(true);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
    const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const loadBank = async () => {
        if (!id) return;
        try {
            setLoading(true);
            const response = await cuestionariosApi.fetchBank(id);
            setBank(response.data);
        } catch (error) {
            console.error("Error fetching bank details:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadBank();
    }, [id]);

    const handleCreateQuestion = async (question: Partial<Question>) => {
        if (!id) return;
        try {
            await cuestionariosApi.addQuestionToBank(id, question);
            setIsQuestionModalOpen(false);
            setSelectedQuestion(null);
            loadBank();
        } catch (error) {
            console.error("Error creating question:", error);
        }
    };

    const handleUpdateQuestion = async (question: Partial<Question>) => {
        if (!selectedQuestion?.id) return;
        try {
            await cuestionariosApi.updateQuestion(selectedQuestion.id, question);
            setIsQuestionModalOpen(false);
            setSelectedQuestion(null);
            loadBank();
        } catch (error) {
            console.error("Error updating question:", error);
        }
    };

    const handleNewQuestionClick = () => {
        setSelectedQuestion(null);
        setIsQuestionModalOpen(true);
    };

    const handleEditQuestionClick = (question: Question) => {
        setSelectedQuestion(question);
        setIsQuestionModalOpen(true);
    };

    const handleDeleteQuestionClick = async (question: Question) => {
        if (!id) return;
        const confirmed = window.confirm('Se eliminara la pregunta del banco. Continuar?');
        if (!confirmed) return;

        try {
            await cuestionariosApi.removeQuestionFromBank(id, question.id);
            loadBank();
        } catch (error) {
            console.error('Error deleting question:', error);
        }
    };

    const filteredQuestions = bank?.questions?.filter(q => 
        q.text.toLowerCase().includes(searchTerm.toLowerCase()) || 
        q.topic?.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

    if (loading) {
        return <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;
    }

    if (!bank) {
        return <div className="p-12 text-center text-gray-500">Banco no encontrado</div>;
    }

    return (
        <div className="container mx-auto p-6 max-w-6xl">
            <div className="mb-4">
                <Link to="/banks" className="text-blue-600 hover:underline text-sm flex items-center">
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                    Volver a Bancos
                </Link>
            </div>
            
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{bank.name}</h1>
                    <div className="flex items-center gap-3 text-sm text-gray-600">
                        <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-medium">{bank.topic || 'Sin tema'}</span>
                        <span>{bank.questions?.length || 0} Preguntas en total</span>
                    </div>
                    {bank.description && <p className="mt-3 text-gray-600">{bank.description}</p>}
                </div>
                <div className="flex gap-2">
                    <button 
                        onClick={() => setIsImportModalOpen(true)}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded shadow-sm font-medium transition"
                    >
                        Importar JSON
                    </button>
                    <button
                        onClick={handleNewQuestionClick}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded shadow-sm font-medium transition"
                    >
                        + Nueva Pregunta
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-4 border-b border-gray-200 bg-gray-50 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <h2 className="text-lg font-semibold text-gray-800">Lista de Preguntas</h2>
                    <input 
                        type="text" 
                        placeholder="Buscar por enunciado o tema..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="p-2 border border-gray-300 rounded-md w-full sm:w-64 focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-600">
                        <thead className="bg-gray-100 text-gray-700 uppercase text-xs">
                            <tr>
                                <th className="px-6 py-3 font-semibold">Enunciado</th>
                                <th className="px-6 py-3 font-semibold w-32">Tipo</th>
                                <th className="px-6 py-3 font-semibold w-32">Tema</th>
                                <th className="px-6 py-3 font-semibold text-right w-24">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {filteredQuestions.map((q: Question) => (
                                <tr key={q.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-gray-900 line-clamp-2" title={q.text}>{q.text}</div>
                                        {q.options && q.options.length > 0 && (
                                            <div className="text-xs text-gray-500 mt-1 truncate">{q.options.length} opciones disponibles</div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="bg-gray-200 text-gray-700 px-2 py-1 rounded text-xs font-semibold">
                                            {q.type}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">{q.topic || '-'}</td>
                                    <td className="px-6 py-4 text-right space-x-2">
                                        <button
                                            onClick={() => handleEditQuestionClick(q)}
                                            className="text-blue-600 hover:text-blue-800 font-medium"
                                        >
                                            Editar
                                        </button>
                                        <button
                                            onClick={() => handleDeleteQuestionClick(q)}
                                            className="text-red-600 hover:text-red-800 font-medium"
                                        >
                                            Borrar
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {filteredQuestions.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                                        No se encontraron preguntas en este banco.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {isImportModalOpen && (
                <ImportQuestionsModal 
                    onClose={() => setIsImportModalOpen(false)} 
                    onImportSuccess={() => {
                        setIsImportModalOpen(false);
                        loadBank(); // recargar
                    }} 
                />
            )}

            {isQuestionModalOpen && (
                <QuestionForm
                    initialData={selectedQuestion || undefined}
                    onSave={selectedQuestion ? handleUpdateQuestion : handleCreateQuestion}
                    onCancel={() => {
                        setIsQuestionModalOpen(false);
                        setSelectedQuestion(null);
                    }}
                />
            )}
        </div>
    );
};

import { useEffect, useState } from 'react';
import { cuestionariosApi } from '../api/cuestionario';
import { QuestionBank } from '../types';
import { Link } from 'react-router-dom';

export default function QuestionBanksPage() {
    const [banks, setBanks] = useState<QuestionBank[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [newBank, setNewBank] = useState({ name: '', description: '', topic: '' });

    const loadBanks = async () => {
        try {
            setLoading(true);
            const response = await cuestionariosApi.fetchBanks();
            setBanks(response.data || []);
        } catch (error) {
            console.error("Error fetching banks:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadBanks();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await cuestionariosApi.createBank(newBank);
            setIsCreating(false);
            setNewBank({ name: '', description: '', topic: '' });
            loadBanks();
        } catch (error) {
            console.error("Error creating bank", error);
        }
    };

    return (
        <div className="container mx-auto p-6 max-w-5xl">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Bancos de Preguntas</h1>
                <button 
                    onClick={() => setIsCreating(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow-sm transition"
                >
                    + Crear Banco
                </button>
            </div>

            {isCreating && (
                <div className="bg-white p-6 rounded-lg shadow-md mb-6 border border-gray-200">
                    <h2 className="text-xl font-semibold mb-4 text-gray-700">Nuevo Banco de Preguntas</h2>
                    <form onSubmit={handleCreate} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-600">Nombre</label>
                            <input type="text" required value={newBank.name} onChange={e => setNewBank({...newBank, name: e.target.value})} className="mt-1 w-full p-2 border border-gray-300 rounded focus:ring-blue-500 focus:border-blue-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-600">Tema</label>
                            <input type="text" value={newBank.topic} onChange={e => setNewBank({...newBank, topic: e.target.value})} className="mt-1 w-full p-2 border border-gray-300 rounded focus:ring-blue-500 focus:border-blue-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-600">Descripción</label>
                            <textarea value={newBank.description} onChange={e => setNewBank({...newBank, description: e.target.value})} className="mt-1 w-full p-2 border border-gray-300 rounded focus:ring-blue-500 focus:border-blue-500"></textarea>
                        </div>
                        <div className="flex justify-end gap-3 pt-2">
                            <button type="button" onClick={() => setIsCreating(false)} className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded font-medium">Cancelar</button>
                            <button type="submit" className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded font-medium shadow-sm">Guardar</button>
                        </div>
                    </form>
                </div>
            )}

            {loading ? (
                <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {banks.map(bank => (
                        <div key={bank.id} className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-100 overflow-hidden flex flex-col">
                            <div className="p-5 flex-grow">
                                <h3 className="text-xl font-semibold text-gray-800 mb-1">{bank.name}</h3>
                                <p className="text-sm font-medium text-blue-600 mb-3">{bank.topic || 'General'}</p>
                                <p className="text-gray-600 text-sm line-clamp-2">{bank.description || 'Sin descripción'}</p>
                            </div>
                            <div className="bg-gray-50 p-4 border-t border-gray-100 flex justify-between items-center">
                                <span className="text-sm font-medium text-gray-500 bg-gray-200 px-2 py-1 rounded-full">
                                    {bank.questions?.length || 0} Preguntas
                                </span>
                                <Link to={`/banks/${bank.id}`} className="text-blue-600 hover:text-blue-800 font-medium text-sm flex items-center">
                                    Ver Detalle 
                                    <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                                </Link>
                            </div>
                        </div>
                    ))}
                    {banks.length === 0 && !isCreating && (
                        <div className="col-span-full py-12 text-center text-gray-500 bg-gray-50 border-2 border-dashed border-gray-200 rounded-lg">
                            No hay bancos de preguntas. ¡Crea uno para empezar!
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

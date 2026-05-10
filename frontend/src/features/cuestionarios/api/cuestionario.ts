import api from '../../../api/client';
import { QuestionBank } from '../types';

export const cuestionariosApi = {
    fetchBanks: () => api.get<QuestionBank[]>('/banks'),
    fetchBank: (id:string) => api.get<QuestionBank>(`/banks/${id}`),
    createBank : (bankData: any) => api.post(`/banks`, bankData),
    importQuestions: (questions: any[]) => api.post(`/questions/import`, questions),
    aggregateBanks : (payload: { name: string, description: string, topic: string, bankIds: string[] }) => api.post(`/banks/aggregate`, payload),
    generateExam :  (tareaId: number) => api.post(`/tareas/${tareaId}/generate-exam`)
};
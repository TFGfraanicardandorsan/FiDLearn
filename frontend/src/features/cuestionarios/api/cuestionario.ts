import api from '../../../api/client';
import { QuestionBank, Question } from '../types';

export const cuestionariosApi = {
    fetchBanks: () => api.get<QuestionBank[]>('/banks'),
    fetchBank: (id:string) => api.get<QuestionBank>(`/banks/${id}`),
    createBank : (bankData: any) => api.post(`/banks`, bankData),
    importQuestions: (questions: any[]) => api.post(`/questions/import`, questions),
    addQuestionToBank: (bankId: string, question: Partial<Question>) => api.post(`/banks/${bankId}/questions`, question),
    updateQuestion: (questionId: string, question: Partial<Question>) => api.put(`/questions/${questionId}`, question),
    removeQuestionFromBank: (bankId: string, questionId: string) => api.delete(`/banks/${bankId}/questions/${questionId}`),
    aggregateBanks : (payload: { name: string, description: string, topic: string, bankIds: string[] }) => api.post(`/banks/aggregate`, payload),
    generateExam :  (tareaId: number) => api.post(`/tareas/${tareaId}/generate-exam`)
};
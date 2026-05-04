import axios from 'axios';

const API_URL = 'http://localhost:8080/api';

// Configuración genérica para enviar tokens si existiera auth global
const getAuthHeaders = (): any => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
};

export const fetchBanks = async () => {
    const response = await axios.get(`${API_URL}/banks`, { headers: getAuthHeaders() });
    return response.data;
};

export const fetchBank = async (id: string) => {
    const response = await axios.get(`${API_URL}/banks/${id}`, { headers: getAuthHeaders() });
    return response.data;
};

export const createBank = async (bankData: any) => {
    const response = await axios.post(`${API_URL}/banks`, bankData, { headers: getAuthHeaders() });
    return response.data;
};

export const importQuestions = async (questions: any[]) => {
    const response = await axios.post(`${API_URL}/questions/import`, questions, { headers: getAuthHeaders() });
    return response.data;
};

export const aggregateBanks = async (payload: { name: string, description: string, topic: string, bankIds: string[] }) => {
    const response = await axios.post(`${API_URL}/banks/aggregate`, payload, { headers: getAuthHeaders() });
    return response.data;
};

export const generateExam = async (tareaId: number) => {
    const response = await axios.post(`${API_URL}/tareas/${tareaId}/generate-exam`, {}, { headers: getAuthHeaders() });
    return response.data;
};

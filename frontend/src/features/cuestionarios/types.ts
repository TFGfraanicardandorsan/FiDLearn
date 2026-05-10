export type QuestionType = 'TEST' | 'OPEN' | 'TRUE_FALSE' | 'MULTIPLE_CHOICE';

export interface Question {
    id: string;
    type: QuestionType;
    text: string;
    options?: string[];
    correctAnswers?: string[];
    topic?: string;
    source?: string;
    hash?: string;
}

export interface QuestionBank {
    id: string;
    name: string;
    description: string;
    topic: string;
    createdAt?: string;
    updatedAt?: string;
    questions?: Question[];
}

export interface EvaluationBankConfig {
    id?: string;
    questionBankId: string;
    questionCount?: number;
}

export interface EvaluationConfig {
    id?: string;
    totalQuestions: number;
    useQuestionBank: boolean;
    randomMode: boolean;
    bankConfigs: EvaluationBankConfig[];
}

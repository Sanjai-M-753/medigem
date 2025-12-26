
export interface AbnormalValue {
  testName: string;
  value: string;
  reference: string;
  note: string;
}

export interface MedicalTerm {
  term: string;
  definition: string;
}

export interface AnalysisResult {
  reportSummary: string;
  keyFindings: string[];
  abnormalValues: AbnormalValue[];
  whatThisMeans: string;
  generalPrecautions: string[];
  doctorQuestions: string[];
  glossary: MedicalTerm[];
  disclaimer: string;
  severity: 'low' | 'moderate' | 'high' | 'urgent';
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

export type AppState = 'idle' | 'analyzing' | 'completed' | 'error';

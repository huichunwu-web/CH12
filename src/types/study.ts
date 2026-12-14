export type MainSection = 'flashcards' | 'exam' | 'scenarios' | 'reference';

export interface StudentProfile {
  studentId: string;
  studentName: string;
  className: string;
}

export type FlashcardCategory =
  | 'all'
  | 'standards'
  | 'ractopamine'
  | 'slaughter'
  | 'labeling'
  | 'inspection';

export interface FlashcardItem {
  id: string;
  category: Exclude<FlashcardCategory, 'all'>;
  categoryLabel: string;
  sectionRef: string;
  frontTitle: string;
  frontHint: string;
  backAnswer: string;
  keyTakeaway: string;
}

export interface McqQuestion {
  id: number;
  sectionRef: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface EssayRubricItem {
  keyword: string;
  label: string;
  points: number;
}

export interface EssayQuestion {
  id: number;
  sectionRef: string;
  question: string;
  maxPoints: number;
  rubricItems: EssayRubricItem[];
  referenceAnswer: string;
}

export interface ScenarioStep {
  id: string;
  prompt: string;
  clueTitle: string;
  clueDetail: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    feedback: string;
  }[];
}

export interface ScenarioCase {
  id: string;
  numberLabel: string;
  title: string;
  setting: string;
  brief: string;
  sectionRef: string;
  visualType: 'market' | 'kitchen' | 'packaging' | 'slaughter';
  steps: ScenarioStep[];
  conclusionSummary: string;
  reflectionPrompt: string;
}

export interface PdfExportOptions {
  includeProfile: boolean;
  includeFlashcards: boolean;
  includeMcqDetails: boolean;
  mcqWrongOnly: boolean;
  includeEssays: boolean;
  includeScenarios: boolean;
  includeReferenceTables: boolean;
}

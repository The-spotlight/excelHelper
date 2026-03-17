export interface ExcelFunction {
  id: string;
  name: string;
  category: string;
  description: string;
  syntax: string;
  parameters: Parameter[];
  examples: Example[];
  tips?: string[];
}

export interface Parameter {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

export interface Example {
  description: string;
  formula: string;
  result: string | number;
  explanation: string;
}

export interface FunctionCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export type LearningStatus = 'unlearned' | 'learning' | 'mastered';

export interface LearningNote {
  id: string;
  functionId: string;
  content: string;
  createdAt: number;
  updatedAt: number;
}

export interface FunctionProgress {
  functionId: string;
  status: LearningStatus;
  notes: LearningNote[];
  lastUpdated: number;
}

export interface LearningData {
  version: string;
  exportedAt: number;
  progress: Record<string, FunctionProgress>;
}

export interface CategoryProgress {
  categoryId: string;
  categoryName: string;
  total: number;
  learned: number;
  learning: number;
  unlearned: number;
  percentage: number;
}

export interface OverallProgress {
  total: number;
  mastered: number;
  learning: number;
  unlearned: number;
  percentage: number;
  categoryProgress: CategoryProgress[];
}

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

export type LearningStatus = 'not-started' | 'learning' | 'mastered';

export interface FunctionProgress {
  functionId: string;
  status: LearningStatus;
  notes: string;
  lastUpdated: number;
}

export interface LearningData {
  progress: Record<string, FunctionProgress>;
  lastStudyTime?: number;
}

export interface CategoryProgress {
  categoryId: string;
  categoryName: string;
  total: number;
  mastered: number;
  learning: number;
  notStarted: number;
  percentage: number;
}

export interface OverallProgress {
  total: number;
  mastered: number;
  learning: number;
  notStarted: number;
  percentage: number;
  categoryProgress: CategoryProgress[];
}

export interface RecommendedFunction {
  func: ExcelFunction;
  reason: string;
}

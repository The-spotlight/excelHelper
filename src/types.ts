export interface ExcelFunction {
  id: string;
  name: string;
  category: string;
  description: string;
  syntax: string;
  parameters: Parameter[];
  examples: Example[];
  tips?: string[];
  returns?: ReturnValue;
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

export interface ReturnValue {
  type: string;
  description: string;
}

export interface FunctionCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export type FunctionTags = Record<string, string[]>;

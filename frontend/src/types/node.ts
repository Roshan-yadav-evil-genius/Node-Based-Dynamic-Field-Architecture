/**
 * TypeScript types for Node Engine architecture
 */

export interface Field {
  name: string;
  type: 'text' | 'select' | 'date' | 'derived' | string;
  label?: string;
  required?: boolean;
  placeholder?: string;
  dependsOn?: string[];
  options?: Array<{ value: string; label: string }>;
}

export interface Schema {
  fields: Field[];
}

export interface NodeType {
  type: string;
  name: string;
}

export interface NodeInstance {
  id: number;
  name: string;
  node_type: string;
  data: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface DependentRequest {
  field: string;
  values: Record<string, any>;
}

export interface DependentResponse {
  data: any;
}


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
  icon?: string;  // Optional icon URL/path for the node
}

export interface NodeType {
  identifier: string;
  name: string;
  description?: string;
}

export interface NodeInstance {
  id: number;
  name: string;
  node_type: string;
  data: Record<string, any>;
  folder?: string;
  version?: string;
  created_at: string;
  updated_at: string;
}

export interface FolderInfo {
  name: string;
  versions: string[];
  node_count: number;
  nodes: string[];
  node_versions?: Record<string, string>;  // Maps node_type -> version
}

export interface FolderStructure {
  [folderName: string]: FolderInfo;
}

export interface VersionInfo {
  version: number;
  data: Record<string, any>;
  timestamp?: string;
  restored_from?: number;
}

export interface NodeVersionHistory {
  node_id: number;
  node_name: string;
  current_version: number;
  version_history: VersionInfo[];
}

export interface DependentRequest {
  field: string;
  values: Record<string, any>;
}

export interface DependentResponse {
  data: any;
}


/**
 * API service for Node Engine
 */
import axios from 'axios';
import type { 
  NodeInstance, 
  NodeType, 
  Schema, 
  DependentRequest, 
  DependentResponse,
  FolderStructure,
  NodeVersionHistory
} from '../types/node';

const API_BASE_URL = 'http://localhost:7878/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const nodeApi = {
  // Get all node instances
  getNodes: async (folder?: string, version?: string): Promise<NodeInstance[]> => {
    const params: Record<string, string> = {};
    if (folder) params.folder = folder;
    if (version) params.version = version;
    const response = await api.get<NodeInstance[]>('/nodes/', { params });
    return response.data;
  },

  // Get a single node instance
  getNode: async (id: number): Promise<NodeInstance> => {
    const response = await api.get<NodeInstance>(`/nodes/${id}/`);
    return response.data;
  },

  // Create a new node instance
  createNode: async (name: string, node_type: string, data: Record<string, any>): Promise<NodeInstance> => {
    const response = await api.post<NodeInstance>('/nodes/', {
      name,
      node_type,
      data,
    });
    return response.data;
  },

  // Update a node instance
  updateNode: async (id: number, name: string, data: Record<string, any>): Promise<NodeInstance> => {
    const response = await api.put<NodeInstance>(`/nodes/${id}/`, {
      name,
      data,
    });
    return response.data;
  },

  // Delete a node instance
  deleteNode: async (id: number): Promise<void> => {
    await api.delete(`/nodes/${id}/`);
  },

  // Get available node types
  getNodeTypes: async (): Promise<NodeType[]> => {
    const response = await api.get<NodeType[]>('/nodes/types/');
    return response.data;
  },

  // Get schema for a node type
  getSchema: async (nodeType: string): Promise<Schema> => {
    const response = await api.post<Schema>(`/nodes/${nodeType}/schema/`, {});
    return response.data;
  },

  // Get dependent field values
  getDependentOptions: async (nodeType: string, request: DependentRequest): Promise<DependentResponse> => {
    const response = await api.post<DependentResponse>(`/nodes/${nodeType}/dependent/`, request);
    return response.data;
  },

  // Get folder structure
  getFolders: async (): Promise<FolderStructure> => {
    const response = await api.get<FolderStructure>('/nodes/folders/');
    return response.data;
  },

  // Get versions for a folder
  getFolderVersions: async (folderName: string): Promise<{ folder: string; versions: string[] }> => {
    const response = await api.get(`/nodes/folders/${folderName}/versions/`);
    return response.data;
  },

  // Sync folders
  syncFolders: async (): Promise<{ message: string; folders: FolderStructure }> => {
    const response = await api.post('/nodes/folders/sync/');
    return response.data;
  },

  // Get version history for a node
  getNodeVersions: async (nodeId: number): Promise<NodeVersionHistory> => {
    const response = await api.get<NodeVersionHistory>(`/nodes/${nodeId}/versions/`);
    return response.data;
  },

  // Restore a version
  restoreVersion: async (nodeId: number, version: number): Promise<NodeInstance> => {
    const response = await api.post<NodeInstance>(`/nodes/${nodeId}/versions/restore/`, { version });
    return response.data;
  },
};


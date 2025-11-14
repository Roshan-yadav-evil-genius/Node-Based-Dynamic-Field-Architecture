/**
 * API service for Node Engine
 */
import axios from 'axios';
import type { NodeInstance, NodeType, Schema, DependentRequest, DependentResponse } from '../types/node';

const API_BASE_URL = 'http://localhost:7878/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const nodeApi = {
  // Get all node instances
  getNodes: async (): Promise<NodeInstance[]> => {
    const response = await api.get<NodeInstance[]>('/nodes/');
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
};


/**
 * NodeList - Main component showing list of node instances
 * Supports Add, Edit, Delete operations
 */
import { useState, useEffect } from 'react';
import type { NodeInstance } from '../types/node';
import { nodeApi } from '../services/api';
import { NodeTypeSelector } from './NodeTypeSelector';
import { NodeFormDialog } from './NodeFormDialog';

export function NodeList() {
  const [nodes, setNodes] = useState<NodeInstance[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showTypeSelector, setShowTypeSelector] = useState(false);
  const [showFormDialog, setShowFormDialog] = useState(false);
  const [selectedNodeType, setSelectedNodeType] = useState<string>('');
  const [editingNode, setEditingNode] = useState<NodeInstance | null>(null);

  useEffect(() => {
    loadNodes();
  }, []);

  const loadNodes = async () => {
    try {
      setLoading(true);
      setError(null);
      const nodeList = await nodeApi.getNodes();
      setNodes(nodeList);
    } catch (err: any) {
      setError(err.message || 'Failed to load nodes');
      console.error('Error loading nodes:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setShowTypeSelector(true);
  };

  const handleNodeTypeSelected = (nodeType: string) => {
    setSelectedNodeType(nodeType);
    setEditingNode(null);
    setShowFormDialog(true);
  };

  const handleEdit = (node: NodeInstance) => {
    setSelectedNodeType(node.node_type);
    setEditingNode(node);
    setShowFormDialog(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this node?')) {
      return;
    }

    try {
      await nodeApi.deleteNode(id);
      loadNodes();
    } catch (err: any) {
      setError(err.message || 'Failed to delete node');
      console.error('Error deleting node:', err);
    }
  };

  const handleSave = () => {
    loadNodes();
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ margin: 0 }}>Node Engine POC</h1>
        <button
          onClick={handleAdd}
          style={{
            padding: '10px 20px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500',
          }}
        >
          + Add Node
        </button>
      </div>

      {error && (
        <div
          style={{
            padding: '12px',
            backgroundColor: '#fee',
            color: '#c33',
            borderRadius: '4px',
            marginBottom: '16px',
          }}
        >
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <div>Loading nodes...</div>
        </div>
      ) : nodes.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '60px',
            backgroundColor: '#f9f9f9',
            borderRadius: '8px',
            color: '#666',
          }}
        >
          <div style={{ fontSize: '18px', marginBottom: '8px' }}>No nodes yet</div>
          <div style={{ fontSize: '14px' }}>Click "Add Node" to create your first node</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '16px' }}>
          {nodes.map((node) => (
            <div
              key={node.id}
              style={{
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '20px',
                backgroundColor: 'white',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: '0 0 8px 0', fontSize: '18px' }}>{node.name}</h3>
                  <div style={{ fontSize: '14px', color: '#666', marginBottom: '12px' }}>
                    Type: <strong>{node.node_type}</strong>
                  </div>
                  <div style={{ fontSize: '12px', color: '#999' }}>
                    Created: {new Date(node.created_at).toLocaleString()}
                  </div>
                  {Object.keys(node.data).length > 0 && (
                    <div style={{ marginTop: '12px', padding: '12px', backgroundColor: '#f9f9f9', borderRadius: '4px' }}>
                      <div style={{ fontSize: '12px', fontWeight: '500', marginBottom: '8px', color: '#666' }}>
                        Data:
                      </div>
                      <pre style={{ margin: 0, fontSize: '12px', whiteSpace: 'pre-wrap' }}>
                        {JSON.stringify(node.data, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '8px', marginLeft: '16px' }}>
                  <button
                    onClick={() => handleEdit(node)}
                    style={{
                      padding: '8px 16px',
                      backgroundColor: '#28a745',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '14px',
                    }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(node.id)}
                    style={{
                      padding: '8px 16px',
                      backgroundColor: '#dc3545',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '14px',
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <NodeTypeSelector
        open={showTypeSelector}
        onClose={() => setShowTypeSelector(false)}
        onSelect={handleNodeTypeSelected}
      />

      {selectedNodeType && (
        <NodeFormDialog
          open={showFormDialog}
          onClose={() => {
            setShowFormDialog(false);
            setSelectedNodeType('');
            setEditingNode(null);
          }}
          nodeType={selectedNodeType}
          nodeInstance={editingNode}
          onSave={handleSave}
        />
      )}
    </div>
  );
}


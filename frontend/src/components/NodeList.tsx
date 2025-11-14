/**
 * NodeList - Main component showing list of node instances
 * Supports Add, Edit, Delete operations
 */
import { useState, useEffect } from 'react';
import type { NodeInstance } from '../types/node';
import { nodeApi } from '../services/api';
import { NodeTypeSelector } from './NodeTypeSelector';
import { NodeFormDialog } from './NodeFormDialog';
import { VersionHistory } from './VersionHistory';

export function NodeList() {
  const [nodes, setNodes] = useState<NodeInstance[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showTypeSelector, setShowTypeSelector] = useState(false);
  const [showFormDialog, setShowFormDialog] = useState(false);
  const [selectedNodeType, setSelectedNodeType] = useState<string>('');
  const [editingNode, setEditingNode] = useState<NodeInstance | null>(null);
  const [selectedNodeForVersion, setSelectedNodeForVersion] = useState<number | null>(null);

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

  const handleShowVersions = (nodeId: number) => {
    setSelectedNodeForVersion(nodeId);
  };

  const handleCloseVersions = () => {
    setSelectedNodeForVersion(null);
  };

  // Group nodes by folder
  const groupedNodes = nodes.reduce((acc, node) => {
    const folder = node.folder || 'Uncategorized';
    if (!acc[folder]) {
      acc[folder] = [];
    }
    acc[folder].push(node);
    return acc;
  }, {} as Record<string, NodeInstance[]>);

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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {Object.entries(groupedNodes).map(([folderName, folderNodes]) => (
            <div key={folderName}>
              <div
                style={{
                  marginBottom: '12px',
                  padding: '12px 16px',
                  backgroundColor: '#e7f3ff',
                  borderRadius: '8px',
                  border: '1px solid #b3d9ff',
                }}
              >
                <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>
                  {folderName}
                  {folderNodes[0]?.version && (
                    <span style={{ fontSize: '14px', fontWeight: '400', color: '#666', marginLeft: '8px' }}>
                      (Version {folderNodes[0].version})
                    </span>
                  )}
                </h2>
                <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                  {folderNodes.length} node{folderNodes.length !== 1 ? 's' : ''}
                </div>
              </div>
              <div style={{ display: 'grid', gap: '16px' }}>
                {folderNodes.map((node) => (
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
                          {node.version && (
                            <span style={{ marginLeft: '12px', color: '#999' }}>
                              • Version: {node.version}
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '12px', color: '#999' }}>
                          Created: {new Date(node.created_at).toLocaleString()}
                        </div>
                        {Object.keys(node.data).filter(k => k !== 'version_history').length > 0 && (
                          <div style={{ marginTop: '12px', padding: '12px', backgroundColor: '#f9f9f9', borderRadius: '4px' }}>
                            <div style={{ fontSize: '12px', fontWeight: '500', marginBottom: '8px', color: '#666' }}>
                              Data:
                            </div>
                            <pre style={{ margin: 0, fontSize: '12px', whiteSpace: 'pre-wrap' }}>
                              {JSON.stringify(
                                Object.fromEntries(
                                  Object.entries(node.data).filter(([k]) => k !== 'version_history')
                                ),
                                null,
                                2
                              )}
                            </pre>
                          </div>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: '8px', marginLeft: '16px', flexDirection: 'column' }}>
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
                          onClick={() => handleShowVersions(node.id)}
                          style={{
                            padding: '8px 16px',
                            backgroundColor: '#17a2b8',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '14px',
                          }}
                        >
                          Versions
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

      {selectedNodeForVersion && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            overflow: 'auto',
          }}
          onClick={handleCloseVersions}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: 'white',
              borderRadius: '8px',
              maxWidth: '90%',
              maxHeight: '90%',
              overflow: 'auto',
              margin: '20px',
            }}
          >
            <VersionHistory
              nodeId={selectedNodeForVersion}
              onRestore={handleSave}
              onClose={handleCloseVersions}
            />
          </div>
        </div>
      )}
    </div>
  );
}


/**
 * NodeList - Main component showing list of node instances
 * Supports Add, Edit, Delete operations
 */
import { useState, useEffect, useMemo } from 'react';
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
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [nodeIcons, setNodeIcons] = useState<Record<string, string>>({});
  const [nodeDescriptions, setNodeDescriptions] = useState<Record<string, string>>({});

  useEffect(() => {
    loadNodes();
  }, []);

  const loadNodes = async () => {
    try {
      setLoading(true);
      setError(null);
      const nodeList = await nodeApi.getNodes();
      setNodes(nodeList);
      
      // Load icons and descriptions for all unique node types
      const uniqueNodeTypes = Array.from(new Set(nodeList.map(n => n.node_type)));
      const iconMap: Record<string, string> = {};
      const descriptionMap: Record<string, string> = {};
      
      // Get node types to get descriptions
      const nodeTypesList = await nodeApi.getNodeTypes();
      nodeTypesList.forEach((nt) => {
        if (nt.description) {
          descriptionMap[nt.identifier] = nt.description;
        }
      });
      
      await Promise.all(
        uniqueNodeTypes.map(async (nodeType) => {
          try {
            const schema = await nodeApi.getSchema(nodeType);
            if (schema.icon) {
              iconMap[nodeType] = schema.icon;
            }
          } catch (err) {
            // Silently fail if schema can't be loaded
            console.warn(`Failed to load schema for ${nodeType}:`, err);
          }
        })
      );
      
      setNodeIcons(iconMap);
      setNodeDescriptions(descriptionMap);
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
  const groupedNodes = useMemo(() => {
    return nodes.reduce((acc, node) => {
      const folder = node.folder || 'Uncategorized';
      if (!acc[folder]) {
        acc[folder] = [];
      }
      acc[folder].push(node);
      return acc;
    }, {} as Record<string, NodeInstance[]>);
  }, [nodes]);

  // Expand all folders by default
  useEffect(() => {
    const folderNames = Object.keys(groupedNodes);
    if (folderNames.length > 0 && expandedFolders.size === 0) {
      setExpandedFolders(new Set(folderNames));
    }
  }, [groupedNodes, expandedFolders]);

  const toggleFolder = (folderName: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderName)) {
      newExpanded.delete(folderName);
    } else {
      newExpanded.add(folderName);
    }
    setExpandedFolders(newExpanded);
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {Object.entries(groupedNodes)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([folderName, folderNodes]) => {
              const isExpanded = expandedFolders.has(folderName);
              // Get unique versions in this folder
              const versions = Array.from(new Set(folderNodes.map(n => n.version).filter(Boolean)));
              const folderVersion = folderNodes[0]?.version || '0.1';

              return (
                <div
                  key={folderName}
                  style={{
                    border: '1px solid #ddd',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    backgroundColor: 'white',
                    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)',
                  }}
                >
                  {/* Folder Header - Collapsible */}
                  <div
                    onClick={() => toggleFolder(folderName)}
                    style={{
                      padding: '16px 20px',
                      backgroundColor: '#e7f3ff',
                      borderBottom: isExpanded ? '2px solid #b3d9ff' : 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      transition: 'background-color 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#d4e9ff';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#e7f3ff';
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
                        <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '600', color: '#0056b3' }}>
                          📁 {folderName}
                        </h2>
                        {folderVersion && (
                          <span
                            style={{
                              padding: '4px 12px',
                              backgroundColor: '#0056b3',
                              color: 'white',
                              borderRadius: '12px',
                              fontSize: '12px',
                              fontWeight: '600',
                            }}
                          >
                            v{folderVersion}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '13px', color: '#666', display: 'flex', gap: '16px', alignItems: 'center' }}>
                        <span>
                          {folderNodes.length} node{folderNodes.length !== 1 ? 's' : ''}
                        </span>
                        {versions.length > 0 && (
                          <span>
                            Versions: {versions.join(', ')}
                          </span>
                        )}
                      </div>
                    </div>
                    <div
                      style={{
                        fontSize: '20px',
                        color: '#0056b3',
                        fontWeight: 'bold',
                        transition: 'transform 0.2s',
                        transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                      }}
                    >
                      ▶
                    </div>
                  </div>

                  {/* Folder Content - Nodes */}
                  {isExpanded && (
                    <div style={{ padding: '20px' }}>
                      <div style={{ display: 'grid', gap: '16px' }}>
                        {folderNodes.map((node) => (
                          <div
                            key={node.id}
                            style={{
                              border: '1px solid #e0e0e0',
                              borderRadius: '8px',
                              padding: '18px',
                              backgroundColor: '#fafafa',
                              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                              transition: 'box-shadow 0.2s',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.boxShadow = '0 2px 6px rgba(0, 0, 0, 0.15)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)';
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                              <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
                                  {nodeIcons[node.node_type] && (
                                    <img
                                      src={nodeIcons[node.node_type]}
                                      alt={`${node.node_type} icon`}
                                      style={{
                                        width: '32px',
                                        height: '32px',
                                        objectFit: 'contain',
                                        borderRadius: '4px',
                                      }}
                                      onError={(e) => {
                                        // Hide icon if it fails to load
                                        e.currentTarget.style.display = 'none';
                                      }}
                                    />
                                  )}
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                                    <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>
                                      {node.name}
                                    </h3>
                                    {nodeDescriptions[node.node_type] && (
                                      <div
                                        style={{
                                          position: 'relative',
                                          display: 'inline-block',
                                          cursor: 'help',
                                        }}
                                        title={nodeDescriptions[node.node_type]}
                                      >
                                        <span
                                          style={{
                                            display: 'inline-block',
                                            width: '18px',
                                            height: '18px',
                                            borderRadius: '50%',
                                            backgroundColor: '#007bff',
                                            color: 'white',
                                            fontSize: '12px',
                                            fontWeight: 'bold',
                                            textAlign: 'center',
                                            lineHeight: '18px',
                                            userSelect: 'none',
                                          }}
                                        >
                                          i
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                  {node.version && (
                                    <span
                                      style={{
                                        padding: '3px 10px',
                                        backgroundColor: '#17a2b8',
                                        color: 'white',
                                        borderRadius: '10px',
                                        fontSize: '11px',
                                        fontWeight: '600',
                                      }}
                                    >
                                      v{node.version}
                                    </span>
                                  )}
                                </div>
                                <div style={{ fontSize: '12px', color: '#888', marginBottom: '8px' }}>
                                  <strong>identifier:</strong> <code style={{ backgroundColor: '#f0f0f0', padding: '2px 6px', borderRadius: '3px', fontSize: '11px' }}>{node.node_type}</code>
                                </div>
                                <div style={{ fontSize: '12px', color: '#999', marginBottom: '12px' }}>
                                  Created: {new Date(node.created_at).toLocaleString()}
                                </div>
                                {Object.keys(node.data).filter(k => k !== 'version_history').length > 0 && (
                                  <div style={{ marginTop: '12px', padding: '12px', backgroundColor: '#f0f0f0', borderRadius: '4px' }}>
                                    <div style={{ fontSize: '12px', fontWeight: '500', marginBottom: '8px', color: '#666' }}>
                                      Data:
                                    </div>
                                    <pre style={{ margin: 0, fontSize: '12px', whiteSpace: 'pre-wrap', maxHeight: '150px', overflow: 'auto' }}>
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
                                    fontWeight: '500',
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
                                    fontWeight: '500',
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
                                    fontWeight: '500',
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
                  )}
                </div>
              );
            })}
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


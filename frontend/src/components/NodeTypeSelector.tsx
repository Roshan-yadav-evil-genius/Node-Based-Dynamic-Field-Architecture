/**
 * NodeTypeSelector - Dialog to select node type when adding a new node
 * Shows available nodes grouped by folder with version information
 */
import { useState, useEffect, useMemo } from 'react';
import type { NodeType, FolderStructure } from '../types/node';
import { nodeApi } from '../services/api';

interface NodeTypeSelectorProps {
  open: boolean;
  onClose: () => void;
  onSelect: (nodeType: string) => void;
}

export function NodeTypeSelector({ open, onClose, onSelect }: NodeTypeSelectorProps) {
  const [nodeTypes, setNodeTypes] = useState<NodeType[]>([]);
  const [folders, setFolders] = useState<FolderStructure>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (open) {
      loadNodeTypes();
      loadFolders();
    }
  }, [open]);

  const loadNodeTypes = async () => {
    try {
      setLoading(true);
      setError(null);
      const types = await nodeApi.getNodeTypes();
      setNodeTypes(types);
    } catch (err: any) {
      setError(err.message || 'Failed to load node types');
      console.error('Error loading node types:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadFolders = async () => {
    try {
      const folderStructure = await nodeApi.getFolders();
      setFolders(folderStructure);
      // Expand all folders by default
      setExpandedFolders(new Set(Object.keys(folderStructure)));
    } catch (err: any) {
      console.error('Error loading folders:', err);
    }
  };

  // Group node types by folder
  const groupedNodeTypes = useMemo(() => {
    const grouped: Record<string, { nodeTypes: NodeType[]; version: string }> = {};
    
    // First, group by folder from folder structure
    Object.entries(folders).forEach(([folderName, folderInfo]) => {
      folderInfo.nodes.forEach((nodeTypeStr) => {
        const nodeType = nodeTypes.find(nt => nt.type === nodeTypeStr);
        if (nodeType) {
          if (!grouped[folderName]) {
            grouped[folderName] = { nodeTypes: [], version: folderInfo.versions[0] || '0.1' };
          }
          grouped[folderName].nodeTypes.push(nodeType);
        }
      });
    });

    // Add ungrouped nodes
    nodeTypes.forEach((nodeType) => {
      const isInFolder = Object.values(grouped).some(g => 
        g.nodeTypes.some(nt => nt.type === nodeType.type)
      );
      if (!isInFolder) {
        if (!grouped['Uncategorized']) {
          grouped['Uncategorized'] = { nodeTypes: [], version: '0.1' };
        }
        grouped['Uncategorized'].nodeTypes.push(nodeType);
      }
    });

    return grouped;
  }, [nodeTypes, folders]);

  const toggleFolder = (folderName: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderName)) {
      newExpanded.delete(folderName);
    } else {
      newExpanded.add(folderName);
    }
    setExpandedFolders(newExpanded);
  };

  const handleSelect = (nodeType: string) => {
    onSelect(nodeType);
    onClose();
  };

  if (!open) return null;

  return (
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
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          padding: '24px',
          width: '90%',
          maxWidth: '600px',
          maxHeight: '80vh',
          overflow: 'auto',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 style={{ marginTop: 0, marginBottom: '20px' }}>Select Node Type</h2>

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
            <div>Loading node types...</div>
          </div>
        ) : nodeTypes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
            No node types available
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {Object.entries(groupedNodeTypes)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([folderName, { nodeTypes: folderNodeTypes, version }]) => {
                const isExpanded = expandedFolders.has(folderName);

                return (
                  <div
                    key={folderName}
                    style={{
                      border: '1px solid #ddd',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      backgroundColor: 'white',
                    }}
                  >
                    {/* Folder Header */}
                    <div
                      onClick={() => toggleFolder(folderName)}
                      style={{
                        padding: '12px 16px',
                        backgroundColor: '#e7f3ff',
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
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '16px' }}>📁</span>
                        <span style={{ fontWeight: '600', fontSize: '16px' }}>{folderName}</span>
                        {version && (
                          <span
                            style={{
                              padding: '2px 8px',
                              backgroundColor: '#0056b3',
                              color: 'white',
                              borderRadius: '10px',
                              fontSize: '11px',
                              fontWeight: '600',
                            }}
                          >
                            v{version}
                          </span>
                        )}
                        <span style={{ fontSize: '12px', color: '#666' }}>
                          ({folderNodeTypes.length} node{folderNodeTypes.length !== 1 ? 's' : ''})
                        </span>
                      </div>
                      <div
                        style={{
                          fontSize: '16px',
                          color: '#0056b3',
                          transition: 'transform 0.2s',
                          transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                        }}
                      >
                        ▶
                      </div>
                    </div>

                    {/* Folder Content - Node Types */}
                    {isExpanded && (
                      <div style={{ padding: '12px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {folderNodeTypes.map((type) => (
                            <button
                              key={type.type}
                              onClick={() => handleSelect(type.type)}
                              style={{
                                padding: '12px 16px',
                                border: '1px solid #e0e0e0',
                                borderRadius: '6px',
                                backgroundColor: '#fafafa',
                                textAlign: 'left',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = '#f0f0f0';
                                e.currentTarget.style.borderColor = '#007bff';
                                e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 123, 255, 0.2)';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = '#fafafa';
                                e.currentTarget.style.borderColor = '#e0e0e0';
                                e.currentTarget.style.boxShadow = 'none';
                              }}
                            >
                              <div style={{ fontWeight: '600', fontSize: '15px', marginBottom: '4px' }}>
                                {type.name}
                              </div>
                              <div style={{ fontSize: '12px', color: '#666' }}>
                                Type: <code style={{ backgroundColor: '#f0f0f0', padding: '2px 6px', borderRadius: '3px' }}>{type.type}</code>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        )}

        <div style={{ marginTop: '20px', textAlign: 'right' }}>
          <button
            onClick={onClose}
            style={{
              padding: '8px 16px',
              border: '1px solid #ccc',
              borderRadius: '4px',
              backgroundColor: 'white',
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}


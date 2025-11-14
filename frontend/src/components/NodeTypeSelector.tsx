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

interface NodeWithVersions {
  baseName: string;
  displayName: string;
  description?: string;
  versions: Array<{ version: string; nodeType: string; identifier: string }>;
}

export function NodeTypeSelector({ open, onClose, onSelect }: NodeTypeSelectorProps) {
  const [nodeTypes, setNodeTypes] = useState<NodeType[]>([]);
  const [folders, setFolders] = useState<FolderStructure>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [selectedVersions, setSelectedVersions] = useState<Record<string, string>>({});
  const [nodeIcons, setNodeIcons] = useState<Record<string, string>>({});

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
      
      // Load icons for all node types
      const iconMap: Record<string, string> = {};
      
      await Promise.all(
        types.map(async (nodeType) => {
          try {
            const schema = await nodeApi.getSchema(nodeType.identifier);
            if (schema.icon) {
              iconMap[nodeType.identifier] = schema.icon;
            }
          } catch (err) {
            // Silently fail if schema can't be loaded
            console.warn(`Failed to load schema for ${nodeType.identifier}:`, err);
          }
        })
      );
      
      setNodeIcons(iconMap);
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

  // Group node types by folder and organize by versions
  const groupedNodeTypes = useMemo(() => {
    const grouped: Record<string, { nodes: NodeWithVersions[]; versions: string[] }> = {};
    
    if (!folders || Object.keys(folders).length === 0 || !nodeTypes || nodeTypes.length === 0) {
      return grouped;
    }
    
    // Helper to extract base name from node type (e.g., "gmail_send_v1" -> "gmail_send")
    const getBaseName = (nodeType: string): string => {
      // Remove version suffixes like _v1, _v1_1, etc.
      return nodeType.replace(/_v\d+(?:_\d+)?$/, '');
    };

    // First, group by folder from folder structure
    Object.entries(folders).forEach(([folderName, folderInfo]) => {
      if (!folderInfo || !folderInfo.nodes) return;
      const nodeMap: Record<string, NodeWithVersions> = {};
      
      folderInfo.nodes.forEach((nodeTypeStr) => {
        if (!nodeTypeStr) return;
        const nodeType = nodeTypes.find(nt => nt && nt.identifier === nodeTypeStr);
        if (nodeType) {
          const baseName = getBaseName(nodeTypeStr);
          
          if (!nodeMap[baseName]) {
            // Find the display name (use the first version's name, removing version suffix)
            const displayName = nodeType.name.replace(/\s+v\d+.*$/i, '').trim();
            nodeMap[baseName] = {
              baseName,
              displayName,
              description: nodeType.description,
              versions: []
            };
          }
          
          // Find version for this node type from node_versions mapping
          const version = folderInfo.node_versions?.[nodeTypeStr] || folderInfo.versions[0] || '0.1';
          
          nodeMap[baseName].versions.push({
            version,
            nodeType: nodeTypeStr,
            identifier: nodeType.identifier
          });
        }
      });

      // Sort versions
      Object.values(nodeMap).forEach(node => {
        node.versions.sort((a, b) => {
          const aParts = a.version.split('.').map(Number);
          const bParts = b.version.split('.').map(Number);
          for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
            const aVal = aParts[i] || 0;
            const bVal = bParts[i] || 0;
            if (aVal !== bVal) return bVal - aVal; // Descending (newest first)
          }
          return 0;
        });
      });

      if (Object.keys(nodeMap).length > 0) {
        grouped[folderName] = {
          nodes: Object.values(nodeMap),
          versions: folderInfo.versions
        };
      }
    });

    // Add ungrouped nodes
    nodeTypes.forEach((nodeType) => {
      if (!nodeType || !nodeType.identifier) return;
      const isInFolder = Object.values(grouped).some(g => 
        g.nodes && g.nodes.some(n => n.versions && n.versions.some(v => v.identifier === nodeType.identifier))
      );
      if (!isInFolder) {
        if (!grouped['Uncategorized']) {
          grouped['Uncategorized'] = { nodes: [], versions: ['0.1'] };
        }
        const baseName = getBaseName(nodeType.identifier);
        const existingNode = grouped['Uncategorized'].nodes.find(n => n.baseName === baseName);
        if (existingNode) {
          existingNode.versions.push({
            version: '0.1',
            nodeType: nodeType.identifier,
            identifier: nodeType.identifier
          });
        } else {
          grouped['Uncategorized'].nodes.push({
            baseName,
            displayName: nodeType.name,
            description: nodeType.description,
            versions: [{
              version: '0.1',
              nodeType: nodeType.identifier,
              identifier: nodeType.identifier
            }]
          });
        }
      }
    });

    return grouped;
  }, [nodeTypes, folders]);

  // Set default selected versions when nodes are loaded
  useEffect(() => {
    const newSelectedVersions: Record<string, string> = {};
    Object.values(groupedNodeTypes).forEach(folderData => {
      folderData.nodes.forEach(node => {
        if (node.versions.length > 0 && !selectedVersions[node.baseName]) {
          // Default to newest version
          newSelectedVersions[node.baseName] = node.versions[0]?.version || '0.1';
        }
      });
    });
    if (Object.keys(newSelectedVersions).length > 0) {
      setSelectedVersions(prev => ({ ...prev, ...newSelectedVersions }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupedNodeTypes]);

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

  const handleVersionChange = (baseName: string, version: string) => {
    setSelectedVersions(prev => ({
      ...prev,
      [baseName]: version
    }));
  };

  const getSelectedNodeType = (node: NodeWithVersions): string => {
    if (!node || !node.versions || node.versions.length === 0) return '';
    const selectedVersion = selectedVersions[node.baseName] || node.versions[0]?.version || '0.1';
    const versionNode = node.versions.find(v => v && v.version === selectedVersion);
    return versionNode?.identifier || node.versions[0]?.identifier || '';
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
              .map(([folderName, folderData]) => {
                if (!folderData || !folderData.nodes) return null;
                const isExpanded = expandedFolders.has(folderName);
                const folderNodeTypes = folderData;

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
                        <span style={{ fontSize: '12px', color: '#666' }}>
                          ({folderNodeTypes.nodes.length} node{folderNodeTypes.nodes.length !== 1 ? 's' : ''})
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
                    {isExpanded && folderNodeTypes.nodes && (
                      <div style={{ padding: '12px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {folderNodeTypes.nodes.map((node) => {
                            if (!node || !node.versions || node.versions.length === 0) return null;
                            const hasMultipleVersions = node.versions.length > 1;
                            const selectedVersion = selectedVersions[node.baseName] || node.versions[0]?.version || '0.1';
                            const selectedNodeType = getSelectedNodeType(node);
                            if (!selectedNodeType) return null;

                            return (
                              <div
                                key={node.baseName}
                                style={{
                                  padding: '12px 16px',
                                  border: '1px solid #e0e0e0',
                                  borderRadius: '6px',
                                  backgroundColor: '#fafafa',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '12px',
                                }}
                              >
                                {/* Version Selector */}
                                {hasMultipleVersions ? (
                                  <select
                                    value={selectedVersion}
                                    onChange={(e) => handleVersionChange(node.baseName, e.target.value)}
                                    onClick={(e) => e.stopPropagation()}
                                    style={{
                                      padding: '4px 8px',
                                      border: '1px solid #ccc',
                                      borderRadius: '4px',
                                      backgroundColor: 'white',
                                      fontSize: '12px',
                                      fontWeight: '600',
                                      color: '#0056b3',
                                      cursor: 'pointer',
                                      minWidth: '60px',
                                    }}
                                  >
                                    {node.versions.map(v => (
                                      <option key={v.version} value={v.version}>
                                        v{v.version}
                                      </option>
                                    ))}
                                  </select>
                                ) : (
                                  <span
                                    style={{
                                      padding: '4px 8px',
                                      backgroundColor: '#e7f3ff',
                                      color: '#0056b3',
                                      borderRadius: '4px',
                                      fontSize: '12px',
                                      fontWeight: '600',
                                      minWidth: '60px',
                                      textAlign: 'center',
                                    }}
                                  >
                                    v{selectedVersion}
                                  </span>
                                )}

                                {/* Node Info */}
                                <button
                                  onClick={() => handleSelect(selectedNodeType)}
                                  style={{
                                    flex: 1,
                                    padding: '8px 12px',
                                    border: '1px solid #e0e0e0',
                                    borderRadius: '6px',
                                    backgroundColor: '#fafafa',
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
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
                                  {nodeIcons[selectedNodeType] && (
                                    <img
                                      src={nodeIcons[selectedNodeType]}
                                      alt={`${selectedNodeType} icon`}
                                      style={{
                                        width: '28px',
                                        height: '28px',
                                        objectFit: 'contain',
                                        borderRadius: '4px',
                                        flexShrink: 0,
                                      }}
                                      onError={(e) => {
                                        // Hide icon if it fails to load
                                        e.currentTarget.style.display = 'none';
                                      }}
                                    />
                                  )}
                                  <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                      <div style={{ fontWeight: '600', fontSize: '15px' }}>
                                        {node.displayName}
                                      </div>
                                      {node.description && (
                                        <div
                                          style={{
                                            position: 'relative',
                                            display: 'inline-block',
                                            cursor: 'help',
                                          }}
                                          title={node.description}
                                        >
                                          <span
                                            style={{
                                              display: 'inline-block',
                                              width: '16px',
                                              height: '16px',
                                              borderRadius: '50%',
                                              backgroundColor: '#007bff',
                                              color: 'white',
                                              fontSize: '11px',
                                              fontWeight: 'bold',
                                              textAlign: 'center',
                                              lineHeight: '16px',
                                              userSelect: 'none',
                                            }}
                                          >
                                            i
                                          </span>
                                        </div>
                                      )}
                                    </div>
                                    <div style={{ fontSize: '11px', color: '#888', marginBottom: '4px' }}>
                                      identifier: <code style={{ backgroundColor: '#f0f0f0', padding: '2px 6px', borderRadius: '3px', fontSize: '10px' }}>{selectedNodeType}</code>
                                    </div>
                                  </div>
                                </button>
                              </div>
                            );
                          })}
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


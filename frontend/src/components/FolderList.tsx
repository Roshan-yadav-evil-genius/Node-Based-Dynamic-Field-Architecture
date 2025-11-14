/**
 * FolderList - Component showing nodes grouped by folder with version info
 */
import { useState, useEffect } from 'react';
import type { NodeInstance, FolderStructure } from '../types/node';
import { nodeApi } from '../services/api';

interface FolderListProps {
  onNodeSelect?: (node: NodeInstance) => void;
  selectedFolder?: string;
  onFolderSelect?: (folder: string) => void;
}

export function FolderList({ onNodeSelect, selectedFolder, onFolderSelect }: FolderListProps) {
  const [folders, setFolders] = useState<FolderStructure>({});
  const [nodesByFolder, setNodesByFolder] = useState<Record<string, NodeInstance[]>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadFolders();
  }, []);

  useEffect(() => {
    if (Object.keys(folders).length > 0) {
      loadNodesForFolders();
    }
  }, [folders]);

  const loadFolders = async () => {
    try {
      setLoading(true);
      setError(null);
      const folderStructure = await nodeApi.getFolders();
      setFolders(folderStructure);
    } catch (err: any) {
      setError(err.message || 'Failed to load folders');
      console.error('Error loading folders:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadNodesForFolders = async () => {
    const nodesMap: Record<string, NodeInstance[]> = {};
    
    for (const folderName of Object.keys(folders)) {
      try {
        const nodes = await nodeApi.getNodes(folderName);
        nodesMap[folderName] = nodes;
      } catch (err) {
        console.error(`Error loading nodes for folder ${folderName}:`, err);
        nodesMap[folderName] = [];
      }
    }
    
    setNodesByFolder(nodesMap);
  };

  const toggleFolder = (folderName: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderName)) {
      newExpanded.delete(folderName);
    } else {
      newExpanded.add(folderName);
    }
    setExpandedFolders(newExpanded);
    
    if (onFolderSelect) {
      onFolderSelect(folderName);
    }
  };

  const handleSync = async () => {
    try {
      setLoading(true);
      await nodeApi.syncFolders();
      await loadFolders();
    } catch (err: any) {
      setError(err.message || 'Failed to sync folders');
    } finally {
      setLoading(false);
    }
  };

  if (loading && Object.keys(folders).length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <div>Loading folders...</div>
      </div>
    );
  }

  if (error) {
    return (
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
    );
  }

  const folderNames = Object.keys(folders).sort();

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ margin: 0 }}>Folders</h2>
        <button
          onClick={handleSync}
          style={{
            padding: '8px 16px',
            backgroundColor: '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px',
          }}
        >
          Sync Folders
        </button>
      </div>

      {folderNames.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '60px',
            backgroundColor: '#f9f9f9',
            borderRadius: '8px',
            color: '#666',
          }}
        >
          <div style={{ fontSize: '18px', marginBottom: '8px' }}>No folders found</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {folderNames.map((folderName) => {
            const folderInfo = folders[folderName];
            const isExpanded = expandedFolders.has(folderName);
            const nodes = nodesByFolder[folderName] || [];
            const isSelected = selectedFolder === folderName;

            return (
              <div
                key={folderName}
                style={{
                  border: `1px solid ${isSelected ? '#007bff' : '#ddd'}`,
                  borderRadius: '8px',
                  overflow: 'hidden',
                  backgroundColor: 'white',
                }}
              >
                <div
                  onClick={() => toggleFolder(folderName)}
                  style={{
                    padding: '16px',
                    cursor: 'pointer',
                    backgroundColor: isSelected ? '#e7f3ff' : '#f9f9f9',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: '600', fontSize: '16px', marginBottom: '4px' }}>
                      {folderName}
                    </div>
                    <div style={{ fontSize: '12px', color: '#666' }}>
                      {folderInfo.node_count} nodes • Versions: {folderInfo.versions.join(', ')}
                    </div>
                  </div>
                  <div style={{ fontSize: '20px' }}>{isExpanded ? '▼' : '▶'}</div>
                </div>

                {isExpanded && (
                  <div style={{ padding: '16px', borderTop: '1px solid #ddd' }}>
                    {nodes.length === 0 ? (
                      <div style={{ color: '#999', fontSize: '14px' }}>No nodes in this folder</div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {nodes.map((node) => (
                          <div
                            key={node.id}
                            onClick={() => onNodeSelect?.(node)}
                            style={{
                              padding: '12px',
                              border: '1px solid #eee',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              backgroundColor: '#fafafa',
                            }}
                          >
                            <div style={{ fontWeight: '500', marginBottom: '4px' }}>{node.name}</div>
                            <div style={{ fontSize: '12px', color: '#666' }}>
                              Type: {node.node_type} {node.version && `• Version: ${node.version}`}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}


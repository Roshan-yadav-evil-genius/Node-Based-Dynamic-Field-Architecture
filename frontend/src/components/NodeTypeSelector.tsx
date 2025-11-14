/**
 * NodeTypeSelector - Dialog to select node type when adding a new node
 */
import { useState, useEffect } from 'react';
import type { NodeType } from '../types/node';
import { nodeApi } from '../services/api';

interface NodeTypeSelectorProps {
  open: boolean;
  onClose: () => void;
  onSelect: (nodeType: string) => void;
}

export function NodeTypeSelector({ open, onClose, onSelect }: NodeTypeSelectorProps) {
  const [nodeTypes, setNodeTypes] = useState<NodeType[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      loadNodeTypes();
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
          maxWidth: '400px',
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {nodeTypes.map((type) => (
              <button
                key={type.type}
                onClick={() => handleSelect(type.type)}
                style={{
                  padding: '12px 16px',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  backgroundColor: 'white',
                  textAlign: 'left',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f5f5f5';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'white';
                }}
              >
                <div style={{ fontWeight: '500' }}>{type.name}</div>
                <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                  Type: {type.type}
                </div>
              </button>
            ))}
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


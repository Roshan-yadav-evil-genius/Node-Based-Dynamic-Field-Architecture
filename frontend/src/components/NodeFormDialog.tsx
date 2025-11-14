/**
 * NodeFormDialog - Dialog component for adding/editing node instances
 * Fetches schema dynamically and uses DynamicForm
 */
import { useState, useEffect } from 'react';
import type { Schema, NodeInstance } from '../types/node';
import { nodeApi } from '../services/api';
import { DynamicForm } from './DynamicForm';

interface NodeFormDialogProps {
  open: boolean;
  onClose: () => void;
  nodeType: string;
  nodeInstance?: NodeInstance | null;
  onSave: () => void;
}

export function NodeFormDialog({ open, nodeType, nodeInstance, onClose, onSave }: NodeFormDialogProps) {
  const [schema, setSchema] = useState<Schema | null>(null);
  const [name, setName] = useState('');
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load schema when dialog opens
  useEffect(() => {
    if (open && nodeType) {
      loadSchema();
      if (nodeInstance) {
        setName(nodeInstance.name);
        setFormValues(nodeInstance.data);
      } else {
        setName('');
        setFormValues({});
      }
    }
  }, [open, nodeType, nodeInstance]);

  const loadSchema = async () => {
    try {
      setLoading(true);
      setError(null);
      const schemaData = await nodeApi.getSchema(nodeType);
      setSchema(schemaData);
    } catch (err: any) {
      setError(err.message || 'Failed to load schema');
      console.error('Error loading schema:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      setError('Name is required');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      if (nodeInstance) {
        // Update existing node
        await nodeApi.updateNode(nodeInstance.id, name, formValues);
      } else {
        // Create new node
        await nodeApi.createNode(name, nodeType, formValues);
      }

      onSave();
      handleClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save node');
      console.error('Error saving node:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setName('');
    setFormValues({});
    setError(null);
    setSchema(null);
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
      onClick={handleClose}
    >
      <div
        style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          padding: '24px',
          width: '90%',
          maxWidth: '600px',
          maxHeight: '90vh',
          overflow: 'auto',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 style={{ marginTop: 0, marginBottom: '20px' }}>
          {nodeInstance ? 'Edit Node' : 'Add New Node'}
        </h2>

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

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
            Node Name <span style={{ color: 'red' }}>*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter node name"
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #ccc',
              borderRadius: '4px',
              fontSize: '14px',
            }}
          />
        </div>

        {loading && !schema ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <div>Loading schema...</div>
          </div>
        ) : schema ? (
          <DynamicForm
            schema={schema}
            initialValues={formValues}
            nodeType={nodeType}
            onChange={setFormValues}
          />
        ) : (
          <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
            No schema available
          </div>
        )}

        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '24px',
            paddingTop: '16px',
            borderTop: '1px solid #eee',
          }}
        >
          <button
            onClick={handleClose}
            disabled={loading}
            style={{
              padding: '10px 20px',
              border: '1px solid #ccc',
              borderRadius: '4px',
              backgroundColor: 'white',
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={loading || !name.trim()}
            style={{
              padding: '10px 20px',
              border: 'none',
              borderRadius: '4px',
              backgroundColor: loading || !name.trim() ? '#ccc' : '#007bff',
              color: 'white',
              cursor: loading || !name.trim() ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}


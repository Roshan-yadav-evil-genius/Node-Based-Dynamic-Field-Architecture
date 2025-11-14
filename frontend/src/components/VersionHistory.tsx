/**
 * VersionHistory - Component showing version history for a node instance
 */
import { useState, useEffect } from 'react';
import type { NodeVersionHistory } from '../types/node';
import { nodeApi } from '../services/api';

interface VersionHistoryProps {
  nodeId: number;
  onRestore?: () => void;
  onClose?: () => void;
}

export function VersionHistory({ nodeId, onRestore, onClose }: VersionHistoryProps) {
  const [versionHistory, setVersionHistory] = useState<NodeVersionHistory | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [restoring, setRestoring] = useState<number | null>(null);

  useEffect(() => {
    loadVersionHistory();
  }, [nodeId]);

  const loadVersionHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      const history = await nodeApi.getNodeVersions(nodeId);
      setVersionHistory(history);
    } catch (err: any) {
      setError(err.message || 'Failed to load version history');
      console.error('Error loading version history:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (version: number) => {
    if (!confirm(`Are you sure you want to restore version ${version}? This will create a new version with the restored data.`)) {
      return;
    }

    try {
      setRestoring(version);
      await nodeApi.restoreVersion(nodeId, version);
      await loadVersionHistory();
      onRestore?.();
    } catch (err: any) {
      setError(err.message || 'Failed to restore version');
      console.error('Error restoring version:', err);
    } finally {
      setRestoring(null);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <div>Loading version history...</div>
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

  if (!versionHistory) {
    return null;
  }

  const { version_history, current_version } = versionHistory;

  return (
    <div style={{ padding: '24px', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ margin: 0 }}>Version History</h2>
        {onClose && (
          <button
            onClick={onClose}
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
            Close
          </button>
        )}
      </div>

      <div style={{ marginBottom: '16px', padding: '12px', backgroundColor: '#e7f3ff', borderRadius: '4px' }}>
        <div style={{ fontWeight: '500' }}>Current Version: {current_version}</div>
        <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
          Node: {versionHistory.node_name}
        </div>
      </div>

      {version_history.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '60px',
            backgroundColor: '#f9f9f9',
            borderRadius: '8px',
            color: '#666',
          }}
        >
          <div style={{ fontSize: '18px', marginBottom: '8px' }}>No version history</div>
          <div style={{ fontSize: '14px' }}>Versions will appear here as you update the node</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {version_history
            .slice()
            .reverse()
            .map((version) => (
              <div
                key={version.version}
                style={{
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  padding: '16px',
                  backgroundColor: 'white',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div>
                    <div style={{ fontWeight: '600', fontSize: '16px', marginBottom: '4px' }}>
                      Version {version.version}
                    </div>
                    {version.timestamp && (
                      <div style={{ fontSize: '12px', color: '#666' }}>
                        {new Date(version.timestamp).toLocaleString()}
                      </div>
                    )}
                    {version.restored_from && (
                      <div style={{ fontSize: '12px', color: '#28a745', marginTop: '4px' }}>
                        Restored from version {version.restored_from}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => handleRestore(version.version)}
                    disabled={restoring === version.version}
                    style={{
                      padding: '8px 16px',
                      backgroundColor: restoring === version.version ? '#ccc' : '#28a745',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: restoring === version.version ? 'not-allowed' : 'pointer',
                      fontSize: '14px',
                    }}
                  >
                    {restoring === version.version ? 'Restoring...' : 'Restore'}
                  </button>
                </div>
                <div
                  style={{
                    marginTop: '12px',
                    padding: '12px',
                    backgroundColor: '#f9f9f9',
                    borderRadius: '4px',
                    maxHeight: '200px',
                    overflow: 'auto',
                  }}
                >
                  <pre style={{ margin: 0, fontSize: '12px', whiteSpace: 'pre-wrap' }}>
                    {JSON.stringify(version.data, null, 2)}
                  </pre>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}


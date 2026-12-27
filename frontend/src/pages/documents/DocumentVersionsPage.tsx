import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Download, RotateCcw } from 'lucide-react';
import { Button, Badge, Card } from '../../components/ui';
import { documentsApi } from '../../api';
import type { DocumentVersion } from '../../types';

export const DocumentVersionsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [versions, setVersions] = useState<DocumentVersion[]>([]);
  const [loading, setLoading] = useState(true);
  const [restoring, setRestoring] = useState<string | null>(null);

  const load = () => {
    if (!id) return;
    documentsApi.getVersions(id).then((r) => setVersions(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  const handleRestore = async (versionId: string) => {
    if (!id || !confirm('Restore this version? A new version will be created.')) return;
    setRestoring(versionId);
    await documentsApi.restoreVersion(id, versionId);
    setRestoring(null);
    load();
  };

  return (
    <div className="p-6 max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Link to={`/documents/${id}`} className="p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Version History</h1>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : versions.length === 0 ? (
        <p className="text-gray-500">No versions found.</p>
      ) : (
        <div className="space-y-3">
          {versions.map((v) => (
            <Card key={v.id}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                    v.isCurrent ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                  }`}>
                    v{v.versionNumber}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900 dark:text-white">{v.fileName}</span>
                      {v.isCurrent && <Badge variant="success">Current</Badge>}
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {v.versionLabel} · {v.fileSize ? `${(v.fileSize / 1024).toFixed(1)} KB` : ''} · {new Date(v.createdAt).toLocaleString()}
                    </p>
                    {v.changeLog && <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{v.changeLog}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <a href={v.fileUrl} target="_blank" rel="noreferrer">
                    <Button variant="ghost" size="sm" icon={<Download className="w-3.5 h-3.5" />}>Download</Button>
                  </a>
                  {!v.isCurrent && (
                    <Button
                      variant="outline"
                      size="sm"
                      icon={<RotateCcw className="w-3.5 h-3.5" />}
                      loading={restoring === v.id}
                      onClick={() => handleRestore(v.id)}
                    >
                      Restore
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

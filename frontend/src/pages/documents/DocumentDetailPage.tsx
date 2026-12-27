import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, Copy, Archive, Trash2, History, Edit } from 'lucide-react';
import { Button, Badge, Card, Modal } from '../../components/ui';
import { documentsApi } from '../../api';
import type { Document, DocumentStatus } from '../../types';

const STATUS_VARIANTS: Record<string, 'default' | 'info' | 'warning' | 'success' | 'error'> = {
  draft: 'default',
  under_review: 'info',
  pending_approval: 'warning',
  approved: 'success',
  published: 'success',
  archived: 'default',
  rejected: 'error',
};

const WORKFLOW_STEPS: DocumentStatus[] = ['draft', 'under_review', 'pending_approval', 'approved', 'published'];

const MetaRow: React.FC<{ label: string; value?: string | null }> = ({ label, value }) => (
  <div className="flex flex-col sm:flex-row sm:items-center gap-1 py-2 border-b border-gray-100 dark:border-gray-800 last:border-0">
    <span className="text-xs font-medium text-gray-500 w-36 shrink-0">{label}</span>
    <span className="text-sm text-gray-900 dark:text-white">{value || '—'}</span>
  </div>
);

export const DocumentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [doc, setDoc] = useState<Document | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusModal, setStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState<DocumentStatus>('draft');
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => {
    if (!id) return;
    documentsApi.getById(id).then((r) => setDoc(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  const handleStatusChange = async () => {
    if (!id) return;
    setSaving(true);
    await documentsApi.updateStatus(id, { documentStatus: newStatus, comment });
    setSaving(false);
    setStatusModal(false);
    load();
  };

  const handleDelete = async () => {
    if (!id || !confirm('Delete this document?')) return;
    await documentsApi.delete(id);
    navigate('/documents');
  };

  if (loading) return <div className="p-6 text-gray-500">Loading...</div>;
  if (!doc) return <div className="p-6 text-red-500">Document not found.</div>;

  const currentStepIdx = WORKFLOW_STEPS.indexOf(doc.documentStatus as DocumentStatus);

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/documents" className="p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-xs text-gray-500">{doc.documentNumber}</span>
              <Badge variant={STATUS_VARIANTS[doc.documentStatus] ?? 'default'}>
                {doc.documentStatus.replace('_', ' ')}
              </Badge>
              <Badge variant="default">{doc.documentType}</Badge>
            </div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">{doc.title}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link to={`/documents/${id}/edit`}>
            <Button variant="outline" size="sm" icon={<Edit className="w-3.5 h-3.5" />}>Edit</Button>
          </Link>
          <Button variant="outline" size="sm" icon={<History className="w-3.5 h-3.5" />} onClick={() => navigate(`/documents/${id}/versions`)}>Versions</Button>
          {doc.fileUrl && (
            <a href={doc.fileUrl} target="_blank" rel="noreferrer" onClick={() => documentsApi.trackDownload(doc.id)}>
              <Button variant="outline" size="sm" icon={<Download className="w-3.5 h-3.5" />}>Download</Button>
            </a>
          )}
          <Button variant="outline" size="sm" icon={<Copy className="w-3.5 h-3.5" />} onClick={() => documentsApi.copy(doc.id).then(() => navigate('/documents'))}>Copy</Button>
          <Button variant="outline" size="sm" icon={<Archive className="w-3.5 h-3.5" />} onClick={() => documentsApi.archive(doc.id).then(load)}>Archive</Button>
          <Button variant="danger" size="sm" icon={<Trash2 className="w-3.5 h-3.5" />} onClick={handleDelete}>Delete</Button>
        </div>
      </div>

      {/* Approval Workflow Timeline */}
      <Card>
        <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Approval Workflow</h2>
        <div className="flex items-center gap-0">
          {WORKFLOW_STEPS.map((step, idx) => {
            const done = idx < currentStepIdx;
            const active = idx === currentStepIdx;
            return (
              <React.Fragment key={step}>
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors ${
                    done ? 'bg-green-500 border-green-500 text-white' :
                    active ? 'bg-primary-600 border-primary-600 text-white' :
                    'bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-600 text-gray-400'
                  }`}>
                    {done ? '✓' : idx + 1}
                  </div>
                  <span className={`text-xs mt-1 capitalize ${active ? 'text-primary-600 font-semibold' : 'text-gray-500'}`}>
                    {step.replace('_', ' ')}
                  </span>
                </div>
                {idx < WORKFLOW_STEPS.length - 1 && (
                  <div className={`flex-1 h-0.5 mb-5 ${done ? 'bg-green-500' : 'bg-gray-200 dark:bg-gray-700'}`} />
                )}
              </React.Fragment>
            );
          })}
        </div>
        <div className="mt-4">
          <Button size="sm" onClick={() => { setNewStatus(doc.documentStatus as DocumentStatus); setStatusModal(true); }}>
            Change Status
          </Button>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Metadata */}
        <Card>
          <h2 className="font-semibold text-gray-900 dark:text-white mb-3">Document Details</h2>
          <MetaRow label="Document Number" value={doc.documentNumber} />
          <MetaRow label="Title" value={doc.title} />
          <MetaRow label="Type" value={doc.documentType} />
          <MetaRow label="Category" value={doc.category} />
          <MetaRow label="Department" value={doc.department} />
          <MetaRow label="Confidentiality" value={doc.confidentialityLevel} />
          <MetaRow label="Version" value={String(doc.currentVersionNumber)} />
          <MetaRow label="Tags" value={doc.tags?.join(', ')} />
        </Card>

        {/* Dates & People */}
        <Card>
          <h2 className="font-semibold text-gray-900 dark:text-white mb-3">Dates & Ownership</h2>
          <MetaRow label="Effective Date" value={doc.effectiveDate ? new Date(doc.effectiveDate).toLocaleDateString() : null} />
          <MetaRow label="Expiry Date" value={doc.expiryDate ? new Date(doc.expiryDate).toLocaleDateString() : null} />
          <MetaRow label="Review Date" value={doc.reviewDate ? new Date(doc.reviewDate).toLocaleDateString() : null} />
          <MetaRow label="Owner ID" value={doc.ownerId} />
          <MetaRow label="Approver ID" value={doc.approverId} />
          <MetaRow label="Reviewer ID" value={doc.reviewerId} />
          <MetaRow label="Created" value={new Date(doc.createdAt).toLocaleString()} />
          <MetaRow label="Last Updated" value={new Date(doc.updatedAt).toLocaleString()} />
        </Card>
      </div>

      {doc.description && (
        <Card>
          <h2 className="font-semibold text-gray-900 dark:text-white mb-2">Description</h2>
          <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{doc.description}</p>
        </Card>
      )}

      {/* Status Change Modal */}
      <Modal
        open={statusModal}
        onClose={() => setStatusModal(false)}
        title="Change Document Status"
        footer={
          <>
            <Button variant="outline" onClick={() => setStatusModal(false)}>Cancel</Button>
            <Button loading={saving} onClick={handleStatusChange}>Update Status</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">New Status</label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value as DocumentStatus)}
              className="w-full rounded-md border border-gray-300 dark:border-gray-700 px-3 py-2 text-sm bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {['draft','under_review','pending_approval','approved','published','archived','rejected'].map((s) => (
                <option key={s} value={s}>{s.replace('_', ' ')}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Comment (optional)</label>
            <textarea
              className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Add a comment..."
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

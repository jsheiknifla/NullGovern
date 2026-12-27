import React, { useState, useEffect } from 'react';
import { Button, Input, Select, Modal } from '../../../components/ui';
import { teamMembersApi, documentsApi } from '../../../api';
import { toast } from '../../../store/notificationStore';
import type { FindingSeverity, FindingStatus, TeamMember, Document } from '../../../types';

interface FindingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => Promise<void>;
  finding?: any; // If editing
}

export const FindingModal: React.FC<FindingModalProps> = ({
  isOpen,
  onClose,
  onSave,
  finding,
}) => {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [searchDoc, setSearchDoc] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    severity: 'Medium' as FindingSeverity,
    status: 'Open' as FindingStatus,
    assignedTo: '',
    dueDate: '',
    resolution: '',
    evidenceDocumentIds: [] as string[],
  });

  useEffect(() => {
    const loadMetadata = async () => {
      try {
        const [membersRes, docsRes] = await Promise.all([
          teamMembersApi.getAll({ limit: 1000 }),
          documentsApi.getAll({ limit: 1000 }),
        ]);
        setTeamMembers(membersRes.data.data || []);
        setDocuments(docsRes.data.data || []);
      } catch (err) {
        console.error('Failed to load metadata for finding', err);
      }
    };
    if (isOpen) {
      loadMetadata();
    }
  }, [isOpen]);

  useEffect(() => {
    if (finding) {
      setForm({
        title: finding.title || '',
        description: finding.description || '',
        severity: finding.severity || 'Medium',
        status: finding.status || 'Open',
        assignedTo: finding.assignedTo || '',
        dueDate: finding.dueDate ? finding.dueDate.split('T')[0] : '',
        resolution: finding.resolution || '',
        evidenceDocumentIds: finding.evidenceDocumentIds || [],
      });
    } else {
      setForm({
        title: '',
        description: '',
        severity: 'Medium',
        status: 'Open',
        assignedTo: '',
        dueDate: '',
        resolution: '',
        evidenceDocumentIds: [],
      });
    }
  }, [finding, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleToggleDoc = (docId: string) => {
    setForm(f => {
      const alreadySelected = f.evidenceDocumentIds.includes(docId);
      const updated = alreadySelected
        ? f.evidenceDocumentIds.filter(id => id !== docId)
        : [...f.evidenceDocumentIds, docId];
      return { ...f, evidenceDocumentIds: updated };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title) {
      toast.error('Validation Error', 'Finding Title is required.');
      return;
    }
    
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        assignedTo: form.assignedTo || undefined,
        dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : undefined,
        resolution: form.resolution || undefined,
      };
      await onSave(payload);
      onClose();
    } catch (err: any) {
      toast.error('Save Failed', err.response?.data?.message || 'Failed to save finding.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredDocs = documents.filter(doc =>
    doc.title.toLowerCase().includes(searchDoc.toLowerCase()) ||
    doc.documentNumber.toLowerCase().includes(searchDoc.toLowerCase())
  );

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title={finding ? 'Edit Audit Finding' : 'Create Audit Finding'}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
            Finding Title *
          </label>
          <Input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g., Weak IAM policy enforcement"
            required
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
            Description
          </label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={3}
            placeholder="Describe the gap, observation, and details..."
            className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Severity */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Severity
            </label>
            <Select
              value={form.severity}
              onChange={e => handleSelectChange('severity', e.target.value)}
              options={[
                { value: 'Low', label: 'Low' },
                { value: 'Medium', label: 'Medium' },
                { value: 'High', label: 'High' },
                { value: 'Critical', label: 'Critical' },
              ]}
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Status
            </label>
            <Select
              value={form.status}
              onChange={e => handleSelectChange('status', e.target.value)}
              options={[
                { value: 'Open', label: 'Open' },
                { value: 'In Progress', label: 'In Progress' },
                { value: 'Resolved', label: 'Resolved' },
                { value: 'Closed', label: 'Closed' },
              ]}
            />
          </div>

          {/* Assigned To */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Assigned To
            </label>
            <Select
              value={form.assignedTo}
              onChange={e => handleSelectChange('assignedTo', e.target.value)}
              options={[
                { value: '', label: 'Unassigned' },
                ...teamMembers.map(m => ({
                  value: m.id,
                  label: `${m.firstName} ${m.lastName}`
                }))
              ]}
            />
          </div>

          {/* Due Date */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Due Date
            </label>
            <Input
              type="date"
              name="dueDate"
              value={form.dueDate}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Resolution details (conditional) */}
        {(form.status === 'Resolved' || form.status === 'Closed') && (
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Resolution Remarks
            </label>
            <textarea
              name="resolution"
              value={form.resolution}
              onChange={handleChange}
              rows={2}
              placeholder="Explain how the finding was mitigated or verified..."
              className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
            />
          </div>
        )}

        {/* Evidence Picker (Documents library) */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
            Link Evidence Documents
          </label>
          <Input
            placeholder="Search documents..."
            value={searchDoc}
            onChange={e => setSearchDoc(e.target.value)}
            className="mb-2"
          />
          <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-2 max-h-40 overflow-y-auto space-y-1 bg-gray-50 dark:bg-gray-900/50">
            {filteredDocs.length === 0 ? (
              <p className="text-xs text-gray-500 text-center py-4">No matching documents found.</p>
            ) : (
              filteredDocs.map(doc => {
                const selected = form.evidenceDocumentIds.includes(doc.id);
                return (
                  <label key={doc.id} className="flex items-center gap-2 text-sm p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => handleToggleDoc(doc.id)}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="font-mono text-xs text-gray-400">{doc.documentNumber}</span>
                    <span className="truncate text-gray-700 dark:text-gray-300">{doc.title}</span>
                  </label>
                );
              })
            )}
          </div>
          {form.evidenceDocumentIds.length > 0 && (
            <p className="text-xs text-primary-600 dark:text-primary-400 mt-1 font-semibold">
              {form.evidenceDocumentIds.length} document(s) selected as evidence.
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-2 pt-2 border-t border-gray-100 dark:border-gray-800">
          <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : 'Save Finding'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

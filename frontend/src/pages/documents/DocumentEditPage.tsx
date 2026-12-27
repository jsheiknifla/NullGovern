import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Upload, FileText } from 'lucide-react';
import { Button, Input, Card } from '../../components/ui';
import { documentsApi } from '../../api';
import type { Document, DocumentType, ConfidentialityLevel } from '../../types';

const DOC_TYPES: DocumentType[] = ['policy','sop','standard','guideline','form','template','agreement','contract','evidence','report','manual','custom'];
const CONFIDENTIALITY: ConfidentialityLevel[] = ['public','internal','confidential','restricted'];

export const DocumentEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [doc, setDoc] = useState<Document | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', documentType: 'policy' as DocumentType,
    category: '', department: '', confidentialityLevel: 'internal' as ConfidentialityLevel,
    effectiveDate: '', expiryDate: '', reviewDate: '', tags: '', changeLog: '',
  });

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    if (!id) return;
    documentsApi.getById(id).then((r) => {
      const d: Document = r.data;
      setDoc(d);
      setForm({
        title: d.title,
        description: d.description || '',
        documentType: d.documentType,
        category: d.category || '',
        department: d.department || '',
        confidentialityLevel: d.confidentialityLevel,
        effectiveDate: d.effectiveDate ? d.effectiveDate.split('T')[0] : '',
        expiryDate: d.expiryDate ? d.expiryDate.split('T')[0] : '',
        reviewDate: d.reviewDate ? d.reviewDate.split('T')[0] : '',
        tags: d.tags?.join(', ') || '',
        changeLog: '',
      });
    });
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setSaving(true);
    try {
      const payload: any = {
        ...form,
        tags: form.tags ? form.tags.split(',').map((t) => t.trim()) : [],
      };
      if (file) {
        payload.fileName = file.name;
        payload.mimeType = file.type;
        payload.fileSize = file.size;
        payload.fileUrl = `pending-upload/${file.name}`;
      }
      await documentsApi.update(id, payload);
      navigate(`/documents/${id}`);
    } finally {
      setSaving(false);
    }
  };

  if (!doc) return <div className="p-6 text-gray-500">Loading...</div>;

  return (
    <div className="p-6 max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(`/documents/${id}`)} className="p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500">←</button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Edit Document</h1>
        <span className="font-mono text-xs text-gray-500">{doc.documentNumber}</span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* New file upload */}
        <Card>
          <h2 className="font-semibold text-gray-900 dark:text-white mb-3">Upload New Version (optional)</h2>
          <div
            className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:border-primary-400 transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            <input ref={fileInputRef} type="file" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            {file ? (
              <div className="flex items-center justify-center gap-2">
                <FileText className="w-5 h-5 text-primary-500" />
                <span className="text-sm font-medium">{file.name}</span>
              </div>
            ) : (
              <div>
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-1" />
                <p className="text-sm text-gray-500">Click to upload a new file version</p>
                {doc.fileName && <p className="text-xs text-gray-400 mt-1">Current: {doc.fileName}</p>}
              </div>
            )}
          </div>
          {file && (
            <Input label="Change Log" value={form.changeLog} onChange={(e) => set('changeLog', e.target.value)} placeholder="Describe what changed in this version..." className="mt-3" />
          )}
        </Card>

        <Card>
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Metadata</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Input label="Title *" value={form.title} onChange={(e) => set('title', e.target.value)} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Document Type</label>
              <select value={form.documentType} onChange={(e) => set('documentType', e.target.value)} className="w-full rounded-md border border-gray-300 dark:border-gray-700 px-3 py-2 text-sm bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500">
                {DOC_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Confidentiality</label>
              <select value={form.confidentialityLevel} onChange={(e) => set('confidentialityLevel', e.target.value)} className="w-full rounded-md border border-gray-300 dark:border-gray-700 px-3 py-2 text-sm bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500">
                {CONFIDENTIALITY.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <Input label="Category" value={form.category} onChange={(e) => set('category', e.target.value)} />
            <Input label="Department" value={form.department} onChange={(e) => set('department', e.target.value)} />
            <Input label="Effective Date" type="date" value={form.effectiveDate} onChange={(e) => set('effectiveDate', e.target.value)} />
            <Input label="Expiry Date" type="date" value={form.expiryDate} onChange={(e) => set('expiryDate', e.target.value)} />
            <Input label="Review Date" type="date" value={form.reviewDate} onChange={(e) => set('reviewDate', e.target.value)} />
            <Input label="Tags" value={form.tags} onChange={(e) => set('tags', e.target.value)} placeholder="comma, separated" />
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
              <textarea
                className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                rows={3}
                value={form.description}
                onChange={(e) => set('description', e.target.value)}
              />
            </div>
          </div>
        </Card>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => navigate(`/documents/${id}`)}>Cancel</Button>
          <Button type="submit" loading={saving}>Save Changes</Button>
        </div>
      </form>
    </div>
  );
};

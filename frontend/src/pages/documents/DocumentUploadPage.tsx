import React, { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, X } from 'lucide-react';
import { Button, Input, Card } from '../../components/ui';
import { documentsApi } from '../../api';
import type { DocumentType, ConfidentialityLevel } from '../../types';

const DOC_TYPES: DocumentType[] = ['policy','sop','standard','guideline','form','template','agreement','contract','evidence','report','manual','custom'];
const CONFIDENTIALITY: ConfidentialityLevel[] = ['public','internal','confidential','restricted'];

export const DocumentUploadPage: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    documentType: 'policy' as DocumentType,
    category: '',
    department: '',
    confidentialityLevel: 'internal' as ConfidentialityLevel,
    effectiveDate: '',
    expiryDate: '',
    reviewDate: '',
    tags: '',
    changeLog: '',
  });

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title) return;
    setSaving(true);
    try {
      // In production, upload file to S3/storage first, then pass fileUrl.
      // Here we pass fileName as placeholder since file-storage is scaffolded.
      const payload: any = {
        ...form,
        tags: form.tags ? form.tags.split(',').map((t) => t.trim()) : [],
        fileName: file?.name,
        mimeType: file?.type,
        fileSize: file?.size,
        fileUrl: file ? `pending-upload/${file.name}` : undefined,
      };
      const { data } = await documentsApi.create(payload);
      navigate(`/documents/${data.id}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/documents')} className="p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500">←</button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Upload Document</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Drop zone */}
        <Card>
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
              dragging ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10' : 'border-gray-300 dark:border-gray-600 hover:border-primary-400'
            }`}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input ref={fileInputRef} type="file" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            {file ? (
              <div className="flex items-center justify-center gap-3">
                <FileText className="w-8 h-8 text-primary-500" />
                <div className="text-left">
                  <p className="font-medium text-gray-900 dark:text-white">{file.name}</p>
                  <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB · {file.type}</p>
                </div>
                <button type="button" onClick={(e) => { e.stopPropagation(); setFile(null); }} className="ml-2 text-gray-400 hover:text-red-500">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div>
                <Upload className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Drag & drop a file here, or click to browse</p>
                <p className="text-xs text-gray-500 mt-1">PDF, DOCX, XLSX, PNG, JPG supported</p>
              </div>
            )}
          </div>
        </Card>

        {/* Metadata */}
        <Card>
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Document Metadata</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Input label="Title *" value={form.title} onChange={(e) => set('title', e.target.value)} required placeholder="Document title" />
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
            <Input label="Category" value={form.category} onChange={(e) => set('category', e.target.value)} placeholder="e.g. HR, Legal" />
            <Input label="Department" value={form.department} onChange={(e) => set('department', e.target.value)} placeholder="e.g. Engineering" />
            <Input label="Effective Date" type="date" value={form.effectiveDate} onChange={(e) => set('effectiveDate', e.target.value)} />
            <Input label="Expiry Date" type="date" value={form.expiryDate} onChange={(e) => set('expiryDate', e.target.value)} />
            <Input label="Review Date" type="date" value={form.reviewDate} onChange={(e) => set('reviewDate', e.target.value)} />
            <Input label="Tags" value={form.tags} onChange={(e) => set('tags', e.target.value)} placeholder="comma, separated, tags" />
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
              <textarea
                className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                rows={3}
                value={form.description}
                onChange={(e) => set('description', e.target.value)}
                placeholder="Brief description of this document..."
              />
            </div>
            <div className="sm:col-span-2">
              <Input label="Change Log" value={form.changeLog} onChange={(e) => set('changeLog', e.target.value)} placeholder="Initial version notes..." />
            </div>
          </div>
        </Card>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => navigate('/documents')}>Cancel</Button>
          <Button type="submit" loading={saving}>Create Document</Button>
        </div>
      </form>
    </div>
  );
};

import React, { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FileText, Download, Copy, Archive, Trash2, Eye } from 'lucide-react';
import { Button, Badge, DataTable, SearchBar } from '../../components/ui';
import type { Column } from '../../components/ui';
import { documentsApi } from '../../api';
import type { Document, DocumentType, DocumentStatus } from '../../types';

const STATUS_VARIANTS: Record<string, 'default' | 'info' | 'warning' | 'success' | 'error'> = {
  draft: 'default',
  under_review: 'info',
  pending_approval: 'warning',
  approved: 'success',
  published: 'success',
  archived: 'default',
  rejected: 'error',
};

const DOC_TYPES: DocumentType[] = ['policy','sop','standard','guideline','form','template','agreement','contract','evidence','report','manual','custom'];
const DOC_STATUSES: DocumentStatus[] = ['draft','under_review','pending_approval','approved','published','archived','rejected'];
const LIMIT = 20;

export const DocumentListPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [docs, setDocs] = useState<Document[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const q = searchParams.get('q') || '';
  const documentType = searchParams.get('documentType') || '';
  const documentStatus = searchParams.get('documentStatus') || '';

  const load = useCallback(() => {
    setLoading(true);
    documentsApi.getAll({ q, documentType: documentType || undefined, documentStatus: documentStatus || undefined, page, limit: LIMIT })
      .then((r) => { setDocs(r.data.data); setTotal(r.data.total); })
      .finally(() => setLoading(false));
  }, [q, documentType, documentStatus, page]);

  useEffect(() => { load(); }, [load]);

  const handleArchive = async (id: string) => { await documentsApi.archive(id); load(); };
  const handleCopy = async (id: string) => { await documentsApi.copy(id); load(); };
  const handleDelete = async (id: string) => {
    if (!confirm('Delete this document?')) return;
    await documentsApi.delete(id);
    load();
  };

  const columns: Column<Document>[] = [
    {
      key: 'documentNumber',
      header: 'Number',
      render: (d) => <span className="font-mono text-xs text-gray-500">{d.documentNumber}</span>,
    },
    {
      key: 'title',
      header: 'Title',
      render: (d) => (
        <Link to={`/documents/${d.id}`} className="font-medium text-gray-900 dark:text-white hover:text-primary-600 flex items-center gap-2">
          <FileText className="w-4 h-4 text-gray-400 shrink-0" />
          <span className="truncate max-w-xs">{d.title}</span>
        </Link>
      ),
    },
    {
      key: 'documentType',
      header: 'Type',
      render: (d) => <Badge variant="default">{d.documentType}</Badge>,
    },
    {
      key: 'category',
      header: 'Category',
      render: (d) => <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{d.category || 'Uncategorized'}</span>,
    },
    {
      key: 'department',
      header: 'Department',
      render: (d) => <span className="text-sm text-gray-600 dark:text-gray-400">{d.department || '—'}</span>,
    },
    {
      key: 'documentStatus',
      header: 'Status',
      render: (d) => (
        <Badge variant={STATUS_VARIANTS[d.documentStatus] ?? 'default'}>
          {d.documentStatus.replace('_', ' ')}
        </Badge>
      ),
    },
    {
      key: 'updatedAt',
      header: 'Updated',
      render: (d) => <span className="text-xs text-gray-500">{new Date(d.updatedAt).toLocaleDateString()}</span>,
    },
    {
      key: 'id',
      header: '',
      render: (d) => (
        <div className="flex items-center gap-1">
          <Link to={`/documents/${d.id}`} title="View">
            <Button variant="ghost" size="sm" icon={<Eye className="w-3.5 h-3.5" />} />
          </Link>
          <Link to={`/documents/${d.id}/edit`} title="Edit">
            <Button variant="ghost" size="sm" icon={<FileText className="w-3.5 h-3.5" />} />
          </Link>
          <Button variant="ghost" size="sm" icon={<Download className="w-3.5 h-3.5" />} onClick={() => documentsApi.trackDownload(d.id)} title="Download" />
          <Button variant="ghost" size="sm" icon={<Copy className="w-3.5 h-3.5" />} onClick={() => handleCopy(d.id)} title="Copy" />
          <Button variant="ghost" size="sm" icon={<Archive className="w-3.5 h-3.5" />} onClick={() => handleArchive(d.id)} title="Archive" />
          <Button variant="ghost" size="sm" icon={<Trash2 className="w-3.5 h-3.5 text-red-400" />} onClick={() => handleDelete(d.id)} title="Delete" />
        </div>
      ),
    },
  ];

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Documents</h1>
        <div className="flex gap-2">
          <Link to="/documents/folders"><Button variant="outline" size="sm">Folders</Button></Link>
          <Link to="/documents/upload"><Button size="sm">+ Upload</Button></Link>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <SearchBar
          value={q}
          onChange={(v) => setSearchParams((p) => { p.set('q', v); return p; })}
          placeholder="Search documents..."
          className="w-64"
        />
        <select
          value={documentType}
          onChange={(e) => setSearchParams((p) => { p.set('documentType', e.target.value); return p; })}
          className="w-40 rounded-md border border-gray-300 dark:border-gray-700 px-3 py-2 text-sm bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="">All Types</option>
          {DOC_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <select
          value={documentStatus}
          onChange={(e) => setSearchParams((p) => { p.set('documentStatus', e.target.value); return p; })}
          className="w-44 rounded-md border border-gray-300 dark:border-gray-700 px-3 py-2 text-sm bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="">All Statuses</option>
          {DOC_STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
      </div>

      <DataTable
        columns={columns}
        data={docs}
        loading={loading}
        emptyMessage="No documents found."
        rowKey="id"
        total={total}
        page={page}
        limit={LIMIT}
        totalPages={Math.ceil(total / LIMIT)}
        onPageChange={setPage}
      />
    </div>
  );
};

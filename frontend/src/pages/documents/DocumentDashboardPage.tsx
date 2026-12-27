import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Clock, CheckCircle, AlertTriangle, Eye } from 'lucide-react';
import { Card, StatCard, Badge } from '../../components/ui';
import { documentsApi } from '../../api';
import type { DocumentDashboard, Document } from '../../types';

const STATUS_VARIANTS: Record<string, 'default' | 'info' | 'warning' | 'success' | 'error'> = {
  draft: 'default',
  under_review: 'info',
  pending_approval: 'warning',
  approved: 'success',
  published: 'success',
  archived: 'default',
  rejected: 'error',
};

const DocRow: React.FC<{ doc: Document }> = ({ doc }) => (
  <Link
    to={`/documents/${doc.id}`}
    className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group"
  >
    <div className="flex items-center gap-3 min-w-0">
      <FileText className="w-4 h-4 text-gray-400 shrink-0" />
      <div className="min-w-0">
        <p className="text-sm font-medium text-gray-900 dark:text-white truncate group-hover:text-primary-600">{doc.title}</p>
        <p className="text-xs text-gray-500">{doc.documentNumber} · {doc.documentType}</p>
      </div>
    </div>
    <Badge variant={STATUS_VARIANTS[doc.documentStatus] ?? 'default'}>
      {doc.documentStatus.replace('_', ' ')}
    </Badge>
  </Link>
);

export const DocumentDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DocumentDashboard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    documentsApi.getDashboard()
      .then((r) => setStats(r.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-6 text-gray-500">Loading...</div>;
  if (!stats) return null;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Document Management</h1>
        <Link
          to="/documents/upload"
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-md transition-colors"
        >
          + Upload Document
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Documents" value={stats.total} icon={<FileText className="w-5 h-5" />} />
        <StatCard title="Pending Approval" value={stats.pendingApproval} icon={<CheckCircle className="w-5 h-5" />} />
        <StatCard title="Expiring Soon" value={stats.expiringSoon.length} icon={<AlertTriangle className="w-5 h-5" />} />
        <StatCard title="Recently Viewed" value={stats.recentlyViewed.length} icon={<Eye className="w-5 h-5" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recently Updated */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary-500" /> Recently Updated
            </h2>
            <Link to="/documents/list" className="text-xs text-primary-600 hover:underline">View all</Link>
          </div>
          {stats.recentlyUpdated.length === 0
            ? <p className="text-sm text-gray-500">No documents yet.</p>
            : stats.recentlyUpdated.map((d) => <DocRow key={d.id} doc={d} />)}
        </Card>

        {/* Pending Approval */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-yellow-500" /> Pending Approval
            </h2>
            <Link to="/documents/list?documentStatus=pending_approval" className="text-xs text-primary-600 hover:underline">View all</Link>
          </div>
          {stats.pendingApproval === 0
            ? <p className="text-sm text-gray-500">No documents pending approval.</p>
            : stats.recentlyUpdated
                .filter((d) => d.documentStatus === 'pending_approval')
                .map((d) => <DocRow key={d.id} doc={d} />)}
        </Card>

        {/* Expiring Soon */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-500" /> Expiring Soon
            </h2>
          </div>
          {stats.expiringSoon.length === 0
            ? <p className="text-sm text-gray-500">No documents expiring soon.</p>
            : stats.expiringSoon.map((d) => (
                <div key={d.id} className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
                  <Link to={`/documents/${d.id}`} className="text-sm font-medium text-gray-900 dark:text-white hover:text-primary-600 truncate">{d.title}</Link>
                  <span className="text-xs text-red-500 shrink-0 ml-2">{d.expiryDate ? new Date(d.expiryDate).toLocaleDateString() : ''}</span>
                </div>
              ))}
        </Card>
      </div>
    </div>
  );
};

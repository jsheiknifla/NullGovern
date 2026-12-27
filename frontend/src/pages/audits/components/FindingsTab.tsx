import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, CheckCircle, FileText } from 'lucide-react';
import { Button, Badge, DataTable } from '../../../components/ui';
import type { Column } from '../../../components/ui';
import { auditsApi, teamMembersApi, documentsApi } from '../../../api';
import { toast } from '../../../store/notificationStore';
import { FindingModal } from './FindingModal';
import { useAuthStore } from '../../../store/authStore';
import { SeverityBadge } from '../../../components/audits/SeverityBadge';
import type { AuditFinding, FindingStatus, TeamMember, Document } from '../../../types';

interface FindingsTabProps {
  auditId: string;
}

export const FindingsTab: React.FC<FindingsTabProps> = ({ auditId }) => {
  const auth = useAuthStore();
  const [findings, setFindings] = useState<AuditFinding[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedFinding, setSelectedFinding] = useState<AuditFinding | null>(null);

  const canUpdate = auth.hasPermission('Audit.Update');
  const canDelete = auth.hasPermission('Audit.Delete');

  const fetchFindings = async () => {
    setLoading(true);
    try {
      const { data } = await auditsApi.getFindings(auditId);
      setFindings(data || []);
    } catch (err: any) {
      toast.error('Fetch Failed', err.response?.data?.message || 'Could not load findings.');
    } finally {
      setLoading(false);
    }
  };

  const fetchTeamAndDocs = async () => {
    try {
      const [membersRes, docsRes] = await Promise.all([
        teamMembersApi.getAll({ limit: 1000 }),
        documentsApi.getAll({ limit: 1000 }),
      ]);
      setTeamMembers(membersRes.data.data || []);
      setDocuments(docsRes.data.data || []);
    } catch (err) {
      console.error('Failed to load filters metadata', err);
    }
  };

  useEffect(() => {
    fetchFindings();
    fetchTeamAndDocs();
  }, [auditId]);

  const handleCreateOrUpdate = async (formData: any) => {
    try {
      if (selectedFinding) {
        // Edit finding
        await auditsApi.updateFinding(auditId, selectedFinding.id, formData);
        toast.success('Finding Updated', 'The finding was successfully modified.');
      } else {
        // Create finding
        await auditsApi.createFinding(auditId, formData);
        toast.success('Finding Created', 'The new finding was added to this audit.');
      }
      fetchFindings();
    } catch (err: any) {
      toast.error('Save Failed', err.response?.data?.message || 'An error occurred.');
    }
  };

  const handleDelete = async (findingId: string) => {
    if (!window.confirm('Are you sure you want to delete this finding?')) return;
    try {
      await auditsApi.deleteFinding(auditId, findingId);
      toast.success('Finding Deleted', 'The finding has been removed.');
      fetchFindings();
    } catch (err: any) {
      toast.error('Delete Failed', err.response?.data?.message || 'Could not delete finding.');
    }
  };

  const handleResolve = async (finding: AuditFinding) => {
    try {
      const resolution = window.prompt('Enter resolution details:', finding.resolution || '');
      if (resolution === null) return; // Cancelled
      
      const payload = {
        ...finding,
        status: 'Resolved' as FindingStatus,
        resolution,
      };
      await auditsApi.updateFinding(auditId, finding.id, payload);
      toast.success('Finding Resolved', 'Mitigation actions logged.');
      fetchFindings();
    } catch (err: any) {
      toast.error('Mitigation Log Failed', err.response?.data?.message || 'Error occurred.');
    }
  };

  const getUserName = (id?: string) => {
    if (!id) return 'Unassigned';
    const member = teamMembers.find(t => t.id === id);
    return member ? `${member.firstName} ${member.lastName}` : 'N/A';
  };



  const getStatusBadgeVariant = (status: FindingStatus) => {
    switch (status) {
      case 'Open': return 'error';
      case 'In Progress': return 'warning';
      case 'Resolved': return 'success';
      case 'Closed': return 'default';
      default: return 'info';
    }
  };

  const getDocDetails = (id: string) => {
    return documents.find(d => d.id === id);
  };

  const columns: Column<AuditFinding>[] = [
    {
      key: 'title',
      header: 'Finding Details',
      render: (row) => (
        <div className="space-y-1">
          <div className="font-semibold text-gray-900 dark:text-gray-100">{row.title}</div>
          {row.description && (
            <div className="text-xs text-gray-500 max-w-md break-words">{row.description}</div>
          )}
          {row.resolution && (
            <div className="text-xs bg-success-50 dark:bg-success-900/10 text-success-700 dark:text-success-300 p-1.5 rounded mt-1 border border-success-100 dark:border-success-900/20">
              <span className="font-semibold">Resolution:</span> {row.resolution}
            </div>
          )}
        </div>
      )
    },
    {
      key: 'severity',
      header: 'Severity',
      render: (row) => <SeverityBadge severity={row.severity} />
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge variant={getStatusBadgeVariant(row.status)}>
          {row.status}
        </Badge>
      )
    },
    {
      key: 'assignedTo',
      header: 'Assigned To',
      render: (row) => <span>{getUserName(row.assignedTo)}</span>
    },
    {
      key: 'dueDate',
      header: 'Due Date',
      render: (row) => {
        if (!row.dueDate) return <span className="text-xs text-gray-400">N/A</span>;
        const due = new Date(row.dueDate);
        const today = new Date();
        const isOverdue = due < today && row.status !== 'Resolved' && row.status !== 'Closed';
        const diffDays = Math.ceil((today.getTime() - due.getTime()) / (1000 * 3600 * 24));

        return (
          <div className="space-y-1">
            <span className="text-xs font-mono">{due.toLocaleDateString()}</span>
            {isOverdue && (
              <Badge variant="error" className="block text-[10px] py-0.5 px-1 font-bold w-fit">
                OVERDUE ({diffDays}d)
              </Badge>
            )}
          </div>
        );
      }
    },
    {
      key: 'evidence',
      header: 'Evidence Documents',
      render: (row) => {
        if (!row.evidenceDocumentIds || row.evidenceDocumentIds.length === 0) {
          return <span className="text-xs text-gray-400">None linked</span>;
        }
        return (
          <div className="flex flex-col gap-1 max-w-xs">
            {row.evidenceDocumentIds.map(docId => {
              const doc = getDocDetails(docId);
              return doc ? (
                <Link 
                  key={docId}
                  to={`/documents/${docId}`}
                  className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-300 hover:underline font-mono truncate"
                >
                  <FileText className="w-3 h-3 shrink-0" />
                  {doc.documentNumber}
                </Link>
              ) : (
                <span key={docId} className="text-xs text-gray-400 font-mono truncate">
                  Missing ID: {docId.substring(0, 8)}...
                </span>
              );
            })}
          </div>
        );
      }
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1">
          {canUpdate && row.status !== 'Resolved' && row.status !== 'Closed' && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => handleResolve(row)}
              title="Resolve Finding"
            >
              <CheckCircle className="w-4 h-4 text-success-500 hover:text-success-700" />
            </Button>
          )}
          {canUpdate && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => {
                setSelectedFinding(row);
                setIsModalOpen(true);
              }}
              title="Edit"
            >
              <Edit className="w-4 h-4 text-primary-500" />
            </Button>
          )}
          {canDelete && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => handleDelete(row.id)}
              title="Delete"
            >
              <Trash2 className="w-4 h-4 text-error-500" />
            </Button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">Remediation & Audit Findings</h3>
          <p className="text-xs text-gray-500">Document issues, set severity levels, and assign tasks to remediation owners.</p>
        </div>
        {canUpdate && (
          <Button 
            onClick={() => {
              setSelectedFinding(null);
              setIsModalOpen(true);
            }} 
            size="sm"
            className="flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            Add Finding
          </Button>
        )}
      </div>

      <DataTable
        columns={columns}
        data={findings}
        loading={loading}
        rowKey="id"
      />

      <FindingModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedFinding(null);
        }}
        onSave={handleCreateOrUpdate}
        finding={selectedFinding}
      />
    </div>
  );
};

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ClipboardCheck, Plus, Search, Edit, Trash2, Eye, User, FileSpreadsheet
} from 'lucide-react';
import { Card, Button, Input, Select, DataTable, Badge } from '../../components/ui';
import type { Column } from '../../components/ui';
import { auditsApi, teamMembersApi } from '../../api';
import { toast } from '../../store/notificationStore';
import { useAuthStore } from '../../store/authStore';
import { AuditStatusBadge } from '../../components/audits/AuditStatusBadge';
import type { Audit, AuditPriority, TeamMember } from '../../types';

export const AuditsPage: React.FC = () => {
  const navigate = useNavigate();
  const auth = useAuthStore();
  
  const [audits, setAudits] = useState<Audit[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [startDateFilter, setStartDateFilter] = useState('');
  const [endDateFilter, setEndDateFilter] = useState('');
  const [sortKey, setSortKey] = useState<string>('createdAt');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('DESC');

  const canCreate = auth.hasPermission('Audit.Create');
  const canUpdate = auth.hasPermission('Audit.Update');
  const canDelete = auth.hasPermission('Audit.Delete');
  const canExport = auth.hasPermission('Audit.Export');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Reset to page 1 whenever search or filter selection changes
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, statusFilter, priorityFilter, typeFilter, deptFilter, startDateFilter, endDateFilter]);

  // Load team members for lookup & filter
  const fetchTeamMembers = async () => {
    try {
      const { data } = await teamMembersApi.getAll({ limit: 1000 });
      setTeamMembers(data.data || []);
    } catch (err) {
      console.error('Failed to load team members', err);
    }
  };

  // Load departments
  const fetchDepartments = async () => {
    try {
      const { data } = await teamMembersApi.getDepartments();
      setDepartments(data || []);
    } catch (err) {
      console.error('Failed to load departments', err);
    }
  };

  const fetchAudits = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit,
        q: debouncedSearch || undefined,
        status: statusFilter || undefined,
        priority: priorityFilter || undefined,
        auditType: typeFilter || undefined,
        departmentId: deptFilter || undefined,
        startDate: startDateFilter || undefined,
        endDate: endDateFilter || undefined,
        sortBy: sortKey,
        sortOrder,
      };
      const { data } = await auditsApi.getAll(params);
      setAudits(data.data || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err: any) {
      toast.error('Failed to fetch audits', err.response?.data?.message || 'An error occurred.');
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch, statusFilter, priorityFilter, typeFilter, deptFilter, startDateFilter, endDateFilter, sortKey, sortOrder]);

  useEffect(() => {
    fetchTeamMembers();
    fetchDepartments();
  }, []);

  useEffect(() => {
    fetchAudits();
  }, [fetchAudits]);

  const handleExport = async () => {
    setExporting(true);
    try {
      const params = {
        q: debouncedSearch || undefined,
        status: statusFilter || undefined,
        priority: priorityFilter || undefined,
        auditType: typeFilter || undefined,
        departmentId: deptFilter || undefined,
        startDate: startDateFilter || undefined,
        endDate: endDateFilter || undefined,
      };
      const res = await auditsApi.export(params);
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `audits-export-${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Export Complete', 'Audits CSV exported successfully.');
    } catch (err: any) {
      toast.error('Export Failed', err.response?.data?.message || 'Could not export audit data.');
    } finally {
      setExporting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this audit? All child findings will be deleted.')) return;
    try {
      await auditsApi.delete(id);
      toast.success('Success', 'Audit deleted successfully.');
      fetchAudits();
    } catch (err: any) {
      toast.error('Delete Failed', err.response?.data?.message || 'Could not delete audit.');
    }
  };

  const getUserName = (id?: string) => {
    if (!id) return 'N/A';
    const member = teamMembers.find(t => t.id === id);
    return member ? `${member.firstName} ${member.lastName}` : id;
  };



  const getPriorityBadgeVariant = (priority: AuditPriority) => {
    switch (priority) {
      case 'Low': return 'info';
      case 'Medium': return 'warning';
      case 'High': return 'error';
      case 'Critical': return 'error';
      default: return 'info';
    }
  };

  const columns: Column<Audit>[] = [
    {
      key: 'auditNumber',
      header: 'Audit No',
      sortable: true,
      render: (row) => (
        <span className="font-mono font-semibold text-gray-900 dark:text-gray-100">
          {row.auditNumber}
        </span>
      )
    },
    {
      key: 'title',
      header: 'Title',
      sortable: true,
      render: (row) => (
        <div>
          <div className="font-medium text-gray-900 dark:text-gray-100">{row.title}</div>
          {row.description && (
            <div className="text-xs text-gray-500 truncate max-w-xs">{row.description}</div>
          )}
        </div>
      )
    },
    {
      key: 'departmentId',
      header: 'Department',
      sortable: true,
      render: (row) => <span>{row.departmentId || 'N/A'}</span>
    },
    {
      key: 'auditType',
      header: 'Type',
      sortable: true,
      render: (row) => <span>{row.auditType}</span>
    },
    {
      key: 'ownerId',
      header: 'Owner',
      render: (row) => (
        <span className="flex items-center gap-1">
          <User className="w-3.5 h-3.5 text-gray-400" />
          {getUserName(row.ownerId)}
        </span>
      )
    },
    {
      key: 'leadAuditorId',
      header: 'Lead Auditor',
      render: (row) => (
        <span className="flex items-center gap-1">
          <User className="w-3.5 h-3.5 text-gray-400" />
          {getUserName(row.leadAuditorId)}
        </span>
      )
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row) => <AuditStatusBadge status={row.status} />
    },
    {
      key: 'priority',
      header: 'Priority',
      sortable: true,
      render: (row) => (
        <Badge variant={getPriorityBadgeVariant(row.priority)}>
          {row.priority}
        </Badge>
      )
    },
    {
      key: 'overallScore',
      header: 'Compliance Score',
      sortable: true,
      render: (row) => {
        const score = row.overallScore != null ? Number(row.overallScore) : null;
        let variant: 'success' | 'warning' | 'error' | 'default' = 'default';
        if (score !== null) {
          if (score >= 80) variant = 'success';
          else if (score >= 60) variant = 'warning';
          else variant = 'error';
        }
        return (
          <Badge variant={variant} className="font-mono font-bold">
            {score !== null ? `${score}%` : 'N/A'}
          </Badge>
        );
      }
    },
    {
      key: 'startDate',
      header: 'Timeline',
      render: (row) => (
        <div className="text-xs text-gray-500">
          <div>Start: {row.startDate ? new Date(row.startDate).toLocaleDateString() : 'N/A'}</div>
          <div>End: {row.endDate ? new Date(row.endDate).toLocaleDateString() : 'N/A'}</div>
        </div>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigate(`/audits/${row.id}`)}
            title="View Details"
          >
            <Eye className="w-4 h-4 text-gray-500 hover:text-gray-700" />
          </Button>
          {canUpdate && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => navigate(`/audits/edit/${row.id}`)}
              title="Edit"
            >
              <Edit className="w-4 h-4 text-primary-500 hover:text-primary-700" />
            </Button>
          )}
          {canDelete && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => handleDelete(row.id)}
              title="Delete"
            >
              <Trash2 className="w-4 h-4 text-error-500 hover:text-error-700" />
            </Button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <ClipboardCheck className="w-6 h-6 text-primary-600" />
            Audit Management
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Create, manage, and monitor audits and remediation findings.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {canExport && (
            <Button 
              variant="outline" 
              className="flex items-center gap-1" 
              onClick={handleExport}
              disabled={exporting}
            >
              <FileSpreadsheet className="w-4 h-4" />
              {exporting ? 'Exporting...' : 'Export'}
            </Button>
          )}
          {canCreate && (
            <Button className="flex items-center gap-1" onClick={() => navigate('/audits/new')}>
              <Plus className="w-4 h-4" />
              Create Audit
            </Button>
          )}
        </div>
      </div>

      {/* Filter Card */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {/* Search */}
          <div className="lg:col-span-2 relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400 pointer-events-none" />
            <Input 
              placeholder="Search by title/no..." 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              className="pl-9"
            />
          </div>

          {/* Status */}
          <Select 
            value={statusFilter} 
            onChange={e => setStatusFilter(e.target.value)}
            options={[
              { value: '', label: 'All Statuses' },
              { value: 'Draft', label: 'Draft' },
              { value: 'Planned', label: 'Planned' },
              { value: 'Scheduled', label: 'Scheduled' },
              { value: 'In Progress', label: 'In Progress' },
              { value: 'On Hold', label: 'On Hold' },
              { value: 'Review', label: 'Review' },
              { value: 'Completed', label: 'Completed' },
              { value: 'Closed', label: 'Closed' },
              { value: 'Cancelled', label: 'Cancelled' },
            ]}
          />

          {/* Priority */}
          <Select 
            value={priorityFilter} 
            onChange={e => setPriorityFilter(e.target.value)}
            options={[
              { value: '', label: 'All Priorities' },
              { value: 'Low', label: 'Low' },
              { value: 'Medium', label: 'Medium' },
              { value: 'High', label: 'High' },
              { value: 'Critical', label: 'Critical' },
            ]}
          />

          {/* Type */}
          <Select 
            value={typeFilter} 
            onChange={e => setTypeFilter(e.target.value)}
            options={[
              { value: '', label: 'All Types' },
              { value: 'Internal', label: 'Internal' },
              { value: 'External', label: 'External' },
              { value: 'Compliance', label: 'Compliance' },
              { value: 'Security', label: 'Security' },
              { value: 'ISO', label: 'ISO' },
              { value: 'Vendor', label: 'Vendor' },
              { value: 'Financial', label: 'Financial' },
              { value: 'Operational', label: 'Operational' },
            ]}
          />

          {/* Department */}
          <Select 
            value={deptFilter} 
            onChange={e => setDeptFilter(e.target.value)}
            options={[
              { value: '', label: 'All Departments' },
              ...departments.map(d => ({ value: d, label: d }))
            ]}
          />

          {/* Date range filters */}
          <div className="flex gap-1.5 lg:col-span-2">
            <Input 
              type="date" 
              value={startDateFilter} 
              onChange={e => setStartDateFilter(e.target.value)} 
              placeholder="Start"
              className="text-xs"
            />
            <Input 
              type="date" 
              value={endDateFilter} 
              onChange={e => setEndDateFilter(e.target.value)} 
              placeholder="End"
              className="text-xs"
            />
          </div>
        </div>
      </Card>

      {/* Main Table */}
      <DataTable 
        columns={columns} 
        data={audits}
        total={total}
        page={page}
        limit={limit}
        totalPages={totalPages}
        loading={loading}
        rowKey="id"
        onPageChange={setPage}
        onSort={(key, order) => {
          setSortKey(key);
          setSortOrder(order);
        }}
      />
    </div>
  );
};

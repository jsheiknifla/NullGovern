import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  AlertTriangle, Plus, Search, Edit, Trash2, Eye, User
} from 'lucide-react';
import { Card, Button, Input, Select, DataTable, Badge } from '../../components/ui';
import type { Column } from '../../components/ui';
import { getRisks, deleteRisk, getCategories } from '../../services/risks';
import { teamMembersApi } from '../../api';
import { toast } from '../../store/notificationStore';
import { useAuthStore } from '../../store/authStore';
import type { Risk, TeamMember } from '../../types';

export const RisksPage: React.FC = () => {
  const navigate = useNavigate();
  const auth = useAuthStore();
  
  const [risks, setRisks] = useState<Risk[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sortKey, setSortKey] = useState<string>('createdAt');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('DESC');

  const canCreate = auth.hasPermission('Risk.Create');
  const canUpdate = auth.hasPermission('Risk.Update');
  const canDelete = auth.hasPermission('Risk.Delete');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Reset to page 1 whenever filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, statusFilter, categoryFilter]);

  // Load categories & team members for lookup
  const loadMetadata = async () => {
    try {
      const [catRes, membersRes] = await Promise.all([
        getCategories(),
        teamMembersApi.getAll({ limit: 1000 }),
      ]);
      setCategories(catRes.data || []);
      setTeamMembers(membersRes.data.data || []);
    } catch (err) {
      console.error('Failed to load lookup metadata', err);
    }
  };

  const fetchRisks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit,
        q: debouncedSearch || undefined,
        status: statusFilter || undefined,
        category_id: categoryFilter || undefined,
        sortBy: sortKey,
        sortOrder,
      };
      const { data } = await getRisks(params);
      setRisks(data.data || []);
      setTotal(data.meta?.total || 0);
      setTotalPages(data.meta?.totalPages || 1);
    } catch (err: any) {
      toast.error('Failed to fetch risks', err.response?.data?.message || 'An error occurred.');
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch, statusFilter, categoryFilter, sortKey, sortOrder]);

  useEffect(() => {
    loadMetadata();
  }, []);

  useEffect(() => {
    fetchRisks();
  }, [fetchRisks]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this risk?')) return;
    try {
      await deleteRisk(id);
      toast.success('Success', 'Risk deleted successfully.');
      fetchRisks();
    } catch (err: any) {
      toast.error('Delete Failed', err.response?.data?.message || 'Could not delete risk.');
    }
  };

  const getUserName = (id?: string) => {
    if (!id) return 'N/A';
    const member = teamMembers.find(t => t.id === id);
    return member ? `${member.firstName} ${member.lastName}` : id;
  };

  const getRiskScoreBadge = (likelihood?: number, impact?: number) => {
    if (!likelihood || !impact) return <Badge variant="default">N/A</Badge>;
    const score = likelihood * impact;
    let label = 'Low';
    let variant: 'success' | 'warning' | 'error' | 'purple' = 'success';
    if (score > 14) {
      label = 'Critical';
      variant = 'purple';
    } else if (score > 9) {
      label = 'High';
      variant = 'error';
    } else if (score > 4) {
      label = 'Medium';
      variant = 'warning';
    }
    return (
      <Badge variant={variant} className="font-mono font-semibold">
        {label} ({score})
      </Badge>
    );
  };

  const getStatusBadge = (status: string) => {
    const variantMap: Record<string, 'default' | 'info' | 'warning' | 'purple' | 'success' | 'error'> = {
      Draft: 'default',
      Identified: 'info',
      'Under Assessment': 'warning',
      'Treatment Planned': 'purple',
      'Mitigation In Progress': 'purple',
      'Residual Risk Review': 'purple',
      Accepted: 'success',
      Rejected: 'error',
      Closed: 'success',
    };
    return <Badge variant={variantMap[status] ?? 'default'}>{status}</Badge>;
  };

  const columns: Column<Risk>[] = [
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
      key: 'category',
      header: 'Category',
      render: (row) => <span>{row.category?.name || 'Uncategorized'}</span>
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row) => getStatusBadge(row.status)
    },
    {
      key: 'score',
      header: 'Risk Score',
      render: (row) => getRiskScoreBadge(row.likelihood_score, row.impact_score)
    },
    {
      key: 'createdBy',
      header: 'Owner',
      render: (row) => (
        <span className="flex items-center gap-1">
          <User className="w-3.5 h-3.5 text-gray-400" />
          {getUserName(row.createdBy)}
        </span>
      )
    },
    {
      key: 'createdAt',
      header: 'Created Date',
      sortable: true,
      render: (row) => <span>{new Date(row.createdAt).toLocaleDateString()}</span>
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigate(`/risks/${row.id}`)}
            title="View Details"
          >
            <Eye className="w-4 h-4 text-gray-500 hover:text-gray-700" />
          </Button>
          {canUpdate && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => navigate(`/risks/${row.id}/edit`)}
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
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-primary-600" />
            Risk Management
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Identify, assess, monitor, and treat enterprise risks.
          </p>
        </div>
        <div>
          {canCreate && (
            <Button className="flex items-center gap-1" onClick={() => navigate('/risks/new')}>
              <Plus className="w-4 h-4" />
              Create Risk
            </Button>
          )}
        </div>
      </div>

      {/* Filter Card */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400 pointer-events-none" />
            <Input 
              placeholder="Search risks..." 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              className="pl-9"
            />
          </div>

          {/* Status Filter */}
          <Select 
            value={statusFilter} 
            onChange={e => setStatusFilter(e.target.value)}
            options={[
              { value: '', label: 'All Statuses' },
              { value: 'Draft', label: 'Draft' },
              { value: 'Identified', label: 'Identified' },
              { value: 'Under Assessment', label: 'Under Assessment' },
              { value: 'Treatment Planned', label: 'Treatment Planned' },
              { value: 'Mitigation In Progress', label: 'Mitigation In Progress' },
              { value: 'Residual Risk Review', label: 'Residual Risk Review' },
              { value: 'Accepted', label: 'Accepted' },
              { value: 'Rejected', label: 'Rejected' },
              { value: 'Closed', label: 'Closed' },
            ]}
          />

          {/* Category Filter */}
          <Select 
            value={categoryFilter} 
            onChange={e => setCategoryFilter(e.target.value)}
            options={[
              { value: '', label: 'All Categories' },
              ...categories.map(c => ({ value: c.id, label: c.name }))
            ]}
          />
        </div>
      </Card>

      {/* DataTable */}
      <DataTable 
        columns={columns} 
        data={risks}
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

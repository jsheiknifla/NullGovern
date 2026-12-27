import { useEffect, useState } from 'react';
import { usersApi } from '../../api';
import { DataTable, SearchBar, Badge, Button } from '../../components/ui';
import type { Column } from '../../components/ui';
import type { User } from '../../types';
import { UserPlus } from 'lucide-react';

export const UsersPage = () => {
  const [data, setData] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await usersApi.getAll({ page, limit: 20, search });
      setData(res.data.data);
      setTotal(res.data.meta.total);
    } catch {
      // handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, [page, search]);

  const columns: Column<User>[] = [
    {
      key: 'firstName',
      header: 'Name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center text-primary-700 dark:text-primary-300 text-sm font-semibold">
            {row.firstName[0]}{row.lastName[0]}
          </div>
          <div>
            <p className="font-medium text-gray-900 dark:text-white">{row.firstName} {row.lastName}</p>
            <p className="text-xs text-gray-500">{row.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'jobTitle', header: 'Job Title', render: (row) => <span>{row.jobTitle || '—'}</span> },
    { key: 'department', header: 'Department', render: (row) => <span>{row.department || '—'}</span> },
    {
      key: 'emailVerified',
      header: 'Email',
      render: (row) => (
        <Badge variant={row.emailVerified ? 'success' : 'warning'}>
          {row.emailVerified ? 'Verified' : 'Pending'}
        </Badge>
      ),
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.isActive ? 'success' : 'error'}>
          {row.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'createdAt',
      header: 'Joined',
      sortable: true,
      render: (row) => <span>{new Date(row.createdAt).toLocaleDateString()}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Users</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage organization members</p>
        </div>
        <Button icon={<UserPlus className="w-4 h-4" />}>Invite User</Button>
      </div>
      <div className="flex gap-4">
        <SearchBar
          value={search}
          onChange={(v) => { setSearch(v); setPage(1); }}
          placeholder="Search users..."
          className="w-72"
        />
      </div>
      <DataTable
        columns={columns}
        data={data}
        total={total}
        page={page}
        limit={20}
        totalPages={Math.ceil(total / 20)}
        onPageChange={setPage}
        loading={loading}
        rowKey="id"
        emptyMessage="No users found."
      />
    </div>
  );
};

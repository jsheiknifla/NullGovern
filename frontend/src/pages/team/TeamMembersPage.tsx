import React, { useState, useEffect, useCallback } from 'react';
import { 
  Users, Plus, Search, Edit2, Trash2, 
  UserX, Mail, Phone, Briefcase, Calendar, Camera 
} from 'lucide-react';
import { Card, Button, Input, Select, DataTable, Modal, Badge } from '../../components/ui';
import type { Column } from '../../components/ui';
import { teamMembersApi } from '../../api';
import { toast } from '../../store/notificationStore';
import { useAuthStore } from '../../store/authStore';
import type { TeamMember, EmploymentStatus } from '../../types';

export const TeamMembersPage: React.FC = () => {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [departments, setDepartments] = useState<string[]>([]);

  // Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    department: '',
    position: '',
    employmentStatus: 'active' as EmploymentStatus,
    joiningDate: '',
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const auth = useAuthStore();
  const canEdit = auth.hasPermission('team-members:edit');
  const canDelete = auth.hasPermission('team-members:delete');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchDepartments = async () => {
    try {
      const { data } = await teamMembersApi.getDepartments();
      setDepartments(data);
    } catch (error) {
      console.error('Failed to fetch departments', error);
    }
  };

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit,
        q: debouncedSearch || undefined,
        employmentStatus: statusFilter || undefined,
        department: departmentFilter || undefined,
      };
      const { data } = await teamMembersApi.getAll(params);
      setMembers(data.data);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch (error: any) {
      toast.error('Failed to fetch team members', error.response?.data?.message || 'Error occurred');
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch, statusFilter, departmentFilter]);

  useEffect(() => {
    fetchDepartments();
  }, []);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const handleOpenForm = (member?: TeamMember) => {
    if (member) {
      setSelectedMember(member);
      setFormData({
        firstName: member.firstName,
        lastName: member.lastName,
        email: member.email,
        phone: member.phone || '',
        department: member.department,
        position: member.position,
        employmentStatus: member.employmentStatus,
        joiningDate: member.joiningDate ? new Date(member.joiningDate).toISOString().split('T')[0] : '',
      });
    } else {
      setSelectedMember(null);
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        department: '',
        position: '',
        employmentStatus: 'active',
        joiningDate: '',
      });
    }
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);
    try {
      if (selectedMember) {
        await teamMembersApi.update(selectedMember.id, formData);
        toast.success('Success', 'Team member updated successfully');
      } else {
        await teamMembersApi.create(formData);
        toast.success('Success', 'Team member created successfully');
      }
      setIsFormOpen(false);
      fetchMembers();
      fetchDepartments();
    } catch (error: any) {
      toast.error('Error', error.response?.data?.message || 'Failed to save team member');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedMember) return;
    try {
      await teamMembersApi.delete(selectedMember.id);
      toast.success('Success', 'Team member removed successfully');
      setIsDeleteOpen(false);
      fetchMembers();
    } catch (error: any) {
      toast.error('Error', error.response?.data?.message || 'Failed to remove team member');
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files.length || !selectedMember) return;
    const file = e.target.files[0];
    setUploadingPhoto(true);
    try {
      const { data } = await teamMembersApi.uploadProfilePhoto(selectedMember.id, file);
      setSelectedMember(data);
      toast.success('Success', 'Profile photo updated successfully');
      fetchMembers();
    } catch (error: any) {
      toast.error('Error', error.response?.data?.message || 'Failed to upload photo');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const columns: Column<TeamMember>[] = [
    {
      key: 'name',
      header: 'Name',
      render: (row) => (
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => { setSelectedMember(row); setIsProfileOpen(true); }}>
          {row.profilePhotoUrl ? (
            <img src={row.profilePhotoUrl} alt={`${row.firstName} ${row.lastName}`} className="w-10 h-10 rounded-full object-cover border border-gray-200 dark:border-gray-700" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-700 dark:text-primary-400 font-bold">
              {row.firstName[0]}{row.lastName[0]}
            </div>
          )}
          <div>
            <p className="font-semibold text-gray-900 dark:text-white hover:text-primary-600 transition-colors">
              {row.firstName} {row.lastName}
            </p>
            <p className="text-xs text-gray-500">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'employeeId',
      header: 'EMP ID',
      render: (row) => <span className="font-mono text-sm">{row.employeeId}</span>,
    },
    {
      key: 'role',
      header: 'Role & Dept',
      render: (row) => (
        <div>
          <p className="font-medium text-gray-900 dark:text-white">{row.position}</p>
          <p className="text-xs text-gray-500">{row.department}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => {
        const variants: Record<string, 'success' | 'warning' | 'error' | 'default'> = {
          active: 'success',
          on_leave: 'warning',
          suspended: 'error',
          terminated: 'default',
        };
        return (
          <div className="flex flex-col gap-1 items-start">
            <Badge variant={variants[row.employmentStatus] || 'default'}>
              {row.employmentStatus.replace('_', ' ').toUpperCase()}
            </Badge>
            {!row.isActive && <Badge variant="error">Deleted</Badge>}
          </div>
        );
      },
    },
    {
      key: 'actions',
      header: '',
      width: 'w-24',
      render: (row) => (
        <div className="flex items-center justify-end gap-2">
          {canEdit && (
            <button
              onClick={(e) => { e.stopPropagation(); handleOpenForm(row); }}
              className="p-1.5 rounded-md text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors"
              title="Edit Member"
            >
              <Edit2 className="w-4 h-4" />
            </button>
          )}
          {canDelete && row.isActive && (
            <button
              onClick={(e) => { e.stopPropagation(); setSelectedMember(row); setIsDeleteOpen(true); }}
              className="p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              title="Remove Member"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-primary-500" />
            Team Management
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Manage your organization's team members, roles, and profiles.
          </p>
        </div>
        {canEdit && (
          <Button onClick={() => handleOpenForm()} icon={<Plus className="w-4 h-4" />}>
            Add Member
          </Button>
        )}
      </div>

      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-end">
          <div className="flex-1 flex flex-col sm:flex-row gap-4 w-full">
            <div className="flex-1 min-w-[200px]">
              <Input
                placeholder="Search by name, email, or role..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search className="w-4 h-4" />}
              />
            </div>
            <div className="w-full sm:w-48">
              <Select
                options={[
                  { value: '', label: 'All Departments' },
                  ...departments.map(d => ({ value: d, label: d }))
                ]}
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
              />
            </div>
            <div className="w-full sm:w-48">
              <Select
                options={[
                  { value: '', label: 'All Statuses' },
                  { value: 'active', label: 'Active' },
                  { value: 'on_leave', label: 'On Leave' },
                  { value: 'suspended', label: 'Suspended' },
                  { value: 'terminated', label: 'Terminated' },
                ]}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Select
              options={[
                { value: '10', label: '10 per page' },
                { value: '25', label: '25 per page' },
                { value: '50', label: '50 per page' },
              ]}
              value={limit.toString()}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
            />
          </div>
        </div>
      </Card>

      <DataTable
        columns={columns}
        data={members}
        loading={loading}
        total={total}
        page={page}
        limit={limit}
        totalPages={totalPages}
        onPageChange={setPage}
        rowKey="id"
        emptyMessage="No team members found matching your criteria."
      />

      {/* Form Modal */}
      <Modal
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={selectedMember ? 'Edit Team Member' : 'Add Team Member'}
        size="lg"
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="First Name"
              required
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
            />
            <Input
              label="Last Name"
              required
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
            />
            <Input
              label="Email Address"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            <Input
              label="Phone Number"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
            <Input
              label="Department"
              required
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              list="departments-list"
            />
            <datalist id="departments-list">
              {departments.map(d => <option key={d} value={d} />)}
            </datalist>
            <Input
              label="Job Position"
              required
              value={formData.position}
              onChange={(e) => setFormData({ ...formData, position: e.target.value })}
            />
            <Select
              label="Employment Status"
              required
              value={formData.employmentStatus}
              onChange={(e) => setFormData({ ...formData, employmentStatus: e.target.value as EmploymentStatus })}
              options={[
                { value: 'active', label: 'Active' },
                { value: 'on_leave', label: 'On Leave' },
                { value: 'suspended', label: 'Suspended' },
                { value: 'terminated', label: 'Terminated' },
              ]}
            />
            <Input
              label="Joining Date"
              type="date"
              value={formData.joiningDate}
              onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-800 mt-6">
            <Button type="button" variant="secondary" onClick={() => setIsFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={formSubmitting}>
              {selectedMember ? 'Save Changes' : 'Add Member'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Profile Modal */}
      <Modal
        open={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        title="Team Member Profile"
        size="md"
      >
        {selectedMember && (
          <div className="space-y-6">
            <div className="flex flex-col items-center justify-center p-6 bg-gray-50 dark:bg-gray-800/50 rounded-xl relative">
              <div className="relative group">
                {selectedMember.profilePhotoUrl ? (
                  <img src={selectedMember.profilePhotoUrl} alt="Profile" className="w-24 h-24 rounded-full object-cover border-4 border-white dark:border-gray-900 shadow-sm" />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-primary-100 dark:bg-primary-900/40 border-4 border-white dark:border-gray-900 shadow-sm flex items-center justify-center text-3xl font-bold text-primary-700 dark:text-primary-400">
                    {selectedMember.firstName[0]}{selectedMember.lastName[0]}
                  </div>
                )}
                
                {canEdit && (
                  <label className="absolute bottom-0 right-0 p-1.5 bg-white dark:bg-gray-800 rounded-full shadow-md border border-gray-200 dark:border-gray-700 cursor-pointer text-gray-500 hover:text-primary-600 transition-colors">
                    {uploadingPhoto ? (
                      <div className="w-4 h-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Camera className="w-4 h-4" />
                    )}
                    <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} disabled={uploadingPhoto} />
                  </label>
                )}
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mt-4">
                {selectedMember.firstName} {selectedMember.lastName}
              </h3>
              <p className="text-primary-600 dark:text-primary-400 font-medium">{selectedMember.position}</p>
              <div className="mt-2">
                 <Badge variant={selectedMember.employmentStatus === 'active' ? 'success' : 'warning'}>
                   {selectedMember.employmentStatus.toUpperCase()}
                 </Badge>
              </div>
            </div>

            <div className="space-y-4 px-2">
              <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Email Address</p>
                  <p className="font-medium truncate">{selectedMember.email}</p>
                </div>
              </div>
              
              {selectedMember.phone && (
                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                  <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Phone</p>
                    <p className="font-medium">{selectedMember.phone}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center shrink-0">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Department</p>
                  <p className="font-medium">{selectedMember.department}</p>
                </div>
              </div>

              {selectedMember.joiningDate && (
                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                  <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Joining Date</p>
                    <p className="font-medium">{new Date(selectedMember.joiningDate).toLocaleDateString()}</p>
                  </div>
                </div>
              )}
            </div>

            {canEdit && (
              <div className="pt-4 flex justify-end">
                <Button 
                  variant="outline" 
                  icon={<Edit2 className="w-4 h-4" />}
                  onClick={() => { setIsProfileOpen(false); handleOpenForm(selectedMember); }}
                >
                  Edit Information
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Remove Team Member"
        size="sm"
      >
        <div className="py-4">
          <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center text-red-600 mb-4 mx-auto">
            <UserX className="w-6 h-6" />
          </div>
          <h3 className="text-center text-lg font-bold text-gray-900 dark:text-white mb-2">Are you sure?</h3>
          <p className="text-center text-gray-500 dark:text-gray-400 text-sm">
            This will mark {selectedMember?.firstName} {selectedMember?.lastName} as inactive. This action can be reversed by an administrator.
          </p>
        </div>
        <div className="flex gap-3 justify-end mt-6">
          <Button variant="secondary" onClick={() => setIsDeleteOpen(false)}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete}>Remove Member</Button>
        </div>
      </Modal>
    </div>
  );
};

import React, { useState, useEffect, useCallback } from 'react';
import { 
  Users, Plus, Search, Edit2, Trash2, 
  GraduationCap, Briefcase, Calendar 
} from 'lucide-react';
import { Card, Button, Input, Select, DataTable, Modal, Badge } from '../../components/ui';
import type { Column } from '../../components/ui';
import { internsApi } from '../../api';
import type { Intern, InternshipStatus, CertificateStatus } from '../../types';

const STATUS_COLORS: Record<InternshipStatus, 'success' | 'warning' | 'error' | 'default'> = {
  active: 'success',
  completed: 'default',
  on_hold: 'warning',
  terminated: 'error',
};

const CERT_COLORS: Record<CertificateStatus, 'default' | 'info' | 'success'> = {
  pending: 'default',
  generated: 'info',
  issued: 'success',
};

export const InternsPage: React.FC = () => {
  const [interns, setInterns] = useState<Intern[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [departmentFilter] = useState<string>('all');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIntern, setEditingIntern] = useState<Intern | null>(null);
  
  const [viewIntern, setViewIntern] = useState<Intern | null>(null);
  
  // Form State
  const [formData, setFormData] = useState({
    internName: '',
    email: '',
    phone: '',
    college: '',
    department: '',
    mentor: '',
    internshipRole: '',
    startDate: '',
    endDate: '',
    duration: '',
    attendancePercentage: 0,
    progressPercentage: 0,
    certificateStatus: 'pending' as CertificateStatus,
    internshipStatus: 'active' as InternshipStatus,
    remarks: '',
  });

  const loadInterns = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await internsApi.getAll();
      setInterns(data);
    } catch (error) {
      console.error('Failed to load interns', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInterns();
  }, [loadInterns]);

  const handleOpenModal = (intern?: Intern) => {
    if (intern) {
      setEditingIntern(intern);
      setFormData({
        internName: intern.internName || '',
        email: intern.email || '',
        phone: intern.phone || '',
        college: intern.college || '',
        department: intern.department || '',
        mentor: intern.mentor || '',
        internshipRole: intern.internshipRole || '',
        startDate: intern.startDate || '',
        endDate: intern.endDate || '',
        duration: intern.duration || '',
        attendancePercentage: intern.attendancePercentage || 0,
        progressPercentage: intern.progressPercentage || 0,
        certificateStatus: intern.certificateStatus || 'pending',
        internshipStatus: intern.internshipStatus || 'active',
        remarks: intern.remarks || '',
      });
    } else {
      setEditingIntern(null);
      setFormData({
        internName: '', email: '', phone: '', college: '', department: '',
        mentor: '', internshipRole: '', startDate: '', endDate: '', duration: '',
        attendancePercentage: 0, progressPercentage: 0,
        certificateStatus: 'pending', internshipStatus: 'active', remarks: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingIntern(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingIntern) {
        await internsApi.update(editingIntern.id, formData);
      } else {
        await internsApi.create(formData);
      }
      handleCloseModal();
      loadInterns();
    } catch (error) {
      console.error('Failed to save intern', error);
      alert('Failed to save intern. Check console for details.');
    }
  };

  const handleDelete = async (intern: Intern) => {
    if (window.confirm(`Are you sure you want to terminate/delete ${intern.internName}?`)) {
      try {
        await internsApi.delete(intern.id);
        loadInterns();
      } catch (error) {
        console.error('Failed to delete', error);
      }
    }
  };

  const filteredInterns = interns.filter(i => {
    if (statusFilter !== 'all' && i.internshipStatus !== statusFilter) return false;
    if (departmentFilter !== 'all' && i.department !== departmentFilter) return false;
    if (q) {
      const lowerQ = q.toLowerCase();
      return (
        i.internName.toLowerCase().includes(lowerQ) ||
        i.email.toLowerCase().includes(lowerQ) ||
        i.department.toLowerCase().includes(lowerQ) ||
        (i.mentor || '').toLowerCase().includes(lowerQ)
      );
    }
    return true;
  });

  const columns: Column<Intern>[] = [
    {
      key: 'internName',
      header: 'Intern Name',
      render: (i) => (
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setViewIntern(i)}>
          <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center text-primary-600 font-medium">
            {i.internName.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="font-medium text-gray-900 dark:text-white hover:text-primary-600 transition-colors">
              {i.internName}
            </div>
            <div className="text-xs text-gray-500">{i.email}</div>
          </div>
        </div>
      )
    },
    {
      key: 'department',
      header: 'Department',
      render: (i) => (
        <div>
          <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{i.department}</div>
          <div className="text-xs text-gray-500">{i.internshipRole || 'Intern'}</div>
        </div>
      )
    },
    {
      key: 'mentor',
      header: 'Mentor',
      render: (i) => <span className="text-sm text-gray-600 dark:text-gray-400">{i.mentor || '—'}</span>
    },
    {
      key: 'progressPercentage',
      header: 'Progress',
      render: (i) => (
        <div className="w-24">
          <div className="flex justify-between text-xs mb-1">
            <span>{i.progressPercentage}%</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
            <div 
              className="bg-primary-600 h-1.5 rounded-full" 
              style={{ width: `${i.progressPercentage}%` }}
            ></div>
          </div>
        </div>
      )
    },
    {
      key: 'attendancePercentage',
      header: 'Attendance',
      render: (i) => (
        <div className="flex items-center gap-1.5 text-sm">
          <div className={`w-2 h-2 rounded-full ${i.attendancePercentage >= 90 ? 'bg-green-500' : i.attendancePercentage >= 75 ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
          {i.attendancePercentage}%
        </div>
      )
    },
    {
      key: 'certificateStatus',
      header: 'Certificate',
      render: (i) => (
        <Badge variant={CERT_COLORS[i.certificateStatus]}>{i.certificateStatus}</Badge>
      )
    },
    {
      key: 'internshipStatus',
      header: 'Status',
      render: (i) => (
        <Badge variant={STATUS_COLORS[i.internshipStatus]}>{i.internshipStatus.replace('_', ' ')}</Badge>
      )
    },
    {
      key: 'id',
      header: '',
      render: (i) => (
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" size="sm" icon={<Edit2 className="w-4 h-4" />} onClick={() => handleOpenModal(i)} />
          <Button variant="ghost" size="sm" icon={<Trash2 className="w-4 h-4 text-red-500" />} onClick={() => handleDelete(i)} />
        </div>
      )
    }
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Internship Management</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Manage interns, progress, and certificates</p>
        </div>
        <Button onClick={() => handleOpenModal()} icon={<Plus className="w-4 h-4" />}>
          Register Intern
        </Button>
      </div>

      <Card>
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex flex-wrap items-center gap-4 bg-gray-50 dark:bg-gray-800/50">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search interns by name, email, mentor..."
              className="w-full pl-9 pr-4 py-2 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <Select
            options={[
              { value: 'all', label: 'All Statuses' },
              { value: 'active', label: 'Active' },
              { value: 'completed', label: 'Completed' },
              { value: 'on_hold', label: 'On Hold' },
              { value: 'terminated', label: 'Terminated' },
            ]}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-40"
          />
        </div>
        
        <DataTable
          columns={columns}
          data={filteredInterns}
          loading={loading}
          emptyMessage="No interns found."
          rowKey="id"
        />
      </Card>

      <Modal
        open={isModalOpen}
        onClose={handleCloseModal}
        title={editingIntern ? 'Edit Intern' : 'Register Intern'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Intern Name" required value={formData.internName} onChange={e => setFormData({...formData, internName: e.target.value})} />
            <Input label="Email" type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
            <Input label="Phone" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
            <Input label="College/University" value={formData.college} onChange={e => setFormData({...formData, college: e.target.value})} />
            <Input label="Department" required value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} />
            <Input label="Internship Role" value={formData.internshipRole} onChange={e => setFormData({...formData, internshipRole: e.target.value})} />
            <Input label="Mentor" value={formData.mentor} onChange={e => setFormData({...formData, mentor: e.target.value})} />
            <Input label="Duration" placeholder="e.g. 3 Months" value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})} />
            <Input label="Start Date" type="date" value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})} />
            <Input label="End Date" type="date" value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})} />
            
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Progress (%)</label>
              <input type="number" min="0" max="100" className="w-full px-3 py-2 border rounded-lg dark:bg-gray-900 dark:border-gray-700 text-gray-900 dark:text-white" value={formData.progressPercentage} onChange={e => setFormData({...formData, progressPercentage: Number(e.target.value)})} />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Attendance (%)</label>
              <input type="number" min="0" max="100" className="w-full px-3 py-2 border rounded-lg dark:bg-gray-900 dark:border-gray-700 text-gray-900 dark:text-white" value={formData.attendancePercentage} onChange={e => setFormData({...formData, attendancePercentage: Number(e.target.value)})} />
            </div>

            <Select
              label="Certificate Status"
              options={[
                { value: 'pending', label: 'Pending' },
                { value: 'generated', label: 'Generated' },
                { value: 'issued', label: 'Issued' },
              ]}
              value={formData.certificateStatus}
              onChange={(e) => setFormData({...formData, certificateStatus: e.target.value as CertificateStatus})}
            />
            <Select
              label="Internship Status"
              options={[
                { value: 'active', label: 'Active' },
                { value: 'completed', label: 'Completed' },
                { value: 'on_hold', label: 'On Hold' },
                { value: 'terminated', label: 'Terminated' },
              ]}
              value={formData.internshipStatus}
              onChange={(e) => setFormData({...formData, internshipStatus: e.target.value as InternshipStatus})}
            />
          </div>
          
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Remarks</label>
            <textarea 
              rows={3}
              className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
              value={formData.remarks}
              onChange={(e) => setFormData({...formData, remarks: e.target.value})}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-800">
            <Button variant="outline" onClick={handleCloseModal} type="button">Cancel</Button>
            <Button type="submit">{editingIntern ? 'Save Changes' : 'Register Intern'}</Button>
          </div>
        </form>
      </Modal>

      {viewIntern && (
        <Modal open={!!viewIntern} onClose={() => setViewIntern(null)} title="Intern Profile">
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 text-2xl font-bold">
                {viewIntern.internName.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">{viewIntern.internName}</h3>
                <p className="text-sm text-gray-500">{viewIntern.email}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <span className="text-xs text-gray-500 flex items-center gap-1"><Briefcase className="w-3 h-3"/> Department</span>
                <p className="text-sm font-medium dark:text-white">{viewIntern.department}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-gray-500 flex items-center gap-1"><GraduationCap className="w-3 h-3"/> College</span>
                <p className="text-sm font-medium dark:text-white">{viewIntern.college || 'N/A'}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-gray-500 flex items-center gap-1"><Users className="w-3 h-3"/> Mentor</span>
                <p className="text-sm font-medium dark:text-white">{viewIntern.mentor || 'N/A'}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-gray-500 flex items-center gap-1"><Calendar className="w-3 h-3"/> Dates</span>
                <p className="text-sm font-medium dark:text-white">{viewIntern.startDate || 'TBD'} - {viewIntern.endDate || 'TBD'}</p>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

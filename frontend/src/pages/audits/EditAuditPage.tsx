import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Card, Button } from '../../components/ui';
import { auditsApi, teamMembersApi } from '../../api';
import { toast } from '../../store/notificationStore';
import { useAuthStore } from '../../store/authStore';
import { AuditForm } from '../../components/audits/AuditForm';
import type { Audit, TeamMember } from '../../types';
import type { AuditFormData } from '../../components/audits/AuditForm';

export const EditAuditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const auth = useAuthStore();

  const [audit, setAudit] = useState<Audit | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!auth.hasPermission('Audit.Update')) {
      toast.error('Permission Denied', 'You do not have permission to edit audits.');
      navigate('/audits');
    }
  }, [auth, navigate]);

  // Fetch audit and lookup data on mount
  useEffect(() => {
    const loadData = async () => {
      if (!id) return;
      try {
        const [auditRes, membersRes, deptsRes] = await Promise.all([
          auditsApi.getById(id),
          teamMembersApi.getAll({ limit: 1000 }),
          teamMembersApi.getDepartments(),
        ]);
        setAudit(auditRes.data);
        setTeamMembers(membersRes.data.data || []);
        setDepartments(deptsRes.data || []);
      } catch (err: any) {
        console.error('Failed to load edit data', err);
        toast.error('Error', err.response?.data?.message || 'Could not load audit for editing');
        navigate('/audits');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id, navigate]);

  const handleSubmit = async (formData: AuditFormData) => {
    if (!id || !audit) return;
    setSaving(true);
    try {
      const payload = {
        ...formData,
        startDate: formData.startDate ? new Date(formData.startDate).toISOString() : undefined,
        endDate: formData.endDate ? new Date(formData.endDate).toISOString() : undefined,
        version: audit.version,
      };
      await auditsApi.update(id, payload);
      toast.success('Audit Updated', `Audit ${audit.auditNumber} updated successfully.`);
      navigate(`/audits/${id}`);
    } catch (err: any) {
      if (err.response?.status === 409) {
        toast.error('Concurrent Edit Conflict', 'Audit was modified by another process. Please reload.');
      } else {
        toast.error('Update Failed', err.response?.data?.message || 'Could not update audit.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/audits');
  };

  // While loading, show a simple centered spinner/message
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500 dark:text-gray-400">
        Loading audit details…
      </div>
    );
  }

  if (!audit) {
    // Should not happen – fallback safety
    return null;
  }

  const initialValues: Partial<AuditFormData> = {
    title: audit.title,
    description: audit.description ?? '',
    auditType: audit.auditType,
    departmentId: audit.departmentId ?? '',
    ownerId: audit.ownerId ?? '',
    leadAuditorId: audit.leadAuditorId ?? '',
    priority: audit.priority,
    status: audit.status,
    scope: audit.scope ?? '',
    objectives: audit.objectives ?? '',
    methodology: audit.methodology ?? '',
    startDate: audit.startDate ? audit.startDate.split('T')[0] : '',
    endDate: audit.endDate ? audit.endDate.split('T')[0] : '',
    remarks: audit.remarks ?? '',
  };

  return (
    <div className="p-6 max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate('/audits')} className="p-1.5">
          <ArrowLeft className="w-5 h-5 text-gray-500" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Edit Audit</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Modify audit details and save changes.
          </p>
        </div>
      </div>

      <Card className="p-6">
        <AuditForm
          departments={departments}
          teamMembers={teamMembers}
          initialValues={initialValues}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          loading={saving}
        />
      </Card>
    </div>
  );
};

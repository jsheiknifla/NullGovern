import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Card, Button } from '../../components/ui';
import { auditsApi, teamMembersApi } from '../../api';
import { toast } from '../../store/notificationStore';
import { useAuthStore } from '../../store/authStore';
import type { TeamMember } from '../../types';
import type { AuditFormData } from '../../components/audits/AuditForm';
import { AuditForm } from '../../components/audits/AuditForm';

export const CreateAuditPage: React.FC = () => {
  const navigate = useNavigate();
  const auth = useAuthStore();

  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!auth.hasPermission('Audit.Create')) {
      toast.error('Permission Denied', 'You do not have permission to create audits.');
      navigate('/audits');
    }
  }, [auth, navigate]);

  // Load lookup data (departments and team members)
  useEffect(() => {
    const loadMetadata = async () => {
      try {
        const [membersRes, deptsRes] = await Promise.all([
          teamMembersApi.getAll({ limit: 1000 }),
          teamMembersApi.getDepartments(),
        ]);
        setTeamMembers(membersRes.data.data || []);
        setDepartments(deptsRes.data || []);
      } catch (err) {
        console.error('Failed to load form metadata', err);
        toast.error('Error', 'Could not load lookup data for the form');
      }
    };
    loadMetadata();
  }, []);

  const handleSubmit = async (formData: AuditFormData) => {
    setLoading(true);
    try {
      const payload = {
        ...formData,
        // Convert dates to ISO strings if present
        startDate: formData.startDate ? new Date(formData.startDate).toISOString() : undefined,
        endDate: formData.endDate ? new Date(formData.endDate).toISOString() : undefined,
      };
      const { data } = await auditsApi.create(payload);
      toast.success('Audit Created', `Audit ${data.auditNumber} was created successfully.`);
      navigate(`/audits/${data.id}`);
    } catch (err: any) {
      toast.error('Creation Failed', err.response?.data?.message || 'Could not create audit.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/audits');
  };

  return (
    <div className="p-6 max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate('/audits')} className="p-1.5">
          <ArrowLeft className="w-5 h-5 text-gray-500" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Create Audit Plan</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Initialize a new audit project and define its scope.
          </p>
        </div>
      </div>

      <Card className="p-6">
        <AuditForm
          departments={departments}
          teamMembers={teamMembers}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          loading={loading}
        />
      </Card>
    </div>
  );
};

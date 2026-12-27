import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Card, Button } from '../../components/ui';
import { createRisk, getCategories } from '../../services/risks';
import { teamMembersApi } from '../../api';
import { toast } from '../../store/notificationStore';
import { useAuthStore } from '../../store/authStore';
import type { TeamMember } from '../../types';
import type { RiskFormData } from '../../components/risks/RiskForm';
import { RiskForm } from '../../components/risks/RiskForm';

export const CreateRiskPage: React.FC = () => {
  const navigate = useNavigate();
  const auth = useAuthStore();

  const [categories, setCategories] = useState<any[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!auth.hasPermission('Risk.Create')) {
      toast.error('Permission Denied', 'You do not have permission to create risks.');
      navigate('/risks');
    }
  }, [auth, navigate]);

  useEffect(() => {
    const loadMetadata = async () => {
      try {
        const [catRes, membersRes] = await Promise.all([
          getCategories(),
          teamMembersApi.getAll({ limit: 1000 }),
        ]);
        setCategories(catRes.data || []);
        setTeamMembers(membersRes.data.data || []);
      } catch (err) {
        console.error('Failed to load form metadata', err);
        toast.error('Error', 'Could not load lookup data for the form');
      }
    };
    loadMetadata();
  }, []);

  const handleSubmit = async (formData: RiskFormData) => {
    setLoading(true);
    try {
      const { data } = await createRisk(formData as any);
      toast.success('Risk Created', 'Risk was created successfully.');
      navigate(`/risks/${data.id}`);
    } catch (err: any) {
      toast.error('Creation Failed', err.response?.data?.message || 'Could not create risk.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/risks');
  };

  return (
    <div className="p-6 max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate('/risks')} className="p-1.5">
          <ArrowLeft className="w-5 h-5 text-gray-500" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Identify New Risk</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Define a newly identified threat, category, and initial scores.
          </p>
        </div>
      </div>

      <Card className="p-6">
        <RiskForm
          categories={categories}
          teamMembers={teamMembers}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          loading={loading}
        />
      </Card>
    </div>
  );
};

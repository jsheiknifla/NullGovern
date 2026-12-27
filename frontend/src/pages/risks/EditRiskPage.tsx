import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Card, Button } from '../../components/ui';
import { getRisk, updateRisk, getCategories } from '../../services/risks';
import { teamMembersApi } from '../../api';
import { toast } from '../../store/notificationStore';
import { useAuthStore } from '../../store/authStore';
import { RiskForm } from '../../components/risks/RiskForm';
import type { Risk, TeamMember } from '../../types';
import type { RiskFormData } from '../../components/risks/RiskForm';

export const EditRiskPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const auth = useAuthStore();

  const [risk, setRisk] = useState<Risk | null>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!auth.hasPermission('Risk.Update')) {
      toast.error('Permission Denied', 'You do not have permission to edit risks.');
      navigate('/risks');
    }
  }, [auth, navigate]);

  useEffect(() => {
    const loadData = async () => {
      if (!id) return;
      try {
        const [riskRes, catRes, membersRes] = await Promise.all([
          getRisk(id),
          getCategories(),
          teamMembersApi.getAll({ limit: 1000 }),
        ]);
        setRisk(riskRes.data);
        setCategories(catRes.data || []);
        setTeamMembers(membersRes.data.data || []);
      } catch (err: any) {
        console.error('Failed to load edit data', err);
        toast.error('Error', err.response?.data?.message || 'Could not load risk for editing');
        navigate('/risks');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id, navigate]);

  const handleSubmit = async (formData: RiskFormData) => {
    if (!id || !risk) return;
    setSaving(true);
    try {
      const payload = {
        ...formData,
        version: risk.version,
      };
      await updateRisk(id, payload as any);
      toast.success('Risk Updated', 'Risk was updated successfully.');
      navigate(`/risks/${id}`);
    } catch (err: any) {
      if (err.response?.status === 409) {
        toast.error('Conflict', 'Risk was modified by another user. Please refresh and try again.');
      } else {
        toast.error('Update Failed', err.response?.data?.message || 'Could not update risk.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigate(`/risks/${id}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500 dark:text-gray-400">
        Loading risk details…
      </div>
    );
  }

  if (!risk) return null;

  const initialValues: Partial<RiskFormData> = {
    title: risk.title,
    description: risk.description ?? '',
    category_id: risk.category_id ?? '',
    owner_id: risk.owner_id ?? '',
    likelihood_score: risk.likelihood_score ?? 3,
    impact_score: risk.impact_score ?? 3,
    status: risk.status,
  };

  return (
    <div className="p-6 max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(`/risks/${id}`)} className="p-1.5">
          <ArrowLeft className="w-5 h-5 text-gray-500" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Edit Risk</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Update the assessment or metadata of this identified risk.
          </p>
        </div>
      </div>

      <Card className="p-6">
        <RiskForm
          categories={categories}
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

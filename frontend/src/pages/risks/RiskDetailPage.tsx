import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Edit, Trash2, Calendar, User, Briefcase } from 'lucide-react';
import { Card, Button, Badge } from '../../components/ui';
import { getRisk, deleteRisk } from '../../services/risks';
import { teamMembersApi } from '../../api';
import { toast } from '../../store/notificationStore';
import { useAuthStore } from '../../store/authStore';
import type { Risk, TeamMember } from '../../types';

export const RiskDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const auth = useAuthStore();

  const [risk, setRisk] = useState<Risk | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  const canUpdate = auth.hasPermission('Risk.Update');
  const canDelete = auth.hasPermission('Risk.Delete');

  useEffect(() => {
    const loadData = async () => {
      if (!id) return;
      try {
        const [riskRes, membersRes] = await Promise.all([
          getRisk(id),
          teamMembersApi.getAll({ limit: 1000 }),
        ]);
        setRisk(riskRes.data);
        setTeamMembers(membersRes.data.data || []);
      } catch (err: any) {
        console.error('Failed to load risk details', err);
        toast.error('Error', err.response?.data?.message || 'Could not load risk details');
        navigate('/risks');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id, navigate]);

  const handleDelete = async () => {
    if (!id || !risk) return;
    if (!window.confirm('Are you sure you want to delete this risk?')) return;
    try {
      await deleteRisk(id);
      toast.success('Success', 'Risk deleted successfully.');
      navigate('/risks');
    } catch (err: any) {
      toast.error('Delete Failed', err.response?.data?.message || 'Could not delete risk.');
    }
  };

  const getOwnerDetails = (ownerId?: string) => {
    if (!ownerId) return { name: 'N/A', position: 'N/A', department: 'N/A' };
    const member = teamMembers.find(t => t.id === ownerId);
    return member 
      ? { 
          name: `${member.firstName} ${member.lastName}`, 
          position: member.position, 
          department: member.department 
        } 
      : { name: ownerId, position: 'N/A', department: 'N/A' };
  };

  const getRiskScoreDetails = (likelihood?: number, impact?: number) => {
    if (!likelihood || !impact) return { score: 0, label: 'N/A', variant: 'default' as const };
    const score = likelihood * impact;
    if (score > 14) return { score, label: 'Critical', variant: 'purple' as const };
    if (score > 9) return { score, label: 'High', variant: 'error' as const };
    if (score > 4) return { score, label: 'Medium', variant: 'warning' as const };
    return { score, label: 'Low', variant: 'success' as const };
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500 dark:text-gray-400">
        Loading risk details…
      </div>
    );
  }

  if (!risk) return null;

  const owner = getOwnerDetails(risk.owner_id);
  const scoreDetails = getRiskScoreDetails(risk.likelihood_score, risk.impact_score);

  return (
    <div className="p-6 max-w-5xl space-y-6">
      {/* Top action row */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => navigate('/risks')} className="flex items-center gap-1.5">
          <ArrowLeft className="w-4 h-4" /> Back to Risks
        </Button>
        <div className="flex items-center gap-2">
          {canUpdate && (
            <Button 
              variant="outline" 
              onClick={() => navigate(`/risks/${risk.id}/edit`)}
              className="flex items-center gap-1.5"
            >
              <Edit className="w-4 h-4" /> Edit
            </Button>
          )}
          {canDelete && (
            <Button 
              variant="outline" 
              onClick={handleDelete}
              className="flex items-center gap-1.5 text-error-600 hover:text-error-700 hover:bg-error-50 dark:hover:bg-error-950/20 border-error-200 hover:border-error-300"
            >
              <Trash2 className="w-4 h-4" /> Delete
            </Button>
          )}
        </div>
      </div>

      {/* Main card */}
      <Card className="p-6 space-y-6">
        {/* Title Section */}
        <div className="border-b border-gray-100 dark:border-gray-800 pb-6 flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-gray-400 font-mono">
              <span>Risk ID: {risk.id}</span>
              <span>•</span>
              <span>Version: {risk.version}</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{risk.title}</h1>
            <div className="flex flex-wrap items-center gap-2.5">
              {getStatusBadge(risk.status)}
              <Badge variant="info">{risk.category?.name || 'Uncategorized'}</Badge>
            </div>
          </div>
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl text-center min-w-[120px] border border-gray-100 dark:border-gray-700">
            <span className="block text-xs text-gray-400 uppercase tracking-wider font-semibold">Risk Score</span>
            <span className="block text-3xl font-extrabold text-gray-900 dark:text-gray-100 font-mono my-1">{scoreDetails.score}</span>
            <Badge variant={scoreDetails.variant}>{scoreDetails.label}</Badge>
          </div>
        </div>

        {/* Content Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Description</h3>
              <p className="text-gray-700 dark:text-gray-300 text-sm whitespace-pre-wrap leading-relaxed">
                {risk.description || 'No description provided.'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6 bg-gray-50/50 dark:bg-gray-800/30 p-5 rounded-xl border border-gray-100/50 dark:border-gray-800/50">
              <div>
                <span className="block text-xs text-gray-400 font-medium">Likelihood Score</span>
                <span className="text-lg font-bold text-gray-800 dark:text-gray-200 mt-1 block">
                  {risk.likelihood_score ? `${risk.likelihood_score} / 5` : 'N/A'}
                </span>
              </div>
              <div>
                <span className="block text-xs text-gray-400 font-medium">Impact Score</span>
                <span className="text-lg font-bold text-gray-800 dark:text-gray-200 mt-1 block">
                  {risk.impact_score ? `${risk.impact_score} / 5` : 'N/A'}
                </span>
              </div>
            </div>
          </div>

          {/* Sidebar / Metadata */}
          <div className="space-y-6 border-t lg:border-t-0 lg:border-l border-gray-100 dark:border-gray-800 pt-6 lg:pt-0 lg:pl-8">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Stakeholders & Dept</h3>
              
              <div className="flex gap-3">
                <div className="p-2 bg-primary-50 dark:bg-primary-950/20 rounded-lg text-primary-600 h-10 w-10 flex items-center justify-center shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <span className="block text-xs text-gray-400">Owner</span>
                  <span className="font-semibold text-sm text-gray-900 dark:text-gray-100">{owner.name}</span>
                  {owner.position !== 'N/A' && (
                    <span className="block text-xs text-gray-500">{owner.position}</span>
                  )}
                </div>
              </div>

              <div className="flex gap-3">
                <div className="p-2 bg-primary-50 dark:bg-primary-950/20 rounded-lg text-primary-600 h-10 w-10 flex items-center justify-center shrink-0">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <span className="block text-xs text-gray-400">Department</span>
                  <span className="font-semibold text-sm text-gray-900 dark:text-gray-100">{owner.department}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-gray-100 dark:border-gray-800">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Timeline</h3>
              
              <div className="flex gap-3">
                <Calendar className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <span className="block text-xs text-gray-400">Created Date</span>
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    {new Date(risk.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <Calendar className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <span className="block text-xs text-gray-400">Last Updated</span>
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    {new Date(risk.updatedAt).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

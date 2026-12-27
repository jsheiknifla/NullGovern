import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Edit, Calendar, User, Clipboard, History, TrendingUp, HelpCircle
} from 'lucide-react';
import { Card, Button, Badge } from '../../components/ui';
import { auditsApi, teamMembersApi, activityApi } from '../../api';
import { toast } from '../../store/notificationStore';
import { useAuthStore } from '../../store/authStore';
import { FindingsTab } from './components/FindingsTab';
import { AuditStatusBadge } from '../../components/audits/AuditStatusBadge';
import { Select } from '../../components/ui';
import type { Audit, AuditStatus, AuditPriority, TeamMember, ActivityLog } from '../../types';

export const AuditDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const auth = useAuthStore();

  const [audit, setAudit] = useState<Audit | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'findings' | 'history'>('overview');

  const canUpdate = auth.hasPermission('Audit.Update');

  const loadAuditData = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [auditRes, membersRes, activitiesRes] = await Promise.all([
        auditsApi.getById(id),
        teamMembersApi.getAll({ limit: 1000 }),
        activityApi.getLogs({ targetType: 'Audit', targetId: id }),
      ]);
      setAudit(auditRes.data);
      setTeamMembers(membersRes.data.data || []);
      setActivities(activitiesRes.data.data || activitiesRes.data || []);
    } catch (err: any) {
      toast.error('Failed to load audit', err.response?.data?.message || 'Error occurred.');
      navigate('/audits');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAuditData();
  }, [id]);

  const getUserName = (userId?: string) => {
    if (!userId) return 'N/A';
    const member = teamMembers.find(t => t.id === userId);
    return member ? `${member.firstName} ${member.lastName}` : userId;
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

  if (loading || !audit) {
    return (
      <div className="p-6 flex justify-center items-center h-64 text-gray-400">
        <svg className="animate-spin h-6 w-6 text-primary-500 mr-2" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
        Loading audit details...
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Navigation Row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate('/audits')} className="p-1.5">
            <ArrowLeft className="w-5 h-5 text-gray-500" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded">
                {audit.auditNumber}
              </span>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{audit.title}</h1>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {audit.auditType} Audit &middot; Department: {audit.departmentId || 'N/A'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {canUpdate && (() => {
            const VALID_STATUS_TRANSITIONS: Record<AuditStatus, AuditStatus[]> = {
              Draft: ['Planned', 'Cancelled'],
              Planned: ['In Progress', 'Scheduled', 'Draft', 'Cancelled'],
              Scheduled: ['In Progress', 'Planned', 'Cancelled'],
              'In Progress': ['Review', 'On Hold', 'Cancelled'],
              'On Hold': ['In Progress', 'Cancelled'],
              Review: ['Completed', 'In Progress', 'Cancelled'],
              Completed: ['Closed', 'Review'],
              Closed: [],
              Cancelled: ['Draft'],
            };

            const allowedNext = VALID_STATUS_TRANSITIONS[audit.status] || [];
            const options = [
              { value: audit.status, label: `Status: ${audit.status}` },
              ...allowedNext.map(s => ({ value: s, label: `Transition to: ${s}` })),
            ];

            return (
              <Select
                value={audit.status}
                onChange={async (e) => {
                  const newStatus = e.target.value as AuditStatus;
                  if (newStatus === audit.status) return;
                  try {
                    await auditsApi.update(audit.id, { status: newStatus, version: audit.version });
                    toast.success('Status Updated', `Audit status changed to ${newStatus}.`);
                    loadAuditData();
                  } catch (err: any) {
                    if (err.response?.status === 409) {
                      toast.error('Version Conflict', 'Audit was modified by another user. Reloading...');
                      loadAuditData();
                    } else {
                      toast.error('Update Failed', err.response?.data?.message || 'Could not update status.');
                    }
                  }
                }}
                options={options}
                disabled={allowedNext.length === 0}
                className="text-xs w-52"
              />
            );
          })()}
          {canUpdate && (
            <Button className="flex items-center gap-1.5" onClick={() => navigate(`/audits/edit/${audit.id}`)}>
              <Edit className="w-4 h-4" />
              Edit Audit
            </Button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-800 flex gap-4">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-2.5 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'overview'
              ? 'border-primary-500 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('findings')}
          className={`pb-2.5 text-sm font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
            activeTab === 'findings'
              ? 'border-primary-500 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          Findings
          {audit.findingsCount > 0 && (
            <span className="bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 text-xs px-1.5 py-0.5 rounded-full font-bold">
              {audit.findingsCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`pb-2.5 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'history'
              ? 'border-primary-500 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          Activity History
        </button>
      </div>

      {/* Content Container */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Tab Details */}
        <div className="lg:col-span-2 space-y-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Overdue Findings Alert Banner */}
              {(() => {
                const overdueCount = audit.findings?.filter(f => {
                  if (!f.dueDate) return false;
                  return new Date(f.dueDate) < new Date() && f.status !== 'Resolved' && f.status !== 'Closed';
                }).length || 0;

                if (overdueCount === 0) return null;

                return (
                  <div className="bg-error-50 dark:bg-error-900/20 border border-error-200 dark:border-error-800 text-error-700 dark:text-error-300 p-4 rounded-xl flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-error-100 dark:bg-error-800/40 flex items-center justify-center shrink-0">
                        <span className="font-bold text-lg text-error-600">!</span>
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm">Remediation Overdue Warning</h4>
                        <p className="text-xs text-error-600 dark:text-error-400 mt-0.5">
                          {overdueCount} finding(s) on this audit are past their assigned due dates.
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-error-300 text-error-700 hover:bg-error-100"
                      onClick={() => setActiveTab('findings')}
                    >
                      View Findings
                    </Button>
                  </div>
                );
              })()}

              {/* Core Specs & Score Visual Card */}
              <Card className="p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">Audit Scope & Compliance Score</h2>
                  <AuditStatusBadge status={audit.status} />
                </div>

                {/* Score Progress Gauge */}
                <div className="bg-gray-50 dark:bg-gray-800/40 p-4 rounded-xl space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-gray-700 dark:text-gray-300">Compliance Health Score</span>
                    <span className="font-mono font-bold text-xl text-primary-600 dark:text-primary-400">
                      {audit.overallScore != null ? `${audit.overallScore}%` : '100%'}
                    </span>
                  </div>
                  <div className="w-full h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${
                        (audit.overallScore ?? 100) >= 80
                          ? 'bg-emerald-500'
                          : (audit.overallScore ?? 100) >= 60
                          ? 'bg-amber-500'
                          : 'bg-rose-500'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(0, audit.overallScore ?? 100))}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                    <span>0% (High Risk)</span>
                    <span>60% (Moderate Risk)</span>
                    <span>100% (Fully Compliant)</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm pt-2">
                  <div>
                    <span className="block text-gray-400">Priority Level</span>
                    <Badge variant={getPriorityBadgeVariant(audit.priority)} className="mt-1">
                      {audit.priority}
                    </Badge>
                  </div>
                  <div>
                    <span className="block text-gray-400">Active Findings</span>
                    <span className="block font-semibold text-gray-800 dark:text-gray-200 mt-1">
                      {audit.findingsCount} finding(s)
                    </span>
                  </div>
                  <div>
                    <span className="block text-gray-400">Audit Version</span>
                    <span className="block font-mono text-gray-600 dark:text-gray-400 mt-1">
                      v{audit.version ?? 1}
                    </span>
                  </div>
                </div>

                {audit.description && (
                  <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                    <span className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Description</span>
                    <p className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/40 p-3 rounded-lg">
                      {audit.description}
                    </p>
                  </div>
                )}
              </Card>

              {/* Extended Details (Scope, Objectives, Methodology) */}
              <Card className="p-6 space-y-6">
                <div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                    <Clipboard className="w-4 h-4 text-primary-500" />
                    Audit Scope
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 whitespace-pre-wrap pl-6">
                    {audit.scope || 'No scope definitions provided.'}
                  </p>
                </div>

                <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                  <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-primary-500" />
                    Objectives
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 whitespace-pre-wrap pl-6">
                    {audit.objectives || 'No objectives stated.'}
                  </p>
                </div>

                <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                  <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-primary-500" />
                    Methodology
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 whitespace-pre-wrap pl-6">
                    {audit.methodology || 'No audit methodology detailed.'}
                  </p>
                </div>

                {audit.remarks && (
                  <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                    <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
                      Audit Remarks
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 whitespace-pre-wrap bg-gray-50 dark:bg-gray-800/20 p-3 rounded">
                      {audit.remarks}
                    </p>
                  </div>
                )}
              </Card>
            </div>
          )}

          {activeTab === 'findings' && (
            <Card className="p-6">
              <FindingsTab auditId={audit.id} />
            </Card>
          )}

          {activeTab === 'history' && (
            <Card className="p-6 space-y-4">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <History className="w-5 h-5 text-gray-500" />
                Audit Trail
              </h2>
              {activities.length === 0 ? (
                <p className="text-sm text-gray-400 py-6 text-center">No audit trail logs recorded for this audit project.</p>
              ) : (
                <div className="flow-root">
                  <ul className="-mb-8">
                    {activities.map((log, idx) => (
                      <li key={log.id}>
                        <div className="relative pb-8">
                          {idx !== activities.length - 1 ? (
                            <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200 dark:bg-gray-800" aria-hidden="true" />
                          ) : null}
                          <div className="relative flex space-x-3">
                            <div>
                              <span className="h-8 w-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center ring-8 ring-white dark:ring-gray-900">
                                <History className="h-4 w-4 text-gray-500" />
                              </span>
                            </div>
                            <div className="flex-1 min-w-0 pt-1.5 flex justify-between space-x-4">
                              <div>
                                <p className="text-sm text-gray-800 dark:text-gray-200">
                                  {log.action} <span className="font-semibold text-gray-900 dark:text-gray-100">by {getUserName(log.userId)}</span>
                                </p>
                              </div>
                              <div className="text-right text-xs whitespace-nowrap text-gray-400">
                                {new Date(log.timestamp).toLocaleString()}
                              </div>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Card>
          )}
        </div>

        {/* Sidebar Info Panel */}
        <div className="space-y-6">
          <Card className="p-6 space-y-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">Timeline & Ownership</h2>
            
            <div className="space-y-4 text-sm">
              {/* Start Date */}
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <span className="block text-xs text-gray-400">Start Date</span>
                  <span className="font-medium text-gray-800 dark:text-gray-200">
                    {audit.startDate ? new Date(audit.startDate).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </div>

              {/* End Date */}
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <span className="block text-xs text-gray-400">Target End Date</span>
                  <span className="font-medium text-gray-800 dark:text-gray-200">
                    {audit.endDate ? new Date(audit.endDate).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </div>

              {/* Completion Date */}
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <span className="block text-xs text-gray-400">Actual Completion Date</span>
                  <span className="font-medium text-gray-800 dark:text-gray-200">
                    {audit.completionDate ? new Date(audit.completionDate).toLocaleDateString() : 'Active/Incomplete'}
                  </span>
                </div>
              </div>

              <hr className="border-gray-100 dark:border-gray-800" />

              {/* Audit Owner */}
              <div className="flex items-start gap-3">
                <User className="w-5 h-5 text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <span className="block text-xs text-gray-400">Audit Owner</span>
                  <span className="font-medium text-gray-800 dark:text-gray-200">
                    {getUserName(audit.ownerId)}
                  </span>
                </div>
              </div>

              {/* Lead Auditor */}
              <div className="flex items-start gap-3">
                <User className="w-5 h-5 text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <span className="block text-xs text-gray-400">Lead Auditor</span>
                  <span className="font-medium text-gray-800 dark:text-gray-200">
                    {getUserName(audit.leadAuditorId)}
                  </span>
                </div>
              </div>

              <hr className="border-gray-100 dark:border-gray-800" />

              <div className="text-xs text-gray-400 space-y-1">
                <div>Created: {new Date(audit.createdAt).toLocaleString()}</div>
                {audit.updatedAt && <div>Last Updated: {new Date(audit.updatedAt).toLocaleString()}</div>}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

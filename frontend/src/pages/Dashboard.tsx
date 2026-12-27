import { useEffect, useState, useCallback } from 'react';
import { Users, Calendar, ClipboardList, RefreshCw, GraduationCap, Clock, FileText, ShieldCheck, Plus, UserPlus, Upload, AlertCircle } from 'lucide-react';
import { Card, StatCard, Button, Input, Modal, Select } from '../components/ui';
import { dashboardApi, teamMembersApi, internsApi, tasksApi, auditsApi, documentsApi } from '../api';
import { useAuthStore } from '../store/authStore';
import { toast } from '../store/notificationStore';
import type { ActivityLog } from '../types';

interface DashboardStats {
  teamMembers: number;
  activeInterns: number;
  completedInternships?: number;
  pendingCertificates?: number;
  documents: number;
  approvedDocuments?: number;
  draftDocuments?: number;
  activeAudits: number;
  pendingTasks: number;
  auditsPlanned?: number;
  auditsInProgress?: number;
  auditsCompleted?: number;
  findingsTotal?: number;
  findingsOpen?: number;
  findingsResolved?: number;
}

interface UpcomingEvent {
  id: string;
  title: string;
  type: 'task' | 'audit' | 'meeting' | 'bootcamp';
  date: string;
  priority?: string;
}

export const Dashboard = () => {
  const user = useAuthStore((s) => s.user);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentLogs, setRecentLogs] = useState<ActivityLog[]>([]);
  const [upcomingDeadlines, setUpcomingDeadlines] = useState<UpcomingEvent[]>([]);

  // Modal Visibility State
  const [activeModal, setActiveModal] = useState<'member' | 'intern' | 'document' | 'audit' | 'task' | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Form States
  const [memberForm, setMemberForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    position: '',
    department: '',
  });

  const [internForm, setInternForm] = useState({
    internName: '',
    email: '',
    internshipRole: '',
    department: '',
    startDate: '',
    endDate: '',
  });

  const [docForm, setDocForm] = useState({
    title: '',
    description: '',
    documentType: 'policy',
    fileUrl: 'http://example.com/file.pdf',
    fileName: 'file.pdf',
    mimeType: 'application/pdf',
    fileSize: '1024',
  });

  const [auditForm, setAuditForm] = useState({
    title: '',
    description: '',
    scope: '',
    startDate: '',
    endDate: '',
  });

  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
    assignedTo: '',
  });

  // Modal Helpers
  const openModal = (type: 'member' | 'intern' | 'document' | 'audit' | 'task') => {
    setActiveModal(type);
  };

  const closeModal = () => {
    setActiveModal(null);
    // Reset forms
    setMemberForm({ firstName: '', lastName: '', email: '', position: '', department: '' });
    setInternForm({ internName: '', email: '', internshipRole: '', department: '', startDate: '', endDate: '' });
    setDocForm({ title: '', description: '', documentType: 'policy', fileUrl: 'http://example.com/file.pdf', fileName: 'file.pdf', mimeType: 'application/pdf', fileSize: '1024' });
    setAuditForm({ title: '', description: '', scope: '', startDate: '', endDate: '' });
    setTaskForm({ title: '', description: '', priority: 'medium', dueDate: '', assignedTo: '' });
  };


  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [{ data }, teamCountRes] = await Promise.all([
        dashboardApi.getSummary(),
        teamMembersApi.getDashboardCount().catch(() => null),
      ]);

      setStats({
        ...(data?.stats || {}),
        teamMembers: typeof teamCountRes?.data === 'number'
          ? teamCountRes.data
          : data?.stats?.teamMembers ?? 0,
      });
      setRecentLogs(Array.isArray(data?.recentActivities) ? data.recentActivities : []);
      setUpcomingDeadlines(Array.isArray(data?.upcomingDeadlines) ? data.upcomingDeadlines : []);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to fetch dashboard summary. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);


  // Submit handlers
  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await teamMembersApi.create(memberForm);
      toast.success('Member Invited', `${memberForm.firstName} ${memberForm.lastName} has been added successfully.`);
      closeModal();
      fetchDashboardData();
    } catch (err: any) {
      toast.error('Failed to Invite Member', err.response?.data?.message || 'Error occurred.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterIntern = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await internsApi.create(internForm);
      toast.success('Intern Registered', `${internForm.internName} has been added successfully.`);
      closeModal();
      fetchDashboardData();
    } catch (err: any) {
      toast.error('Failed to Register Intern', err.response?.data?.message || 'Error occurred.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUploadDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...docForm,
        fileSize: parseInt(docForm.fileSize, 10),
      };
      await documentsApi.create(payload);
      toast.success('Document Added', `${docForm.title} uploaded successfully.`);
      closeModal();
      fetchDashboardData();
    } catch (err: any) {
      toast.error('Failed to Add Document', err.response?.data?.message || 'Error occurred.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleScheduleAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await auditsApi.create(auditForm);
      toast.success('Audit Scheduled', `${auditForm.title} scheduled successfully.`);
      closeModal();
      fetchDashboardData();
    } catch (err: any) {
      toast.error('Failed to Schedule Audit', err.response?.data?.message || 'Error occurred.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await tasksApi.create(taskForm);
      toast.success('Task Created', `${taskForm.title} assigned successfully.`);
      closeModal();
      fetchDashboardData();
    } catch (err: any) {
      toast.error('Failed to Create Task', err.response?.data?.message || 'Error occurred.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !stats) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <RefreshCw className="w-12 h-12 text-primary-500 animate-spin" />
        <p className="text-gray-500 dark:text-gray-400 font-medium">Loading portal dashboard data...</p>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] max-w-md mx-auto text-center gap-4">
        <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center text-red-600">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Dashboard Error</h2>
        <p className="text-gray-600 dark:text-gray-400">{error}</p>
        <Button onClick={fetchDashboardData} icon={<RefreshCw className="w-4 h-4" />}>
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary-600 via-primary-700 to-indigo-800 text-white p-6 md:p-8 shadow-lg">
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
            Welcome, {user?.firstName ?? 'NullGrids Operator'}!
          </h1>
          <p className="mt-2 text-primary-100 font-medium text-sm md:text-base leading-relaxed">
            Welcome to the NullGrids Internal Management Portal. Check statistics, handle quick operations, and manage deadlines below.
          </p>
        </div>
        {/* Background visual detail */}
        <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-15 hidden md:block">
          <div className="w-full h-full border-[30px] border-white/20 rounded-full translate-x-1/2 translate-y-1/2" />
        </div>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6">
        <StatCard
          title="Team Members"
          value={stats?.teamMembers ?? 0}
          icon={<Users className="w-6 h-6" />}
          description="Active corporate users"
        />
        {/* Custom Interns Card */}
        <Card className="flex flex-col justify-between hover:shadow-md transition-shadow py-5 px-6">
          <div className="flex items-start justify-between">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Internships</p>
            <div className="w-10 h-10 rounded-full bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center text-primary-600 dark:text-primary-400 shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
             <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stats?.activeInterns ?? 0}</h3>
             <div className="flex items-center gap-3 mt-2 text-xs font-medium">
               <span className="text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-md">
                 {stats?.completedInternships ?? 0} Completed
               </span>
               <span className="text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-2 py-0.5 rounded-md">
                 {stats?.pendingCertificates ?? 0} Pending Certs
               </span>
             </div>
          </div>
        </Card>
        
        {/* Custom Document Card */}
        <Card className="flex flex-col justify-between hover:shadow-md transition-shadow py-5 px-6">
          <div className="flex items-start justify-between">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Documents</p>
            <div className="w-10 h-10 rounded-full bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center text-primary-600 dark:text-primary-400 shrink-0">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
             <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stats?.documents ?? 0}</h3>
             <div className="flex items-center gap-3 mt-2 text-xs font-medium">
               <span className="text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded-md">
                 {stats?.approvedDocuments ?? 0} Approved
               </span>
               <span className="text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-md">
                 {stats?.draftDocuments ?? 0} Draft
               </span>
             </div>
          </div>
        </Card>

        {/* Custom Audits Card */}
        <Card className="flex flex-col justify-between hover:shadow-md transition-shadow py-5 px-6">
          <div className="flex items-start justify-between">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Audits & Findings</p>
            <div className="w-10 h-10 rounded-full bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center text-primary-600 dark:text-primary-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
             <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stats?.activeAudits ?? 0}</h3>
             <div className="flex flex-wrap items-center gap-2 mt-2 text-[10px] font-medium">
               <span className="text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-1.5 py-0.5 rounded-md">
                 {stats?.auditsInProgress ?? 0} In Progress
               </span>
               <span className="text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-1.5 py-0.5 rounded-md">
                 {stats?.auditsPlanned ?? 0} Planned
               </span>
               <span className="text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-1.5 py-0.5 rounded-md">
                 {stats?.findingsOpen ?? 0} Open Findings
               </span>
             </div>
          </div>
        </Card>
        <StatCard
          title="Pending Tasks"
          value={stats?.pendingTasks ?? 0}
          icon={<Clock className="w-6 h-6" />}
          description="Immediate actions required"
        />
      </div>

      {/* Actionable Details Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Deadlines and Activity Column */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Upcoming Deadlines */}
          <Card padding={false}>
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
              <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-500" />
                Upcoming Deadlines
              </h3>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-400">
                Sorted by closest
              </span>
            </div>
            {upcomingDeadlines.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-400 text-sm">
                <Calendar className="w-8 h-8 mb-2 opacity-50" />
                No upcoming deadlines scheduled
              </div>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {upcomingDeadlines.map((deadline) => (
                  <div key={deadline.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50/50 dark:hover:bg-gray-800/20 transition-colors">
                    <div className="min-w-0 pr-4">
                      <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 truncate">
                        {deadline.title}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          deadline.type === 'audit'
                            ? 'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400'
                            : 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400'
                        }`}>
                          {(deadline.type || 'task').toUpperCase()}
                        </span>
                        {deadline.priority && (
                          <span className={`text-[10px] font-medium ${
                            deadline.priority === 'high' ? 'text-red-500' : deadline.priority === 'medium' ? 'text-amber-500' : 'text-green-500'
                          }`}>
                            Priority: {deadline.priority}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {new Date(deadline.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                      <p className="text-xs text-red-500 mt-0.5">
                        Due in {Math.ceil((new Date(deadline.date).getTime() - Date.now()) / (1000 * 60 * 60 * 24))} days
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Recent Activity */}
          <Card padding={false}>
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
              <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-emerald-500" />
                Recent Logs & Activity
              </h3>
            </div>
            {recentLogs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-400 text-sm">
                <ClipboardList className="w-8 h-8 mb-2 opacity-50" />
                No portal activity logged yet
              </div>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {recentLogs.map((log) => (
                  <div key={log.id} className="px-6 py-3.5 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                      <ClipboardList className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {(log.action || 'activity').replace(/_/g, ' ').toUpperCase()}
                        </span>
                        {' on '}<span className="font-medium text-indigo-600 dark:text-indigo-400">{log.targetType}</span>
                        {log.meta && log.meta.name && ` (${log.meta.name})`}
                        {log.meta && log.meta.title && ` (${log.meta.title})`}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {new Date(log.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Quick Actions Panel */}
        <div className="space-y-6">
          <Card className="h-full">
            <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-indigo-500" />
              Quick Portal Actions
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 leading-relaxed">
              Execute portal procedures instantly. Actions will save to the PostgreSQL database and update statistics automatically.
            </p>

            <div className="space-y-3">
              <button
                onClick={() => openModal('member')}
                className="w-full flex items-center gap-3 px-4 py-3 border border-gray-200 dark:border-gray-800 rounded-xl hover:border-primary-500 dark:hover:border-primary-500 hover:bg-primary-50/10 transition-all text-left group"
              >
                <div className="p-2 rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                    Invite Team Member
                  </h4>
                  <p className="text-xs text-gray-400 mt-0.5">Add a new operational team user</p>
                </div>
              </button>

              <button
                onClick={() => openModal('intern')}
                className="w-full flex items-center gap-3 px-4 py-3 border border-gray-200 dark:border-gray-800 rounded-xl hover:border-primary-500 dark:hover:border-primary-500 hover:bg-primary-50/10 transition-all text-left group"
              >
                <div className="p-2 rounded-lg bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                    Register Active Intern
                  </h4>
                  <p className="text-xs text-gray-400 mt-0.5">Onboard a trainee under internship</p>
                </div>
              </button>

              <button
                onClick={() => openModal('document')}
                className="w-full flex items-center gap-3 px-4 py-3 border border-gray-200 dark:border-gray-800 rounded-xl hover:border-primary-500 dark:hover:border-primary-500 hover:bg-primary-50/10 transition-all text-left group"
              >
                <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                    Upload SOP / Policy
                  </h4>
                  <p className="text-xs text-gray-400 mt-0.5">Store documentation in the repository</p>
                </div>
              </button>

              <button
                onClick={() => openModal('audit')}
                className="w-full flex items-center gap-3 px-4 py-3 border border-gray-200 dark:border-gray-800 rounded-xl hover:border-primary-500 dark:hover:border-primary-500 hover:bg-primary-50/10 transition-all text-left group"
              >
                <div className="p-2 rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                    Schedule New Audit
                  </h4>
                  <p className="text-xs text-gray-400 mt-0.5">Initiate security control evaluation</p>
                </div>
              </button>

              <button
                onClick={() => openModal('task')}
                className="w-full flex items-center gap-3 px-4 py-3 border border-gray-200 dark:border-gray-800 rounded-xl hover:border-primary-500 dark:hover:border-primary-500 hover:bg-primary-50/10 transition-all text-left group"
              >
                <div className="p-2 rounded-lg bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                    Create Pending Task
                  </h4>
                  <p className="text-xs text-gray-400 mt-0.5">Add an operational task to checklist</p>
                </div>
              </button>
            </div>
          </Card>
        </div>
      </div>

      {/* Modals Implementation */}

      {/* Invite Member Modal */}
      <Modal open={activeModal === 'member'} onClose={closeModal} title="Invite Team Member" size="md">
        <form onSubmit={handleInviteMember} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="First Name"
              type="text"
              value={memberForm.firstName}
              onChange={(e) => setMemberForm(f => ({ ...f, firstName: e.target.value }))}
              required
            />
            <Input
              label="Last Name"
              type="text"
              value={memberForm.lastName}
              onChange={(e) => setMemberForm(f => ({ ...f, lastName: e.target.value }))}
              required
            />
          </div>
          <Input
            label="Email Address"
            type="email"
            value={memberForm.email}
            onChange={(e) => setMemberForm(f => ({ ...f, email: e.target.value }))}
            required
            placeholder="member@nullgrids.com"
          />
          <Input
            label="Job Title / Position"
            type="text"
            value={memberForm.position}
            onChange={(e) => setMemberForm(f => ({ ...f, position: e.target.value }))}
            required
            placeholder="e.g. Lead Engineer"
          />
          <Input
            label="Department"
            type="text"
            value={memberForm.department}
            onChange={(e) => setMemberForm(f => ({ ...f, department: e.target.value }))}
            required
            placeholder="e.g. Engineering"
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={closeModal}>Cancel</Button>
            <Button type="submit" loading={submitting}>Send Invitation</Button>
          </div>
        </form>
      </Modal>

      {/* Register Intern Modal */}
      <Modal open={activeModal === 'intern'} onClose={closeModal} title="Register Active Intern" size="md">
        <form onSubmit={handleRegisterIntern} className="space-y-4">
          <Input
            label="Intern Name"
            type="text"
            value={internForm.internName}
            onChange={(e) => setInternForm(f => ({ ...f, internName: e.target.value }))}
            required
            placeholder="e.g. Sarah Jenkins"
          />
          <Input
            label="Email Address"
            type="email"
            value={internForm.email}
            onChange={(e) => setInternForm(f => ({ ...f, email: e.target.value }))}
            required
            placeholder="intern@nullgrids.com"
          />
          <Input
            label="Role Title"
            type="text"
            value={internForm.internshipRole}
            onChange={(e) => setInternForm(f => ({ ...f, internshipRole: e.target.value }))}
            required
            placeholder="e.g. QA Intern"
          />
          <Input
            label="Department"
            type="text"
            value={internForm.department}
            onChange={(e) => setInternForm(f => ({ ...f, department: e.target.value }))}
            required
            placeholder="e.g. Engineering"
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Start Date"
              type="date"
              value={internForm.startDate}
              onChange={(e) => setInternForm(f => ({ ...f, startDate: e.target.value }))}
              required
            />
            <Input
              label="End Date"
              type="date"
              value={internForm.endDate}
              onChange={(e) => setInternForm(f => ({ ...f, endDate: e.target.value }))}
              required
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={closeModal}>Cancel</Button>
            <Button type="submit" loading={submitting}>Register Onboard</Button>
          </div>
        </form>
      </Modal>

      {/* Upload Document Modal */}
      <Modal open={activeModal === 'document'} onClose={closeModal} title="Upload SOP / Policy" size="md">
        <form onSubmit={handleUploadDoc} className="space-y-4">
          <Input
            label="Document Title"
            type="text"
            value={docForm.title}
            onChange={(e) => setDocForm(f => ({ ...f, title: e.target.value }))}
            required
            placeholder="e.g. Information Security Policy"
          />
          <Input
            label="Brief Description"
            type="text"
            value={docForm.description}
            onChange={(e) => setDocForm(f => ({ ...f, description: e.target.value }))}
            placeholder="e.g. Core system access rules"
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Document Type"
              options={[
                { value: 'policy', label: 'Policy' },
                { value: 'sop', label: 'SOP' },
                { value: 'standard', label: 'Standard' },
                { value: 'guideline', label: 'Guideline' },
                { value: 'agreement', label: 'Agreement' },
                { value: 'contract', label: 'Contract' },
                { value: 'custom', label: 'Custom' },
              ]}
              value={docForm.documentType}
              onChange={(e) => setDocForm(f => ({ ...f, documentType: e.target.value }))}
            />
            <Input
              label="File URL"
              type="text"
              value={docForm.fileUrl}
              onChange={(e) => setDocForm(f => ({ ...f, fileUrl: e.target.value }))}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="File Name"
              type="text"
              value={docForm.fileName}
              onChange={(e) => setDocForm(f => ({ ...f, fileName: e.target.value }))}
              required
            />
            <Input
              label="Mime Type"
              type="text"
              value={docForm.mimeType}
              onChange={(e) => setDocForm(f => ({ ...f, mimeType: e.target.value }))}
              required
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={closeModal}>Cancel</Button>
            <Button type="submit" loading={submitting}>Upload Document</Button>
          </div>
        </form>
      </Modal>

      {/* Schedule Audit Modal */}
      <Modal open={activeModal === 'audit'} onClose={closeModal} title="Schedule Audit" size="md">
        <form onSubmit={handleScheduleAudit} className="space-y-4">
          <Input
            label="Audit Title"
            type="text"
            value={auditForm.title}
            onChange={(e) => setAuditForm(f => ({ ...f, title: e.target.value }))}
            required
            placeholder="e.g. Q2 Compliance Check"
          />
          <Input
            label="Scope / Description"
            type="text"
            value={auditForm.description}
            onChange={(e) => setAuditForm(f => ({ ...f, description: e.target.value }))}
            placeholder="e.g. Covering IAM policies"
          />
          <Input
            label="Scope"
            type="text"
            value={auditForm.scope}
            onChange={(e) => setAuditForm(f => ({ ...f, scope: e.target.value }))}
            placeholder="e.g. IAM controls and production infrastructure"
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Start Date"
              type="date"
              value={auditForm.startDate}
              onChange={(e) => setAuditForm(f => ({ ...f, startDate: e.target.value }))}
              required
            />
            <Input
              label="End Date"
              type="date"
              value={auditForm.endDate}
              onChange={(e) => setAuditForm(f => ({ ...f, endDate: e.target.value }))}
              required
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={closeModal}>Cancel</Button>
            <Button type="submit" loading={submitting}>Schedule</Button>
          </div>
        </form>
      </Modal>

      {/* Create Task Modal */}
      <Modal open={activeModal === 'task'} onClose={closeModal} title="Create Task" size="md">
        <form onSubmit={handleCreateTask} className="space-y-4">
          <Input
            label="Task Title"
            type="text"
            value={taskForm.title}
            onChange={(e) => setTaskForm(f => ({ ...f, title: e.target.value }))}
            required
            placeholder="e.g. Review Firewall logs"
          />
          <Input
            label="Description"
            type="text"
            value={taskForm.description}
            onChange={(e) => setTaskForm(f => ({ ...f, description: e.target.value }))}
            placeholder="e.g. Search for anomalies in port 5432"
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Priority"
              options={[
                { value: 'low', label: 'Low' },
                { value: 'medium', label: 'Medium' },
                { value: 'high', label: 'High' },
              ]}
              value={taskForm.priority}
              onChange={(e) => setTaskForm(f => ({ ...f, priority: e.target.value }))}
            />
            <Input
              label="Due Date"
              type="date"
              value={taskForm.dueDate}
              onChange={(e) => setTaskForm(f => ({ ...f, dueDate: e.target.value }))}
              required
            />
          </div>
          <Input
            label="Assigned To"
            type="text"
            value={taskForm.assignedTo}
            onChange={(e) => setTaskForm(f => ({ ...f, assignedTo: e.target.value }))}
            placeholder="e.g. Sarah Jenkins"
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={closeModal}>Cancel</Button>
            <Button type="submit" loading={submitting}>Create Task</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

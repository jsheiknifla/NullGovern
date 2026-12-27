import { useEffect, useState } from 'react';
import { Plus, Trash2, ShieldCheck, BookOpen, CheckSquare } from 'lucide-react';
import { complianceApi } from '../../api';
import { Badge, Button, Card, Input, Modal, SearchBar, StatCard } from '../../components/ui';
import { toast } from '../../store/notificationStore';

type Tab = 'frameworks' | 'requirements' | 'controls';

interface Framework {
  id: string;
  name: string;
  description?: string;
  frameworkVersion?: string;
  status: string;
  requirements?: Requirement[];
}

interface Requirement {
  id: string;
  frameworkId: string;
  code: string;
  title: string;
  description?: string;
  category?: string;
  complianceStatus: string;
  framework?: { name: string };
}

interface Control {
  id: string;
  controlCode: string;
  title: string;
  description?: string;
  controlType?: string;
  implementationStatus: string;
}

export const CompliancePage = () => {
  const [activeTab, setActiveTab] = useState<Tab>('frameworks');
  const [search, setSearch] = useState('');
  const [frameworks, setFrameworks] = useState<Framework[]>([]);
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [controls, setControls] = useState<Control[]>([]);
  const [loading, setLoading] = useState(false);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({});

  const loadAll = async () => {
    setLoading(true);
    try {
      const params = search ? { search } : undefined;
      const [fwRes, reqRes, ctrlRes] = await Promise.all([
        complianceApi.getFrameworks(params).catch(() => ({ data: { data: [] } })),
        complianceApi.getRequirements(params).catch(() => ({ data: { data: [] } })),
        complianceApi.getControls(params).catch(() => ({ data: { data: [] } })),
      ]);
      setFrameworks(fwRes.data?.data || []);
      setRequirements(reqRes.data?.data || []);
      setControls(ctrlRes.data?.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [search]);

  const handleCreate = async () => {
    try {
      if (activeTab === 'frameworks') {
        await complianceApi.createFramework({
          name: form.name,
          frameworkVersion: form.frameworkVersion,
          description: form.description,
        });
        toast.success('Framework created');
      } else if (activeTab === 'requirements') {
        await complianceApi.createRequirement({
          frameworkId: form.frameworkId,
          code: form.code,
          title: form.title,
          category: form.category,
          description: form.description,
        });
        toast.success('Requirement created');
      } else {
        await complianceApi.createControl({
          controlCode: form.controlCode,
          title: form.title,
          controlType: form.controlType,
          description: form.description,
        });
        toast.success('Control created');
      }
      setShowCreateModal(false);
      setForm({});
      loadAll();
    } catch {
      toast.error('Failed to create record');
    }
  };

  const handleDelete = async (type: Tab, id: string) => {
    try {
      if (type === 'frameworks') await complianceApi.deleteFramework(id);
      else if (type === 'requirements') await complianceApi.deleteRequirement(id);
      else await complianceApi.deleteControl(id);
      toast.success('Deleted');
      loadAll();
    } catch {
      toast.error('Failed to delete record');
    }
  };

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'frameworks', label: 'Frameworks', count: frameworks.length },
    { key: 'requirements', label: 'Requirements', count: requirements.length },
    { key: 'controls', label: 'Controls', count: controls.length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Compliance</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Manage regulatory frameworks, requirements, and internal controls
          </p>
        </div>
        <Button onClick={() => { setForm({}); setShowCreateModal(true); }}>
          <Plus className="w-4 h-4 mr-1.5" />
          New {activeTab === 'frameworks' ? 'Framework' : activeTab === 'requirements' ? 'Requirement' : 'Control'}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard title="Frameworks" value={frameworks.length} icon={<BookOpen className="w-5 h-5" />} />
        <StatCard title="Requirements" value={requirements.length} icon={<CheckSquare className="w-5 h-5" />} />
        <StatCard title="Controls" value={controls.length} icon={<ShieldCheck className="w-5 h-5" />} />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-3">
        <div className="flex gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                activeTab === tab.key
                  ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
        <div className="w-full sm:w-64">
          <SearchBar value={search} onChange={setSearch} placeholder="Search compliance..." />
        </div>
      </div>

      <Card>
        {loading ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">Loading...</p>
        ) : activeTab === 'frameworks' ? (
          frameworks.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">No compliance frameworks yet.</p>
          ) : (
            <div className="divide-y divide-gray-200 dark:divide-gray-800">
              {frameworks.map((fw) => (
                <div key={fw.id} className="py-4 flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{fw.name}</h3>
                      {fw.frameworkVersion && <Badge variant="info">v{fw.frameworkVersion}</Badge>}
                      <Badge variant="success">{fw.status}</Badge>
                    </div>
                    {fw.description && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{fw.description}</p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      {fw.requirements?.length || 0} requirements
                    </p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete('frameworks', fw.id)}>
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              ))}
            </div>
          )
        ) : activeTab === 'requirements' ? (
          requirements.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">No requirements yet.</p>
          ) : (
            <div className="divide-y divide-gray-200 dark:divide-gray-800">
              {requirements.map((req) => (
                <div key={req.id} className="py-4 flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="default">{req.code}</Badge>
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{req.title}</h3>
                      <Badge variant="warning">{req.complianceStatus}</Badge>
                    </div>
                    {req.description && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{req.description}</p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      {req.framework?.name || req.frameworkId}
                      {req.category ? ` · ${req.category}` : ''}
                    </p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete('requirements', req.id)}>
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              ))}
            </div>
          )
        ) : controls.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">No controls yet.</p>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-800">
            {controls.map((ctrl) => (
              <div key={ctrl.id} className="py-4 flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant="default">{ctrl.controlCode}</Badge>
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{ctrl.title}</h3>
                    <Badge variant="info">{ctrl.implementationStatus}</Badge>
                  </div>
                  {ctrl.description && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{ctrl.description}</p>
                  )}
                  {ctrl.controlType && (
                    <p className="text-xs text-gray-400 mt-1">Type: {ctrl.controlType}</p>
                  )}
                </div>
                <Button variant="ghost" size="sm" onClick={() => handleDelete('controls', ctrl.id)}>
                  <Trash2 className="w-4 h-4 text-red-500" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title={`Create ${activeTab === 'frameworks' ? 'Framework' : activeTab === 'requirements' ? 'Requirement' : 'Control'}`}
      >
        <div className="space-y-4">
          {activeTab === 'frameworks' && (
            <>
              <Input
                label="Name"
                value={form.name || ''}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. ISO 27001"
              />
              <Input
                label="Version"
                value={form.frameworkVersion || ''}
                onChange={(e) => setForm((f) => ({ ...f, frameworkVersion: e.target.value }))}
                placeholder="e.g. 2022"
              />
              <Input
                label="Description"
                value={form.description || ''}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </>
          )}
          {activeTab === 'requirements' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Framework
                </label>
                <select
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-white"
                  value={form.frameworkId || ''}
                  onChange={(e) => setForm((f) => ({ ...f, frameworkId: e.target.value }))}
                >
                  <option value="">Select framework...</option>
                  {frameworks.map((fw) => (
                    <option key={fw.id} value={fw.id}>
                      {fw.name}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                label="Code"
                value={form.code || ''}
                onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
                placeholder="e.g. A.5.1"
              />
              <Input
                label="Title"
                value={form.title || ''}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              />
              <Input
                label="Category"
                value={form.category || ''}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              />
              <Input
                label="Description"
                value={form.description || ''}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </>
          )}
          {activeTab === 'controls' && (
            <>
              <Input
                label="Control Code"
                value={form.controlCode || ''}
                onChange={(e) => setForm((f) => ({ ...f, controlCode: e.target.value }))}
                placeholder="e.g. CTRL-001"
              />
              <Input
                label="Title"
                value={form.title || ''}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              />
              <Input
                label="Control Type"
                value={form.controlType || ''}
                onChange={(e) => setForm((f) => ({ ...f, controlType: e.target.value }))}
                placeholder="e.g. Preventive, Detective"
              />
              <Input
                label="Description"
                value={form.description || ''}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate}>Create</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

import { useEffect, useState } from 'react';
import { orgsApi } from '../../api';
import { Button, Input, Card, Badge } from '../../components/ui';
import { toast } from '../../store/notificationStore';
import type { Organization } from '../../types';

type Tab = 'general' | 'security' | 'notifications';

export const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState<Tab>('general');
  const [org, setOrg] = useState<Partial<Organization>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    orgsApi.getCurrent().then((res) => setOrg(res.data)).catch(() => {});
  }, []);

  const handleSaveOrg = async () => {
    setLoading(true);
    try {
      await orgsApi.updateCurrent(org);
      toast.success('Organization settings saved');
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: 'general', label: 'General' },
    { key: 'security', label: 'Security' },
    { key: 'notifications', label: 'Notifications' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage your organization configuration</p>
      </div>

      <div className="flex gap-1 border-b border-gray-200 dark:border-gray-800">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.key
                ? 'border-primary-600 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'general' && (
        <Card>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Organization Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Organization Name"
              value={org.name || ''}
              onChange={(e) => setOrg((o) => ({ ...o, name: e.target.value }))}
            />
            <Input
              label="Domain"
              value={org.domain || ''}
              onChange={(e) => setOrg((o) => ({ ...o, domain: e.target.value }))}
              placeholder="company.com"
            />
            <Input
              label="Industry"
              value={org.industry || ''}
              onChange={(e) => setOrg((o) => ({ ...o, industry: e.target.value }))}
            />
            <Input
              label="Website"
              value={org.website || ''}
              onChange={(e) => setOrg((o) => ({ ...o, website: e.target.value }))}
              placeholder="https://company.com"
            />
            <Input
              label="Contact Email"
              type="email"
              value={org.contactEmail || ''}
              onChange={(e) => setOrg((o) => ({ ...o, contactEmail: e.target.value }))}
            />
          </div>
          <div className="mt-6 flex justify-end">
            <Button onClick={handleSaveOrg} loading={loading}>Save Changes</Button>
          </div>
        </Card>
      )}

      {activeTab === 'security' && (
        <Card>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Security Settings</h2>
          <div className="space-y-4">
            {[
              { title: 'Multi-Factor Authentication', desc: 'Require MFA for all organization members' },
              { title: 'SSO / SAML', desc: 'Single sign-on integration' },
              { title: 'Session Timeout', desc: 'Auto-logout after inactivity' },
            ].map((item) => (
              <div key={item.title} className="flex items-center justify-between p-4 rounded-lg border border-gray-200 dark:border-gray-800">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{item.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                </div>
                <Badge variant="warning">Coming Soon</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {activeTab === 'notifications' && (
        <Card>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Notification Preferences</h2>
          <div className="space-y-3">
            {['Email Notifications', 'In-App Notifications', 'Webhook Alerts'].map((item) => (
              <div key={item} className="flex items-center justify-between p-4 rounded-lg border border-gray-200 dark:border-gray-800">
                <p className="text-sm font-medium text-gray-900 dark:text-white">{item}</p>
                <Badge variant="warning">Coming Soon</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

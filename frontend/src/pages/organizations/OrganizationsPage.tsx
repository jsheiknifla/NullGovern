import { useEffect, useState } from 'react';
import { Building2, Globe, Mail, Users } from 'lucide-react';
import { orgsApi } from '../../api';
import { Badge, Button, Card, Input, StatCard } from '../../components/ui';
import { toast } from '../../store/notificationStore';
import type { Organization, User } from '../../types';

export const OrganizationsPage = () => {
  const [org, setOrg] = useState<Partial<Organization>>({});
  const [members, setMembers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [orgRes, membersRes] = await Promise.all([
        orgsApi.getCurrent(),
        orgsApi.getMembers().catch(() => ({ data: [] })),
      ]);
      setOrg(orgRes.data || {});
      const list = Array.isArray(membersRes.data)
        ? membersRes.data
        : membersRes.data?.data || [];
      setMembers(list);
    } catch {
      toast.error('Failed to load organization details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await orgsApi.updateCurrent(org);
      setOrg(res.data || org);
      toast.success('Organization updated');
    } catch {
      toast.error('Failed to update organization');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 text-sm text-gray-500 dark:text-gray-400">
        Loading organization...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Organization</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Manage your tenant profile and view organization members
          </p>
        </div>
        <Button onClick={handleSave} loading={saving}>
          Save Changes
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          title="Organization"
          value={org.name || '—'}
          icon={<Building2 className="w-5 h-5" />}
        />
        <StatCard
          title="Domain"
          value={org.domain || 'Not set'}
          icon={<Globe className="w-5 h-5" />}
        />
        <StatCard
          title="Members"
          value={members.length}
          icon={<Users className="w-5 h-5" />}
        />
      </div>

      <Card>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Organization Profile
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Organization Name"
            value={org.name || ''}
            onChange={(e) => setOrg((prev) => ({ ...prev, name: e.target.value }))}
          />
          <Input
            label="Domain"
            value={org.domain || ''}
            onChange={(e) => setOrg((prev) => ({ ...prev, domain: e.target.value }))}
            placeholder="company.com"
          />
          <Input
            label="Industry"
            value={org.industry || ''}
            onChange={(e) => setOrg((prev) => ({ ...prev, industry: e.target.value }))}
          />
          <Input
            label="Website"
            value={org.website || ''}
            onChange={(e) => setOrg((prev) => ({ ...prev, website: e.target.value }))}
            placeholder="https://company.com"
          />
          <Input
            label="Contact Email"
            type="email"
            value={org.contactEmail || ''}
            onChange={(e) => setOrg((prev) => ({ ...prev, contactEmail: e.target.value }))}
          />
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Members</h2>
          <Badge variant="default">{members.length} total</Badge>
        </div>
        {members.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">No members found.</p>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-800">
            {members.map((member) => (
              <div key={member.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {[member.firstName, member.lastName].filter(Boolean).join(' ') || member.email}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-0.5">
                    <Mail className="w-3.5 h-3.5" />
                    {member.email}
                  </p>
                </div>
                <Badge variant={member.isActive === false ? 'default' : 'success'}>
                  {member.isActive === false ? 'Inactive' : 'Active'}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

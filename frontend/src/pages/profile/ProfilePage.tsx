import { useEffect, useState } from 'react';
import { Shield, User as UserIcon } from 'lucide-react';
import { usersApi } from '../../api';
import { Badge, Button, Card, Input } from '../../components/ui';
import { toast } from '../../store/notificationStore';
import { useAuthStore } from '../../store/authStore';

export const ProfilePage = () => {
  const { user, permissions, roles, accessToken, refreshToken, login } = useAuthStore();
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    usersApi
      .getMe()
      .then((res) => {
        const data = res.data;
        if (!data) return;
        setFirstName(data.firstName || '');
        setLastName(data.lastName || '');
        setEmail(data.email || '');
      })
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await usersApi.updateMe({ firstName, lastName });
      if (user && accessToken && refreshToken) {
        login(
          {
            ...user,
            firstName: res.data?.firstName ?? firstName,
            lastName: res.data?.lastName ?? lastName,
          },
          accessToken,
          refreshToken,
          roles,
          permissions,
        );
      }
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Profile</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          View and update your personal account information
        </p>
      </div>

      <Card>
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center">
            <UserIcon className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              {[firstName, lastName].filter(Boolean).join(' ') || email || 'User'}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">{email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="First Name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
          <Input
            label="Last Name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
          <div className="md:col-span-2">
            <Input label="Email" value={email} disabled />
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <Button onClick={handleSave} loading={saving}>
            Save Profile
          </Button>
        </div>
      </Card>

      <Card>
        <div className="flex items-center gap-2 mb-3">
          <Shield className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Permissions ({permissions.length})
          </h2>
        </div>
        {permissions.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {permissions.map((perm) => (
              <Badge key={perm} variant="info">
                {perm}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            No explicit permissions assigned.
          </p>
        )}
      </Card>
    </div>
  );
};

import { useEffect, useState } from 'react';
import { rbacApi } from '../../api';
import type { Role, Permission } from '../../types';
import { Button, Badge, Modal, Input, Card } from '../../components/ui';
import { Plus, Shield, Trash2 } from 'lucide-react';
import { toast } from '../../store/notificationStore';

export const RbacPage = () => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    try {
      const [rolesRes, permsRes] = await Promise.all([rbacApi.getRoles(), rbacApi.getPermissions()]);
      setRoles(rolesRes.data);
      setPermissions(permsRes.data);
    } catch {
      // silently fail — user may not have permission yet
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreateRole = async () => {
    if (!newRoleName.trim()) return;
    setLoading(true);
    try {
      await rbacApi.createRole({ name: newRoleName, description: newRoleDesc });
      toast.success('Role created');
      setShowCreateModal(false);
      setNewRoleName('');
      setNewRoleDesc('');
      fetchData();
    } catch {
      toast.error('Failed to create role');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRole = async (id: string) => {
    if (!confirm('Delete this role?')) return;
    try {
      await rbacApi.deleteRole(id);
      toast.success('Role deleted');
      if (selectedRole?.id === id) setSelectedRole(null);
      fetchData();
    } catch {
      toast.error('Cannot delete system role');
    }
  };

  const groupedPermissions = permissions.reduce<Record<string, Permission[]>>((acc, p) => {
    if (!acc[p.module]) acc[p.module] = [];
    acc[p.module].push(p);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Roles & Permissions</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage access control for your organization</p>
        </div>
        <Button icon={<Plus className="w-4 h-4" />} onClick={() => setShowCreateModal(true)}>
          New Role
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Roles list */}
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider px-1">Roles</h2>
          {roles.map((role) => (
            <div
              key={role.id}
              onClick={() => setSelectedRole(role)}
              className={`flex items-center justify-between p-4 rounded-lg border cursor-pointer transition-colors ${
                selectedRole?.id === role.id
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-gray-300 dark:hover:border-gray-700'
              }`}
            >
              <div className="flex items-center gap-3">
                <Shield className="w-4 h-4 text-primary-500" />
                <div>
                  <p className="font-medium text-gray-900 dark:text-white text-sm">{role.name}</p>
                  <p className="text-xs text-gray-500">{role.permissions?.length ?? 0} permissions</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {role.isSystemRole && <Badge variant="purple">System</Badge>}
                {!role.isSystemRole && (
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDeleteRole(role.id); }}
                    className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Permissions for selected role */}
        <div className="lg:col-span-2">
          {selectedRole ? (
            <Card>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900 dark:text-white">{selectedRole.name} — Permissions</h2>
              </div>
              <div className="space-y-4">
                {Object.entries(groupedPermissions).map(([module, perms]) => (
                  <div key={module}>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{module}</p>
                    <div className="flex flex-wrap gap-2">
                      {perms.map((perm) => {
                        const hasIt = selectedRole.permissions?.some((p) => p.id === perm.id);
                        return (
                          <Badge key={perm.id} variant={hasIt ? 'success' : 'default'}>
                            {perm.action}
                          </Badge>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ) : (
            <Card className="flex items-center justify-center h-48 text-gray-400 text-sm">
              Select a role to view its permissions
            </Card>
          )}
        </div>
      </div>

      <Modal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Role"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowCreateModal(false)}>Cancel</Button>
            <Button onClick={handleCreateRole} loading={loading}>Create Role</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Role Name" value={newRoleName} onChange={(e) => setNewRoleName(e.target.value)} placeholder="e.g. Compliance Manager" />
          <Input label="Description" value={newRoleDesc} onChange={(e) => setNewRoleDesc(e.target.value)} placeholder="Optional description" />
        </div>
      </Modal>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Folder, FolderOpen, Plus, Trash2, ChevronRight, ChevronDown } from 'lucide-react';
import { Button, Card, Modal, Input } from '../../components/ui';
import { documentsApi } from '../../api';
import type { DocumentFolder } from '../../types';

const FolderNode: React.FC<{
  folder: DocumentFolder;
  depth: number;
  onDelete: (id: string) => void;
}> = ({ folder, depth, onDelete }) => {
  const [open, setOpen] = useState(false);
  const hasChildren = folder.children && folder.children.length > 0;

  return (
    <div>
      <div
        className="flex items-center gap-2 py-2 px-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer group"
        style={{ paddingLeft: `${depth * 16 + 12}px` }}
      >
        <button onClick={() => setOpen(!open)} className="text-gray-400">
          {hasChildren ? (open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />) : <span className="w-3.5" />}
        </button>
        {open ? <FolderOpen className="w-4 h-4 text-yellow-500" /> : <Folder className="w-4 h-4 text-yellow-500" />}
        <Link
          to={`/documents?folderId=${folder.id}`}
          className="flex-1 text-sm font-medium text-gray-900 dark:text-white hover:text-primary-600 truncate"
        >
          {folder.name}
        </Link>
        <span className="text-xs text-gray-400 hidden group-hover:inline">{folder.path}</span>
        <button
          onClick={() => onDelete(folder.id)}
          className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-opacity"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
      {open && hasChildren && folder.children!.map((child) => (
        <FolderNode key={child.id} folder={child} depth={depth + 1} onDelete={onDelete} />
      ))}
    </div>
  );
};

export const FolderExplorerPage: React.FC = () => {
  const [tree, setTree] = useState<DocumentFolder[]>([]);
  const [loading, setLoading] = useState(true);
  const [createModal, setCreateModal] = useState(false);
  const [folderName, setFolderName] = useState('');
  const [parentId, setParentId] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => {
    documentsApi.getFolderTree().then((r) => setTree(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    if (!folderName) return;
    setSaving(true);
    await documentsApi.createFolder({ name: folderName, parentId: parentId || undefined });
    setSaving(false);
    setCreateModal(false);
    setFolderName('');
    setParentId('');
    load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this folder? It must be empty.')) return;
    await documentsApi.deleteFolder(id);
    load();
  };

  return (
    <div className="p-6 max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Folder Explorer</h1>
        <div className="flex gap-2">
          <Link to="/documents"><Button variant="outline" size="sm">← Documents</Button></Link>
          <Button size="sm" icon={<Plus className="w-4 h-4" />} onClick={() => setCreateModal(true)}>New Folder</Button>
        </div>
      </div>

      <Card>
        {loading ? (
          <p className="text-gray-500 text-sm">Loading...</p>
        ) : tree.length === 0 ? (
          <div className="text-center py-8">
            <Folder className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500 text-sm">No folders yet. Create one to organize your documents.</p>
          </div>
        ) : (
          tree.map((folder) => <FolderNode key={folder.id} folder={folder} depth={0} onDelete={handleDelete} />)
        )}
      </Card>

      <Modal
        open={createModal}
        onClose={() => setCreateModal(false)}
        title="Create Folder"
        footer={
          <>
            <Button variant="outline" onClick={() => setCreateModal(false)}>Cancel</Button>
            <Button loading={saving} onClick={handleCreate}>Create</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Folder Name" value={folderName} onChange={(e) => setFolderName(e.target.value)} placeholder="e.g. Legal Documents" autoFocus />
          <Input label="Parent Folder ID (optional)" value={parentId} onChange={(e) => setParentId(e.target.value)} placeholder="Leave blank for root" />
        </div>
      </Modal>
    </div>
  );
};

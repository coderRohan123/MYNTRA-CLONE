import React, { useEffect, useState } from 'react';
import {
  getAttributes,
  createAttribute,
  updateAttribute,
  deleteAttribute,
} from '@/lib/api';

interface Attribute {
  id: string;
  name: string;
  description?: string;
}

export default function AttributeManagementTab() {
  const [attributes, setAttributes] = useState<Attribute[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const fetchAttributes = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getAttributes();
      setAttributes(res.data);
    } catch {
      setError('Failed to load attributes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttributes();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      await createAttribute({ name: newName, description: newDescription });
      setNewName('');
      setNewDescription('');
      fetchAttributes();
    } catch {
      setError('Failed to add attribute');
    }
  };

  const handleEdit = (attr: Attribute) => {
    setEditId(attr.id);
    setEditName(attr.name);
    setEditDescription(attr.description || '');
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editId) return;
    try {
      await updateAttribute(editId, { name: editName, description: editDescription });
      setEditId(null);
      setEditName('');
      setEditDescription('');
      fetchAttributes();
    } catch {
      setError('Failed to update attribute');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this attribute?')) return;
    try {
      await deleteAttribute(id);
      fetchAttributes();
    } catch {
      setError('Failed to delete attribute');
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Attribute Management</h2>
      {error && <div className="text-red-600 mb-2">{error}</div>}
      <form onSubmit={handleAdd} className="mb-6 flex gap-2 flex-wrap">
        <input
          type="text"
          placeholder="Attribute name"
          value={newName}
          onChange={e => setNewName(e.target.value)}
          className="border px-2 py-1 rounded"
          required
        />
        <input
          type="text"
          placeholder="Description (optional)"
          value={newDescription}
          onChange={e => setNewDescription(e.target.value)}
          className="border px-2 py-1 rounded"
        />
        <button type="submit" className="bg-blue-600 text-white px-4 py-1 rounded">Add</button>
      </form>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <table className="min-w-full border text-sm">
          <thead>
            <tr className="bg-orange-500 dark:bg-orange-600 text-white font-bold">
              <th className="border px-2 py-1">Name</th>
              <th className="border px-2 py-1">Description</th>
              <th className="border px-2 py-1">Actions</th>
            </tr>
          </thead>
          <tbody>
            {attributes.map(attr => (
              <tr key={attr.id}>
                <td className="border px-2 py-1">
                  {editId === attr.id ? (
                    <input
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      className="border px-1 py-0.5 rounded"
                    />
                  ) : (
                    attr.name
                  )}
                </td>
                <td className="border px-2 py-1">
                  {editId === attr.id ? (
                    <input
                      value={editDescription}
                      onChange={e => setEditDescription(e.target.value)}
                      className="border px-1 py-0.5 rounded"
                    />
                  ) : (
                    attr.description
                  )}
                </td>
                <td className="border px-2 py-1">
                  {editId === attr.id ? (
                    <>
                      <button onClick={handleUpdate} className="bg-green-600 text-white px-2 py-0.5 rounded mr-2">Save</button>
                      <button onClick={() => setEditId(null)} className="bg-gray-400 text-white px-2 py-0.5 rounded">Cancel</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => handleEdit(attr)} className="bg-yellow-500 text-white px-2 py-0.5 rounded mr-2">Edit</button>
                      <button onClick={() => handleDelete(attr.id)} className="bg-red-600 text-white px-2 py-0.5 rounded">Delete</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
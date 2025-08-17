import React, { useEffect, useState } from 'react';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '@/lib/api';

interface Category {
  id: string;
  name: string;
  description?: string;
}

export default function CategoryManagementTab() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const fetchCategories = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getCategories();
      setCategories(res.data);
    } catch {
      setError('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      await createCategory({ name: newName, description: newDescription });
      setNewName('');
      setNewDescription('');
      fetchCategories();
    } catch {
      setError('Failed to add category');
    }
  };

  const handleEdit = (cat: Category) => {
    setEditId(cat.id);
    setEditName(cat.name);
    setEditDescription(cat.description || '');
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editId) return;
    try {
      await updateCategory(editId, { name: editName, description: editDescription });
      setEditId(null);
      setEditName('');
      setEditDescription('');
      fetchCategories();
    } catch {
      setError('Failed to update category');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await deleteCategory(id);
      fetchCategories();
    } catch {
      setError('Failed to delete category');
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Category Management</h2>
      {error && <div className="text-red-600 mb-2">{error}</div>}
      <form onSubmit={handleAdd} className="mb-6 flex gap-2 flex-wrap">
        <input
          type="text"
          placeholder="Category name"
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
            {categories.map(cat => (
              <tr key={cat.id}>
                <td className="border px-2 py-1">
                  {editId === cat.id ? (
                    <input
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      className="border px-1 py-0.5 rounded"
                    />
                  ) : (
                    cat.name
                  )}
                </td>
                <td className="border px-2 py-1">
                  {editId === cat.id ? (
                    <input
                      value={editDescription}
                      onChange={e => setEditDescription(e.target.value)}
                      className="border px-1 py-0.5 rounded"
                    />
                  ) : (
                    cat.description
                  )}
                </td>
                <td className="border px-2 py-1">
                  {editId === cat.id ? (
                    <>
                      <button onClick={handleUpdate} className="bg-green-600 text-white px-2 py-0.5 rounded mr-2">Save</button>
                      <button onClick={() => setEditId(null)} className="bg-gray-400 text-white px-2 py-0.5 rounded">Cancel</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => handleEdit(cat)} className="bg-yellow-500 text-white px-2 py-0.5 rounded mr-2">Edit</button>
                      <button onClick={() => handleDelete(cat.id)} className="bg-red-600 text-white px-2 py-0.5 rounded">Delete</button>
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
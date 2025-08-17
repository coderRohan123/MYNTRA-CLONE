import React, { useEffect, useState } from 'react';
import {
  getSubcategories,
  createSubcategory,
  updateSubcategory,
  deleteSubcategory,
  getCategories,
} from '@/lib/api';

interface Subcategory {
  id: string;
  name: string;
  description?: string;
  categoryId: string;
}
interface Category {
  id: string;
  name: string;
}

export default function SubcategoryManagementTab() {
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newCategoryId, setNewCategoryId] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCategoryId, setEditCategoryId] = useState('');

  const fetchAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [subRes, catRes] = await Promise.all([
        getSubcategories(),
        getCategories(),
      ]);
      setSubcategories(subRes.data);
      setCategories(catRes.data);
    } catch {
      setError('Failed to load subcategories or categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newCategoryId) return;
    try {
      await createSubcategory({ name: newName, description: newDescription, categoryId: newCategoryId });
      setNewName('');
      setNewDescription('');
      setNewCategoryId('');
      fetchAll();
    } catch {
      setError('Failed to add subcategory');
    }
  };

  const handleEdit = (sub: Subcategory) => {
    setEditId(sub.id);
    setEditName(sub.name);
    setEditDescription(sub.description || '');
    setEditCategoryId(sub.categoryId);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editId || !editCategoryId) return;
    try {
      await updateSubcategory(editId, { name: editName, description: editDescription, categoryId: editCategoryId });
      setEditId(null);
      setEditName('');
      setEditDescription('');
      setEditCategoryId('');
      fetchAll();
    } catch {
      setError('Failed to update subcategory');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this subcategory?')) return;
    try {
      await deleteSubcategory(id);
      fetchAll();
    } catch {
      setError('Failed to delete subcategory');
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Subcategory Management</h2>
      {error && <div className="text-red-600 mb-2">{error}</div>}
      <form onSubmit={handleAdd} className="mb-6 flex gap-2 flex-wrap">
        <input
          type="text"
          placeholder="Subcategory name"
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
        <select
          value={newCategoryId}
          onChange={e => setNewCategoryId(e.target.value)}
          className="border px-2 py-1 rounded"
          required
        >
          <option value="">Select category</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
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
              <th className="border px-2 py-1">Category</th>
              <th className="border px-2 py-1">Actions</th>
            </tr>
          </thead>
          <tbody>
            {subcategories.map(sub => (
              <tr key={sub.id}>
                <td className="border px-2 py-1">
                  {editId === sub.id ? (
                    <input
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      className="border px-1 py-0.5 rounded"
                    />
                  ) : (
                    sub.name
                  )}
                </td>
                <td className="border px-2 py-1">
                  {editId === sub.id ? (
                    <input
                      value={editDescription}
                      onChange={e => setEditDescription(e.target.value)}
                      className="border px-1 py-0.5 rounded"
                    />
                  ) : (
                    sub.description
                  )}
                </td>
                <td className="border px-2 py-1">
                  {editId === sub.id ? (
                    <select
                      value={editCategoryId}
                      onChange={e => setEditCategoryId(e.target.value)}
                      className="border px-1 py-0.5 rounded"
                      required
                    >
                      <option value="">Select category</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  ) : (
                    categories.find(cat => cat.id === sub.categoryId)?.name || '—'
                  )}
                </td>
                <td className="border px-2 py-1">
                  {editId === sub.id ? (
                    <>
                      <button onClick={handleUpdate} className="bg-green-600 text-white px-2 py-0.5 rounded mr-2">Save</button>
                      <button onClick={() => setEditId(null)} className="bg-gray-400 text-white px-2 py-0.5 rounded">Cancel</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => handleEdit(sub)} className="bg-yellow-500 text-white px-2 py-0.5 rounded mr-2">Edit</button>
                      <button onClick={() => handleDelete(sub.id)} className="bg-red-600 text-white px-2 py-0.5 rounded">Delete</button>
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
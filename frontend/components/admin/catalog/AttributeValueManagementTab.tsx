import React, { useEffect, useState } from 'react';
import {
  getAttributes,
  getAttributeValues,
  createAttributeValue,
  updateAttributeValue,
  deleteAttributeValue,
} from '@/lib/api';

interface Attribute {
  id: string;
  name: string;
}
interface AttributeValue {
  id: string;
  value: string;
  attributeId: string;
}

export default function AttributeValueManagementTab() {
  const [attributes, setAttributes] = useState<Attribute[]>([]);
  const [selectedAttributeId, setSelectedAttributeId] = useState('');
  const [values, setValues] = useState<AttributeValue[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [newValue, setNewValue] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  useEffect(() => {
    getAttributes().then(res => setAttributes(res.data));
  }, []);

  useEffect(() => {
    if (selectedAttributeId) {
      setLoading(true);
      getAttributeValues(selectedAttributeId)
        .then(res => setValues(res.data))
        .catch(() => setError('Failed to load values'))
        .finally(() => setLoading(false));
    } else {
      setValues([]);
    }
  }, [selectedAttributeId]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newValue.trim() || !selectedAttributeId) return;
    try {
      await createAttributeValue({ attributeId: selectedAttributeId, value: newValue });
      setNewValue('');
      const res = await getAttributeValues(selectedAttributeId);
      setValues(res.data);
    } catch {
      setError('Failed to add value');
    }
  };

  const handleEdit = (val: AttributeValue) => {
    setEditId(val.id);
    setEditValue(val.value);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editId) return;
    try {
      await updateAttributeValue(editId, { value: editValue });
      setEditId(null);
      setEditValue('');
      const res = await getAttributeValues(selectedAttributeId);
      setValues(res.data);
    } catch {
      setError('Failed to update value');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this value?')) return;
    try {
      await deleteAttributeValue(id);
      const res = await getAttributeValues(selectedAttributeId);
      setValues(res.data);
    } catch {
      setError('Failed to delete value');
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Attribute Value Management</h2>
      {error && <div className="text-red-600 mb-2">{error}</div>}
      <div className="mb-4">
        <select
          value={selectedAttributeId}
          onChange={e => setSelectedAttributeId(e.target.value)}
          className="border px-2 py-1 rounded"
        >
          <option value="">Select attribute</option>
          {attributes.map(attr => (
            <option key={attr.id} value={attr.id}>{attr.name}</option>
          ))}
        </select>
      </div>
      {selectedAttributeId && (
        <form onSubmit={handleAdd} className="mb-6 flex gap-2 flex-wrap">
          <input
            type="text"
            placeholder="New value"
            value={newValue}
            onChange={e => setNewValue(e.target.value)}
            className="border px-2 py-1 rounded"
            required
          />
          <button type="submit" className="bg-blue-600 text-white px-4 py-1 rounded">Add</button>
        </form>
      )}
      {loading ? (
        <div>Loading...</div>
      ) : (
        <table className="min-w-full border text-sm">
          <thead>
            <tr className="bg-orange-500 dark:bg-orange-600 text-white font-bold">
              <th className="border px-2 py-1">Value</th>
              <th className="border px-2 py-1">Actions</th>
            </tr>
          </thead>
          <tbody>
            {values.map(val => (
              <tr key={val.id}>
                <td className="border px-2 py-1">
                  {editId === val.id ? (
                    <input
                      value={editValue}
                      onChange={e => setEditValue(e.target.value)}
                      className="border px-1 py-0.5 rounded"
                    />
                  ) : (
                    val.value
                  )}
                </td>
                <td className="border px-2 py-1">
                  {editId === val.id ? (
                    <>
                      <button onClick={handleUpdate} className="bg-green-600 text-white px-2 py-0.5 rounded mr-2">Save</button>
                      <button onClick={() => setEditId(null)} className="bg-gray-400 text-white px-2 py-0.5 rounded">Cancel</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => handleEdit(val)} className="bg-yellow-500 text-white px-2 py-0.5 rounded mr-2">Edit</button>
                      <button onClick={() => handleDelete(val.id)} className="bg-red-600 text-white px-2 py-0.5 rounded">Delete</button>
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
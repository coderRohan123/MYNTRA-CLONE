import React, { useEffect, useState } from 'react';
import {
  getVariants,
  createVariant,
  updateVariant,
  deleteVariant,
  getProducts,
} from '@/lib/api';

interface Variant {
  id: string;
  sku?: string;
  price?: number;
  stockQuantity?: number;
  productId: string;
}
interface Product {
  id: string;
  name: string;
}

export default function VariantManagementTab() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [variants, setVariants] = useState<Variant[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [newSku, setNewSku] = useState('');
  const [newPrice, setNewPrice] = useState<number | ''>('');
  const [newStock, setNewStock] = useState<number | ''>('');
  const [editId, setEditId] = useState<string | null>(null);
  const [editSku, setEditSku] = useState('');
  const [editPrice, setEditPrice] = useState<number | ''>('');
  const [editStock, setEditStock] = useState<number | ''>('');

  useEffect(() => {
    getProducts().then(res => setProducts(res.data.items || res.data));
  }, []);

  useEffect(() => {
    if (selectedProductId) {
      setLoading(true);
      getVariants(selectedProductId)
        .then(res => {
          // Map stockQuantity to stock for frontend compatibility
          const variants = (res.data || []).map((v: unknown) => {
            if (typeof v === 'object' && v !== null && 'stockQuantity' in v) {
              const variant = v as Record<string, unknown>;
              return {
                ...variant,
                stock: variant.stockQuantity !== undefined && variant.stockQuantity !== null ? Number(variant.stockQuantity) : undefined,
              };
            }
            return v;
          });
          setVariants(variants);
        })
        .catch(() => setError('Failed to load variants'))
        .finally(() => setLoading(false));
    } else {
      setVariants([]);
    }
  }, [selectedProductId]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId) return;
    try {
      await createVariant({
        productId: selectedProductId,
        sku: newSku,
        price: newPrice ? Number(newPrice) : undefined,
        stockQuantity: newStock !== '' && newStock !== undefined && newStock !== null ? Number(newStock) : undefined,
      });
      setNewSku('');
      setNewPrice('');
      setNewStock('');
      const res = await getVariants(selectedProductId);
      setVariants(res.data);
    } catch {
      setError('Failed to add variant');
    }
  };

  const handleEdit = (variant: Variant) => {
    setEditId(variant.id);
    setEditSku(variant.sku || '');
    setEditPrice(variant.price ?? '');
    setEditStock(variant.stockQuantity ?? '');
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editId) return;
    try {
      await updateVariant(editId, {
        sku: editSku,
        price: editPrice ? Number(editPrice) : undefined,
        stockQuantity: editStock !== '' && editStock !== undefined && editStock !== null ? Number(editStock) : undefined,
      });
      setEditId(null);
      setEditSku('');
      setEditPrice('');
      setEditStock('');
      const res = await getVariants(selectedProductId);
      setVariants(res.data);
    } catch {
      setError('Failed to update variant');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this variant?')) return;
    try {
      await deleteVariant(id);
      const res = await getVariants(selectedProductId);
      setVariants(res.data);
    } catch {
      setError('Failed to delete variant');
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Variant Management</h2>
      {error && <div className="text-red-600 mb-2">{error}</div>}
      <div className="mb-4">
        <select
          value={selectedProductId}
          onChange={e => setSelectedProductId(e.target.value)}
          className="border px-2 py-1 rounded"
        >
          <option value="">Select product</option>
          {products.map(prod => (
            <option key={prod.id} value={prod.id}>{prod.name}</option>
          ))}
        </select>
      </div>
      {selectedProductId && (
        <form onSubmit={handleAdd} className="mb-6 flex gap-2 flex-wrap">
          <input
            type="text"
            placeholder="SKU (optional)"
            value={newSku}
            onChange={e => setNewSku(e.target.value)}
            className="border px-2 py-1 rounded"
          />
          <input
            type="number"
            placeholder="Price (optional)"
            value={newPrice}
            onChange={e => setNewPrice(e.target.value === '' ? '' : Number(e.target.value))}
            className="border px-2 py-1 rounded"
            min="0"
            step="0.01"
          />
          <input
            type="number"
            placeholder="Stock (optional)"
            value={newStock}
            onChange={e => setNewStock(e.target.value === '' ? '' : Number(e.target.value))}
            className="border px-2 py-1 rounded"
            min="0"
            step="1"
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
              <th className="border px-2 py-1">SKU</th>
              <th className="border px-2 py-1">Price</th>
              <th className="border px-2 py-1">Stock</th>
              <th className="border px-2 py-1">Actions</th>
            </tr>
          </thead>
          <tbody>
            {variants.map(variant => (
              <tr key={variant.id}>
                <td className="border px-2 py-1">
                  {editId === variant.id ? (
                    <input
                      value={editSku}
                      onChange={e => setEditSku(e.target.value)}
                      className="border px-1 py-0.5 rounded"
                    />
                  ) : (
                    variant.sku
                  )}
                </td>
                <td className="border px-2 py-1">
                  {editId === variant.id ? (
                    <input
                      type="number"
                      value={editPrice}
                      onChange={e => setEditPrice(e.target.value === '' ? '' : Number(e.target.value))}
                      className="border px-1 py-0.5 rounded"
                      min="0"
                      step="0.01"
                    />
                  ) : (
                    variant.price
                  )}
                </td>
                <td className="border px-2 py-1">
                  {editId === variant.id ? (
                    <input
                      type="number"
                      value={editStock}
                      onChange={e => setEditStock(e.target.value === '' ? '' : Number(e.target.value))}
                      className="border px-1 py-0.5 rounded"
                      min="0"
                      step="1"
                    />
                  ) : (
                    variant.stockQuantity !== undefined && variant.stockQuantity !== null
                      ? variant.stockQuantity
                      : <span className="text-gray-400">—</span>
                  )}
                </td>
                <td className="border px-2 py-1">
                  {editId === variant.id ? (
                    <>
                      <button onClick={handleUpdate} className="bg-green-600 text-white px-2 py-0.5 rounded mr-2">Save</button>
                      <button onClick={() => setEditId(null)} className="bg-gray-400 text-white px-2 py-0.5 rounded">Cancel</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => handleEdit(variant)} className="bg-yellow-500 text-white px-2 py-0.5 rounded mr-2">Edit</button>
                      <button onClick={() => handleDelete(variant.id)} className="bg-red-600 text-white px-2 py-0.5 rounded">Delete</button>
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
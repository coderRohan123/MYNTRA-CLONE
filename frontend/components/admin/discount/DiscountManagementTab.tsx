import React, { useEffect, useState } from 'react';
import {
  getDiscounts,
  createDiscount,
  updateDiscount,
  deleteDiscount,
  getDiscountStats,
  getProducts,
  getCategories,
  getSubcategories
} from '@/lib/api';

function getStatus(discount: any) {
  const now = new Date();
  const start = discount.startDate ? new Date(discount.startDate) : null;
  const end = discount.endDate ? new Date(discount.endDate) : null;
  if (end && end < now) return 'expired';
  if (start && start > now) return 'upcoming';
  if (discount.isActive === false) return 'inactive';
  return 'active';
}

export default function DiscountManagementTab() {
  const [discounts, setDiscounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingDiscount, setEditingDiscount] = useState<any>(null);
  const [form, setForm] = useState({
    code: '',
    type: 'fixed',
    value: '',
    endDate: '',
    usageLimit: '',
    perUserLimit: '',
    maxUnitsPerItem: '',
    productId: '',
    categoryId: '',
    subcategoryId: '',
  });
  const [filter, setFilter] = useState({
    status: 'all',
    type: 'all',
    search: '',
    startDate: '',
    endDate: ''
  });
  const [showStats, setShowStats] = useState(false);
  const [statsData, setStatsData] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [subcategories, setSubcategories] = useState<any[]>([]);
  const [dropdownLoading, setDropdownLoading] = useState(true);

  useEffect(() => {
    fetchDiscounts();
    fetchDropdowns();
  }, []);

  const fetchDiscounts = async () => {
    setLoading(true);
    try {
      const res = await getDiscounts();
      setDiscounts(res.data);
    } catch (e) {}
    setLoading(false);
  };

  const fetchDropdowns = async () => {
    setDropdownLoading(true);
    try {
      const [productsRes, categoriesRes, subcategoriesRes] = await Promise.all([
        getProducts(),
        getCategories(),
        getSubcategories(),
      ]);
      setProducts(productsRes.data.items || productsRes.data || []);
      setCategories(categoriesRes.data.items || categoriesRes.data || []);
      setSubcategories(subcategoriesRes.data.items || subcategoriesRes.data || []);
    } catch (e) {}
    setDropdownLoading(false);
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    // Mutually exclusive logic
    if (name === 'productId' && value) {
      setForm(f => ({ ...f, productId: value, categoryId: '', subcategoryId: '' }));
    } else if (name === 'categoryId' && value) {
      setForm(f => ({ ...f, categoryId: value, productId: '', subcategoryId: '' }));
    } else if (name === 'subcategoryId' && value) {
      setForm(f => ({ ...f, subcategoryId: value, productId: '' }));
    } else if ((name === 'productId' || name === 'categoryId' || name === 'subcategoryId') && !value) {
      setForm(f => ({ ...f, [name]: '' }));
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleCreateOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setShowForm(false);
    try {
      const payload: any = {
        code: form.code,
        type: form.type,
        value: Number(form.value),
        usageLimit: form.usageLimit ? Number(form.usageLimit) : undefined,
        perUserLimit: form.perUserLimit ? Number(form.perUserLimit) : undefined,
        maxUnitsPerItem: form.maxUnitsPerItem ? Number(form.maxUnitsPerItem) : undefined,
        expiresAt: form.endDate ? new Date(form.endDate).toISOString() : undefined,
      };
      if (form.productId) payload.productId = Number(form.productId);
      if (form.categoryId) payload.categoryId = Number(form.categoryId);
      if (form.subcategoryId) payload.subcategoryId = Number(form.subcategoryId);
      if (editingDiscount) {
        await updateDiscount(editingDiscount.id, payload);
      } else {
        await createDiscount(payload);
      }
      fetchDiscounts();
    } catch (e) {}
  };

  const handleEdit = (discount: any) => {
    setEditingDiscount(discount);
    setForm({
      code: discount.code,
      type: discount.type,
      value: discount.value,
      endDate: discount.expiresAt || '',
      usageLimit: discount.usageLimit || '',
      perUserLimit: discount.perUserLimit || '',
      maxUnitsPerItem: discount.maxUnitsPerItem || '',
      productId: discount.productId || '',
      categoryId: discount.categoryId || '',
      subcategoryId: discount.subcategoryId || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this discount code?')) return;
    try {
      await deleteDiscount(id);
      fetchDiscounts();
    } catch (e) {}
  };

  const handleShowStats = async (id: string) => {
    try {
      const res = await getDiscountStats(id);
      setStatsData(res.data);
      setShowStats(true);
    } catch (e) {}
  };

  // Filtering logic
  const filteredDiscounts = discounts.filter((d) => {
    // Status filter
    const status = getStatus(d);
    if (filter.status !== 'all' && filter.status !== status) return false;
    // Type filter
    if (filter.type !== 'all' && d.type !== filter.type) return false;
    // Search by code
    if (filter.search && !d.code.toLowerCase().includes(filter.search.toLowerCase())) return false;
    // Date range
    if (filter.startDate && (!d.startDate || d.startDate < filter.startDate)) return false;
    if (filter.endDate && (!d.endDate || d.endDate > filter.endDate)) return false;
    return true;
  });

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Discount Management</h2>
        <button
          className="bg-pink-600 text-white px-4 py-2 rounded hover:bg-pink-700"
          onClick={() => { setShowForm(true); setEditingDiscount(null); setForm({ code: '', type: 'fixed', value: '', endDate: '', usageLimit: '', perUserLimit: '', maxUnitsPerItem: '', productId: '', categoryId: '', subcategoryId: '' }); }}
        >
          + Create Discount
        </button>
      </div>
      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-4">
        <select
          className="border px-2 py-1 rounded"
          value={filter.status}
          onChange={e => setFilter(f => ({ ...f, status: e.target.value }))}
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="expired">Expired</option>
          <option value="upcoming">Upcoming</option>
          <option value="inactive">Inactive</option>
        </select>
        <select
          className="border px-2 py-1 rounded"
          value={filter.type}
          onChange={e => setFilter(f => ({ ...f, type: e.target.value }))}
        >
          <option value="all">All Types</option>
          <option value="fixed">Flat</option>
          <option value="percentage">Percent</option>
        </select>
        <input
          className="border px-2 py-1 rounded"
          placeholder="Search by code..."
          value={filter.search}
          onChange={e => setFilter(f => ({ ...f, search: e.target.value }))}
        />
        <input
          type="date"
          className="border px-2 py-1 rounded"
          value={filter.startDate}
          onChange={e => setFilter(f => ({ ...f, startDate: e.target.value }))}
        />
        <input
          type="date"
          className="border px-2 py-1 rounded"
          value={filter.endDate}
          onChange={e => setFilter(f => ({ ...f, endDate: e.target.value }))}
        />
      </div>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-800">
            <thead className="bg-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Code</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Value</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Start/End</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Usage
                  <span className="ml-1 text-gray-400" title="Total allowed uses across all users">?</span>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Per User Limit
                  <span className="ml-1 text-gray-400" title="Maximum times a single user can use this code">?</span>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subcategory</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-gray-900 divide-y divide-gray-800">
              {filteredDiscounts.map((d) => (
                <tr key={d.id}>
                  <td className="px-6 py-4 whitespace-nowrap font-mono">{d.code}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{d.type === 'percentage' ? 'Percent' : 'Flat'}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{d.type === 'percentage' ? `${d.value}%` : `₹${d.value}`}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{
                    d.expiresAt ? new Date(d.expiresAt).toLocaleDateString() : '—'
                  }</td>
                  <td className="px-6 py-4 whitespace-nowrap">{d.usedCount}/{d.usageLimit}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{d.perUserLimit || '—'}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{
                    d.productId ? (products.find((p: any) => p.id == d.productId)?.name || d.productId) : '—'
                  }</td>
                  <td className="px-6 py-4 whitespace-nowrap">{
                    d.categoryId ? (categories.find((c: any) => c.id == d.categoryId)?.name || d.categoryId) : '—'
                  }</td>
                  <td className="px-6 py-4 whitespace-nowrap">{
                    d.subcategoryId ? (subcategories.find((sc: any) => sc.id == d.subcategoryId)?.name || d.subcategoryId) : '—'
                  }</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${getStatus(d) === 'active' ? 'bg-green-100 text-green-800' : getStatus(d) === 'expired' ? 'bg-gray-200 text-gray-600' : getStatus(d) === 'upcoming' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-500'}`}>{getStatus(d).charAt(0).toUpperCase() + getStatus(d).slice(1)}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap space-x-2">
                    <button className="text-indigo-600 hover:text-indigo-900" onClick={() => handleEdit(d)}>Edit</button>
                    <button className="text-red-600 hover:text-red-900" onClick={() => handleDelete(d.id)}>Delete</button>
                    <button className="text-pink-600 hover:text-pink-800" onClick={() => handleShowStats(d.id)}>Stats</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Stats Modal */}
      {showStats && statsData && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-gray-900 rounded-lg shadow-lg p-8 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Discount Usage Stats</h3>
            <div className="space-y-2">
              <div><span className="font-medium">Total Usage:</span> {statsData.totalUsage}</div>
              <div><span className="font-medium">Unique Users:</span> {statsData.uniqueUsers}</div>
              <div><span className="font-medium">Avg Usage/User:</span> {statsData.averageUsagePerUser}</div>
            </div>
            <div className="flex justify-end mt-6">
              <button className="px-4 py-2 rounded bg-pink-600 text-white" onClick={() => setShowStats(false)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Create/Edit Discount Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-gray-900 rounded-lg shadow-lg p-8 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">{editingDiscount ? 'Edit Discount' : 'Create Discount'}</h3>
            <form onSubmit={handleCreateOrUpdate} className="bg-gray-800 p-6 rounded-lg mb-8 max-h-[80vh] overflow-y-auto">
              <div>
                <label className="block text-sm font-medium text-gray-700">Code</label>
                <input name="code" value={form.code} onChange={handleFormChange} className="w-full border px-3 py-2 rounded bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-pink-500 placeholder-gray-500 dark:placeholder-gray-400" required placeholder="Code" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Type</label>
                <select name="type" value={form.type} onChange={handleFormChange} className="w-full border px-3 py-2 rounded bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-pink-500 placeholder-gray-500 dark:placeholder-gray-400">
                  <option value="fixed">Flat</option>
                  <option value="percentage">Percent</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Value</label>
                <input name="value" value={form.value} onChange={handleFormChange} className="w-full border px-3 py-2 rounded bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-pink-500 placeholder-gray-500 dark:placeholder-gray-400" required placeholder="Value" />
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700">End Date</label>
                  <input type="date" name="endDate" value={form.endDate} onChange={handleFormChange} className="w-full border px-3 py-2 rounded bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-pink-500 placeholder-gray-500 dark:placeholder-gray-400" placeholder="dd/mm/yyyy" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Usage Limit</label>
                <input name="usageLimit" value={form.usageLimit} onChange={handleFormChange} className="w-full border px-3 py-2 rounded bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-pink-500 placeholder-gray-500 dark:placeholder-gray-400" placeholder="Usage Limit" />
                <p className="text-xs text-gray-500 mt-1">Total allowed uses across all users.</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Per User Limit</label>
                <input name="perUserLimit" value={form.perUserLimit} onChange={handleFormChange} className="w-full border px-3 py-2 rounded bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-pink-500 placeholder-gray-500 dark:placeholder-gray-400" placeholder="Per User Limit" />
                <p className="text-xs text-gray-500 mt-1">Maximum times a single user can use this code.</p>
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-medium">Max units per item (optional)</label>
                <input
                  type="number"
                  name="maxUnitsPerItem"
                  min="1"
                  className="w-full border px-3 py-2 rounded bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-pink-500 placeholder-gray-500 dark:placeholder-gray-400"
                  value={form.maxUnitsPerItem}
                  onChange={handleFormChange}
                  placeholder="e.g. 2 (leave blank for 1)"
                />
                <p className="text-xs text-gray-400 mt-1">Maximum number of units per item in the cart that this discount can apply to. Leave blank for 1.</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Product</label>
                <select name="productId" value={form.productId} onChange={handleFormChange} className="w-full border px-3 py-2 rounded bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-pink-500 placeholder-gray-500 dark:placeholder-gray-400" disabled={!!form.categoryId || !!form.subcategoryId}>
                  <option value="">All</option>
                  {products.map((p: any) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">If you select a product, category and subcategory will be disabled.</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Category</label>
                <select name="categoryId" value={form.categoryId} onChange={handleFormChange} className="w-full border px-3 py-2 rounded bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-pink-500 placeholder-gray-500 dark:placeholder-gray-400" disabled={!!form.productId}>
                  <option value="">All</option>
                  {categories.map((c: any) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">If you select a category, product will be disabled. You can optionally select a subcategory.</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Subcategory</label>
                <select name="subcategoryId" value={form.subcategoryId} onChange={handleFormChange} className="w-full border px-3 py-2 rounded bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-pink-500 placeholder-gray-500 dark:placeholder-gray-400" disabled={!form.categoryId || !!form.productId}>
                  <option value="">All</option>
                  {subcategories.filter((sc: any) => sc.categoryId == form.categoryId).map((sc: any) => (
                    <option key={sc.id} value={sc.id}>{sc.name}</option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">If you select a subcategory, product will be disabled.</p>
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <button type="button" className="px-4 py-2 rounded bg-gray-200" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="px-4 py-2 rounded bg-pink-600 text-white">{editingDiscount ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
} 
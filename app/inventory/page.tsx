'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

type Item = {
  id: string;
  name: string;
  category: string;
  price: number;
  total_qty: number;
};

const CATEGORIES = ['Stage', 'Mandap', 'Lighting', 'Flowers', 'Furniture', 'Entry Gate', 'Other'];

export default function InventoryPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Stage');
  const [price, setPrice] = useState('');
  const [totalQty, setTotalQty] = useState('1');

  async function fetchItems() {
    setLoading(true);
    setError('');
    const { data, error } = await supabase
      .from('item')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setItems(data || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchItems();
  }, []);

  function resetForm() {
    setEditingId(null);
    setName('');
    setCategory('Stage');
    setPrice('');
    setTotalQty('1');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    const payload = {
      name: name.trim(),
      category,
      price: Number(price),
      total_qty: Number(totalQty),
    };

    if (!payload.name || payload.price < 0 || payload.total_qty < 1) {
      setError('Please enter valid item details.');
      return;
    }

    if (editingId) {
      const { error } = await supabase.from('item').update(payload).eq('id', editingId);
      if (error) {
        setError(error.message);
        return;
      }
    } else {
      const { error } = await supabase.from('item').insert([payload]);
      if (error) {
        setError(error.message);
        return;
      }
    }

    resetForm();
    fetchItems();
  }

  function handleEdit(item: Item) {
    setEditingId(item.id);
    setName(item.name);
    setCategory(item.category);
    setPrice(String(item.price));
    setTotalQty(String(item.total_qty));
  }

  async function handleDelete(id: string) {
    const ok = confirm('Delete this item from inventory?');
    if (!ok) return;

    const { error } = await supabase.from('item').delete().eq('id', id);
    if (error) {
      setError(error.message);
      return;
    }
    fetchItems();
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">DecorOS Inventory</h1>
          <p className="text-slate-400 mt-1">
            Add, edit, and manage your wedding decoration items and stock.
          </p>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="bg-slate-900 border border-slate-800 rounded-xl p-5 grid grid-cols-1 md:grid-cols-5 gap-4 items-end"
        >
          <div className="md:col-span-2">
            <label className="block text-sm text-slate-400 mb-1">Item Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Royal Floral Stage"
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:border-amber-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:border-amber-500"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">Price (₹)</label>
            <input
              type="number"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="15000"
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:border-amber-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">Qty</label>
            <input
              type="number"
              min="1"
              value={totalQty}
              onChange={(e) => setTotalQty(e.target.value)}
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:border-amber-500"
              required
            />
          </div>

          <div className="md:col-span-5 flex gap-3 pt-2">
            <button
              type="submit"
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-5 py-2 rounded-lg text-sm transition"
            >
              {editingId ? 'Update Item' : 'Add Item'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-lg text-sm transition"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {error && (
          <div className="bg-red-950/60 border border-red-800 text-red-200 px-4 py-3 rounded-lg text-sm">
            Error: {error}
          </div>
        )}

        {/* Inventory Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          {loading ? (
            <p className="p-6 text-slate-400 text-sm">Loading inventory...</p>
          ) : items.length === 0 ? (
            <p className="p-6 text-slate-400 text-sm">
              No items yet. Add your first decoration item above!
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-800/70 text-slate-300">
                  <tr>
                    <th className="px-4 py-3">Item Name</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Qty</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-800/40">
                      <td className="px-4 py-3 font-medium">{item.name}</td>
                      <td className="px-4 py-3">
                        <span className="bg-slate-800 text-slate-300 px-2.5 py-0.5 rounded-full text-xs">
                          {item.category}
                        </span>
                      </td>
                      <td className="px-4 py-3">₹{Number(item.price).toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3">{item.total_qty}</td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          onClick={() => handleEdit(item)}
                          className="text-amber-400 hover:text-amber-300 text-xs font-medium"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="text-red-400 hover:text-red-300 text-xs font-medium"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
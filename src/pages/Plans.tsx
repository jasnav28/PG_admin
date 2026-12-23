import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api';
import { useState } from 'react';
import { IconPlus, IconX, IconCircleCheck } from '@tabler/icons-react';

const EMPTY = { name: '', description: '', price: '', durationDays: '30', propertyLimit: '1', bedLimit: '50' };

export default function Plans() {
  const qc = useQueryClient();
  const [form, setForm] = useState(EMPTY);
  const [err, setErr] = useState('');
  const [notice, setNotice] = useState('');

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['plans'],
    queryFn: async () => (await api.get('/admin/plans')).data.data,
  });

  const create = useMutation({
    mutationFn: async () => (await api.post('/admin/plans', {
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      price: Number(form.price || 0),
      durationDays: Number(form.durationDays || 0),
      propertyLimit: Number(form.propertyLimit || 0),
      bedLimit: Number(form.bedLimit || 0),
      featureAccess: {},
    })).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['plans'] });
      setNotice('Plan created.');
      setForm(EMPTY);
      setErr('');
    },
    onError: (e: any) => setErr(e?.response?.data?.message || 'Failed to create plan'),
  });

  const plans: any[] = data || [];

  return (
    <div className="max-w-[1100px] mx-auto">
      <div className="mb-5">
        <h1 className="text-[32px] leading-tight font-extrabold text-[#0B2239]">Subscription Plans</h1>
        <p className="text-sm text-gray-500">Create and view the plans offered to PG owners. Each plan sets price, duration, and limits.</p>
      </div>

      {notice && (
        <div className="mb-4 flex items-start gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800">
          <IconCircleCheck size={18} className="mt-0.5 shrink-0" />
          <span className="flex-1">{notice}</span>
          <button onClick={() => setNotice('')} className="text-emerald-700"><IconX size={16} /></button>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 mb-5">
        <h2 className="text-base font-extrabold text-[#0B2239] mb-3">Create a new plan</h2>
        <form
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
          onSubmit={(e) => { e.preventDefault(); setErr(''); if (!form.name.trim()) { setErr('Plan name is required'); return; } create.mutate(); }}
        >
          <label className="block">
            <span className="block text-xs font-bold text-[#0B2239] mb-1">Plan name *</span>
            <input className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm" placeholder="e.g. Starter" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label className="block">
            <span className="block text-xs font-bold text-[#0B2239] mb-1">Description</span>
            <input className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm" placeholder="Short description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </label>
          <label className="block">
            <span className="block text-xs font-bold text-[#0B2239] mb-1">Price</span>
            <input className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm" type="number" min={0} placeholder="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          </label>
          <label className="block">
            <span className="block text-xs font-bold text-[#0B2239] mb-1">Duration (days)</span>
            <input className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm" type="number" min={0} placeholder="30" value={form.durationDays} onChange={(e) => setForm({ ...form, durationDays: e.target.value })} />
          </label>
          <label className="block">
            <span className="block text-xs font-bold text-[#0B2239] mb-1">Property limit</span>
            <input className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm" type="number" min={0} placeholder="1" value={form.propertyLimit} onChange={(e) => setForm({ ...form, propertyLimit: e.target.value })} />
          </label>
          <label className="block">
            <span className="block text-xs font-bold text-[#0B2239] mb-1">Bed limit</span>
            <input className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm" type="number" min={0} placeholder="50" value={form.bedLimit} onChange={(e) => setForm({ ...form, bedLimit: e.target.value })} />
          </label>
          {err && (
            <div className="sm:col-span-2 lg:col-span-3 rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-700 font-medium">{err}</div>
          )}
          <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
            <button type="submit" disabled={create.isPending} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0E3F3F] hover:bg-[#0b3333] text-white text-sm font-bold disabled:opacity-50">
              <IconPlus size={16} /> {create.isPending ? 'Creating...' : 'Create Plan'}
            </button>
          </div>
        </form>
      </div>

      {isError && (
        <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          Could not load plans.
          <button onClick={() => refetch()} className="ml-2 underline font-semibold">Retry</button>
        </div>
      )}
      {isLoading && <div className="text-sm text-gray-500">Loading plans...</div>}

      {!isLoading && plans.length === 0 && (
        <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center">
          <div className="text-base font-bold text-[#0B2239]">No plans yet</div>
          <div className="mt-1 text-sm text-gray-500">Create your first plan using the form above.</div>
        </div>
      )}

      {plans.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 text-left font-bold text-gray-600">Plan name</th>
                <th className="p-3 text-left font-bold text-gray-600">Description</th>
                <th className="p-3 text-left font-bold text-gray-600">Price</th>
                <th className="p-3 text-left font-bold text-gray-600">Duration (days)</th>
                <th className="p-3 text-left font-bold text-gray-600">Property limit</th>
                <th className="p-3 text-left font-bold text-gray-600">Bed limit</th>
                <th className="p-3 text-left font-bold text-gray-600">Active</th>
              </tr>
            </thead>
            <tbody>
              {plans.map((p: any) => (
                <tr key={p.id} className="border-t">
                  <td className="p-3 font-semibold text-[#0B2239]">{p.name}</td>
                  <td className="p-3 text-gray-600">{p.description || '—'}</td>
                  <td className="p-3">{Number(p.price ?? 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</td>
                  <td className="p-3">{p.durationDays ?? '—'}</td>
                  <td className="p-3">{p.propertyLimit ?? '—'}</td>
                  <td className="p-3">{p.bedLimit ?? '—'}</td>
                  <td className="p-3">{p.isActive ? 'Yes' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api';
import { useState } from 'react';

export default function Plans() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ['plans'], queryFn: async () => (await api.get('/admin/plans')).data.data });
  const [form, setForm] = useState({ name: '', description: '', price: 0, durationDays: 30, propertyLimit: 1, bedLimit: 50, featureAccess: {} });
  const create = useMutation({ mutationFn: async () => (await api.post('/admin/plans', form)).data, onSuccess: () => qc.invalidateQueries({ queryKey: ['plans'] }) });
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Subscription Plans</h1>
      <div className="bg-white p-4 rounded shadow mb-4 grid grid-cols-6 gap-2">
        <input className="border p-2 rounded" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className="border p-2 rounded" placeholder="Price" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
        <input className="border p-2 rounded" placeholder="Duration (days)" type="number" value={form.durationDays} onChange={(e) => setForm({ ...form, durationDays: Number(e.target.value) })} />
        <input className="border p-2 rounded" placeholder="Property limit" type="number" value={form.propertyLimit} onChange={(e) => setForm({ ...form, propertyLimit: Number(e.target.value) })} />
        <input className="border p-2 rounded" placeholder="Bed limit" type="number" value={form.bedLimit} onChange={(e) => setForm({ ...form, bedLimit: Number(e.target.value) })} />
        <button onClick={() => create.mutate()} className="bg-blue-600 text-white rounded">Create</button>
      </div>
      <div className="bg-white rounded shadow overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100"><tr><th className="p-2 text-left">Name</th><th className="p-2 text-left">Price</th><th className="p-2 text-left">Props</th><th className="p-2 text-left">Beds</th><th className="p-2 text-left">Active</th></tr></thead>
          <tbody>
            {(data || []).map((p: any) => (
              <tr key={p.id} className="border-t">
                <td className="p-2">{p.name}</td><td className="p-2">{p.price}</td><td className="p-2">{p.propertyLimit}</td><td className="p-2">{p.bedLimit}</td><td className="p-2">{p.isActive ? 'Yes' : 'No'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
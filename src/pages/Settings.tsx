import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { IconSettings, IconPlus, IconUser, IconTrash, IconRefresh } from '@tabler/icons-react';
import { api } from '../api';

export default function Settings() {
  const qc = useQueryClient();
  const [key, setKey] = useState('');
  const [value, setValue] = useState('');
  const [description, setDescription] = useState('');
  const [err, setErr] = useState('');
  const [notice, setNotice] = useState('');

  const meQ = useQuery({
    queryKey: ['me'],
    queryFn: async () => (await api.get('/auth/me')).data.data,
  });
  const settingsQ = useQuery({
    queryKey: ['admin-settings'],
    queryFn: async () => (await api.get('/admin/settings')).data.data,
  });

  const add = useMutation({
    mutationFn: async () => (await api.post('/admin/settings', { key: key.trim(), value: value.trim(), description: description.trim() || undefined })).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-settings'] });
      setKey('');
      setValue('');
      setDescription('');
      setErr('');
      setNotice('Setting saved.');
    },
    onError: (e: any) => { setNotice(''); setErr(e?.response?.data?.message || 'Could not save setting'); },
  });

  const me = meQ.data || {};
  const settings: any[] = Array.isArray(settingsQ.data) ? settingsQ.data : [];

  return (
    <div className="max-w-[1000px] mx-auto space-y-5">
      <div className="flex flex-wrap items-center gap-4">
        <div>
          <h1 className="text-[32px] leading-tight font-extrabold text-[#0B2239]">Settings</h1>
          <p className="text-sm text-gray-500">Admin account details and platform settings.</p>
        </div>
        <button
          onClick={() => { settingsQ.refetch(); meQ.refetch(); }}
          className="ml-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B2C3D] hover:bg-[#0a2433] text-white text-sm font-bold"
        >
          <IconRefresh size={16} /> Refresh
        </button>
      </div>

      {notice && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800">{notice}</div>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
        <div className="flex items-center gap-2 mb-4">
          <IconUser size={18} className="text-[#1565C0]" />
          <h2 className="text-base font-extrabold text-[#0B2239]">Signed-in Admin</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="rounded-xl bg-[#F4F7FB] px-4 py-3">
            <div className="text-[10px] uppercase tracking-wide text-gray-500 font-bold">Email</div>
            <div className="font-bold text-[#0B2239] mt-0.5 break-all">{me.email || '—'}</div>
          </div>
          <div className="rounded-xl bg-[#F4F7FB] px-4 py-3">
            <div className="text-[10px] uppercase tracking-wide text-gray-500 font-bold">Username</div>
            <div className="font-bold text-[#0B2239] mt-0.5">{me.username || '—'}</div>
          </div>
          <div className="rounded-xl bg-[#F4F7FB] px-4 py-3">
            <div className="text-[10px] uppercase tracking-wide text-gray-500 font-bold">Role</div>
            <div className="font-bold text-[#0B2239] mt-0.5">{String(me.role || '—').replace('_', ' ')}</div>
          </div>
          <div className="rounded-xl bg-[#F4F7FB] px-4 py-3">
            <div className="text-[10px] uppercase tracking-wide text-gray-500 font-bold">Mobile</div>
            <div className="font-bold text-[#0B2239] mt-0.5">{me.mobileNumber || '—'}</div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
        <div className="flex items-center gap-2 mb-1">
          <IconSettings size={18} className="text-[#1565C0]" />
          <h2 className="text-base font-extrabold text-[#0B2239]">Platform Settings</h2>
        </div>
        <p className="text-xs text-gray-500 mb-4">Key-value settings stored for the platform.</p>

        {settingsQ.isLoading ? (
          <div className="text-sm text-gray-500">Loading settings...</div>
        ) : settingsQ.isError ? (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            Could not load settings.
            <button onClick={() => settingsQ.refetch()} className="ml-2 underline font-semibold">Retry</button>
          </div>
        ) : settings.length === 0 ? (
          <div className="text-sm text-gray-500 mb-4">No settings yet. Add the first one below.</div>
        ) : (
          <div className="overflow-auto mb-4">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-2.5 text-left font-bold text-gray-600">Key</th>
                  <th className="p-2.5 text-left font-bold text-gray-600">Value</th>
                  <th className="p-2.5 text-left font-bold text-gray-600">Description</th>
                </tr>
              </thead>
              <tbody>
                {settings.map((s: any) => (
                  <tr key={s.id} className="border-t border-gray-100">
                    <td className="p-2.5 font-mono text-xs font-bold text-[#0B2239]">{s.key}</td>
                    <td className="p-2.5">{s.value}</td>
                    <td className="p-2.5 text-gray-500">{s.description || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <form
          className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-3 border-t border-gray-100"
          onSubmit={(e) => {
            e.preventDefault();
            setErr('');
            setNotice('');
            if (!key.trim() || !value.trim()) { setErr('Key and value are required'); return; }
            add.mutate();
          }}
        >
          <input
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="Key (e.g. support_email)"
            className="px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E3F3F]/30"
          />
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Value"
            className="px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E3F3F]/30"
          />
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)"
            className="px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E3F3F]/30"
          />
          <button
            type="submit"
            disabled={add.isPending}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0E3F3F] hover:bg-[#0b3333] text-white text-sm font-bold disabled:opacity-50"
          >
            <IconPlus size={16} /> {add.isPending ? 'Saving...' : 'Save Setting'}
          </button>
        </form>
        {err && <div className="mt-3 rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-700">{err}</div>}
      </div>

      <div className="flex items-center gap-2 text-xs text-gray-500">
        <IconTrash size={14} /> Settings can only be added from this panel. Existing keys keep their value.
      </div>
    </div>
  );
}

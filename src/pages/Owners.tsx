import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  IconPlus, IconX, IconUsers, IconBuilding, IconPhone, IconMapPin,
  IconLayersSubtract, IconHome, IconBed, IconSearch, IconCircleCheck,
  IconEye, IconEyeOff, IconLock, IconTrash,
} from '@tabler/icons-react';

const EMPTY_FORM = {
  ownerName: '',
  pgName: '',
  mobileNumber: '',
  alternateMobile: '',
  userId: '',
  password: '',
  email: '',
  address: '',
  city: '',
  state: '',
  pinCode: '',
  totalFloors: '',
  totalFlats: '',
  totalBeds: '',
  notes: '',
};

type OwnerForm = typeof EMPTY_FORM;

function Field({
  label, value, onChange, placeholder, type = 'text', required, full, hint,
}: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string;
  type?: string; required?: boolean; full?: boolean; hint?: string;
}) {
  return (
    <label className={`block ${full ? 'sm:col-span-2' : ''}`}>
      <span className="block text-xs font-bold text-[#0B2239] mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      <input
        type={type}
        value={value}
        required={required}
        placeholder={placeholder}
        onChange={(e) => onChange(type === 'number' ? e.target.value.replace(/[^\d]/g, '') : e.target.value)}
        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0E3F3F]/30 focus:border-[#0E3F3F]"
      />
      {hint && <span className="block mt-1 text-[11px] text-gray-400">{hint}</span>}
    </label>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="flex items-center gap-2 rounded-xl bg-[#F4F7FB] px-3 py-2">
      <span className="text-[#1565C0]">{icon}</span>
      <div className="leading-tight">
        <div className="text-[10px] uppercase tracking-wide text-gray-500 font-bold">{label}</div>
        <div className="text-sm font-extrabold text-[#0B2239]">{value}</div>
      </div>
    </div>
  );
}

export default function Owners() {
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState(params.get('new') === '1');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<OwnerForm>(EMPTY_FORM);
  const [err, setErr] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState(params.get('q') || '');
  const [shown, setShown] = useState<Record<string, boolean>>({});

  // Respond when the navbar search or "Add Owner" button sends a query.
  useEffect(() => {
    if (params.get('new') === '1') setOpen(true);
    const q = params.get('q');
    if (q) setSearch(q);
    if (params.toString()) setParams({}, { replace: true });
  }, [params, setParams]);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['owners'],
    queryFn: async () => (await api.get('/admin/owners')).data.data,
  });

  const set = (key: keyof OwnerForm, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const payload = () => ({
    ...form,
    totalFloors: form.totalFloors === '' ? undefined : Number(form.totalFloors),
    totalFlats: form.totalFlats === '' ? undefined : Number(form.totalFlats),
    totalBeds: form.totalBeds === '' ? undefined : Number(form.totalBeds),
    email: form.email || undefined,
  });

  const create = useMutation({
    mutationFn: async () => (await api.post('/admin/owners', payload())).data,
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['owners'] });
      setNotice(`Owner "${res.data.tenant.ownerName || res.data.tenant.name}" created. Mobile login: User ID ${res.data.user.username} / ${form.password}`);
      setForm(EMPTY_FORM);
      setOpen(false);
      setErr('');
    },
    onError: (e: any) => setErr(e?.response?.data?.message || 'Failed to create owner'),
  });

  const update = useMutation({
    mutationFn: async () => (await api.patch(`/admin/owners/${editingId}`, payload())).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['owners'] });
      setNotice('Owner profile updated.');
      setForm(EMPTY_FORM);
      setEditingId(null);
      setOpen(false);
      setErr('');
    },
    onError: (e: any) => setErr(e?.response?.data?.message || 'Failed to update owner'),
  });

  const toggle = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => (await api.patch(`/admin/owners/${id}/status`, { isActive })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['owners'] }),
    onError: (e: any) => setNotice(e?.response?.data?.message || 'Could not update status'),
  });

  const deleteOwner = useMutation({
    mutationFn: async (id: string) => (await api.delete(`/admin/owners/${id}`)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['owners'] });
      setNotice('Owner deleted.');
    },
    onError: (e: any) => setNotice(e?.response?.data?.message || 'Could not delete owner'),
  });

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErr('');
    setOpen(true);
  };

  const openEdit = (o: any) => {
    setEditingId(o.id);
    setForm({
      ownerName: o.ownerName || '',
      pgName: o.name || '',
      mobileNumber: o.mobileNumber || o.users?.[0]?.mobileNumber || '',
      alternateMobile: o.alternateMobile || '',
      userId: o.users?.[0]?.username || '',
      password: '',
      email: o.users?.[0]?.email?.endsWith('@pgowners.local') ? '' : o.users?.[0]?.email || '',
      address: o.address || '',
      city: o.city || '',
      state: o.state || '',
      pinCode: o.pinCode || '',
      totalFloors: o.totalFloors != null ? String(o.totalFloors) : '',
      totalFlats: o.totalFlats != null ? String(o.totalFlats) : '',
      totalBeds: o.totalBeds != null ? String(o.totalBeds) : '',
      notes: o.description || '',
    });
    setErr('');
    setOpen(true);
  };

  const owners: any[] = data || [];
  const q = search.trim().toLowerCase();
  const filtered = q
    ? owners.filter((o) =>
        [o.ownerName, o.name, o.mobileNumber, o.city, o.users?.[0]?.username]
          .filter(Boolean)
          .some((v: string) => String(v).toLowerCase().includes(q))
      )
    : owners;

  const pending = create.isPending || update.isPending;

  return (
    <div className="max-w-[1240px] mx-auto">
      <div className="flex flex-wrap items-center gap-4 mb-5">
        <div>
          <h1 className="text-[32px] leading-tight font-extrabold text-[#0B2239]">PG Owners</h1>
          <p className="text-sm text-gray-500">Create owner accounts and manage PG profiles. Owners sign in to the mobile app with their User ID and password.</p>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <div className="relative">
            <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search owners..."
              className="pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0E3F3F]/30"
            />
          </div>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0E3F3F] hover:bg-[#0b3333] text-white text-sm font-bold"
          >
            <IconPlus size={17} stroke={2.4} /> Add Owner
          </button>
        </div>
      </div>

      {notice && (
        <div className="mb-4 flex items-start gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800">
          <IconCircleCheck size={18} className="mt-0.5 shrink-0" />
          <span className="flex-1">{notice}</span>
          <button onClick={() => setNotice('')} className="text-emerald-700"><IconX size={16} /></button>
        </div>
      )}
      {isError && (
        <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          Could not load owners. Check that the backend is running.
          <button onClick={() => refetch()} className="ml-2 underline font-semibold">Retry</button>
        </div>
      )}
      {isLoading && <div className="text-sm text-gray-500">Loading owners...</div>}

      {!isLoading && filtered.length === 0 && (
        <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center">
          <IconUsers size={40} className="mx-auto text-gray-300" />
          <div className="mt-3 text-base font-bold text-[#0B2239]">No owners yet</div>
          <div className="mt-1 text-sm text-gray-500">Click Add Owner to create the first PG owner account.</div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {filtered.map((o: any) => {
          const u = o.users?.[0];
          const sub = o.subscriptions?.[0];
          return (
            <div key={o.id} className={`bg-white rounded-2xl border ${o.isActive ? 'border-gray-200' : 'border-red-200'} shadow-sm p-5`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg font-extrabold text-[#0B2239] truncate">{o.name}</h2>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${o.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                      {o.isActive ? 'Active' : 'Suspended'}
                    </span>
                    {sub?.plan?.name && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E8F3FD] text-[#1565C0]">{sub.plan.name}</span>
                    )}
                  </div>
                  <div className="mt-0.5 text-sm text-gray-600">Owner: <span className="font-semibold text-gray-800">{o.ownerName || '—'}</span></div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => openEdit(o)} className="px-3 py-2 rounded-lg border border-gray-200 text-xs font-bold text-[#0B2239] hover:bg-gray-50">Edit</button>
                  <button
                    onClick={() => toggle.mutate({ id: o.id, isActive: !o.isActive })}
                    className={`px-3 py-2 rounded-lg text-xs font-bold ${o.isActive ? 'border border-red-200 text-red-600 hover:bg-red-50' : 'bg-emerald-600 text-white hover:bg-emerald-700'}`}
                  >
                    {o.isActive ? 'Suspend' : 'Activate'}
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`Delete owner "${o.ownerName || o.name}" and all their data? This cannot be undone.`)) {
                        deleteOwner.mutate(o.id);
                      }
                    }}
                    disabled={deleteOwner.isPending}
                    className="px-3 py-2 rounded-lg border border-red-300 text-xs font-bold text-red-700 hover:bg-red-50 disabled:opacity-50"
                    title="Delete owner"
                  >
                    <IconTrash size={14} />
                  </button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                <div className="flex items-center gap-2 text-gray-700"><IconUsers size={16} className="text-gray-400" /> User ID: <span className="font-bold">{u?.username || '—'}</span></div>
                <div className="flex items-center gap-2 text-gray-700">
                  <IconLock size={16} className="text-gray-400" /> Password:
                  <span className="font-bold font-mono">{u?.passwordPlain ? (shown[o.id] ? u.passwordPlain : '••••••••') : 'Not saved'}</span>
                  {u?.passwordPlain && (
                    <button
                      type="button"
                      onClick={() => setShown((s) => ({ ...s, [o.id]: !s[o.id] }))}
                      className="ml-auto inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-gray-200 text-[11px] font-bold text-[#1565C0] hover:bg-gray-50"
                    >
                      {shown[o.id] ? <IconEyeOff size={13} /> : <IconEye size={13} />}
                      {shown[o.id] ? 'Hide' : 'Show'}
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2 text-gray-700"><IconPhone size={16} className="text-gray-400" /> {o.mobileNumber ? `+91 ${o.mobileNumber}` : '—'}</div>
                <div className="flex items-center gap-2 text-gray-700 sm:col-span-2"><IconMapPin size={16} className="text-gray-400 shrink-0" /> <span className="truncate">{[o.address, o.city, o.state, o.pinCode].filter(Boolean).join(', ') || '—'}</span></div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                <Stat icon={<IconLayersSubtract size={17} />} label="Floors" value={o.totalFloors ?? '—'} />
                <Stat icon={<IconHome size={17} />} label="Flats" value={o.totalFlats ?? '—'} />
                <Stat icon={<IconBed size={17} />} label="Beds" value={o.totalBeds ?? '—'} />
              </div>

              {o.properties?.length > 0 && (
                <div className="mt-3 text-xs text-gray-500 flex items-center gap-1.5">
                  <IconBuilding size={14} /> {o.properties.length} propert{o.properties.length === 1 ? 'y' : 'ies'}: {o.properties.map((p: any) => p.name).join(', ')}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto">
            <div className="sticky top-0 bg-white px-6 pt-6 pb-4 border-b border-gray-100 flex items-start justify-between gap-4 rounded-t-3xl">
              <div>
                <h2 className="text-xl font-extrabold text-[#0B2239]">{editingId ? 'Edit Owner Profile' : 'Create PG Owner Account'}</h2>
                <p className="text-xs text-gray-500 mt-0.5">Fill in the owner and PG details. The owner uses User ID and password to sign in on the mobile app.</p>
              </div>
              <button onClick={() => { setOpen(false); setErr(''); }} className="w-9 h-9 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-500">
                <IconX size={20} />
              </button>
            </div>

            <form
              className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                setErr('');
                if (editingId) update.mutate(); else create.mutate();
              }}
            >
              <Field label="Owner Name" required value={form.ownerName} onChange={(v) => set('ownerName', v)} placeholder="e.g. Ramesh Kumar" />
              <Field label="PG Name" required value={form.pgName} onChange={(v) => set('pgName', v)} placeholder="e.g. Sunrise PG" />
              <Field label="Mobile Number" required value={form.mobileNumber} onChange={(v) => set('mobileNumber', v)} placeholder="10 digit mobile number" />
              <Field label="Alternate Mobile Number" value={form.alternateMobile} onChange={(v) => set('alternateMobile', v)} placeholder="Optional" />
              <Field label="User ID" required={!editingId} value={form.userId} onChange={(v) => set('userId', v)} placeholder="e.g. sunrise.owner" hint="Used with password to log in on the mobile app" />
              <Field
                label={editingId ? 'New Password' : 'Password'}
                required={!editingId}
                type="password"
                value={form.password}
                onChange={(v) => set('password', v)}
                placeholder={editingId ? 'Leave blank to keep current password' : 'Minimum 6 characters'}
                hint={editingId ? `Saved password: ${owners.find((o) => o.id === editingId)?.users?.[0]?.passwordPlain || 'not saved'}` : undefined}
              />
              <Field label="Email (optional)" type="email" value={form.email} onChange={(v) => set('email', v)} placeholder="owner@example.com" />
              <Field label="Pin Code" value={form.pinCode} onChange={(v) => set('pinCode', v)} placeholder="e.g. 560001" />
              <Field label="Address" required full value={form.address} onChange={(v) => set('address', v)} placeholder="PG street address" />
              <Field label="City" value={form.city} onChange={(v) => set('city', v)} placeholder="e.g. Bengaluru" />
              <Field label="State" value={form.state} onChange={(v) => set('state', v)} placeholder="e.g. Karnataka" />
              <Field label="Total Floors" type="number" value={form.totalFloors} onChange={(v) => set('totalFloors', v)} placeholder="e.g. 3" />
              <Field label="Total Flats / Rooms" type="number" value={form.totalFlats} onChange={(v) => set('totalFlats', v)} placeholder="e.g. 12" />
              <Field label="Total Beds" type="number" value={form.totalBeds} onChange={(v) => set('totalBeds', v)} placeholder="e.g. 30" />
              <Field label="Other Details / Notes" full value={form.notes} onChange={(v) => set('notes', v)} placeholder="Any extra details about the PG or owner" />

              {err && (
                <div className="sm:col-span-2 rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-700 font-medium">{err}</div>
              )}

              <div className="sm:col-span-2 flex items-center justify-end gap-3 pt-2 border-t border-gray-100">
                <button type="button" onClick={() => { setOpen(false); setErr(''); }} className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 hover:bg-gray-50">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pending}
                  className="px-5 py-2.5 rounded-xl bg-[#0E3F3F] hover:bg-[#0b3333] text-white text-sm font-bold disabled:opacity-50"
                >
                  {pending ? 'Saving...' : editingId ? 'Save Changes' : 'Create Owner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

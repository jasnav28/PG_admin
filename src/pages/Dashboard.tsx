import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useMemo, useState } from 'react';
import {
  IconDownload, IconCalendar, IconInfoCircle, IconChevronRight, IconUsers, IconBuilding,
  IconBed, IconCurrencyRupee, IconBell, IconCircleCheck, IconChartBar, IconFileText,
  IconLayoutDashboard,
} from '@tabler/icons-react';

const TABS = ['Overview', 'Analytics', 'Reports', 'Notifications'] as const;
type Tab = (typeof TABS)[number];

function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows
    .map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const money = (n: number) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export default function Dashboard() {
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const tabParam = params.get('tab');
  const tab: Tab = (TABS as readonly string[]).includes(tabParam || '') ? (tabParam as Tab) : 'Overview';
  const setTab = (t: Tab) => {
    const next = new URLSearchParams(params);
    if (t === 'Overview') next.delete('tab');
    else next.set('tab', t);
    setParams(next, { replace: true });
  };

  const { data } = useQuery({ queryKey: ['admin-dash'], queryFn: async () => (await api.get('/admin/dashboard')).data.data });
  const ownersQ = useQuery({ queryKey: ['owners'], queryFn: async () => (await api.get('/admin/owners')).data.data });
  const propsQ = useQuery({ queryKey: ['admin-properties'], queryFn: async () => (await api.get('/admin/properties')).data.data });
  const supportQ = useQuery({ queryKey: ['admin-support'], queryFn: async () => (await api.get('/admin/support')).data.data });

  const [date, setDate] = useState('');
  const [showDate, setShowDate] = useState(false);
  const [payFilter, setPayFilter] = useState('');

  const d = data || {};
  const owners: any[] = ownersQ.data || [];
  const properties: any[] = propsQ.data || [];
  const tickets: any[] = supportQ.data || [];

  const resolveTicket = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) =>
      (await api.patch(`/admin/support/${id}`, { status })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-support'] }),
  });

  const cards = [
    { label: 'Total Owners', value: d.totalOwners ?? 0, sub: 'Registered Owners • Platform', right: 'Active' },
    { label: 'Total Properties', value: d.totalProperties ?? 0, sub: 'Managed Properties', right: 'Live' },
    { label: 'Total Beds', value: d.totalBeds ?? 0, sub: 'Capacity', right: 'Deductibles' },
    { label: 'Occupancy', value: `${d.occupancyPct ?? 0}%`, sub: 'Occupied Beds', right: 'Real-Time', green: true },
  ];

  const occupied = Number(d.occupiedBeds ?? 0);
  const vacant = Number(d.vacantBeds ?? 0);
  const totalBeds = Number(d.totalBeds ?? 0);
  const occupiedPct = totalBeds ? Math.round((occupied / totalBeds) * 100) : 0;

  const planCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const o of owners) {
      const plan = o.subscriptions?.[0]?.plan?.name || 'No plan';
      m.set(plan, (m.get(plan) || 0) + 1);
    }
    return Array.from(m.entries());
  }, [owners]);

  const filteredOwners = useMemo(() => {
    const q = payFilter.trim().toLowerCase();
    if (!q) return owners;
    return owners.filter((o: any) =>
      [o.name, o.ownerName, o.mobileNumber, o.subscriptions?.[0]?.plan?.name].filter(Boolean).some((v: string) => String(v).toLowerCase().includes(q))
    );
  }, [owners, payFilter]);

  const download = () => {
    if (tab === 'Reports' || tab === 'Analytics') {
      downloadCsv(
        `pg-pro-owners-report${date ? `-${date}` : ''}.csv`,
        [
          ['Owner', 'PG Name', 'Mobile', 'City', 'Status', 'Plan', 'Properties', 'Floors', 'Flats', 'Beds'],
          ...owners.map((o: any) => [
            o.ownerName || '', o.name || '', o.mobileNumber || '', o.city || '',
            o.isActive ? 'Active' : 'Suspended', o.subscriptions?.[0]?.plan?.name || '',
            o.properties?.length || 0, o.totalFloors ?? '', o.totalFlats ?? '', o.totalBeds ?? '',
          ]),
        ]
      );
      return;
    }
    if (tab === 'Notifications') {
      downloadCsv('pg-pro-notifications.csv', [
        ['Subject', 'Description', 'Priority', 'Status', 'Created'],
        ...tickets.map((t: any) => [t.subject || '', t.description || '', t.priority || '', t.status || '', t.createdAt || '']),
      ]);
      return;
    }
    downloadCsv(
      `pg-pro-overview${date ? `-${date}` : ''}.csv`,
      [
        ['Metric', 'Value'],
        ['Total Owners', d.totalOwners ?? 0],
        ['Total Properties', d.totalProperties ?? 0],
        ['Total Beds', d.totalBeds ?? 0],
        ['Occupied Beds', occupied],
        ['Vacant Beds', vacant],
        ['Occupancy %', d.occupancyPct ?? 0],
        ['Active Subscriptions', d.activeSubscriptions ?? 0],
        ['Total Subscription Revenue', d.totalSubscriptionRevenue ?? 0],
      ]
    );
  };

  return (
    <div className="space-y-6 relative">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500">Real-time PG operations, occupancy & liquidity ledger</p>
        </div>
        <div className="flex gap-2 items-center">
          <button onClick={download} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-900 text-white text-sm">
            <IconDownload size={16} /> Download
          </button>
          <button
            onClick={() => setShowDate((s) => !s)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-gray-200 text-sm"
          >
            <IconCalendar size={16} /> {date ? new Date(date + 'T00:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Pick a date'}
          </button>
          {showDate && (
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white"
            />
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-full text-sm flex items-center gap-2 ${tab === t ? 'bg-gray-900 text-white' : 'bg-white text-gray-700 border border-gray-200'}`}
          >
            {t === 'Overview' && <IconLayoutDashboard size={15} />}
            {t === 'Analytics' && <IconChartBar size={15} />}
            {t === 'Reports' && <IconFileText size={15} />}
            {t === 'Notifications' && <IconBell size={15} />}
            {t}
            {t === 'Notifications' && tickets.filter((x: any) => x.status !== 'resolved' && x.status !== 'closed').length > 0 && (
              <span className="ml-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                {tickets.filter((x: any) => x.status !== 'resolved' && x.status !== 'closed').length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ---------------- OVERVIEW ---------------- */}
      {tab === 'Overview' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {cards.map((c) => (
              <div key={c.label} className="bg-white rounded-2xl p-5 shadow-sm">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center text-gray-600">
                    <IconInfoCircle size={18} />
                  </div>
                  <IconInfoCircle size={16} className="text-gray-300" />
                </div>
                <div className="text-xs text-gray-500 mb-1">{c.label}</div>
                <div className={`text-2xl font-bold mb-1 ${c.green ? 'text-green-600' : 'text-gray-900'}`}>{c.value}</div>
                <div className="text-xs text-gray-400 mb-3">{c.sub}</div>
                <div className="flex items-center justify-between text-xs">
                  <span role="button" onClick={() => setTab('Analytics')} className="text-blue-600 flex items-center gap-1 cursor-pointer">
                    Details <IconChevronRight size={12} />
                  </span>
                  <span className="text-green-600">{c.right}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-sm">
              <div className="font-semibold text-gray-900">Occupancy Activity</div>
              <div className="text-xs text-gray-500 mb-4">Showing occupied vs available beds</div>
              <div className="flex items-end gap-2 h-40">
                {[40, 55, 45, 70, 60, 80].map((h, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div className="w-full bg-green-400 rounded-t" style={{ height: `${h}%` }} />
                    <span className="text-[10px] text-gray-400">{['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'][i]}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <div className="font-semibold text-gray-900">Monthly Cash Flow</div>
              <div className="text-xs text-gray-500 mb-4">Inflow vs Outflow</div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-green-600 font-semibold">INFLOW {money(d.totalSubscriptionRevenue ?? 0)}</span>
                <span className="text-red-500 font-semibold">OUTFLOW ₹0</span>
              </div>
              <div className="flex items-end gap-1 h-32">
                {[20, 35, 28, 45, 50, 90].map((h, i) => (
                  <div key={i} className="flex-1 flex gap-0.5 items-end">
                    <div className="flex-1 bg-green-400 rounded-t" style={{ height: `${h * 0.6}%` }} />
                    <div className="flex-1 bg-red-400 rounded-t" style={{ height: `${h}%` }} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <div className="font-semibold text-gray-900">Recent Payments & Invoices</div>
            <div className="text-xs text-gray-500 mb-3">Realized cash collections & receipts</div>
            <input
              value={payFilter}
              onChange={(e) => setPayFilter(e.target.value)}
              className="w-full max-w-sm px-3 py-2 rounded-lg border border-gray-200 text-sm mb-3"
              placeholder="Filter payments & clients..."
            />
            {ownersQ.isLoading ? (
              <div className="text-xs text-gray-400">Loading...</div>
            ) : filteredOwners.length === 0 ? (
              <div className="text-xs text-gray-400">No recent payments to show.</div>
            ) : (
              <div className="overflow-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="p-2.5 text-left font-bold text-gray-600">Owner</th>
                      <th className="p-2.5 text-left font-bold text-gray-600">PG</th>
                      <th className="p-2.5 text-left font-bold text-gray-600">Plan</th>
                      <th className="p-2.5 text-right font-bold text-gray-600">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOwners.slice(0, 8).map((o: any) => {
                      const plan = o.subscriptions?.[0]?.plan;
                      return (
                        <tr key={o.id} className="border-t border-gray-100">
                          <td className="p-2.5 font-semibold text-gray-900">{o.ownerName || '—'}</td>
                          <td className="p-2.5 text-gray-600">{o.name}</td>
                          <td className="p-2.5 text-gray-600">{plan?.name || 'No plan'}</td>
                          <td className="p-2.5 text-right font-bold text-green-600">{money(plan?.price || 0)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* ---------------- ANALYTICS ---------------- */}
      {tab === 'Analytics' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-2"><IconUsers size={15} /> Owners</div>
              <div className="text-2xl font-bold text-gray-900">{d.totalOwners ?? 0}</div>
              <div className="text-xs text-gray-400 mt-1">{owners.filter((o: any) => o.isActive).length} active</div>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-2"><IconBuilding size={15} /> Properties</div>
              <div className="text-2xl font-bold text-gray-900">{d.totalProperties ?? 0}</div>
              <div className="text-xs text-gray-400 mt-1">{properties.length} listed</div>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-2"><IconBed size={15} /> Beds Occupied</div>
              <div className="text-2xl font-bold text-gray-900">{occupied} / {totalBeds}</div>
              <div className="text-xs text-gray-400 mt-1">{vacant} vacant</div>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-2"><IconCurrencyRupee size={15} /> Subscription Revenue</div>
              <div className="text-2xl font-bold text-gray-900">{money(d.totalSubscriptionRevenue ?? 0)}</div>
              <div className="text-xs text-gray-400 mt-1">{d.activeSubscriptions ?? 0} active subscriptions</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <div className="font-semibold text-gray-900 mb-1">Bed Occupancy</div>
              <div className="text-xs text-gray-500 mb-4">Occupied vs vacant beds across all properties</div>
              <div className="h-4 w-full rounded-full bg-gray-100 overflow-hidden flex">
                <div className="bg-green-500 h-full" style={{ width: `${occupiedPct}%` }} />
                <div className="bg-amber-400 h-full" style={{ width: `${100 - occupiedPct}%` }} />
              </div>
              <div className="flex items-center justify-between mt-4 text-sm">
                <div>
                  <div className="text-xs text-gray-500">Occupied</div>
                  <div className="font-bold text-green-600">{occupied} ({occupiedPct}%)</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-500">Vacant</div>
                  <div className="font-bold text-amber-600">{vacant} ({100 - occupiedPct}%)</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <div className="font-semibold text-gray-900 mb-1">Owners by Plan</div>
              <div className="text-xs text-gray-500 mb-4">Subscription plan distribution</div>
              {planCounts.length === 0 ? (
                <div className="text-sm text-gray-400">No owner data yet.</div>
              ) : (
                <div className="space-y-3">
                  {planCounts.map(([name, count]) => (
                    <div key={name}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-semibold text-gray-800">{name}</span>
                        <span className="text-gray-500">{count}</span>
                      </div>
                      <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                        <div className="h-full bg-blue-500" style={{ width: `${owners.length ? (count / owners.length) * 100 : 0}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <div className="font-semibold text-gray-900 mb-1">Properties per Owner</div>
            <div className="text-xs text-gray-500 mb-4">Owners with the highest property count</div>
            {owners.length === 0 ? (
              <div className="text-sm text-gray-400">No owners yet.</div>
            ) : (
              <div className="space-y-3">
                {[...owners]
                  .sort((a: any, b: any) => (b.properties?.length || 0) - (a.properties?.length || 0))
                  .slice(0, 8)
                  .map((o: any) => {
                    const max = Math.max(1, ...owners.map((x: any) => x.properties?.length || 0));
                    const val = o.properties?.length || 0;
                    return (
                      <div key={o.id}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="font-semibold text-gray-800 truncate">{o.name}</span>
                          <span className="text-gray-500">{val}</span>
                        </div>
                        <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                          <div className="h-full bg-[#0E3F3F]" style={{ width: `${(val / max) * 100}%` }} />
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </>
      )}

      {/* ---------------- REPORTS ---------------- */}
      {tab === 'Reports' && (
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <div className="font-semibold text-gray-900">Owner & PG Report</div>
              <div className="text-xs text-gray-500">
                All registered owners with plan and capacity{date ? ` · as on ${date}` : ''}
              </div>
            </div>
            <button
              onClick={() =>
                downloadCsv('pg-pro-owners-report.csv', [
                  ['Owner', 'PG Name', 'Mobile', 'City', 'Status', 'Plan', 'Properties', 'Floors', 'Flats', 'Beds'],
                  ...owners.map((o: any) => [
                    o.ownerName || '', o.name || '', o.mobileNumber || '', o.city || '',
                    o.isActive ? 'Active' : 'Suspended', o.subscriptions?.[0]?.plan?.name || '',
                    o.properties?.length || 0, o.totalFloors ?? '', o.totalFlats ?? '', o.totalBeds ?? '',
                  ]),
                ])
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0E3F3F] text-white text-sm font-bold"
            >
              <IconDownload size={16} /> Export CSV
            </button>
          </div>
          {ownersQ.isLoading ? (
            <div className="text-sm text-gray-500">Loading report...</div>
          ) : ownersQ.isError ? (
            <div className="text-sm text-red-600">
              Could not load report.
              <button onClick={() => ownersQ.refetch()} className="ml-2 underline font-semibold">Retry</button>
            </div>
          ) : owners.length === 0 ? (
            <div className="text-sm text-gray-400">No owners yet.</div>
          ) : (
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="p-2.5 text-left font-bold text-gray-600">Owner</th>
                    <th className="p-2.5 text-left font-bold text-gray-600">PG Name</th>
                    <th className="p-2.5 text-left font-bold text-gray-600">Mobile</th>
                    <th className="p-2.5 text-left font-bold text-gray-600">City</th>
                    <th className="p-2.5 text-left font-bold text-gray-600">Plan</th>
                    <th className="p-2.5 text-right font-bold text-gray-600">Properties</th>
                    <th className="p-2.5 text-right font-bold text-gray-600">Beds</th>
                    <th className="p-2.5 text-left font-bold text-gray-600">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {owners.map((o: any) => (
                    <tr key={o.id} className="border-t border-gray-100">
                      <td className="p-2.5 font-semibold text-gray-900">{o.ownerName || '—'}</td>
                      <td className="p-2.5 text-gray-700">{o.name}</td>
                      <td className="p-2.5 text-gray-600">{o.mobileNumber || '—'}</td>
                      <td className="p-2.5 text-gray-600">{o.city || '—'}</td>
                      <td className="p-2.5 text-gray-600">{o.subscriptions?.[0]?.plan?.name || '—'}</td>
                      <td className="p-2.5 text-right text-gray-700">{o.properties?.length || 0}</td>
                      <td className="p-2.5 text-right text-gray-700">{o.totalBeds ?? '—'}</td>
                      <td className="p-2.5">
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${o.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                          {o.isActive ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ---------------- NOTIFICATIONS ---------------- */}
      {tab === 'Notifications' && (
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <div className="font-semibold text-gray-900 mb-1">Support & Notifications</div>
          <div className="text-xs text-gray-500 mb-4">Tickets raised by owners and platform alerts</div>
          {supportQ.isLoading ? (
            <div className="text-sm text-gray-500">Loading notifications...</div>
          ) : supportQ.isError ? (
            <div className="text-sm text-red-600">
              Could not load notifications.
              <button onClick={() => supportQ.refetch()} className="ml-2 underline font-semibold">Retry</button>
            </div>
          ) : tickets.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center">
              <IconCircleCheck size={36} className="mx-auto text-emerald-500" />
              <div className="mt-2 text-sm font-bold text-gray-900">All clear</div>
              <div className="text-xs text-gray-500 mt-1">No support tickets or notifications right now.</div>
            </div>
          ) : (
            <div className="space-y-3">
              {tickets.map((t: any) => {
                const done = t.status === 'resolved' || t.status === 'closed';
                return (
                  <div key={t.id} className="rounded-xl border border-gray-200 p-4 flex flex-wrap items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-gray-900">{t.subject}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold capitalize ${done ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                          {String(t.status || 'open').replace('_', ' ')}
                        </span>
                        {t.priority && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-gray-100 text-gray-600 capitalize">{t.priority}</span>
                        )}
                      </div>
                      {t.description && <div className="text-sm text-gray-600 mt-1">{t.description}</div>}
                      {t.createdAt && (
                        <div className="text-[11px] text-gray-400 mt-1">
                          {new Date(t.createdAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => resolveTicket.mutate({ id: t.id, status: done ? 'open' : 'resolved' })}
                      disabled={resolveTicket.isPending}
                      className={`px-3 py-2 rounded-lg text-xs font-bold disabled:opacity-50 ${done ? 'border border-gray-200 text-gray-700 hover:bg-gray-50' : 'bg-emerald-600 text-white hover:bg-emerald-700'}`}
                    >
                      {done ? 'Reopen' : 'Mark resolved'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Network badge */}
      <div className="fixed bottom-4 right-4 bg-gray-900 text-white text-xs px-3 py-1.5 rounded-full flex items-center gap-2 shadow-lg">
        <span className="w-2 h-2 rounded-full bg-green-400" /> Network Connected
      </div>
    </div>
  );
}

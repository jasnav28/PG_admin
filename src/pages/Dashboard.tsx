import { useQuery } from '@tanstack/react-query';
import { api } from '../api';
import { useState } from 'react';
import { IconDownload, IconCalendar, IconInfoCircle, IconChevronRight } from '@tabler/icons-react';

const TABS = ['Overview', 'Analytics', 'Reports', 'Notifications'];

export default function Dashboard() {
  const { data } = useQuery({ queryKey: ['admin-dash'], queryFn: async () => (await api.get('/admin/dashboard')).data.data });
  const d = data || {};
  const [tab, setTab] = useState('Overview');

  const cards = [
    { label: 'Total Owners', value: d.totalOwners ?? 0, sub: 'Registered Owners • Platform', right: 'Active' },
    { label: 'Total Properties', value: d.totalProperties ?? 0, sub: 'Managed Properties', right: 'Live' },
    { label: 'Total Beds', value: d.totalBeds ?? 0, sub: 'Capacity', right: 'Deductibles' },
    { label: 'Occupancy', value: `${d.occupancyPct ?? 0}%`, sub: 'Occupied Beds', right: 'Real-Time', green: true },
  ];

  return (
    <div className="space-y-6 relative">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500">Real-time PG operations, occupancy & liquidity ledger</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-900 text-white text-sm"><IconDownload size={16} /> Download</button>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-gray-200 text-sm"><IconCalendar size={16} /> Pick a date</button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-full text-sm flex items-center gap-2 ${tab === t ? 'bg-gray-900 text-white' : 'bg-white text-gray-700 border border-gray-200'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Metric cards */}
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
              <span className="text-blue-600 flex items-center gap-1 cursor-pointer">Details <IconChevronRight size={12} /></span>
              <span className="text-green-600">{c.right}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Middle row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-sm">
          <div className="font-semibold text-gray-900">Occupancy Activity</div>
          <div className="text-xs text-gray-500 mb-4">Showing occupied vs available beds</div>
          <div className="flex items-end gap-2 h-40">
            {[40, 55, 45, 70, 60, 80].map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full bg-green-400 rounded-t" style={{ height: `${h}%` }} />
                <span className="text-[10px] text-gray-400">{['Jun','Jul','Aug','Sep','Oct','Nov'][i]}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <div className="font-semibold text-gray-900">Monthly Cash Flow</div>
          <div className="text-xs text-gray-500 mb-4">Inflow vs Outflow</div>
          <div className="flex justify-between text-xs mb-2">
            <span className="text-green-600 font-semibold">INFLOW ₹{d.totalSubscriptionRevenue ?? 0}</span>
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

      {/* Recent payments */}
      <div className="bg-white rounded-2xl p-5 shadow-sm">
        <div className="font-semibold text-gray-900">Recent Payments & Invoices</div>
        <div className="text-xs text-gray-500 mb-3">Realized cash collections & receipts</div>
        <input className="w-full max-w-sm px-3 py-2 rounded-lg border border-gray-200 text-sm mb-3" placeholder="Filter payments & clients..." />
        <div className="text-xs text-gray-400">No recent payments to show.</div>
      </div>

      {/* Network badge */}
      <div className="fixed bottom-4 right-4 bg-gray-900 text-white text-xs px-3 py-1.5 rounded-full flex items-center gap-2 shadow-lg">
        <span className="w-2 h-2 rounded-full bg-green-400" /> Network Connected
      </div>
    </div>
  );
}
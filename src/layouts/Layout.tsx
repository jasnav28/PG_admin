import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import {
  IconLayoutDashboard, IconUsers, IconBuilding, IconCreditCard, IconBrandWhatsapp,
  IconSearch, IconBell, IconSettings, IconApps, IconSun, IconPlus, IconLogout,
} from '@tabler/icons-react';

const NAV = [
  { section: 'MAIN', items: [
    { to: '/', label: 'Dashboard', icon: <IconLayoutDashboard className="size-[18px]" stroke={1.75} /> },
    { to: '/owners', label: 'Owners', icon: <IconUsers className="size-[18px]" stroke={1.75} /> },
    { to: '/properties', label: 'Properties', icon: <IconBuilding className="size-[18px]" stroke={1.75} /> },
    { to: '/plans', label: 'Plans', icon: <IconCreditCard className="size-[18px]" stroke={1.75} /> },
  ]},
  { section: 'CONFIGURATION', items: [
    { to: '/whatsapp', label: 'WhatsApp', icon: <IconBrandWhatsapp className="size-[18px]" stroke={1.75} /> },
  ]},
  { section: 'WORKSPACE', items: [
    { to: '/settings', label: 'Settings', icon: <IconSettings className="size-[18px]" stroke={1.75} /> },
  ]},
];

export default function Layout() {
  const nav = useNavigate();
  const loc = useLocation();
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#EAF0F6]">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-[#0B2239] text-white flex flex-col">
        <div className="h-14 px-5 flex items-center gap-2 border-b border-white/10">
          <div className="w-7 h-7 rounded-md bg-blue-500 flex items-center justify-center font-bold">P</div>
          <span className="font-bold tracking-wide">PG PRO</span>
          <IconSearch className="ml-auto opacity-60" size={16} />
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
          {NAV.map((g) => (
            <div key={g.section}>
              <div className="text-[10px] uppercase tracking-widest text-white/40 px-2 mb-1">{g.section}</div>
              <ul className="space-y-0.5">
                {g.items.map((it) => {
                  const active = loc.pathname === it.to;
                  return (
                    <li key={it.to}>
                      <button
                        onClick={() => nav(it.to)}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition ${active ? 'bg-blue-600 text-white' : 'text-white/80 hover:bg-white/5'}`}
                      >
                        {it.icon}
                        <span>{it.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
        <div className="border-t border-white/10 p-3">
          <div className="flex items-center gap-2.5 px-2 py-2">
            <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-xs font-bold">TE</div>
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">TEST</div>
              <div className="text-[10px] text-blue-300 uppercase">Pro User</div>
            </div>
          </div>
          <button onClick={() => { localStorage.removeItem('accessToken'); localStorage.removeItem('refreshToken'); nav('/login'); }} className="w-full mt-2 flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-white/80 hover:bg-white/5">
            <IconLogout className="size-[18px]" stroke={1.75} />
            <span>LOGOUT</span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top navbar */}
        <header className="h-14 bg-white border-b border-gray-200 flex items-center gap-3 px-4 shrink-0">
          <div className="flex items-center gap-2 mr-2">
            <div className="w-7 h-7 rounded-md bg-blue-600 flex items-center justify-center font-bold text-white">P</div>
            <span className="font-bold text-gray-900">PG PRO</span>
          </div>
          <div className="flex-1 max-w-xl">
            <div className="relative">
              <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input className="w-full pl-9 pr-12 py-2 rounded-full border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Search in ERP System (/) ..." />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 border border-gray-200 rounded px-1.5 py-0.5">⌘K</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="w-9 h-9 rounded-full bg-green-500 text-white flex items-center justify-center"><IconPlus size={18} /></button>
            <button className="w-9 h-9 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-600"><IconBell size={18} /></button>
            <button className="w-9 h-9 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-600"><IconSettings size={18} /></button>
            <button className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">T</button>
            <button className="w-9 h-9 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-600"><IconApps size={18} /></button>
            <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} className="w-9 h-9 rounded-full bg-yellow-400 flex items-center justify-center text-gray-900">
              <IconSun size={18} />
            </button>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
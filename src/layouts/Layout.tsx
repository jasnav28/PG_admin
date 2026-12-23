import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  IconLayoutDashboard, IconUsers, IconBuilding, IconCreditCard, IconBrandWhatsapp,
  IconSearch, IconBell, IconSettings, IconApps, IconSun, IconMoon, IconPlus, IconLogout,
  IconCheck,
} from '@tabler/icons-react';
import { api, clearTokens } from '../api';

const NAV = [
  { section: 'MAIN', items: [
    { to: '/', label: 'Dashboard', icon: <IconLayoutDashboard className="size-[18px]" stroke={1.75} /> },
    { to: '/owners', label: 'Owners', icon: <IconUsers className="size-[18px]" stroke={1.75} /> },
    { to: '/properties', label: 'Properties', icon: <IconBuilding className="size-[18px]" stroke={1.75} /> },
    { to: '/plans', label: 'Plans', icon: <IconCreditCard className="size-[18px]" stroke={1.75} /> },
  ]},
  { section: 'CONFIGURATION', items: [
    { to: '/whatsapp', label: 'WhatsApp', icon: <IconBrandWhatsapp className="size-[18px]" stroke={1.75} /> },
    { to: '/settings', label: 'Settings', icon: <IconSettings className="size-[18px]" stroke={1.75} /> },
  ]},
];

type SearchItem = { label: string; sub: string; to: string };

export default function Layout() {
  const nav = useNavigate();
  const loc = useLocation();
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem('adminTheme') === 'dark' ? 'dark' : 'light'));
  const [menu, setMenu] = useState<'bell' | 'avatar' | 'apps' | null>(null);
  const [q, setQ] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const meQ = useQuery({
    queryKey: ['me'],
    queryFn: async () => (await api.get('/auth/me')).data.data,
  });
  const ownersQ = useQuery({
    queryKey: ['owners'],
    queryFn: async () => (await api.get('/admin/owners')).data.data,
  });
  const propsQ = useQuery({
    queryKey: ['admin-properties'],
    queryFn: async () => (await api.get('/admin/properties')).data.data,
  });
  const supportQ = useQuery({
    queryKey: ['admin-support'],
    queryFn: async () => (await api.get('/admin/support')).data.data,
  });

  useEffect(() => {
    document.documentElement.classList.toggle('theme-dark', theme === 'dark');
    localStorage.setItem('adminTheme', theme);
  }, [theme]);

  const me = meQ.data || {};
  const adminName = me.username || (me.email ? String(me.email).split('@')[0] : 'Admin');
  const initial = String(me.email || me.username || 'A').trim().charAt(0).toUpperCase();

  const tickets: any[] = supportQ.data || [];
  const openTickets = tickets.filter((t) => t.status !== 'resolved' && t.status !== 'closed');

  const results: SearchItem[] = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    const pages: SearchItem[] = NAV.flatMap((g) => g.items).map((it) => ({ label: it.label, sub: 'Page', to: it.to }));
    const owners: SearchItem[] = (ownersQ.data || [])
      .filter((o: any) => [o.name, o.ownerName, o.mobileNumber, o.city, o.users?.[0]?.username].filter(Boolean).some((v: string) => String(v).toLowerCase().includes(term)))
      .slice(0, 5)
      .map((o: any) => ({ label: o.ownerName || o.name, sub: `Owner · ${o.name}`, to: `/owners?q=${encodeURIComponent(o.ownerName || o.name)}` }));
    const props: SearchItem[] = (propsQ.data || [])
      .filter((p: any) => [p.name, p.city, p.code, p.tenant?.name].filter(Boolean).some((v: string) => String(v).toLowerCase().includes(term)))
      .slice(0, 5)
      .map((p: any) => ({ label: p.name, sub: `Property · ${p.city || ''}`, to: '/properties' }));
    return [...pages.filter((p) => p.label.toLowerCase().includes(term)), ...owners, ...props].slice(0, 8);
  }, [q, ownersQ.data, propsQ.data]);

  const logout = () => {
    clearTokens();
    nav('/login');
  };

  const goSearch = (item?: SearchItem) => {
    const target = item || results[0];
    if (!target) return;
    nav(target.to);
    setQ('');
    setSearchOpen(false);
    searchRef.current?.blur();
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#EAF0F6]">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-[#0B2239] text-white flex flex-col">
        <div className="h-14 px-5 flex items-center gap-2 border-b border-white/10">
          <div className="w-7 h-7 rounded-md bg-blue-500 flex items-center justify-center font-bold">P</div>
          <span className="font-bold tracking-wide">PG PRO</span>
          <button
            type="button"
            title="Search"
            onClick={() => { setMenu(null); searchRef.current?.focus(); setSearchOpen(true); }}
            className="ml-auto opacity-70 hover:opacity-100"
          >
            <IconSearch size={16} />
          </button>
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
                        onClick={() => { setMenu(null); nav(it.to); }}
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
            <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-xs font-bold">{initial}</div>
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">{adminName}</div>
              <div className="text-[10px] text-blue-300 uppercase">{String(me.role || 'Admin').replace('_', ' ')}</div>
            </div>
          </div>
          <button onClick={logout} className="w-full mt-2 flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-white/80 hover:bg-white/5">
            <IconLogout className="size-[18px]" stroke={1.75} />
            <span>LOGOUT</span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top navbar */}
        <header className="h-14 bg-white border-b border-gray-200 flex items-center gap-3 px-4 shrink-0 relative z-40">
          <div className="flex items-center gap-2 mr-2">
            <div className="w-7 h-7 rounded-md bg-blue-600 flex items-center justify-center font-bold text-white">P</div>
            <span className="font-bold text-gray-900">PG PRO</span>
          </div>
          <div className="flex-1 max-w-xl">
            <div className="relative">
              <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                ref={searchRef}
                value={q}
                onChange={(e) => { setQ(e.target.value); setSearchOpen(true); }}
                onFocus={() => setSearchOpen(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') goSearch();
                  if (e.key === 'Escape') { setSearchOpen(false); searchRef.current?.blur(); }
                }}
                className="w-full pl-9 pr-12 py-2 rounded-full border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Search owners, properties or pages..."
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 border border-gray-200 rounded px-1.5 py-0.5">⌘K</span>
              {searchOpen && q.trim() !== '' && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setSearchOpen(false)} />
                  <div className="absolute left-0 right-0 top-full mt-2 z-50 bg-white rounded-xl border border-gray-200 shadow-xl py-1 max-h-80 overflow-y-auto">
                    {results.length === 0 ? (
                      <div className="px-4 py-3 text-sm text-gray-500">No matches for "{q.trim()}".</div>
                    ) : (
                      results.map((r) => (
                        <button
                          key={r.to + r.label}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => goSearch(r)}
                          className="w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center justify-between gap-3"
                        >
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-gray-900 truncate">{r.label}</span>
                            <span className="block text-xs text-gray-500 truncate">{r.sub}</span>
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 ml-auto relative">
            <button
              type="button"
              title="Add Owner"
              onClick={() => nav('/owners?new=1')}
              className="w-9 h-9 rounded-full bg-green-500 text-white flex items-center justify-center hover:bg-green-600"
            >
              <IconPlus size={18} />
            </button>
            <div className="relative">
              <button
                type="button"
                title="Notifications"
                onClick={() => setMenu(menu === 'bell' ? null : 'bell')}
                className="w-9 h-9 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-600 relative"
              >
                <IconBell size={18} />
                {openTickets.length > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {openTickets.length}
                  </span>
                )}
              </button>
              {menu === 'bell' && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setMenu(null)} />
                  <div className="absolute right-0 top-full mt-2 z-50 w-80 bg-white rounded-xl border border-gray-200 shadow-xl overflow-hidden">
                    <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                      <span className="text-sm font-bold text-gray-900">Notifications</span>
                      <span className="text-xs text-gray-500">{openTickets.length} open</span>
                    </div>
                    <div className="max-h-72 overflow-y-auto">
                      {tickets.length === 0 ? (
                        <div className="px-4 py-5 text-sm text-gray-500">No notifications yet.</div>
                      ) : (
                        tickets.slice(0, 6).map((t: any) => (
                          <button
                            key={t.id}
                            onClick={() => { setMenu(null); nav('/?tab=Notifications'); }}
                            className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-50 last:border-b-0"
                          >
                            <div className="text-sm font-semibold text-gray-900 truncate">{t.subject}</div>
                            <div className="text-xs text-gray-500 truncate">{t.description}</div>
                            <div className="text-[11px] text-gray-400 mt-1 capitalize">{String(t.status || '').replace('_', ' ')}</div>
                          </button>
                        ))
                      )}
                    </div>
                    <button
                      onClick={() => { setMenu(null); nav('/?tab=Notifications'); }}
                      className="w-full px-4 py-2.5 text-xs font-bold text-blue-600 hover:bg-blue-50 border-t border-gray-100"
                    >
                      View all notifications
                    </button>
                  </div>
                </>
              )}
            </div>
            <button
              type="button"
              title="Settings"
              onClick={() => nav('/settings')}
              className="w-9 h-9 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-600"
            >
              <IconSettings size={18} />
            </button>
            <div className="relative">
              <button
                type="button"
                title="Account"
                onClick={() => setMenu(menu === 'avatar' ? null : 'avatar')}
                className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold"
              >
                {initial}
              </button>
              {menu === 'avatar' && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setMenu(null)} />
                  <div className="absolute right-0 top-full mt-2 z-50 w-64 bg-white rounded-xl border border-gray-200 shadow-xl overflow-hidden">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <div className="text-sm font-bold text-gray-900 truncate">{me.email || adminName}</div>
                      <div className="text-xs text-gray-500 capitalize">{String(me.role || 'Admin').replace('_', ' ').toLowerCase()}</div>
                    </div>
                    <button onClick={() => { setMenu(null); nav('/settings'); }} className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                      <IconSettings size={16} /> Settings
                    </button>
                    <button onClick={() => { setMenu(null); nav('/owners'); }} className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                      <IconUsers size={16} /> Owners
                    </button>
                    <button onClick={logout} className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 border-t border-gray-100">
                      <IconLogout size={16} /> Logout
                    </button>
                  </div>
                </>
              )}
            </div>
            <div className="relative">
              <button
                type="button"
                title="Apps"
                onClick={() => setMenu(menu === 'apps' ? null : 'apps')}
                className="w-9 h-9 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-600"
              >
                <IconApps size={18} />
              </button>
              {menu === 'apps' && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setMenu(null)} />
                  <div className="absolute right-0 top-full mt-2 z-50 w-56 bg-white rounded-xl border border-gray-200 shadow-xl overflow-hidden py-1">
                    {NAV.flatMap((g) => g.items).map((it) => (
                      <button
                        key={it.to}
                        onClick={() => { setMenu(null); nav(it.to); }}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                      >
                        {it.icon}
                        {it.label}
                        {loc.pathname === it.to && <IconCheck size={14} className="ml-auto text-emerald-600" />}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
            <button
              type="button"
              title={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="w-9 h-9 rounded-full bg-yellow-400 flex items-center justify-center text-gray-900"
            >
              {theme === 'light' ? <IconSun size={18} /> : <IconMoon size={18} />}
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

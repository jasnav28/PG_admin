import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api';
import { useEffect, useRef, useState } from 'react';
import {
  IconRefresh, IconDeviceMobile, IconQrcode, IconMessageCircle,
  IconSend, IconCircleCheck, IconLink,
} from '@tabler/icons-react';

const CHANNELS = ['WhatsApp\nWeb', 'Telegram\nBot', 'Both\nChannels'];

export default function WhatsApp() {
  const qc = useQueryClient();
  const [channel, setChannel] = useState(0);
  const [to, setTo] = useState('9000000001');
  const [msg, setMsg] = useState('Test dispatch from PG Pro');
  const autoTried = useRef(false);

  const { data, refetch } = useQuery({
    queryKey: ['wa-status'],
    queryFn: async () => (await api.get('/admin/whatsapp/status')).data.data,
    refetchInterval: 3000,
  });

  const { data: me } = useQuery({
    queryKey: ['me'],
    queryFn: async () => (await api.get('/auth/me')).data.data,
  });

  const connect = useMutation({
    mutationFn: async (fresh: boolean) => (await api.post('/admin/whatsapp/connect', { fresh })).data,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['wa-status'] });
      refetch();
    },
  });
  const disconnect = useMutation({
    mutationFn: async () => (await api.post('/admin/whatsapp/disconnect')).data,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['wa-status'] });
      refetch();
    },
  });
  const sendTest = useMutation({
    mutationFn: async () => (await api.post('/admin/whatsapp/send-test', { to: `+91${to}`, message: msg })).data,
  });

  // Start a QR session once on open if not already linked.
  useEffect(() => {
    if (!data || autoTried.current) return;
    if (!data.connected && !data.qr) {
      autoTried.current = true;
      connect.mutate(false);
    }
  }, [data]);

  const connected: boolean = !!data?.connected;
  const qr: string | null = data?.qr ?? null;
  const connectError: string | null = connect.isError
    ? (connect.error as any)?.response?.data?.message || 'Could not start WhatsApp session. Check that the backend is running.'
    : null;

  return (
    <div className="max-w-[1240px] mx-auto">
      {/* Page header */}
      <div className="flex flex-wrap items-center gap-4 mb-5">
        <div className="flex items-center gap-4">
          <h1 className="text-[40px] leading-none font-extrabold text-[#0B2239] tracking-tight">WhatsApp</h1>
          <span className="px-3 py-1.5 rounded-full bg-[#E8F3FD] text-[#1565C0] text-sm font-semibold">Admin Console</span>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <span className="text-sm text-gray-600 hidden md:inline">{me?.email || 'admin@pgpro.app'}</span>
          <button
            onClick={() => { autoTried.current = true; refetch(); }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B2C3D] hover:bg-[#0a2433] text-white text-sm font-bold"
          >
            <IconRefresh size={16} stroke={2.2} /> Refresh
          </button>
          <a
            href="http://localhost:8081"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#22A7E0] hover:bg-[#1b96cc] text-white text-sm font-bold"
          >
            <IconDeviceMobile size={16} stroke={2.2} /> Open Mobile App
          </a>
        </div>
      </div>

      {/* Main card */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 md:p-8">
        {/* Intro row */}
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E7F6F2] text-[#0B7A66] text-[11px] font-bold tracking-wide uppercase">
              <IconMessageCircle size={13} stroke={2.2} /> Free open-source WhatsApp multi-device gateway
            </span>
            <h2 className="mt-3 text-[22px] md:text-2xl font-extrabold text-[#0B2239] uppercase tracking-tight">
              WhatsApp automated notifications &amp; shift reports
            </h2>
            <p className="mt-1.5 text-sm text-gray-500 leading-relaxed">
              Powered by <span className="font-bold text-gray-800">@whiskeysockets/baileys</span> — Zero Meta API fees, no
              template restrictions, direct WebSocket session.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1.5 rounded-2xl bg-[#EEF1F5]">
            {CHANNELS.map((label, i) => (
              <button
                key={label}
                onClick={() => setChannel(i)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-pre-line leading-tight transition ${
                  channel === i ? 'bg-[#12474A] text-white shadow' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {channel !== 0 && (
          <div className="mt-4 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 font-medium">
            OTP delivery currently runs on the WhatsApp Web session. Telegram and dual-channel sending are not enabled on this backend.
          </div>
        )}

        {/* Two-column body */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_0.9fr] gap-6 mt-8">
          {/* Left column */}
          <div className="space-y-4">
            {/* Connection status */}
            <div className="rounded-2xl border border-gray-200 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wide text-gray-500 mb-2">
                    Gateway connection status
                  </div>
                  {connected ? (
                    <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-sm font-bold">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" /> Connected · +{data?.phoneNumber || ''}
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#FEF3C7] text-[#A16207] text-sm font-bold">
                      Scan QR Code on Phone
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {connected && (
                    <button
                      onClick={() => disconnect.mutate()}
                      className="px-3 py-2.5 rounded-xl border border-red-200 text-red-600 text-xs font-bold hover:bg-red-50"
                    >
                      Disconnect
                    </button>
                  )}
                  {!connected && (
                    <button
                      onClick={() => connect.mutate(true)}
                      disabled={connect.isPending}
                      className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#0E3F3F] hover:bg-[#0b3333] text-white text-xs font-bold uppercase tracking-wide disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <IconQrcode size={18} stroke={2.2} />
                      {connect.isPending ? 'Starting...' : qr ? 'Regenerate QR Code' : 'Generate QR Code'}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* How to link */}
            <div className="rounded-2xl border border-gray-200 p-5">
              <div className="text-sm font-bold uppercase text-[#0B2239] mb-2">
                How to link WhatsApp multi-device:
              </div>
              <ol className="list-decimal pl-5 space-y-1.5 text-sm text-gray-700">
                <li>Open <span className="font-bold">WhatsApp</span> on your phone (Operations / Admin phone).</li>
                <li>Tap <span className="font-bold">Settings</span> (iOS) or <span className="font-bold">Three Dots Menu</span> (Android) → <span className="font-bold">Linked Devices</span>.</li>
                <li>Tap <span className="font-bold text-[#0B7A66]">Link a Device</span> and point your camera at the QR code on the right.</li>
              </ol>
              <p className="mt-3 text-xs italic text-gray-500 leading-relaxed">
                Session credentials are encrypted locally on the backend. No passwords or tokens are transmitted to
                external cloud APIs.
              </p>
            </div>

            {/* Recipient */}
            <div className="rounded-2xl border border-gray-200 p-5">
              <div className="text-[11px] font-bold uppercase tracking-wide text-gray-600 mb-2">
                Owner / dispatcher recipient number:
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-2.5 rounded-xl bg-gray-100 border border-gray-200 text-gray-700 text-sm font-bold">+91</span>
                <input
                  className="flex-1 min-w-0 px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#0E3F3F]"
                  placeholder="Owner mobile number"
                  value={to}
                  onChange={(e) => setTo(e.target.value.replace(/\D/g, ''))}
                  inputMode="numeric"
                />
              </div>
              <p className="mt-2 text-xs text-gray-500">
                Default configured for PG Operations Desk: <span className="font-bold text-gray-700">+91 9000000001</span>.
              </p>
            </div>

            {/* Test dispatch */}
            <div className="rounded-2xl border border-gray-200 p-5">
              <div className="text-[11px] font-bold uppercase tracking-wide text-gray-600 mb-2">
                Instant verification &amp; test dispatches:
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  className="flex-1 min-w-0 px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#0E3F3F]"
                  placeholder="Test message"
                  value={msg}
                  onChange={(e) => setMsg(e.target.value)}
                />
                <button
                  onClick={() => sendTest.mutate()}
                  disabled={!connected || sendTest.isPending}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0E3F3F] text-white text-xs font-bold uppercase tracking-wide disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <IconSend size={15} stroke={2.2} /> {sendTest.isPending ? 'Sending...' : 'Send Test'}
                </button>
              </div>
              {sendTest.isSuccess && (
                <div className={`mt-2 text-xs font-semibold ${sendTest.data?.data?.sent ? 'text-emerald-600' : 'text-red-600'}`}>
                  {sendTest.data?.data?.sent ? 'Test message sent via WhatsApp.' : 'Failed to send test message.'}
                </div>
              )}
              {sendTest.isError && (
                <div className="mt-2 text-xs font-semibold text-red-600">Failed to send test message.</div>
              )}
              <p className="mt-2 text-xs text-gray-500">
                Owner OTPs use this same WhatsApp session. Link the device once, then keep the backend running.
              </p>
            </div>
          </div>

          {/* Right column: QR panel */}
          <div className="rounded-2xl border border-dashed border-gray-300 bg-[#FAFBFD] p-6 flex flex-col items-center justify-center min-h-[440px]">
            {connected ? (
              <div className="text-center">
                <div className="mx-auto w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
                  <IconCircleCheck size={44} className="text-emerald-600" stroke={1.8} />
                </div>
                <div className="text-lg font-extrabold text-[#0B2239]">WhatsApp Connected</div>
                <div className="mt-1 text-sm text-gray-600">+{data?.phoneNumber || ''}</div>
                <div className="mt-3 text-xs text-gray-500 max-w-[240px] mx-auto">
                  The session is active. Owner OTPs are delivered through this device.
                </div>
              </div>
            ) : qr ? (
              <>
                <div className="bg-white rounded-2xl border border-gray-200 shadow-[0_10px_35px_rgba(15,23,42,0.10)] p-4">
                  <img src={qr} alt="WhatsApp QR" className="w-[230px] h-[230px] block" />
                </div>
                <div className="mt-5 inline-flex items-center px-4 py-1.5 rounded-full bg-[#FEF7E6] border border-amber-200 text-[#B45309] text-xs font-bold">
                  Awaiting QR scan on phone...
                </div>
                <div className="mt-2 text-[11px] text-gray-500">Auto-detected every 3s without page reload.</div>
              </>
            ) : (
              <>
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                  <IconQrcode size={120} className="text-gray-300" stroke={1.3} />
                </div>
                <div className="mt-5 inline-flex items-center px-4 py-1.5 rounded-full bg-[#FEF7E6] border border-amber-200 text-[#B45309] text-xs font-bold">
                  <IconLink size={13} className="mr-1.5" /> QR code not generated yet
                </div>
                <div className="mt-2 text-[11px] text-gray-500">Click Generate QR Code to start. Auto-detected every 3s.</div>
              </>
            )}
            {!connected && qr && (
              <button
                onClick={() => connect.mutate(true)}
                disabled={connect.isPending}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-300 text-xs font-bold text-gray-700 hover:bg-white disabled:opacity-50"
              >
                <IconRefresh size={14} stroke={2.2} /> {connect.isPending ? 'Refreshing...' : 'Refresh QR Code'}
              </button>
            )}
            {!connected && !qr && !connect.isPending && (
              <button
                onClick={() => connect.mutate(true)}
                disabled={connect.isPending}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0E3F3F] text-white text-xs font-bold disabled:opacity-50"
              >
                <IconQrcode size={15} stroke={2.2} /> Generate QR Code
              </button>
            )}
            {connectError && (
              <div className="mt-4 text-xs text-red-600 text-center max-w-[260px]">{connectError}</div>
            )}
            {data?.lastError && (
              <div className="mt-4 text-xs text-red-600 text-center max-w-[260px]">Last error: {data.lastError}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

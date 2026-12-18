import { useEffect, useState, useCallback } from 'react';
import {
  RefreshCw,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Check,
  Calendar,
  Wrench,
  Zap,
  Globe,
} from 'lucide-react';
import { bookingsAPI, channelManagerAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import {
  formatCurrency,
  formatDate,
  formatShortDate,
  getChannelMeta,
  getLocalDateString,
  getMinCheckOutDate,
} from '../../utils/helpers';

const ChannelBadge = ({ slug }) => {
  const meta = getChannelMeta(slug);
  return <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${meta.badge}`}>{meta.label}</span>;
};

const AdminChannelManagerPage = () => {
  const [tab, setTab] = useState('calendar');
  const [startDate, setStartDate] = useState(getLocalDateString(new Date()));
  const [days, setDays] = useState(14);
  const [grid, setGrid] = useState(null);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const [copiedKey, setCopiedKey] = useState('');

  // Cell & Modal States
  const [selectedAlloc, setSelectedAlloc] = useState(null);
  const [reassignInput, setReassignInput] = useState('');
  const [newModal, setNewModal] = useState(null); // { mode: 'booking'|'maintenance', roomId, roomType, roomNumber, checkIn }
  const [simModal, setSimModal] = useState(false);

  const [manualForm, setManualForm] = useState({
    sourceChannel: 'booking_com',
    externalBookingId: '',
    roomType: 'AC',
    checkIn: getLocalDateString(new Date()),
    checkOut: getMinCheckOutDate(getLocalDateString(new Date())),
    numberOfRooms: 1,
    guests: 2,
    guestName: '',
    phone: '',
    email: '',
    amount: '',
    preferredRoomNumber: '',
    note: '',
  });

  const [simForm, setSimForm] = useState({
    channelSlug: 'booking_com',
    roomType: 'AC',
    checkIn: getLocalDateString(new Date()),
    checkOut: getMinCheckOutDate(getLocalDateString(new Date())),
    numberOfRooms: 1,
    guestName: 'OTA Simulator Guest',
  });

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 5000);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [gridRes, ovRes] = await Promise.all([
        channelManagerAPI.getGrid({ startDate, days }),
        channelManagerAPI.getOverview(),
      ]);
      setGrid(gridRes.data.data);
      setOverview(ovRes.data.data);
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setLoading(false);
    }
  }, [startDate, days]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const shiftDate = (offset) => {
    const [y, m, d] = startDate.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + offset));
    setStartDate(dt.toISOString().split('T')[0]);
  };

  const copyText = (key, text) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 2000);
  };

  const handleSyncAll = async () => {
    setBusy(true);
    try {
      const { data } = await channelManagerAPI.syncAll();
      showToast('success', data.message);
      await loadData();
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleSyncChannel = async (channelId) => {
    setBusy(true);
    try {
      const { data } = await channelManagerAPI.syncChannel(channelId);
      showToast('success', data.message);
      await loadData();
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveChannel = async (ch) => {
    setBusy(true);
    try {
      await channelManagerAPI.updateChannel(ch._id, {
        isEnabled: ch.isEnabled,
        syncMode: ch.syncMode,
        commissionPercent: ch.commissionPercent,
        icalImports: ch.icalImports,
      });
      showToast('success', `${ch.name} settings saved`);
      await loadData();
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleCreateManualOrMaint = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (newModal?.mode === 'maintenance') {
        await channelManagerAPI.blockMaintenance({
          roomId: newModal.roomId,
          roomNumber: newModal.roomNumber,
          checkIn: manualForm.checkIn,
          checkOut: manualForm.checkOut,
          note: manualForm.note || 'Room Maintenance',
        });
        showToast('success', `Room ${newModal.roomNumber} blocked for maintenance`);
      } else {
        const payload = {
          ...manualForm,
          preferredRoomNumbers: manualForm.preferredRoomNumber
            ? [manualForm.preferredRoomNumber]
            : [],
        };
        const { data } = await channelManagerAPI.createManualBooking(payload);
        showToast(
          'success',
          `Allotted Room(s) ${data.data.assignedRoomNumbers.join(', ')} to ${data.data.guestName}`
        );
      }
      setNewModal(null);
      await loadData();
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleReassignRoom = async () => {
    if (!selectedAlloc?.booking || !reassignInput) return;
    setBusy(true);
    try {
      const nums = reassignInput.split(',').map((s) => s.trim()).filter(Boolean);
      await bookingsAPI.reassignRooms(selectedAlloc.booking._id, { roomNumbers: nums });
      showToast('success', `Reassigned booking to room(s) ${nums.join(', ')}`);
      setSelectedAlloc(null);
      await loadData();
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleCancelBookingOrUnblock = async () => {
    setBusy(true);
    try {
      if (selectedAlloc.status === 'maintenance') {
        await channelManagerAPI.unblockMaintenance({
          roomId: selectedAlloc.roomId,
          roomNumber: selectedAlloc.roomNumber,
          checkIn: selectedAlloc.date,
          checkOut: getMinCheckOutDate(selectedAlloc.date),
        });
        showToast('success', `Removed maintenance block for Room ${selectedAlloc.roomNumber}`);
      } else if (selectedAlloc.booking) {
        await bookingsAPI.updateStatus(selectedAlloc.booking._id, { bookingStatus: 'cancelled' });
        showToast('success', `Cancelled ${selectedAlloc.booking.bookingId} & released room inventory`);
      }
      setSelectedAlloc(null);
      await loadData();
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleSimulateOta = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await channelManagerAPI.simulateOta(simForm);
      showToast('success', data.message);
      setSimModal(false);
      await loadData();
    } catch (err) {
      showToast('error', err.message);
      await loadData();
    } finally {
      setBusy(false);
    }
  };

  const handleResolveConflict = async (bookingId, action) => {
    setBusy(true);
    try {
      await channelManagerAPI.resolveConflict(bookingId, { action });
      showToast('success', 'Conflict status updated');
      await loadData();
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setBusy(false);
    }
  };

  const apiBase =
    import.meta.env.VITE_API_URL?.startsWith('http')
      ? import.meta.env.VITE_API_URL
      : `${window.location.origin}/api`;

  if (loading && !grid) return <LoadingSpinner size="lg" className="py-20" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-teal-900">
            Channel Manager & Room Allotment
          </h1>
          <p className="text-sm text-gray-500">
            Atomic physical unit allocation across Direct Website + OTAs (Booking.com, MakeMyTrip,
            Goibibo, Agoda, Airbnb, Expedia)
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSimModal(true)}
            className="btn-secondary text-xs py-2.5 px-4"
          >
            <Zap className="w-4 h-4" /> Simulate OTA Booking
          </button>
          <button
            onClick={() => {
              const today = getLocalDateString(new Date());
              setManualForm((p) => ({
                ...p,
                checkIn: today,
                checkOut: getMinCheckOutDate(today),
                preferredRoomNumber: '',
              }));
              setNewModal({ mode: 'booking' });
            }}
            className="btn-primary text-xs py-2.5 px-4"
          >
            <Plus className="w-4 h-4" /> Add Walk-in / OTA Booking
          </button>
          <button
            onClick={handleSyncAll}
            disabled={busy}
            className="px-4 py-2.5 rounded-full bg-teal-900 text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-teal-800 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} /> Sync All iCal
          </button>
        </div>
      </div>

      {toast && (
        <div
          className={`p-4 rounded-xl text-sm font-medium flex items-center justify-between ${
            toast.type === 'error'
              ? 'bg-red-50 text-red-800 border border-red-200'
              : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
          }`}
        >
          <span>{toast.message}</span>
          <button onClick={() => setToast(null)} className="text-xs underline">
            Dismiss
          </button>
        </div>
      )}

      {grid?.conflicts?.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
            <span className="text-sm font-semibold text-red-900">
              {grid.conflicts.length} Overbooking Conflict Alert(s) — zero rooms were double-booked!
            </span>
          </div>
          <button
            onClick={() => setTab('logs')}
            className="text-xs font-semibold bg-red-600 text-white px-3 py-1.5 rounded-lg"
          >
            View & Resolve
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-2">
        {[
          { id: 'calendar', label: 'Room Allotment Tape Chart', icon: Calendar },
          { id: 'channels', label: 'OTA Connections (iCal & Webhooks)', icon: Globe },
          {
            id: 'logs',
            label: `Sync Logs & Conflicts (${grid?.conflicts?.length || 0})`,
            icon: AlertTriangle,
          },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition ${
              tab === id
                ? 'bg-teal-900 text-white'
                : 'bg-white text-gray-700 hover:bg-teal-50 border border-gray-200'
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {tab === 'calendar' && grid && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-4 shadow-card flex flex-wrap items-center justify-between gap-4 border border-gray-100">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => shiftDate(-7)}
                className="px-3 py-1.5 rounded-lg border text-xs font-medium hover:bg-gray-50"
              >
                ← Prev 7d
              </button>
              <button
                onClick={() => setStartDate(getLocalDateString(new Date()))}
                className="px-3 py-1.5 rounded-lg bg-teal-50 text-teal-800 text-xs font-semibold"
              >
                Today
              </button>
              <button
                onClick={() => shiftDate(7)}
                className="px-3 py-1.5 rounded-lg border text-xs font-medium hover:bg-gray-50"
              >
                Next 7d →
              </button>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="border rounded-lg px-2.5 py-1.5 text-xs"
              />
              <select
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className="border rounded-lg px-2.5 py-1.5 text-xs"
              >
                <option value={7}>7 Days</option>
                <option value={14}>14 Days</option>
                <option value={21}>21 Days</option>
              </select>
            </div>

            <div className="flex flex-wrap gap-2 text-[11px]">
              {['direct', 'booking_com', 'makemytrip', 'goibibo', 'agoda', 'airbnb', 'walk_in', 'maintenance'].map(
                (slug) => {
                  const meta = getChannelMeta(slug);
                  return (
                    <span key={slug} className={`px-2 py-0.5 rounded-full font-medium ${meta.badge}`}>
                      {meta.label}
                    </span>
                  );
                }
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-x-auto">
            <table className="w-full text-xs border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="sticky left-0 z-10 bg-gray-50 px-4 py-3 text-left font-semibold text-teal-900 min-w-[140px] border-r">
                    Room Unit
                  </th>
                  {grid.dates.map((d) => (
                    <th key={d} className="px-2 py-2.5 text-center font-medium text-gray-600 min-w-[74px] border-r border-gray-100">
                      {formatShortDate(d)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {grid.rooms.map((room) => (
                  <>
                    <tr key={`hdr-${room._id}`} className="bg-teal-50/80 border-y border-teal-100">
                      <td
                        colSpan={grid.dates.length + 1}
                        className="px-4 py-2 font-display font-bold text-teal-900"
                      >
                        {room.name} ({room.roomNumbers.length} units · {formatCurrency(room.price)}/night)
                      </td>
                    </tr>
                    {room.roomNumbers.map((num) => (
                      <tr key={`${room._id}-${num}`} className="border-b border-gray-100 hover:bg-gray-50/50">
                        <td className="sticky left-0 z-10 bg-white px-4 py-2.5 font-semibold text-teal-900 border-r">
                          Room #{num}
                        </td>
                        {grid.dates.map((d) => {
                          const key = `${room.roomType}:${num}:${d}`;
                          const alloc = grid.allocations[key];
                          if (!alloc) {
                            return (
                              <td
                                key={d}
                                onClick={() => {
                                  setManualForm((p) => ({
                                    ...p,
                                    roomType: room.roomType,
                                    checkIn: d,
                                    checkOut: getMinCheckOutDate(d),
                                    preferredRoomNumber: num,
                                  }));
                                  setNewModal({
                                    mode: 'booking',
                                    roomId: room._id,
                                    roomType: room.roomType,
                                    roomNumber: num,
                                    checkIn: d,
                                  });
                                }}
                                title={`Click to allot Room ${num} on ${d}`}
                                className="p-1 border-r border-gray-100 text-center cursor-pointer hover:bg-emerald-50 text-gray-300 hover:text-emerald-700 transition"
                              >
                                +
                              </td>
                            );
                          }
                          const meta = getChannelMeta(alloc.channel);
                          return (
                            <td
                              key={d}
                              onClick={() => {
                                setReassignInput(
                                  alloc.booking?.assignedRoomNumbers?.join(', ') || num
                                );
                                setSelectedAlloc({
                                  ...alloc,
                                  roomId: room._id,
                                  roomName: room.name,
                                  roomNumber: num,
                                  date: d,
                                });
                              }}
                              title={`${meta.label}: ${alloc.booking?.guestName || alloc.note || 'Blocked'}`}
                              className="p-1 border-r border-gray-100 cursor-pointer"
                            >
                              <div
                                className={`rounded-md px-1.5 py-1 text-[10px] font-semibold truncate text-center ${meta.cell} ${
                                  alloc.status === 'held' ? 'opacity-75 ring-1 ring-amber-300' : ''
                                }`}
                              >
                                {alloc.status === 'maintenance'
                                  ? 'Maint.'
                                  : alloc.booking?.guestName?.split(' ')[0] || meta.label}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'channels' && overview && (
        <div className="grid lg:grid-cols-2 gap-6">
          {overview.channels.map((ch) => (
            <div key={ch._id} className="bg-white rounded-2xl shadow-card p-6 border border-gray-100 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-display font-bold text-lg text-teal-900">{ch.name}</h3>
                  <p className="text-xs text-gray-500">
                    Synced bookings: {ch.totalSyncedBookings} · Last sync:{' '}
                    {ch.lastSyncedAt ? new Date(ch.lastSyncedAt).toLocaleString('en-IN') : 'Never'}
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ch.isEnabled}
                    onChange={(e) => {
                      const updated = overview.channels.map((c) =>
                        c._id === ch._id ? { ...c, isEnabled: e.target.checked } : c
                      );
                      setOverview({ ...overview, channels: updated });
                    }}
                    className="rounded text-teal-700"
                  />
                  {ch.isEnabled ? 'Active' : 'Paused'}
                </label>
              </div>

              <div className="bg-teal-50/60 rounded-xl p-3.5 space-y-2 text-xs">
                <p className="font-semibold text-teal-900">
                  Outbound iCal Export URLs (Paste into {ch.name} Extranet):
                </p>
                {['AC', 'NON_AC'].map((rt) => {
                  const exportUrl = `${apiBase}/channel-manager/ical/${rt}/export.ics?token=${ch.exportToken}`;
                  const k = `${ch.slug}-${rt}`;
                  return (
                    <div key={rt} className="flex items-center gap-2">
                      <span className="font-semibold w-16 shrink-0">{rt === 'AC' ? 'AC Room' : 'Non AC'}</span>
                      <input
                        readOnly
                        value={exportUrl}
                        className="flex-1 bg-white border rounded-lg px-2 py-1 text-[11px] font-mono text-gray-600"
                      />
                      <button
                        type="button"
                        onClick={() => copyText(k, exportUrl)}
                        className="p-1.5 rounded-lg bg-white border hover:bg-gray-50"
                        title="Copy URL"
                      >
                        {copiedKey === k ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="bg-gray-50 rounded-xl p-3.5 space-y-2 text-xs">
                <p className="font-semibold text-gray-800">
                  Real-Time OTA Webhook (Header <code>x-channel-secret</code>):
                </p>
                <div className="flex items-center gap-2">
                  <input
                    readOnly
                    value={`${apiBase}/channel-manager/webhook/${ch.slug}`}
                    className="flex-1 bg-white border rounded-lg px-2 py-1 text-[11px] font-mono"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        `wh-${ch.slug}`,
                        `${apiBase}/channel-manager/webhook/${ch.slug}`
                      )
                    }
                    className="p-1.5 rounded-lg bg-white border hover:bg-gray-50"
                  >
                    {copiedKey === `wh-${ch.slug}` ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500">Secret:</span>
                  <code className="bg-white px-2 py-0.5 rounded border font-mono text-[11px] truncate flex-1">
                    {ch.webhookSecret}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyText(`sec-${ch.slug}`, ch.webhookSecret)}
                    className="p-1.5 rounded-lg bg-white border hover:bg-gray-50"
                  >
                    {copiedKey === `sec-${ch.slug}` ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <p className="font-semibold text-gray-800">
                  Inbound iCal Import URLs (From {ch.name}):
                </p>
                {(ch.icalImports || []).map((imp, idx) => (
                  <div key={imp.roomType} className="flex items-center gap-2">
                    <span className="w-16 shrink-0 font-medium">
                      {imp.roomType === 'AC' ? 'AC Room' : 'Non AC'}
                    </span>
                    <input
                      value={imp.url}
                      placeholder={`https://admin.${ch.slug}.com/.../calendar.ics`}
                      onChange={(e) => {
                        const updated = overview.channels.map((c) => {
                          if (c._id !== ch._id) return c;
                          const imports = [...c.icalImports];
                          imports[idx] = { ...imports[idx], url: e.target.value };
                          return { ...c, icalImports: imports };
                        });
                        setOverview({ ...overview, channels: updated });
                      }}
                      className="flex-1 border rounded-lg px-2.5 py-1.5 text-xs"
                    />
                  </div>
                ))}
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleSaveChannel(ch)}
                  disabled={busy}
                  className="btn-primary text-xs py-2 flex-1"
                >
                  Save Settings
                </button>
                <button
                  type="button"
                  onClick={() => handleSyncChannel(ch._id)}
                  disabled={busy}
                  className="btn-secondary text-xs py-2 flex-1"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Sync Now
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'logs' && overview && (
        <div className="space-y-6">
          {overview.conflicts.length > 0 && (
            <div className="bg-white rounded-2xl shadow-card p-6 border border-red-200">
              <h2 className="font-display font-bold text-red-900 mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                Prevented Overbooking Conflicts
              </h2>
              <div className="space-y-3">
                {overview.conflicts.map((c) => (
                  <div
                    key={c._id}
                    className="p-4 rounded-xl bg-red-50 flex flex-wrap items-center justify-between gap-4 text-sm"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <ChannelBadge slug={c.sourceChannel} />
                        <span className="font-mono text-xs">{c.bookingId}</span>
                        <span className="font-semibold text-red-900">{c.guestName}</span>
                      </div>
                      <p className="text-xs text-red-700">
                        {c.room?.name} · {formatDate(c.checkIn)} — {formatDate(c.checkOut)} ·{' '}
                        {c.conflictNote}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleResolveConflict(c._id, 'cancel')}
                        className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold"
                      >
                        Cancel OTA Booking
                      </button>
                      <button
                        onClick={() => handleResolveConflict(c._id, 'mark_resolved')}
                        className="px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-semibold"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl shadow-card overflow-x-auto border border-gray-100">
            <div className="px-6 py-4 border-b border-gray-100">
              <h2 className="font-display font-semibold text-teal-900">Channel Sync Audit Logs</h2>
            </div>
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-4 py-3 text-left">Time</th>
                  <th className="px-4 py-3 text-left">Channel</th>
                  <th className="px-4 py-3 text-left">Type</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Message</th>
                </tr>
              </thead>
              <tbody>
                {overview.logs.map((log) => (
                  <tr key={log._id} className="border-t border-gray-50">
                    <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3">
                      <ChannelBadge slug={log.channel} />
                    </td>
                    <td className="px-4 py-3 text-xs uppercase text-gray-500">{log.direction}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${
                          log.status === 'success'
                            ? 'bg-emerald-100 text-emerald-700'
                            : log.status === 'conflict'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-700">{log.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Inspect / Reassign / Cancel Allocated Cell Modal */}
      <Modal
        isOpen={Boolean(selectedAlloc)}
        onClose={() => setSelectedAlloc(null)}
        title={`Room #${selectedAlloc?.roomNumber} (${selectedAlloc?.roomName})`}
      >
        {selectedAlloc && (
          <div className="space-y-4 text-sm">
            <div className="p-4 rounded-xl bg-gray-50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Channel</span>
                <ChannelBadge slug={selectedAlloc.channel} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Date</span>
                <span className="font-medium">{selectedAlloc.date}</span>
              </div>
              {selectedAlloc.booking ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Booking ID</span>
                    <span className="font-mono font-semibold">{selectedAlloc.booking.bookingId}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Guest</span>
                    <span className="font-semibold">{selectedAlloc.booking.guestName}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Stay</span>
                    <span>
                      {formatDate(selectedAlloc.booking.checkIn)} —{' '}
                      {formatDate(selectedAlloc.booking.checkOut)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Amount</span>
                    <span className="font-bold text-teal-900">
                      {formatCurrency(selectedAlloc.booking.amount)}
                    </span>
                  </div>
                </>
              ) : (
                <p className="text-gray-700">Note: {selectedAlloc.note || 'Maintenance Block'}</p>
              )}
            </div>

            {selectedAlloc.booking && (
              <div className="space-y-2">
                <label className="label-field">Reassign Room Number(s)</label>
                <div className="flex gap-2">
                  <input
                    value={reassignInput}
                    onChange={(e) => setReassignInput(e.target.value)}
                    placeholder="e.g. 105"
                    className="input-field py-2 text-sm"
                  />
                  <button
                    onClick={handleReassignRoom}
                    disabled={busy}
                    className="btn-secondary text-xs py-2 px-4 shrink-0"
                  >
                    Move Room
                  </button>
                </div>
              </div>
            )}

            <button
              onClick={handleCancelBookingOrUnblock}
              disabled={busy}
              className="w-full py-2.5 rounded-xl bg-red-600 text-white font-semibold text-sm hover:bg-red-700"
            >
              {selectedAlloc.status === 'maintenance'
                ? 'Unblock Maintenance Date'
                : 'Cancel Booking & Release Room'}
            </button>
          </div>
        )}
      </Modal>

      {/* New Walk-in / OTA Booking or Maintenance Modal */}
      <Modal
        isOpen={Boolean(newModal)}
        onClose={() => setNewModal(null)}
        title={
          newModal?.mode === 'maintenance'
            ? `Block Room #${newModal.roomNumber} for Maintenance`
            : 'Allot New Walk-In / OTA Booking'
        }
        size="lg"
      >
        <div className="flex gap-2 mb-4">
          <button
            type="button"
            onClick={() => setNewModal((m) => ({ ...m, mode: 'booking' }))}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              newModal?.mode !== 'maintenance' ? 'bg-teal-900 text-white' : 'bg-gray-100'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 inline mr-1" /> Room Booking
          </button>
          {newModal?.roomNumber && (
            <button
              type="button"
              onClick={() => setNewModal((m) => ({ ...m, mode: 'maintenance' }))}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                newModal?.mode === 'maintenance' ? 'bg-teal-900 text-white' : 'bg-gray-100'
              }`}
            >
              <Wrench className="w-3.5 h-3.5 inline mr-1" /> Maintenance Block
            </button>
          )}
        </div>

        <form onSubmit={handleCreateManualOrMaint} className="space-y-4 text-sm">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="label-field">Check-in Date *</label>
              <input
                type="date"
                value={manualForm.checkIn}
                onChange={(e) => setManualForm({ ...manualForm, checkIn: e.target.value })}
                className="input-field py-2"
                required
              />
            </div>
            <div>
              <label className="label-field">Check-out Date *</label>
              <input
                type="date"
                value={manualForm.checkOut}
                onChange={(e) => setManualForm({ ...manualForm, checkOut: e.target.value })}
                className="input-field py-2"
                required
              />
            </div>
          </div>

          {newModal?.mode === 'maintenance' ? (
            <div>
              <label className="label-field">Maintenance Reason</label>
              <input
                value={manualForm.note}
                onChange={(e) => setManualForm({ ...manualForm, note: e.target.value })}
                placeholder="AC servicing, painting, plumbing..."
                className="input-field py-2"
              />
            </div>
          ) : (
            <>
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="label-field">Source Channel *</label>
                  <select
                    value={manualForm.sourceChannel}
                    onChange={(e) => setManualForm({ ...manualForm, sourceChannel: e.target.value })}
                    className="input-field py-2"
                  >
                    <option value="walk_in">Walk-In</option>
                    <option value="phone">Phone / WhatsApp</option>
                    <option value="booking_com">Booking.com</option>
                    <option value="makemytrip">MakeMyTrip</option>
                    <option value="goibibo">Goibibo</option>
                    <option value="agoda">Agoda</option>
                    <option value="airbnb">Airbnb</option>
                    <option value="expedia">Expedia</option>
                    <option value="other_ota">Other OTA</option>
                  </select>
                </div>
                <div>
                  <label className="label-field">Room Type *</label>
                  <select
                    value={manualForm.roomType}
                    onChange={(e) => setManualForm({ ...manualForm, roomType: e.target.value })}
                    className="input-field py-2"
                  >
                    <option value="AC">AC Room</option>
                    <option value="NON_AC">Non AC Room</option>
                  </select>
                </div>
                <div>
                  <label className="label-field">Preferred Unit #</label>
                  <input
                    value={manualForm.preferredRoomNumber}
                    onChange={(e) =>
                      setManualForm({ ...manualForm, preferredRoomNumber: e.target.value })
                    }
                    placeholder="Auto-allot if blank"
                    className="input-field py-2"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="label-field">Guest Name *</label>
                  <input
                    value={manualForm.guestName}
                    onChange={(e) => setManualForm({ ...manualForm, guestName: e.target.value })}
                    className="input-field py-2"
                    required
                  />
                </div>
                <div>
                  <label className="label-field">Phone *</label>
                  <input
                    value={manualForm.phone}
                    onChange={(e) => setManualForm({ ...manualForm, phone: e.target.value })}
                    className="input-field py-2"
                    required
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="label-field">OTA Ref ID</label>
                  <input
                    value={manualForm.externalBookingId}
                    onChange={(e) =>
                      setManualForm({ ...manualForm, externalBookingId: e.target.value })
                    }
                    placeholder="Optional"
                    className="input-field py-2"
                  />
                </div>
                <div>
                  <label className="label-field">Rooms Count</label>
                  <input
                    type="number"
                    min={1}
                    value={manualForm.numberOfRooms}
                    onChange={(e) =>
                      setManualForm({ ...manualForm, numberOfRooms: Number(e.target.value) })
                    }
                    className="input-field py-2"
                  />
                </div>
                <div>
                  <label className="label-field">Custom Amount (INR)</label>
                  <input
                    type="number"
                    value={manualForm.amount}
                    onChange={(e) => setManualForm({ ...manualForm, amount: e.target.value })}
                    placeholder="Auto-calc if blank"
                    className="input-field py-2"
                  />
                </div>
              </div>
            </>
          )}

          <button type="submit" disabled={busy} className="btn-primary w-full py-3">
            {busy ? 'Processing...' : newModal?.mode === 'maintenance' ? 'Block Room' : 'Confirm & Allot Room'}
          </button>
        </form>
      </Modal>

      {/* Simulate OTA Webhook Modal */}
      <Modal
        isOpen={simModal}
        onClose={() => setSimModal(false)}
        title="Simulate Third-Party OTA Reservation"
      >
        <form onSubmit={handleSimulateOta} className="space-y-4 text-sm">
          <p className="text-xs text-gray-600">
            Test real-time OTA ingestion: the channel manager will atomically allot a free physical
            room number—or block and flag an alert if all units are sold out.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">OTA Channel</label>
              <select
                value={simForm.channelSlug}
                onChange={(e) => setSimForm({ ...simForm, channelSlug: e.target.value })}
                className="input-field py-2"
              >
                <option value="booking_com">Booking.com</option>
                <option value="makemytrip">MakeMyTrip</option>
                <option value="goibibo">Goibibo</option>
                <option value="agoda">Agoda</option>
                <option value="airbnb">Airbnb</option>
                <option value="expedia">Expedia</option>
              </select>
            </div>
            <div>
              <label className="label-field">Room Category</label>
              <select
                value={simForm.roomType}
                onChange={(e) => setSimForm({ ...simForm, roomType: e.target.value })}
                className="input-field py-2"
              >
                <option value="AC">AC Room</option>
                <option value="NON_AC">Non AC Room</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Check-in</label>
              <input
                type="date"
                value={simForm.checkIn}
                onChange={(e) => setSimForm({ ...simForm, checkIn: e.target.value })}
                className="input-field py-2"
                required
              />
            </div>
            <div>
              <label className="label-field">Check-out</label>
              <input
                type="date"
                value={simForm.checkOut}
                onChange={(e) => setSimForm({ ...simForm, checkOut: e.target.value })}
                className="input-field py-2"
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Guest Name</label>
              <input
                value={simForm.guestName}
                onChange={(e) => setSimForm({ ...simForm, guestName: e.target.value })}
                className="input-field py-2"
                required
              />
            </div>
            <div>
              <label className="label-field">Rooms</label>
              <input
                type="number"
                min={1}
                value={simForm.numberOfRooms}
                onChange={(e) => setSimForm({ ...simForm, numberOfRooms: Number(e.target.value) })}
                className="input-field py-2"
                required
              />
            </div>
          </div>
          <button type="submit" disabled={busy} className="btn-primary w-full py-3">
            {busy ? 'Dispatching OTA Webhook...' : 'Send Simulated OTA Booking'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default AdminChannelManagerPage;

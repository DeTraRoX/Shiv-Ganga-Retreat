import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  BedDouble,
  CreditCard,
  GitCompareArrows,
  LogOut,
  Menu,
  AlertTriangle,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import Logo from '../../components/Logo';
import { formatCurrency, getChannelMeta } from '../../utils/helpers';

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/channel-manager', label: 'Channel Manager', icon: GitCompareArrows },
  { to: '/admin/bookings', label: 'Bookings', icon: Calendar },
  { to: '/admin/rooms', label: 'AC & Non AC Rooms', icon: BedDouble },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard },
];

const AdminLayout = () => {
  const { logout } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-teal-900 text-white transform transition-transform lg:translate-x-0 flex flex-col justify-between ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="p-6 border-b border-white/10 flex items-center gap-3">
            <Logo size="sm" linkTo="/" />
            <div>
              <h2 className="font-display font-bold text-sm leading-tight">Hotel PMS & OTA</h2>
              <p className="text-white/60 text-xs">Shiv Ganga Retreat</p>
            </div>
          </div>
          <nav className="p-4 space-y-1">
            {navItems.map(({ to, label, icon: Icon, end }) => {
              const active = end
                ? location.pathname === to
                : location.pathname.startsWith(to);
              return (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                    active ? 'bg-white/15 text-gold-300' : 'text-white/80 hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" /> {label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-1">
          <Link
            to="/"
            className="flex items-center gap-3 px-4 py-2.5 w-full text-sm text-white/75 hover:bg-white/5 rounded-xl"
          >
            <ExternalLink className="w-4 h-4" /> View Live Website
          </Link>
          <button
            onClick={logout}
            className="flex items-center gap-3 px-4 py-2.5 w-full text-sm text-white/80 hover:bg-white/5 rounded-xl"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex-1 min-w-0">
        <header className="bg-white border-b border-gray-200 px-4 py-4 flex items-center gap-4 lg:hidden">
          <button onClick={() => setSidebarOpen(true)} aria-label="Open menu">
            <Menu className="w-6 h-6" />
          </button>
          <span className="font-display font-semibold text-teal-900">Admin & Channel Manager</span>
        </header>
        <main className="p-4 md:p-8 max-w-[1440px] mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

const iconColorMap = {
  teal: 'text-teal-700',
  gold: 'text-gold-600',
  red: 'text-red-600',
};

export const StatCard = ({ label, value, sub, icon: Icon, color = 'teal' }) => (
  <div className="bg-white rounded-2xl p-5 shadow-card border border-gray-100">
    <div className="flex items-center justify-between mb-2">
      <span className="text-gray-500 text-xs font-medium uppercase tracking-wider">{label}</span>
      <Icon className={`w-5 h-5 ${iconColorMap[color] || 'text-teal-700'}`} />
    </div>
    <p className="text-2xl font-display font-bold text-teal-900">{value}</p>
    {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
  </div>
);

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([adminAPI.getDashboard(), adminAPI.getRecentBookings()])
      .then(([dash, rec]) => {
        setStats(dash.data.data);
        setRecent(rec.data.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner size="lg" className="py-20" />;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-teal-900">Property Dashboard</h1>
          <p className="text-sm text-gray-500">
            Live room inventory, channel sync & revenue overview
          </p>
        </div>
        <Link to="/admin/channel-manager" className="btn-primary text-sm py-2.5 px-5">
          <GitCompareArrows className="w-4 h-4" /> Open Channel Manager
        </Link>
      </div>

      {stats?.conflictAlerts > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-red-600 shrink-0" />
            <div>
              <p className="font-semibold text-red-900 text-sm">
                {stats.conflictAlerts} OTA Overbooking Alert(s) Prevented
              </p>
              <p className="text-xs text-red-700">
                An external channel sent a reservation when all rooms were sold out. Review in
                Channel Manager.
              </p>
            </div>
          </div>
          <Link
            to="/admin/channel-manager"
            className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
          >
            Resolve Conflict
          </Link>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Tonight's Occupancy"
          value={`${stats?.occupancyRate || 0}%`}
          sub={`${stats?.occupiedTonight || 0} / ${stats?.totalRooms || 0} rooms occupied`}
          icon={BedDouble}
        />
        <StatCard
          label="Free Tonight"
          value={stats?.availableRooms ?? 0}
          sub="Across AC & Non AC units"
          icon={BedDouble}
        />
        <StatCard
          label="Total Revenue"
          value={formatCurrency(stats?.totalRevenue)}
          sub={`${stats?.totalBookings || 0} active bookings`}
          icon={CreditCard}
          color="gold"
        />
        <StatCard
          label="Today's Arrivals / Dep."
          value={`${stats?.todayCheckIns || 0} / ${stats?.todayCheckOuts || 0}`}
          sub={`${stats?.pendingPayments || 0} pending payment(s)`}
          icon={Calendar}
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-card p-6 border border-gray-100">
          <h2 className="font-display font-semibold text-teal-900 mb-4">
            Room Categories (Tonight)
          </h2>
          <div className="space-y-4">
            {(stats?.roomsSummary || []).map((rm) => {
              const occupied = Math.max(0, rm.totalRooms - rm.available);
              const pct = rm.totalRooms > 0 ? Math.round((occupied / rm.totalRooms) * 100) : 0;
              return (
                <div key={rm._id} className="p-4 rounded-xl bg-gray-50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-teal-900">{rm.name}</span>
                    <span className="text-sm font-medium text-gray-600">
                      {rm.available} free / {rm.totalRooms} total · {formatCurrency(rm.price)}/nt
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-teal-700 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-card p-6 border border-gray-100">
          <h2 className="font-display font-semibold text-teal-900 mb-4">
            Bookings by Source Channel
          </h2>
          {stats?.channelBreakdown?.length > 0 ? (
            <div className="space-y-3">
              {stats.channelBreakdown.map((item) => {
                const meta = getChannelMeta(item._id);
                return (
                  <div
                    key={item._id}
                    className="flex items-center justify-between p-3 rounded-xl bg-gray-50 text-sm"
                  >
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${meta.badge}`}>
                      {meta.label}
                    </span>
                    <div className="text-right">
                      <span className="font-semibold text-teal-900 mr-3">
                        {item.count} booking(s)
                      </span>
                      <span className="text-gray-600">{formatCurrency(item.revenue)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No bookings recorded yet.</p>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-card overflow-hidden border border-gray-100">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-display font-semibold text-teal-900">Recent Reservations</h2>
          <Link to="/admin/bookings" className="text-xs font-semibold text-teal-700 hover:underline">
            View All →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-5 py-3 text-left">ID</th>
                <th className="px-5 py-3 text-left">Channel</th>
                <th className="px-5 py-3 text-left">Guest</th>
                <th className="px-5 py-3 text-left">Room & Unit</th>
                <th className="px-5 py-3 text-left">Amount</th>
                <th className="px-5 py-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((b) => {
                const meta = getChannelMeta(b.sourceChannel);
                return (
                  <tr key={b._id} className="border-t border-gray-50">
                    <td className="px-5 py-3 font-mono text-xs">{b.bookingId}</td>
                    <td className="px-5 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${meta.badge}`}>
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-5 py-3">{b.guestName}</td>
                    <td className="px-5 py-3">
                      {b.room?.name}{' '}
                      {b.assignedRoomNumbers?.length > 0 && (
                        <span className="text-xs font-semibold text-teal-700">
                          (#{b.assignedRoomNumbers.join(', ')})
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 font-medium">{formatCurrency(b.amount)}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs capitalize ${
                          b.bookingStatus === 'confirmed'
                            ? 'bg-emerald-100 text-emerald-700'
                            : b.bookingStatus === 'cancelled'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {b.bookingStatus}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;

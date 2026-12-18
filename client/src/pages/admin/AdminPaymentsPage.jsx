import { useEffect, useState } from 'react';
import { paymentsAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatCurrency, formatDate } from '../../utils/helpers';

const AdminPaymentsPage = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadPayments = () => {
    setLoading(true);
    paymentsAPI
      .getAll()
      .then(({ data }) => setPayments(data.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPayments();
  }, []);

  const handleRefund = async (payment) => {
    if (!window.confirm(`Refund ${formatCurrency(payment.amount)} for ${payment.booking?.bookingId}?`)) {
      return;
    }
    await paymentsAPI.refund(payment._id, { amount: payment.amount });
    loadPayments();
  };

  return (
    <div>
      <h1 className="text-2xl font-display font-bold text-teal-900 mb-6">Payment Management</h1>

      {loading ? (
        <LoadingSpinner size="lg" className="py-20" />
      ) : (
        <div className="bg-white rounded-2xl shadow-card overflow-x-auto border border-gray-100">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-4 py-3 text-left">Payment ID</th>
                <th className="px-4 py-3 text-left">Gateway</th>
                <th className="px-4 py-3 text-left">Booking ID</th>
                <th className="px-4 py-3 text-left">Guest</th>
                <th className="px-4 py-3 text-left">Amount</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Order ID</th>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p._id} className="border-t border-gray-50">
                  <td className="px-4 py-3 font-mono text-xs">{p.razorpayPaymentId || '—'}</td>
                  <td className="px-4 py-3 text-xs capitalize">{p.gateway || 'razorpay'}</td>
                  <td className="px-4 py-3 font-mono text-xs">{p.booking?.bookingId}</td>
                  <td className="px-4 py-3">{p.booking?.guestName}</td>
                  <td className="px-4 py-3 font-medium">{formatCurrency(p.amount)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs capitalize ${
                        p.status === 'paid'
                          ? 'bg-emerald-100 text-emerald-700'
                          : p.status === 'failed'
                            ? 'bg-red-100 text-red-700'
                            : p.status === 'refunded'
                              ? 'bg-purple-100 text-purple-700'
                              : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{p.razorpayOrderId}</td>
                  <td className="px-4 py-3 text-xs">{formatDate(p.createdAt)}</td>
                  <td className="px-4 py-3">
                    {p.status === 'paid' && (
                      <button
                        onClick={() => handleRefund(p)}
                        className="text-xs px-2.5 py-1 rounded-lg border border-red-200 text-red-700 hover:bg-red-50"
                      >
                        Refund
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminPaymentsPage;

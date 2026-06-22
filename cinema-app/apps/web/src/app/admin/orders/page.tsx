'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import Link from 'next/link';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const load = () => api.get<any[]>('/admin/orders').then(setOrders).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const refund = async (id: string) => {
    if (!confirm('Refund this order? Seats will be released.')) return;
    try {
      await api.post(`/admin/orders/${id}/refund`, {});
      load();
    } catch (e: any) { alert(e.message); }
  };

  const filtered = filter ? orders.filter((o) => o.status === filter) : orders;

  if (loading) return <div className="text-gray-500">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold">Orders</h1>
        <div className="flex gap-2">
          {['', 'paid', 'pending', 'refunded'].map((s) => (
            <button
              key={s || 'all'}
              onClick={() => setFilter(s)}
              className={`text-xs px-3 py-1.5 rounded border transition-colors capitalize ${filter === s ? 'border-cinema bg-cinema/20 text-white' : 'border-gray-700 text-gray-400 hover:border-gray-500'}`}
            >
              {s || 'All'}
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 border-b border-gray-800 bg-gray-900/50">
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Movie</th>
              <th className="px-4 py-3">Tickets</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => (
              <tr key={o.id} className="border-b border-gray-800/50 hover:bg-gray-900/30">
                <td className="px-4 py-3 font-mono text-xs">{o.id.slice(0, 8)}</td>
                <td className="px-4 py-3 text-gray-300">{o.user?.email ?? o.guestEmail ?? 'Guest'}</td>
                <td className="px-4 py-3 text-gray-300 max-w-xs truncate">{o.session?.movie?.title ?? '—'}</td>
                <td className="px-4 py-3">{o.tickets?.length ?? 0}</td>
                <td className="px-4 py-3">${Number(o.totalAmount).toFixed(2)}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${o.status === 'paid' ? 'bg-green-900 text-green-300' : o.status === 'refunded' ? 'bg-red-900 text-red-300' : 'bg-gray-700 text-gray-300'}`}>
                    {o.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-400">{new Date(o.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  {o.status === 'paid' && (
                    <button onClick={() => refund(o.id)} className="text-xs text-red-400 hover:underline">Refund</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-8 text-gray-500">No orders found.</div>
        )}
      </div>
    </div>
  );
}

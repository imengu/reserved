'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

export default function DashboardPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [movies, setMovies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get<any[]>('/admin/orders'),
      api.get<any[]>('/admin/movies'),
    ]).then(([o, m]) => { setOrders(o); setMovies(m); }).finally(() => setLoading(false));
  }, []);

  const paid = orders.filter((o) => o.status === 'paid');
  const revenue = paid.reduce((sum, o) => sum + Number(o.totalAmount), 0);
  const tickets = paid.reduce((sum, o) => sum + (o.tickets?.length ?? 0), 0);

  if (loading) return <div className="text-gray-500">Loading...</div>;

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Revenue', value: `$${revenue.toFixed(2)}` },
          { label: 'Tickets Sold', value: tickets },
          { label: 'Total Orders', value: paid.length },
        ].map((stat) => (
          <div key={stat.label} className="card p-6">
            <p className="text-sm text-gray-400">{stat.label}</p>
            <p className="text-3xl font-bold mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="card p-6">
        <h2 className="font-semibold mb-4">Recent Orders</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 border-b border-gray-800">
              <th className="pb-2">Order</th>
              <th className="pb-2">Movie</th>
              <th className="pb-2">Amount</th>
              <th className="pb-2">Status</th>
              <th className="pb-2">Date</th>
            </tr>
          </thead>
          <tbody>
            {orders.slice(0, 10).map((o) => (
              <tr key={o.id} className="border-b border-gray-800/50">
                <td className="py-2 font-mono text-xs">{o.id.slice(0, 8)}</td>
                <td className="py-2 text-gray-300">{o.session?.movie?.title ?? '—'}</td>
                <td className="py-2">${Number(o.totalAmount).toFixed(2)}</td>
                <td className="py-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${o.status === 'paid' ? 'bg-green-900 text-green-300' : o.status === 'refunded' ? 'bg-red-900 text-red-300' : 'bg-gray-700 text-gray-300'}`}>
                    {o.status}
                  </span>
                </td>
                <td className="py-2 text-gray-400">{new Date(o.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

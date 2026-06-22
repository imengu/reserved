'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function MyOrdersPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    api.get<any[]>('/orders/my').then(setOrders).finally(() => setLoading(false));
  }, [user]);

  if (loading) return <div className="text-center py-20 text-gray-500">Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold">My Tickets</h1>
      {orders.length === 0 ? (
        <p className="text-gray-400">No orders yet. <Link href="/" className="text-cinema hover:underline">Browse films</Link></p>
      ) : (
        orders.map((order) => (
          <Link key={order.id} href={`/confirmation/${order.id}`} className="card p-5 block hover:border-gray-600 transition-colors">
            <div className="flex justify-between">
              <div>
                <p className="font-semibold">{order.session?.movie?.title}</p>
                <p className="text-sm text-gray-400 mt-1">
                  {order.session?.startsAt && new Date(order.session.startsAt).toLocaleDateString()} · {order.tickets?.length} ticket(s)
                </p>
              </div>
              <div className="text-right">
                <span className={`text-xs px-2 py-1 rounded-full ${order.status === 'paid' ? 'bg-green-900 text-green-300' : 'bg-gray-700 text-gray-300'}`}>
                  {order.status}
                </span>
                <p className="text-sm mt-2">${Number(order.totalAmount).toFixed(2)}</p>
              </div>
            </div>
          </Link>
        ))
      )}
    </div>
  );
}

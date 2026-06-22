import { api } from '@/lib/api';
import { notFound } from 'next/navigation';
import QRCodeDisplay from '@/components/QRCodeDisplay';
import Link from 'next/link';

async function getOrder(id: string) {
  try { return await api.get<any>(`/orders/${id}`); }
  catch { return null; }
}

export default async function ConfirmationPage({ params }: { params: { orderId: string } }) {
  const order = await getOrder(params.orderId);
  if (!order) notFound();

  const movie = order.session?.movie;
  const hall = order.session?.hall;
  const startsAt = order.session?.startsAt ? new Date(order.session.startsAt) : null;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <div className="text-5xl">🎉</div>
        <h1 className="text-2xl font-bold">Booking Confirmed!</h1>
        <p className="text-gray-400">Your tickets are ready. Show the QR code at the cinema.</p>
      </div>

      <div className="card p-6 space-y-3">
        <h2 className="font-semibold text-lg">{movie?.title}</h2>
        {startsAt && (
          <p className="text-gray-400 text-sm">
            {hall?.name} · {startsAt.toLocaleDateString()} {startsAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
        )}
        <p className="text-sm text-gray-400">Order #{order.id.slice(0, 8).toUpperCase()}</p>
      </div>

      <div className="space-y-4">
        {order.tickets?.map((ticket: any) => (
          <div key={ticket.id} className="card p-5 flex flex-col sm:flex-row items-center gap-5">
            <QRCodeDisplay value={ticket.qrCode} />
            <div>
              <p className="font-semibold text-lg">Seat {ticket.seat?.rowLabel}{ticket.seat?.colNumber}</p>
              <p className="text-sm text-gray-400 capitalize">{ticket.seat?.type}</p>
              <p className="text-sm mt-1">${Number(ticket.price).toFixed(2)}</p>
              <p className="text-xs text-gray-500 mt-2 break-all">{ticket.qrCode}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-3 justify-center">
        <Link href="/" className="btn-secondary">Browse More Films</Link>
        <Link href="/orders/my" className="btn-ghost">My Orders</Link>
      </div>
    </div>
  );
}

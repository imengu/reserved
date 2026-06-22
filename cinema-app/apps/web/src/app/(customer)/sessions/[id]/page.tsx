import { api } from '@/lib/api';
import SeatMap from '@/components/SeatMap';
import CartPanel from '@/components/CartPanel';
import { notFound } from 'next/navigation';
import { SeatType } from '@cinema/types';

async function getSession(id: string) {
  try { return await api.get<any>(`/sessions/${id}`); }
  catch { return null; }
}

async function getSeats(id: string) {
  try { return await api.get<any[]>(`/sessions/${id}/seats`); }
  catch { return []; }
}

async function getPrices(id: string) {
  try { return await api.get<any[]>(`/sessions/${id}/prices`); }
  catch { return []; }
}

export default async function SessionPage({ params }: { params: { id: string } }) {
  const [session, seats, priceRules] = await Promise.all([
    getSession(params.id),
    getSeats(params.id),
    getPrices(params.id),
  ]);

  if (!session) notFound();

  const prices: Record<SeatType, number> = {} as any;
  for (const r of priceRules) prices[r.seatType as SeatType] = Number(r.amount);

  const startsAt = new Date(session.startsAt);

  return (
    <div className="max-w-4xl mx-auto pb-32">
      {/* Session header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold">{session.movie?.title}</h1>
        <p className="text-gray-400 mt-1">
          {session.hall?.name} · {startsAt.toLocaleDateString()} {startsAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>

      {/* Price legend */}
      <div className="card p-4 mb-6 flex flex-wrap gap-4">
        {priceRules.map((r: any) => (
          <div key={r.seatType} className="text-sm">
            <span className="capitalize text-gray-300">{r.seatType}</span>
            <span className="ml-2 font-semibold text-white">${Number(r.amount).toFixed(2)}</span>
          </div>
        ))}
      </div>

      {/* Live seat map */}
      <div className="card p-6">
        <SeatMap sessionId={params.id} initialSeats={seats} prices={prices} />
      </div>

      {/* Floating cart bar */}
      <CartPanel sessionId={params.id} />
    </div>
  );
}

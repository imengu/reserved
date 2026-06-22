'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useParams } from 'next/navigation';
import { SeatType } from '@cinema/types';
import Link from 'next/link';

const SEAT_TYPES = [SeatType.STANDARD, SeatType.VIP, SeatType.COUPLE, SeatType.ACCESSIBLE];

export default function SessionPricingPage() {
  const { id } = useParams<{ id: string }>();
  const [session, setSession] = useState<any>(null);
  const [prices, setPrices] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get<any>(`/admin/sessions/${id}`),
      api.get<any[]>(`/sessions/${id}/prices`),
    ]).then(([s, rules]) => {
      setSession(s);
      const map: Record<string, string> = {};
      for (const r of rules) map[r.seatType] = String(r.amount);
      setPrices(map);
    });
  }, [id]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const rules = SEAT_TYPES
        .filter((t) => prices[t] && Number(prices[t]) > 0)
        .map((t) => ({ seatType: t, amount: Number(prices[t]) }));
      await api.put(`/admin/sessions/${id}/prices`, { rules });
      setSaved(true);
    } finally { setSaving(false); }
  };

  if (!session) return <div className="text-gray-500">Loading...</div>;

  return (
    <div className="max-w-md space-y-6">
      <div>
        <Link href="/admin/sessions" className="text-sm text-gray-400 hover:text-white">← Sessions</Link>
        <h1 className="text-2xl font-bold mt-1">Pricing</h1>
        <p className="text-gray-400 text-sm">{session.movie?.title} · {new Date(session.startsAt).toLocaleString()}</p>
      </div>

      <form onSubmit={save} className="card p-6 space-y-4">
        {SEAT_TYPES.map((type) => (
          <div key={type}>
            <label className="label capitalize">{type} seat price ($)</label>
            <input
              className="input"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={prices[type] ?? ''}
              onChange={(e) => setPrices((p) => ({ ...p, [type]: e.target.value }))}
            />
          </div>
        ))}
        {saved && <p className="text-green-400 text-sm">Prices saved!</p>}
        <button className="btn-primary" type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save Prices'}
        </button>
      </form>
    </div>
  );
}

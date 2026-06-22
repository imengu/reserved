'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { toast } from '@/store/toast.store';
import { useParams } from 'next/navigation';
import SeatLayoutEditor, { EditorSeat } from '@/components/SeatLayoutEditor';
import { SeatType, SeatStatus } from '@cinema/types';
import Link from 'next/link';

export default function HallDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [hall, setHall] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.get<any>(`/admin/halls/${id}`).then(setHall);
  }, [id]);

  const handleSave = async (seats: EditorSeat[], rows: number, cols: number) => {
    setSaving(true);
    setSaved(false);
    try {
      await api.put(`/admin/halls/${id}/seats`, { seats, rows, cols });
      setSaved(true);
      toast.success('Layout saved.');
      // Refresh hall so displayed dimensions stay in sync
      api.get<any>(`/admin/halls/${id}`).then(setHall);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  if (!hall) return <div className="text-gray-500">Loading...</div>;

  const existingSeats: EditorSeat[] = (hall.seats ?? []).map((s: any) => ({
    rowLabel: s.rowLabel,
    colNumber: s.colNumber,
    type: s.type as SeatType,
    status: s.status as SeatStatus,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/admin/halls" className="text-sm text-gray-400 hover:text-white">← Halls</Link>
          <h1 className="text-2xl font-bold mt-1">{hall.name} — Seat Layout</h1>
          <p className="text-gray-400 text-sm">{hall.rows} rows × {hall.cols} cols</p>
        </div>
        {saved && <span className="text-green-400 text-sm">Layout saved!</span>}
      </div>

      <div className="card p-6">
        <p className="text-sm text-gray-400 mb-4">Click cells to place seats. Choose a brush type first.</p>
        <SeatLayoutEditor
          rows={hall.rows}
          cols={hall.cols}
          initialSeats={existingSeats}
          onSave={handleSave}
          saving={saving}
        />
      </div>
    </div>
  );
}

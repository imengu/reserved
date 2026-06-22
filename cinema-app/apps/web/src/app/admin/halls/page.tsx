'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { toast } from '@/store/toast.store';
import Link from 'next/link';

export default function HallsPage() {
  const [halls, setHalls] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [rows, setRows] = useState(10);
  const [cols, setCols] = useState(15);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  const load = () => api.get<any[]>('/admin/halls').then(setHalls).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCreating(true);
    try {
      await api.post('/admin/halls', { name, rows: Number(rows), cols: Number(cols) });
      setName(''); setRows(10); setCols(15);
      load();
    } catch (e: any) { setError(e.message); }
    finally { setCreating(false); }
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this hall?')) return;
    try {
      await api.delete(`/admin/halls/${id}`);
      toast.success('Hall deleted.');
      load();
    } catch (e: any) { toast.error(e.message); }
  };

  if (loading) return <div className="text-gray-500">Loading...</div>;

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Halls</h1>

      <form onSubmit={create} className="card p-6 space-y-4 max-w-md">
        <h2 className="font-semibold">New Hall</h2>
        <div>
          <label className="label">Name</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="label">Rows</label>
            <input className="input" type="number" value={rows} onChange={(e) => setRows(Number(e.target.value))} min={1} max={30} />
          </div>
          <div className="flex-1">
            <label className="label">Columns</label>
            <input className="input" type="number" value={cols} onChange={(e) => setCols(Number(e.target.value))} min={1} max={50} />
          </div>
        </div>
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <button className="btn-primary" type="submit" disabled={creating}>
          {creating ? 'Creating...' : 'Create Hall'}
        </button>
      </form>

      <div className="space-y-3">
        {halls.map((hall) => (
          <div key={hall.id} className="card p-5 flex items-center justify-between">
            <div>
              <p className="font-semibold">{hall.name}</p>
              <p className="text-sm text-gray-400">{hall.rows} rows × {hall.cols} cols</p>
            </div>
            <div className="flex gap-2">
              <Link href={`/admin/halls/${hall.id}`} className="btn-secondary text-sm">Edit Layout</Link>
              <button onClick={() => remove(hall.id)} className="btn-ghost text-sm text-red-400">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

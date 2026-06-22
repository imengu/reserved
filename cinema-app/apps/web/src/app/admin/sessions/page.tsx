'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { toast } from '@/store/toast.store';
import { useForm } from 'react-hook-form';
import Link from 'next/link';

interface SessionForm {
  movieId: string;
  hallId: string;
  startsAt: string;
}

export default function AdminSessionsPage() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [movies, setMovies] = useState<any[]>([]);
  const [halls, setHalls] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<SessionForm>();

  const load = () => api.get<any[]>('/admin/sessions').then(setSessions);

  useEffect(() => {
    Promise.all([
      api.get<any[]>('/admin/movies'),
      api.get<any[]>('/admin/halls'),
    ]).then(([m, h]) => { setMovies(m); setHalls(h); });
    load();
  }, []);

  const onSubmit = async (data: SessionForm) => {
    setError('');
    try {
      await api.post('/admin/sessions', data);
      setShowForm(false);
      reset();
      load();
    } catch (e: any) { setError(e.message); }
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this session?')) return;
    try {
      await api.delete(`/admin/sessions/${id}`);
      toast.success('Session deleted.');
      load();
    } catch (e: any) { toast.error(e.message); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Sessions</h1>
        <button onClick={() => { setShowForm(true); reset(); }} className="btn-primary">+ Add Session</button>
      </div>

      {showForm && (
        <div className="card p-6 max-w-md">
          <h2 className="font-semibold mb-4">New Session</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="label">Movie</label>
              <select className="input" {...register('movieId', { required: true })}>
                <option value="">Select movie...</option>
                {movies.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Hall</label>
              <select className="input" {...register('hallId', { required: true })}>
                <option value="">Select hall...</option>
                {halls.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Date & Time</label>
              <input className="input" type="datetime-local" {...register('startsAt', { required: true })} />
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <div className="flex gap-2">
              <button className="btn-primary" type="submit" disabled={isSubmitting}>Create</button>
              <button type="button" className="btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {sessions.map((s) => (
          <div key={s.id} className="card p-5 flex items-center justify-between">
            <div>
              <p className="font-semibold">{s.movie?.title}</p>
              <p className="text-sm text-gray-400">
                {s.hall?.name} · {new Date(s.startsAt).toLocaleString()}
              </p>
              <span className={`text-xs px-2 py-0.5 mt-1 inline-block rounded-full ${s.status === 'on_sale' ? 'bg-green-900 text-green-300' : 'bg-gray-700 text-gray-300'}`}>
                {s.status}
              </span>
            </div>
            <div className="flex gap-2">
              <Link href={`/admin/sessions/${s.id}/pricing`} className="btn-secondary text-sm">Pricing</Link>
              <button onClick={() => remove(s.id)} className="btn-ghost text-sm text-red-400">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

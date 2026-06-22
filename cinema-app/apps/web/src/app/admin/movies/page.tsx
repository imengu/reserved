'use client';
import { useEffect, useState, useRef } from 'react';
import { api } from '@/lib/api';
import { useForm } from 'react-hook-form';
import { toast } from '@/store/toast.store';
import Image from 'next/image';

interface MovieForm {
  title: string;
  durationMin: number;
  genre?: string;
  ageRating?: string;
  synopsis?: string;
  posterUrl?: string;
  trailerUrl?: string;
  status: string;
}

interface TmdbResult {
  tmdbId: number;
  title: string;
  year: string | null;
  posterUrl: string | null;
  overview: string;
}

export default function AdminMoviesPage() {
  const [movies, setMovies] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  // TMDB search state
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<TmdbResult[]>([]);
  const [searching, setSearching] = useState(false);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { register, handleSubmit, reset, setValue, formState: { isSubmitting } } = useForm<MovieForm>();

  const load = () => api.get<any[]>('/admin/movies').then(setMovies);
  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    reset({ status: 'now_showing' });
    setQuery('');
    setResults([]);
    setShowForm(true);
  };

  const openEdit = (m: any) => {
    setEditing(m);
    reset(m);
    setQuery('');
    setResults([]);
    setShowForm(true);
  };

  const onSubmit = async (data: MovieForm) => {
    setError('');
    try {
      if (editing) {
        await api.patch(`/admin/movies/${editing.id}`, { ...data, durationMin: Number(data.durationMin) });
      } else {
        await api.post('/admin/movies', { ...data, durationMin: Number(data.durationMin) });
      }
      setShowForm(false);
      toast.success(editing ? 'Movie updated.' : 'Movie created.');
      load();
    } catch (e: any) { setError(e.message); }
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this movie?')) return;
    try {
      await api.delete(`/admin/movies/${id}`);
      toast.success('Movie deleted.');
      load();
    } catch (e: any) { toast.error(e.message); }
  };

  // TMDB search with debounce
  const handleQueryChange = (q: string) => {
    setQuery(q);
    setResults([]);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    if (!q.trim()) return;
    searchTimer.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await api.get<TmdbResult[]>(`/admin/movies/search?q=${encodeURIComponent(q)}`);
        setResults(res);
      } catch (e: any) {
        toast.error(e.message);
      } finally {
        setSearching(false);
      }
    }, 400);
  };

  const importMovie = async (tmdbId: number) => {
    try {
      const data = await api.get<any>(`/admin/movies/import/${tmdbId}`);
      reset({
        title: data.title ?? '',
        synopsis: data.synopsis ?? '',
        posterUrl: data.posterUrl ?? '',
        durationMin: data.durationMin ?? '',
        genre: data.genre ?? '',
        ageRating: data.ageRating ?? '',
        trailerUrl: data.trailerUrl ?? '',
        status: 'now_showing',
      });
      setResults([]);
      setQuery('');
    } catch (e: any) { toast.error(e.message); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Movies</h1>
        <button onClick={openCreate} className="btn-primary">+ Add Movie</button>
      </div>

      {showForm && (
        <div className="card p-6 max-w-2xl">
          <h2 className="font-semibold mb-4">{editing ? 'Edit Movie' : 'New Movie'}</h2>

          {/* TMDB search — only in create mode */}
          {!editing && (
            <div className="mb-4 relative">
              <label className="label">Search TMDB to auto-fill</label>
              <input
                className="input"
                placeholder="Search by title…"
                value={query}
                onChange={(e) => handleQueryChange(e.target.value)}
              />
              {searching && <p className="text-xs text-gray-500 mt-1">Searching…</p>}
              {results.length > 0 && (
                <div className="absolute z-10 left-0 right-0 mt-1 bg-gray-900 border border-gray-700 rounded-lg overflow-hidden shadow-xl">
                  {results.map((r) => (
                    <button
                      key={r.tmdbId}
                      type="button"
                      onClick={() => importMovie(r.tmdbId)}
                      className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-800 text-left"
                    >
                      {r.posterUrl ? (
                        <Image src={r.posterUrl} alt={r.title} width={32} height={48} className="rounded object-cover flex-shrink-0" />
                      ) : (
                        <div className="w-8 h-12 bg-gray-700 rounded flex-shrink-0" />
                      )}
                      <span className="text-sm">
                        <span className="font-medium">{r.title}</span>
                        {r.year && <span className="text-gray-400 ml-1">({r.year})</span>}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="label">Title</label>
                <input className="input" {...register('title', { required: true })} />
              </div>
              <div>
                <label className="label">Duration (min)</label>
                <input className="input" type="number" {...register('durationMin', { required: true })} />
              </div>
              <div>
                <label className="label">Genre</label>
                <input className="input" {...register('genre')} />
              </div>
              <div>
                <label className="label">Age Rating</label>
                <input className="input" placeholder="PG-13" {...register('ageRating')} />
              </div>
              <div>
                <label className="label">Status</label>
                <select className="input" {...register('status')}>
                  <option value="now_showing">Now Showing</option>
                  <option value="coming_soon">Coming Soon</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="label">Poster URL</label>
                <input className="input" type="url" {...register('posterUrl')} />
              </div>
              <div className="col-span-2">
                <label className="label">Trailer URL</label>
                <input className="input" type="url" {...register('trailerUrl')} />
              </div>
              <div className="col-span-2">
                <label className="label">Synopsis</label>
                <textarea className="input" rows={3} {...register('synopsis')} />
              </div>
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <div className="flex gap-2">
              <button className="btn-primary" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : 'Save'}
              </button>
              <button type="button" className="btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {movies.map((m) => (
          <div key={m.id} className="card overflow-hidden">
            <div className="relative aspect-[16/9] bg-gray-800">
              {m.posterUrl ? (
                <Image src={m.posterUrl} alt={m.title} fill className="object-cover" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-gray-600 text-3xl">🎬</div>
              )}
              <span className={`absolute top-2 left-2 text-xs px-2 py-0.5 rounded-full ${m.status === 'now_showing' ? 'bg-green-800 text-green-200' : 'bg-yellow-800 text-yellow-200'}`}>
                {m.status === 'now_showing' ? 'Now Showing' : 'Coming Soon'}
              </span>
            </div>
            <div className="p-4 space-y-2">
              <h3 className="font-semibold">{m.title}</h3>
              <p className="text-xs text-gray-400">{m.genre} · {m.durationMin}m · {m.ageRating}</p>
              <div className="flex gap-2 pt-1">
                <button onClick={() => openEdit(m)} className="btn-secondary text-xs py-1">Edit</button>
                <button onClick={() => remove(m.id)} className="btn-ghost text-xs py-1 text-red-400">Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

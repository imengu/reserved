import { api } from '@/lib/api';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

async function getMovie(id: string) {
  try { return await api.get<any>(`/movies/${id}`); }
  catch { return null; }
}

async function getSessions(movieId: string) {
  try { return await api.get<any[]>(`/movies/${movieId}/sessions`); }
  catch { return []; }
}

function groupByDate(sessions: any[]) {
  const map = new Map<string, any[]>();
  for (const s of sessions) {
    const date = new Date(s.startsAt).toDateString();
    if (!map.has(date)) map.set(date, []);
    map.get(date)!.push(s);
  }
  return map;
}

export default async function MovieDetailPage({ params }: { params: { id: string } }) {
  const movie = await getMovie(params.id);
  if (!movie) notFound();

  const sessions = await getSessions(params.id);
  const grouped = groupByDate(sessions);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row gap-8">
        <div className="w-full md:w-64 flex-shrink-0">
          <div className="relative aspect-[2/3] bg-gray-800 rounded-xl overflow-hidden">
            {movie.posterUrl ? (
              <Image src={movie.posterUrl} alt={movie.title} fill className="object-cover" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-gray-600 text-6xl">🎬</div>
            )}
          </div>
        </div>

        <div className="flex-1 space-y-4">
          <div>
            <h1 className="text-3xl font-bold">{movie.title}</h1>
            <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-400">
              {movie.genre && <span>{movie.genre}</span>}
              <span>{movie.durationMin} min</span>
              {movie.ageRating && <span className="border border-gray-600 px-1.5 rounded">{movie.ageRating}</span>}
            </div>
          </div>

          {movie.synopsis && <p className="text-gray-300 leading-relaxed">{movie.synopsis}</p>}

          {movie.trailerUrl && (
            <a href={movie.trailerUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary inline-flex gap-2">
              ▶ Watch Trailer
            </a>
          )}

          <div className="pt-4 border-t border-gray-800">
            <h2 className="text-xl font-semibold mb-4">Sessions</h2>
            {sessions.length === 0 ? (
              <p className="text-gray-500">No sessions available.</p>
            ) : (
              Array.from(grouped.entries()).map(([date, daySession]) => (
                <div key={date} className="mb-6">
                  <h3 className="text-sm font-medium text-gray-400 mb-2">{date}</h3>
                  <div className="flex flex-wrap gap-2">
                    {daySession.map((s: any) => (
                      <Link
                        key={s.id}
                        href={`/sessions/${s.id}`}
                        className="border border-gray-700 hover:border-cinema rounded-lg px-4 py-2 text-center transition-colors"
                      >
                        <span className="block font-semibold">
                          {new Date(s.startsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <span className="text-xs text-gray-400">{s.hall?.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

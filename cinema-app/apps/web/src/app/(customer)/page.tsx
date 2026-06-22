import { api } from '@/lib/api';
import MovieCard from '@/components/MovieCard';

interface Movie {
  id: string; title: string; posterUrl?: string; genre?: string; durationMin: number; ageRating?: string; status: string;
}

async function getMovies(status: string): Promise<Movie[]> {
  try { return await api.get<Movie[]>(`/movies?status=${status}`); }
  catch { return []; }
}

export default async function HomePage() {
  const [nowShowing, comingSoon] = await Promise.all([
    getMovies('now_showing'),
    getMovies('coming_soon'),
  ]);

  return (
    <div className="space-y-10">
      <section>
        <h1 className="text-2xl font-bold mb-6">Now Showing</h1>
        {nowShowing.length === 0 ? (
          <p className="text-gray-500">No movies currently showing.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {nowShowing.map((m) => <MovieCard key={m.id} movie={m} />)}
          </div>
        )}
      </section>

      {comingSoon.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold mb-6">Coming Soon</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {comingSoon.map((m) => <MovieCard key={m.id} movie={m} />)}
          </div>
        </section>
      )}
    </div>
  );
}

import Link from 'next/link';
import Image from 'next/image';

interface Props {
  movie: {
    id: string;
    title: string;
    posterUrl?: string;
    genre?: string;
    durationMin: number;
    ageRating?: string;
  };
}

export default function MovieCard({ movie }: Props) {
  return (
    <Link href={`/movies/${movie.id}`} className="group card overflow-hidden hover:border-cinema transition-colors">
      <div className="relative aspect-[2/3] bg-gray-800">
        {movie.posterUrl ? (
          <Image src={movie.posterUrl} alt={movie.title} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-gray-600 text-4xl">🎬</div>
        )}
        {movie.ageRating && (
          <span className="absolute top-2 right-2 bg-black/70 text-xs px-1.5 py-0.5 rounded">{movie.ageRating}</span>
        )}
      </div>
      <div className="p-3">
        <h3 className="font-semibold truncate">{movie.title}</h3>
        <p className="text-xs text-gray-400 mt-1">{movie.genre} · {movie.durationMin}m</p>
      </div>
    </Link>
  );
}

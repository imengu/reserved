import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const IMG_BASE = 'https://image.tmdb.org/t/p/w500';
const API_BASE = 'https://api.themoviedb.org/3';

@Injectable()
export class TmdbService {
  private readonly key: string;

  constructor(config: ConfigService) {
    this.key = config.get<string>('TMDB_API_KEY', '');
  }

  private assertKey() {
    if (!this.key) throw new ServiceUnavailableException('TMDB_API_KEY is not configured');
  }

  async search(query: string) {
    this.assertKey();
    const url = `${API_BASE}/search/movie?api_key=${this.key}&query=${encodeURIComponent(query)}&language=en-US&page=1`;
    const res = await fetch(url);
    if (!res.ok) throw new ServiceUnavailableException('TMDB search failed');
    const data: any = await res.json();
    return (data.results ?? []).slice(0, 8).map((m: any) => ({
      tmdbId: m.id,
      title: m.title,
      year: m.release_date ? m.release_date.slice(0, 4) : null,
      posterUrl: m.poster_path ? `${IMG_BASE}${m.poster_path}` : null,
      overview: m.overview,
    }));
  }

  async importMovie(tmdbId: number) {
    this.assertKey();
    const url = `${API_BASE}/movie/${tmdbId}?api_key=${this.key}&append_to_response=videos,release_dates&language=en-US`;
    const res = await fetch(url);
    if (!res.ok) throw new ServiceUnavailableException('TMDB fetch failed');
    const m: any = await res.json();

    const genres = (m.genres ?? []).map((g: any) => g.name).join(', ');

    // US certification
    let ageRating: string | null = null;
    const usEntry = (m.release_dates?.results ?? []).find((r: any) => r.iso_3166_1 === 'US');
    if (usEntry) {
      const cert = (usEntry.release_dates ?? []).find((d: any) => d.certification);
      if (cert) ageRating = cert.certification;
    }

    // YouTube trailer
    let trailerUrl: string | null = null;
    const trailer = (m.videos?.results ?? []).find(
      (v: any) => v.type === 'Trailer' && v.site === 'YouTube',
    );
    if (trailer) trailerUrl = `https://www.youtube.com/watch?v=${trailer.key}`;

    return {
      title: m.title,
      synopsis: m.overview ?? null,
      posterUrl: m.poster_path ? `${IMG_BASE}${m.poster_path}` : null,
      durationMin: m.runtime ?? null,
      genre: genres || null,
      ageRating,
      trailerUrl,
    };
  }
}

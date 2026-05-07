import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, TitleType, TitleCategory } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { ListTitlesDto } from './dto/list-titles.dto';

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  private titleSelect = {
    id: true,
    slug: true,
    type: true,
    category: true,
    title: true,
    description: true,
    posterUrl: true,
    backdropUrl: true,
    releaseYear: true,
    country: true,
    rating: true,
    ageRating: true,
    duration: true,
    isFeatured: true,
    genres: { include: { genre: true } },
  } satisfies Prisma.TitleSelect;

  async list(query: ListTitlesDto) {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 24;

    const where: Prisma.TitleWhereInput = { isPublished: true };
    if (query.q) {
      where.OR = [
        { title: { contains: query.q, mode: 'insensitive' } },
        { originalTitle: { contains: query.q, mode: 'insensitive' } },
        { description: { contains: query.q, mode: 'insensitive' } },
      ];
    }
    if (query.type) where.type = query.type as TitleType;
    if (query.category) where.category = query.category as TitleCategory;
    if (query.country) where.country = query.country;
    if (query.yearFrom || query.yearTo) {
      where.releaseYear = {
        gte: query.yearFrom ?? undefined,
        lte: query.yearTo ?? undefined,
      };
    }
    if (query.ratingFrom !== undefined) {
      where.rating = { gte: query.ratingFrom };
    }
    if (query.durationMax !== undefined) {
      where.duration = { lte: query.durationMax * 60 };
    }
    if (query.genres && query.genres.length > 0) {
      where.genres = {
        some: { genre: { slug: { in: query.genres } } },
      };
    }

    const orderBy: Prisma.TitleOrderByWithRelationInput =
      query.sort === 'rating'
        ? { rating: 'desc' }
        : query.sort === 'title'
          ? { title: 'asc' }
          : query.sort === 'popular'
            ? { ratingsCount: 'desc' }
            : { createdAt: 'desc' };

    const [items, total] = await Promise.all([
      this.prisma.title.findMany({
        where,
        select: this.titleSelect,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.title.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    };
  }

  async featured() {
    return this.prisma.title.findMany({
      where: { isFeatured: true, isPublished: true },
      select: this.titleSelect,
      take: 6,
      orderBy: { rating: 'desc' },
    });
  }

  async newReleases() {
    return this.prisma.title.findMany({
      where: { isPublished: true },
      select: this.titleSelect,
      orderBy: { releaseYear: 'desc' },
      take: 12,
    });
  }

  async topRated() {
    return this.prisma.title.findMany({
      where: { isPublished: true, ratingsCount: { gte: 0 } },
      select: this.titleSelect,
      orderBy: { rating: 'desc' },
      take: 12,
    });
  }

  async trending() {
    return this.prisma.title.findMany({
      where: { isPublished: true },
      select: this.titleSelect,
      orderBy: [{ ratingsCount: 'desc' }, { rating: 'desc' }],
      take: 12,
    });
  }

  async byCategory(category: TitleCategory) {
    return this.prisma.title.findMany({
      where: { isPublished: true, category },
      select: this.titleSelect,
      orderBy: { releaseYear: 'desc' },
      take: 24,
    });
  }

  async genres() {
    return this.prisma.genre.findMany({ orderBy: { name: 'asc' } });
  }

  async detail(slug: string) {
    const title = await this.prisma.title.findUnique({
      where: { slug },
      include: {
        genres: { include: { genre: true } },
        seasons: {
          orderBy: { number: 'asc' },
          include: { episodes: { orderBy: { number: 'asc' } } },
        },
        reviews: {
          orderBy: { createdAt: 'desc' },
          take: 20,
          include: {
            user: { select: { id: true, fullName: true, avatarUrl: true } },
          },
        },
      },
    });
    if (!title || !title.isPublished) throw new NotFoundException('Title not found');
    return title;
  }

  async similar(slug: string) {
    const title = await this.prisma.title.findUnique({
      where: { slug },
      include: { genres: true },
    });
    if (!title) throw new NotFoundException('Title not found');
    const genreIds = title.genres.map((g) => g.genreId);
    return this.prisma.title.findMany({
      where: {
        isPublished: true,
        id: { not: title.id },
        category: title.category,
        genres: { some: { genreId: { in: genreIds } } },
      },
      select: this.titleSelect,
      take: 12,
      orderBy: { rating: 'desc' },
    });
  }

  async getStreamSource(userId: string | null, slug: string, episodeId?: string) {
    const title = await this.prisma.title.findUnique({
      where: { slug },
      include: {
        seasons: { include: { episodes: true }, orderBy: { number: 'asc' } },
      },
    });
    if (!title) throw new NotFoundException('Title not found');

    if (title.type === 'MOVIE') {
      return {
        type: 'MOVIE',
        titleId: title.id,
        episodeId: null,
        hlsUrl: title.hlsUrl,
        durationSec: title.duration ?? 0,
      };
    }

    let episode = null;
    if (episodeId) {
      for (const s of title.seasons) {
        const e = s.episodes.find((ep) => ep.id === episodeId);
        if (e) {
          episode = e;
          break;
        }
      }
    }
    if (!episode) {
      const firstSeason = title.seasons[0];
      episode = firstSeason?.episodes[0] ?? null;
    }
    if (!episode) throw new NotFoundException('No episodes available');
    return {
      type: 'SERIES',
      titleId: title.id,
      episodeId: episode.id,
      hlsUrl: episode.hlsUrl,
      durationSec: episode.duration ?? 0,
      introStart: episode.introStart,
      introEnd: episode.introEnd,
    };
  }
}

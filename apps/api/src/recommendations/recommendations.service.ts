import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RecommendationsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Personalized recommendations: scores titles by overlap with the user's
   * favorite genres (favorites + watch history + reviews>=7 + watchlist).
   * Excludes titles the user has already watched/marked.
   */
  async forUser(userId: string, limit = 12) {
    const [history, favorites, watchlist, reviews] = await Promise.all([
      this.prisma.watchHistory.findMany({
        where: { userId },
        select: { titleId: true },
      }),
      this.prisma.favorite.findMany({
        where: { userId },
        select: { titleId: true },
      }),
      this.prisma.watchlist.findMany({
        where: { userId },
        select: { titleId: true },
      }),
      this.prisma.review.findMany({
        where: { userId, rating: { gte: 7 } },
        select: { titleId: true },
      }),
    ]);

    const seenIds = new Set<string>([
      ...history.map((h) => h.titleId),
      ...favorites.map((f) => f.titleId),
    ]);

    const interestSourceIds = [
      ...favorites.map((f) => f.titleId),
      ...watchlist.map((w) => w.titleId),
      ...reviews.map((r) => r.titleId),
      ...history.map((h) => h.titleId),
    ];

    const sourceLinks = await this.prisma.genreOnTitle.findMany({
      where: { titleId: { in: interestSourceIds } },
      select: { genreId: true },
    });

    const genreCounts = new Map<string, number>();
    for (const link of sourceLinks) {
      genreCounts.set(link.genreId, (genreCounts.get(link.genreId) ?? 0) + 1);
    }
    const topGenreIds = [...genreCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id]) => id);

    if (topGenreIds.length === 0) {
      return this.prisma.title.findMany({
        where: { isPublished: true },
        orderBy: [{ rating: 'desc' }, { ratingsCount: 'desc' }],
        take: limit,
        include: { genres: { include: { genre: true } } },
      });
    }

    const candidates = await this.prisma.title.findMany({
      where: {
        isPublished: true,
        id: { notIn: [...seenIds] },
        genres: { some: { genreId: { in: topGenreIds } } },
      },
      include: { genres: { include: { genre: true } } },
      take: limit * 4,
    });

    const scored = candidates
      .map((c) => {
        let score = c.rating;
        for (const link of c.genres) {
          if (genreCounts.has(link.genreId)) score += (genreCounts.get(link.genreId) ?? 0) * 0.5;
        }
        return { c, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((x) => x.c);

    return scored;
  }
}

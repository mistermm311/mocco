import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WatchService {
  constructor(private readonly prisma: PrismaService) {}

  // ─── history ─────────────────────────────────────────────────────────────
  async progress(
    userId: string,
    input: { titleId: string; episodeId?: string; positionSec: number; durationSec: number },
  ) {
    const completed =
      input.durationSec > 0 && input.positionSec / input.durationSec >= 0.95;

    return this.prisma.watchHistory.upsert({
      where: {
        userId_titleId_episodeId: {
          userId,
          titleId: input.titleId,
          episodeId: input.episodeId ?? '',
        },
      },
      update: {
        positionSec: Math.max(0, Math.floor(input.positionSec)),
        durationSec: Math.max(0, Math.floor(input.durationSec)),
        completed,
        watchedAt: new Date(),
      },
      create: {
        userId,
        titleId: input.titleId,
        episodeId: input.episodeId ?? null,
        positionSec: Math.max(0, Math.floor(input.positionSec)),
        durationSec: Math.max(0, Math.floor(input.durationSec)),
        completed,
      },
    });
  }

  async continueWatching(userId: string) {
    return this.prisma.watchHistory.findMany({
      where: { userId, completed: false, durationSec: { gt: 0 } },
      orderBy: { watchedAt: 'desc' },
      take: 12,
      include: {
        title: {
          select: {
            id: true,
            slug: true,
            title: true,
            posterUrl: true,
            backdropUrl: true,
            type: true,
            category: true,
          },
        },
        episode: {
          select: { id: true, name: true, number: true, duration: true },
        },
      },
    });
  }

  async history(userId: string, page: number, pageSize: number) {
    const [items, total] = await Promise.all([
      this.prisma.watchHistory.findMany({
        where: { userId },
        orderBy: { watchedAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          title: {
            select: {
              id: true,
              slug: true,
              title: true,
              posterUrl: true,
              type: true,
              category: true,
            },
          },
          episode: { select: { id: true, name: true, number: true } },
        },
      }),
      this.prisma.watchHistory.count({ where: { userId } }),
    ]);
    return { items, total, page, pageSize };
  }

  // ─── favorites ───────────────────────────────────────────────────────────
  async toggleFavorite(userId: string, titleId: string) {
    const existing = await this.prisma.favorite.findUnique({
      where: { userId_titleId: { userId, titleId } },
    });
    if (existing) {
      await this.prisma.favorite.delete({ where: { id: existing.id } });
      return { favorited: false };
    }
    await this.prisma.favorite.create({ data: { userId, titleId } });
    return { favorited: true };
  }

  async listFavorites(userId: string) {
    return this.prisma.favorite.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        title: {
          select: {
            id: true,
            slug: true,
            title: true,
            posterUrl: true,
            backdropUrl: true,
            type: true,
            category: true,
            rating: true,
            releaseYear: true,
          },
        },
      },
    });
  }

  // ─── watchlist ───────────────────────────────────────────────────────────
  async toggleWatchlist(userId: string, titleId: string) {
    const existing = await this.prisma.watchlist.findUnique({
      where: { userId_titleId: { userId, titleId } },
    });
    if (existing) {
      await this.prisma.watchlist.delete({ where: { id: existing.id } });
      return { inList: false };
    }
    await this.prisma.watchlist.create({ data: { userId, titleId } });
    return { inList: true };
  }

  async listWatchlist(userId: string) {
    return this.prisma.watchlist.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        title: {
          select: {
            id: true,
            slug: true,
            title: true,
            posterUrl: true,
            backdropUrl: true,
            type: true,
            category: true,
            rating: true,
            releaseYear: true,
          },
        },
      },
    });
  }

  async statusFor(userId: string, titleId: string) {
    const [fav, wl] = await Promise.all([
      this.prisma.favorite.findUnique({ where: { userId_titleId: { userId, titleId } } }),
      this.prisma.watchlist.findUnique({ where: { userId_titleId: { userId, titleId } } }),
    ]);
    return { favorited: !!fav, inWatchlist: !!wl };
  }
}

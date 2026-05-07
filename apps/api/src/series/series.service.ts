import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SeriesService {
  constructor(private readonly prisma: PrismaService) {}

  async listSeasons(slug: string) {
    const title = await this.prisma.title.findUnique({
      where: { slug },
      include: {
        seasons: {
          orderBy: { number: 'asc' },
          include: {
            episodes: {
              orderBy: { number: 'asc' },
              select: {
                id: true,
                number: true,
                name: true,
                description: true,
                duration: true,
                thumbnailUrl: true,
              },
            },
          },
        },
      },
    });
    if (!title) throw new NotFoundException('Title not found');
    return title.seasons;
  }

  async getEpisodeProgress(userId: string, episodeIds: string[]) {
    if (episodeIds.length === 0) return [];
    return this.prisma.watchHistory.findMany({
      where: { userId, episodeId: { in: episodeIds } },
      select: {
        episodeId: true,
        positionSec: true,
        durationSec: true,
        completed: true,
      },
    });
  }
}

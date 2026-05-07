import { Injectable, NotFoundException } from '@nestjs/common';
import { TitleCategory, TitleType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

interface CreateTitleInput {
  type: TitleType;
  category: TitleCategory;
  slug: string;
  title: string;
  originalTitle?: string;
  description: string;
  posterUrl?: string;
  backdropUrl?: string;
  trailerUrl?: string;
  hlsUrl?: string;
  duration?: number;
  releaseYear: number;
  country?: string;
  ageRating?: string;
  director?: string;
  cast?: string[];
  genreSlugs?: string[];
  isFeatured?: boolean;
  isPublished?: boolean;
}

@Injectable()
export class AdminCatalogService {
  constructor(private readonly prisma: PrismaService) {}

  async listTitles(page = 1, pageSize = 30) {
    const [items, total] = await Promise.all([
      this.prisma.title.findMany({
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: { genres: { include: { genre: true } } },
      }),
      this.prisma.title.count(),
    ]);
    return { items, total, page, pageSize };
  }

  async createTitle(input: CreateTitleInput) {
    const { genreSlugs = [], ...rest } = input;
    const created = await this.prisma.title.create({
      data: {
        ...rest,
        cast: input.cast ?? [],
      },
    });
    if (genreSlugs.length > 0) {
      const genres = await this.prisma.genre.findMany({ where: { slug: { in: genreSlugs } } });
      await this.prisma.genreOnTitle.createMany({
        data: genres.map((g) => ({ titleId: created.id, genreId: g.id })),
        skipDuplicates: true,
      });
    }
    return created;
  }

  async updateTitle(id: string, data: Partial<CreateTitleInput>) {
    const { genreSlugs, ...rest } = data;
    const updated = await this.prisma.title.update({
      where: { id },
      data: rest,
    });
    if (genreSlugs) {
      await this.prisma.genreOnTitle.deleteMany({ where: { titleId: id } });
      const genres = await this.prisma.genre.findMany({ where: { slug: { in: genreSlugs } } });
      await this.prisma.genreOnTitle.createMany({
        data: genres.map((g) => ({ titleId: id, genreId: g.id })),
      });
    }
    return updated;
  }

  async deleteTitle(id: string) {
    await this.prisma.title.delete({ where: { id } });
    return { ok: true };
  }

  async createSeason(input: {
    titleId: string;
    number: number;
    name?: string;
    description?: string;
    posterUrl?: string;
    releaseYear?: number;
  }) {
    return this.prisma.season.create({ data: input });
  }

  async createEpisode(input: {
    seasonId: string;
    number: number;
    name: string;
    description?: string;
    thumbnailUrl?: string;
    hlsUrl?: string;
    duration?: number;
    introStart?: number;
    introEnd?: number;
  }) {
    return this.prisma.episode.create({ data: input });
  }

  async deleteSeason(id: string) {
    await this.prisma.season.delete({ where: { id } });
    return { ok: true };
  }

  async deleteEpisode(id: string) {
    await this.prisma.episode.delete({ where: { id } });
    return { ok: true };
  }

  async getTitle(id: string) {
    const title = await this.prisma.title.findUnique({
      where: { id },
      include: {
        genres: { include: { genre: true } },
        seasons: { include: { episodes: true }, orderBy: { number: 'asc' } },
      },
    });
    if (!title) throw new NotFoundException('Title not found');
    return title;
  }
}

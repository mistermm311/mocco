import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(titleId: string, page = 1, pageSize = 20) {
    const [items, total] = await Promise.all([
      this.prisma.review.findMany({
        where: { titleId },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          user: { select: { id: true, fullName: true, avatarUrl: true } },
        },
      }),
      this.prisma.review.count({ where: { titleId } }),
    ]);
    return { items, total, page, pageSize };
  }

  async upsert(userId: string, titleId: string, rating: number, text: string) {
    if (rating < 1 || rating > 10) throw new BadRequestException('Rating must be 1-10');
    const title = await this.prisma.title.findUnique({ where: { id: titleId } });
    if (!title) throw new NotFoundException('Title not found');

    const review = await this.prisma.review.upsert({
      where: { userId_titleId: { userId, titleId } },
      update: { rating, text },
      create: { userId, titleId, rating, text },
    });

    const agg = await this.prisma.review.aggregate({
      where: { titleId },
      _avg: { rating: true },
      _count: true,
    });
    await this.prisma.title.update({
      where: { id: titleId },
      data: {
        rating: Number((agg._avg.rating ?? 0).toFixed(2)),
        ratingsCount: agg._count,
      },
    });
    return review;
  }

  async remove(userId: string, reviewId: string) {
    const review = await this.prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) throw new NotFoundException('Review not found');
    if (review.userId !== userId) throw new ForbiddenException('Not your review');
    await this.prisma.review.delete({ where: { id: reviewId } });

    const agg = await this.prisma.review.aggregate({
      where: { titleId: review.titleId },
      _avg: { rating: true },
      _count: true,
    });
    await this.prisma.title.update({
      where: { id: review.titleId },
      data: {
        rating: Number((agg._avg.rating ?? 0).toFixed(2)),
        ratingsCount: agg._count,
      },
    });
    return { ok: true };
  }
}

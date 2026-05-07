import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminAnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async overview() {
    const now = new Date();
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      usersTotal,
      usersThisMonth,
      titlesTotal,
      activeSubs,
      monthRevenueAgg,
      totalRevenueAgg,
      topTitles,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { createdAt: { gte: monthAgo } } }),
      this.prisma.title.count(),
      this.prisma.subscription.count({
        where: { status: { in: ['ACTIVE', 'TRIALING', 'PAST_DUE'] } },
      }),
      this.prisma.payment.aggregate({
        where: { status: 'SUCCEEDED', paidAt: { gte: monthAgo } },
        _sum: { amount: true },
      }),
      this.prisma.payment.aggregate({
        where: { status: 'SUCCEEDED' },
        _sum: { amount: true },
      }),
      this.prisma.watchHistory.groupBy({
        by: ['titleId'],
        _count: true,
        orderBy: { _count: { titleId: 'desc' } },
        take: 5,
      }),
    ]);

    const topTitleDetails = await this.prisma.title.findMany({
      where: { id: { in: topTitles.map((t) => t.titleId) } },
      select: { id: true, slug: true, title: true, posterUrl: true },
    });
    const topMap = new Map(topTitleDetails.map((t) => [t.id, t]));
    const top = topTitles
      .map((t) => ({ ...topMap.get(t.titleId)!, plays: t._count }))
      .filter((t) => t.id);

    return {
      users: { total: usersTotal, thisMonth: usersThisMonth },
      titles: { total: titlesTotal },
      subscriptions: { active: activeSubs },
      revenue: {
        monthCents: monthRevenueAgg._sum.amount ?? 0,
        totalCents: totalRevenueAgg._sum.amount ?? 0,
      },
      topTitles: top,
    };
  }

  async revenueSeries(days = 30) {
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const payments = await this.prisma.payment.findMany({
      where: { status: 'SUCCEEDED', paidAt: { gte: since } },
      select: { amount: true, paidAt: true },
    });
    const map = new Map<string, number>();
    for (let i = 0; i < days; i++) {
      const d = new Date(since.getTime() + i * 24 * 60 * 60 * 1000);
      map.set(d.toISOString().slice(0, 10), 0);
    }
    for (const p of payments) {
      if (!p.paidAt) continue;
      const k = p.paidAt.toISOString().slice(0, 10);
      map.set(k, (map.get(k) ?? 0) + p.amount);
    }
    return [...map.entries()].map(([date, amount]) => ({ date, amount }));
  }
}

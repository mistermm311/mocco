import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { BillingInterval, PaymentStatus, PlanCode, SubscriptionStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private stripe: Stripe | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly mail: MailService,
  ) {
    const key = this.config.get<string>('STRIPE_SECRET_KEY');
    if (key && !key.includes('change_me') && !key.includes('dummy')) {
      this.stripe = new Stripe(key, { apiVersion: '2024-11-20.acacia' as Stripe.LatestApiVersion });
    } else {
      this.logger.warn('Stripe not configured — running in test/no-charge mode');
    }
  }

  private requireStripe(): Stripe {
    if (!this.stripe) {
      throw new ServiceUnavailableException('Stripe is not configured on this environment');
    }
    return this.stripe;
  }

  // ───────────────────────────────────────────────────────────────────────
  // CHECKOUT
  // ───────────────────────────────────────────────────────────────────────
  async createCheckout(userId: string, planCode: PlanCode, interval: BillingInterval) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    const plan = await this.prisma.plan.findUnique({ where: { code: planCode } });
    if (!plan) throw new NotFoundException('Plan not found');

    const priceId = interval === 'MONTHLY' ? plan.stripePriceMonthly : plan.stripePriceYearly;

    // Stripe-mode (real)
    if (this.stripe && priceId) {
      const siteUrl = this.config.get<string>('NEXT_PUBLIC_SITE_URL', 'http://localhost:3000');
      const session = await this.stripe.checkout.sessions.create({
        mode: 'subscription',
        line_items: [{ price: priceId, quantity: 1 }],
        customer_email: user.email,
        client_reference_id: user.id,
        metadata: { userId: user.id, planCode, interval },
        success_url: `${siteUrl}/account/subscription?success=1`,
        cancel_url: `${siteUrl}/subscriptions?canceled=1`,
      });
      return { url: session.url, sessionId: session.id, mode: 'stripe' as const };
    }

    // No-Stripe / dev mode: simulate immediate subscription activation
    return this.simulateSubscription(userId, plan.id, interval);
  }

  private async simulateSubscription(userId: string, planId: string, interval: BillingInterval) {
    const periodMs = interval === 'YEARLY' ? 365 * 24 * 60 * 60 * 1000 : 30 * 24 * 60 * 60 * 1000;
    const start = new Date();
    const end = new Date(Date.now() + periodMs);

    // cancel any existing active sub
    await this.prisma.subscription.updateMany({
      where: { userId, status: { in: ['ACTIVE', 'TRIALING', 'PAST_DUE'] } },
      data: { status: 'CANCELED', canceledAt: new Date(), cancelAtPeriodEnd: true },
    });

    const plan = await this.prisma.plan.findUnique({ where: { id: planId } });
    if (!plan) throw new NotFoundException('Plan not found');
    const amount = interval === 'YEARLY' ? plan.yearlyPrice : plan.monthlyPrice;

    const sub = await this.prisma.subscription.create({
      data: {
        userId,
        planId,
        status: 'ACTIVE',
        interval,
        currentPeriodStart: start,
        currentPeriodEnd: end,
      },
    });

    await this.prisma.payment.create({
      data: {
        userId,
        subscriptionId: sub.id,
        amount,
        currency: plan.currency,
        status: 'SUCCEEDED',
        description: `${plan.name} (${interval.toLowerCase()})`,
        paidAt: new Date(),
      },
    });

    const siteUrl = this.config.get<string>('NEXT_PUBLIC_SITE_URL', 'http://localhost:3000');
    return { url: `${siteUrl}/account/subscription?success=1&simulated=1`, mode: 'simulated' as const };
  }

  // ───────────────────────────────────────────────────────────────────────
  // CANCEL
  // ───────────────────────────────────────────────────────────────────────
  async cancel(userId: string) {
    const sub = await this.prisma.subscription.findFirst({
      where: { userId, status: { in: ['ACTIVE', 'TRIALING', 'PAST_DUE'] } },
    });
    if (!sub) throw new BadRequestException('No active subscription');

    if (this.stripe && sub.stripeSubscriptionId) {
      await this.stripe.subscriptions.update(sub.stripeSubscriptionId, {
        cancel_at_period_end: true,
      });
    }
    await this.prisma.subscription.update({
      where: { id: sub.id },
      data: { cancelAtPeriodEnd: true, canceledAt: new Date() },
    });
    return { ok: true };
  }

  async resume(userId: string) {
    const sub = await this.prisma.subscription.findFirst({
      where: { userId, cancelAtPeriodEnd: true, status: 'ACTIVE' },
    });
    if (!sub) throw new BadRequestException('No subscription to resume');
    if (this.stripe && sub.stripeSubscriptionId) {
      await this.stripe.subscriptions.update(sub.stripeSubscriptionId, { cancel_at_period_end: false });
    }
    await this.prisma.subscription.update({
      where: { id: sub.id },
      data: { cancelAtPeriodEnd: false, canceledAt: null },
    });
    return { ok: true };
  }

  // ───────────────────────────────────────────────────────────────────────
  // WEBHOOK
  // ───────────────────────────────────────────────────────────────────────
  async handleWebhook(rawBody: Buffer, signature: string) {
    const stripe = this.requireStripe();
    const secret = this.config.get<string>('STRIPE_WEBHOOK_SECRET');
    if (!secret) throw new BadRequestException('Webhook secret not configured');

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(rawBody, signature, secret);
    } catch (err) {
      this.logger.error(`Webhook signature failed: ${(err as Error).message}`);
      throw new BadRequestException('Invalid signature');
    }

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;
        const planCode = session.metadata?.planCode as PlanCode | undefined;
        const interval = session.metadata?.interval as BillingInterval | undefined;
        if (userId && planCode && interval) {
          const plan = await this.prisma.plan.findUnique({ where: { code: planCode } });
          if (plan) {
            await this.prisma.subscription.create({
              data: {
                userId,
                planId: plan.id,
                status: 'ACTIVE',
                interval,
                stripeCustomerId: typeof session.customer === 'string' ? session.customer : null,
                stripeSubscriptionId:
                  typeof session.subscription === 'string' ? session.subscription : null,
                currentPeriodStart: new Date(),
                currentPeriodEnd: new Date(
                  Date.now() +
                    (interval === 'YEARLY' ? 365 : 30) * 24 * 60 * 60 * 1000,
                ),
              },
            });
          }
        }
        break;
      }
      case 'invoice.paid': {
        const invoice = event.data.object as Stripe.Invoice;
        const subId = typeof invoice.subscription === 'string' ? invoice.subscription : null;
        if (subId) {
          const sub = await this.prisma.subscription.findUnique({
            where: { stripeSubscriptionId: subId },
            include: { plan: true, user: true },
          });
          if (sub) {
            await this.prisma.payment.create({
              data: {
                userId: sub.userId,
                subscriptionId: sub.id,
                amount: invoice.amount_paid ?? 0,
                currency: (invoice.currency ?? 'usd').toUpperCase(),
                status: PaymentStatus.SUCCEEDED,
                stripeInvoiceId: invoice.id,
                stripePaymentIntentId:
                  typeof invoice.payment_intent === 'string' ? invoice.payment_intent : null,
                description: invoice.description ?? sub.plan.name,
                invoiceUrl: invoice.hosted_invoice_url ?? null,
                paidAt: new Date((invoice.status_transitions?.paid_at ?? Math.floor(Date.now() / 1000)) * 1000),
              },
            });
            await this.mail.sendSubscriptionReceipt(
              sub.user.email,
              sub.plan.name,
              invoice.amount_paid ?? 0,
              (invoice.currency ?? 'usd').toUpperCase(),
            );
          }
        }
        break;
      }
      case 'customer.subscription.deleted': {
        const sub = event.data.object as Stripe.Subscription;
        await this.prisma.subscription.updateMany({
          where: { stripeSubscriptionId: sub.id },
          data: { status: SubscriptionStatus.CANCELED, canceledAt: new Date() },
        });
        break;
      }
      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        const subId = typeof invoice.subscription === 'string' ? invoice.subscription : null;
        if (subId) {
          await this.prisma.subscription.updateMany({
            where: { stripeSubscriptionId: subId },
            data: { status: SubscriptionStatus.PAST_DUE },
          });
        }
        break;
      }
      default:
        this.logger.log(`Unhandled stripe event: ${event.type}`);
    }
    return { received: true };
  }
}

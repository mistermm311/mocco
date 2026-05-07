import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor(private readonly config: ConfigService) {
    const host = config.get<string>('SMTP_HOST');
    const port = Number(config.get('SMTP_PORT', 587));
    const user = config.get<string>('SMTP_USER');
    const pass = config.get<string>('SMTP_PASS');
    if (host && user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      });
    }
  }

  private from() {
    return this.config.get<string>('SMTP_FROM', 'MOCCO <noreply@mocco.app>');
  }

  private async send(to: string, subject: string, html: string, text: string) {
    if (!this.transporter) {
      this.logger.log(`[DEV MAIL] To=${to} Subject=${subject}\n${text}`);
      return;
    }
    try {
      await this.transporter.sendMail({ from: this.from(), to, subject, html, text });
    } catch (err) {
      this.logger.error(`Failed to send mail: ${(err as Error).message}`);
    }
  }

  private layout(title: string, content: string) {
    return `<!doctype html><html><body style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#0a0a0a;color:#f5f5f5;padding:32px;">
  <div style="max-width:560px;margin:0 auto;background:#111;border:1px solid #222;border-radius:12px;padding:32px;">
    <h1 style="font-size:24px;letter-spacing:0.18em;margin:0 0 24px;color:#c0c0c0;">MOCCO</h1>
    <h2 style="font-size:18px;margin:0 0 12px;">${title}</h2>
    <div style="font-size:15px;line-height:1.6;color:#cfcfcf;">${content}</div>
    <hr style="margin:32px 0;border:none;border-top:1px solid #222"/>
    <p style="font-size:12px;color:#666">© MOCCO. Premium streaming.</p>
  </div>
</body></html>`;
  }

  async sendVerification(email: string, code: string) {
    const subject = 'MOCCO email verification';
    const text = `Your MOCCO verification code is ${code}. It expires in 15 minutes.`;
    const html = this.layout(
      'Verify your email',
      `<p>Use this code to verify your email:</p>
       <p style="font-size:28px;letter-spacing:0.4em;font-weight:700;margin:16px 0">${code}</p>
       <p>It expires in 15 minutes.</p>`,
    );
    await this.send(email, subject, html, text);
  }

  async sendPasswordReset(email: string, token: string) {
    const subject = 'MOCCO password reset';
    const siteUrl = this.config.get<string>('NEXT_PUBLIC_SITE_URL', 'http://localhost:3000');
    const link = `${siteUrl}/auth/reset-password?token=${token}`;
    const text = `Reset your MOCCO password: ${link}`;
    const html = this.layout(
      'Reset your password',
      `<p>Click the link below to reset your password (valid for 1 hour):</p>
       <p><a href="${link}" style="background:#c0c0c0;color:#0a0a0a;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600">Reset password</a></p>
       <p>If you didn't request this, you can ignore this email.</p>`,
    );
    await this.send(email, subject, html, text);
  }

  async sendSubscriptionReceipt(email: string, planName: string, amountCents: number, currency: string) {
    const subject = `MOCCO subscription confirmed — ${planName}`;
    const amount = (amountCents / 100).toFixed(2);
    const text = `Your subscription to MOCCO ${planName} has been confirmed. Charged: ${amount} ${currency}.`;
    const html = this.layout(
      'Subscription confirmed',
      `<p>Welcome aboard. Your <strong>${planName}</strong> subscription is now active.</p>
       <p>Amount charged: <strong>${amount} ${currency}</strong></p>`,
    );
    await this.send(email, subject, html, text);
  }
}

import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { UAParser } from 'ua-parser-js';
import type { User, UserRole } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly mail: MailService,
  ) {}

  // ─── helpers ─────────────────────────────────────────────────────────────
  private hash(token: string) {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  private generateCode(length = 6) {
    let s = '';
    for (let i = 0; i < length; i++) s += Math.floor(Math.random() * 10).toString();
    return s;
  }

  private async signTokens(user: { id: string; email: string; role: UserRole }): Promise<AuthTokens> {
    const payload: JwtPayload = { sub: user.id, email: user.email, role: user.role };
    const accessToken = await this.jwt.signAsync(payload, {
      secret: this.config.get<string>('JWT_ACCESS_SECRET'),
      expiresIn: this.config.get<string>('JWT_ACCESS_EXPIRES', '15m'),
    });
    const refreshToken = await this.jwt.signAsync(
      { ...payload, type: 'refresh' },
      {
        secret: this.config.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: this.config.get<string>('JWT_REFRESH_EXPIRES', '30d'),
      },
    );
    return { accessToken, refreshToken };
  }

  private parseDevice(userAgent: string | undefined) {
    const ua = new UAParser(userAgent ?? '');
    const browser = ua.getBrowser();
    const os = ua.getOS();
    const device = ua.getDevice();
    const type = device.type ?? 'desktop';
    return {
      type,
      os: os.name ? `${os.name} ${os.version ?? ''}`.trim() : null,
      browser: browser.name ? `${browser.name} ${browser.version ?? ''}`.trim() : null,
    };
  }

  private async createSession(
    userId: string,
    refreshToken: string,
    meta: { ipAddress?: string; userAgent?: string },
  ) {
    const device = this.parseDevice(meta.userAgent);
    const dev = await this.prisma.device.create({
      data: {
        userId,
        name: `${device.browser ?? 'Browser'} on ${device.os ?? 'Unknown'}`,
        type: device.type,
        os: device.os,
        browser: device.browser,
        ipAddress: meta.ipAddress ?? null,
      },
    });
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await this.prisma.session.create({
      data: {
        userId,
        deviceId: dev.id,
        refreshTokenHash: this.hash(refreshToken),
        expiresAt,
        ipAddress: meta.ipAddress ?? null,
        userAgent: meta.userAgent ?? null,
      },
    });
  }

  // ─── register ────────────────────────────────────────────────────────────
  async register(input: {
    email: string;
    phone?: string;
    password: string;
    fullName?: string;
  }) {
    const existing = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (existing) throw new ConflictException('User with this email already exists');

    if (input.phone) {
      const phoneTaken = await this.prisma.user.findUnique({ where: { phone: input.phone } });
      if (phoneTaken) throw new ConflictException('User with this phone already exists');
    }

    const passwordHash = await bcrypt.hash(input.password, 10);
    const user = await this.prisma.user.create({
      data: {
        email: input.email,
        phone: input.phone ?? null,
        passwordHash,
        fullName: input.fullName ?? null,
      },
    });

    const code = this.generateCode();
    await this.prisma.verificationCode.create({
      data: {
        userId: user.id,
        kind: 'EMAIL',
        code,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      },
    });
    await this.mail.sendVerification(user.email, code);

    if (input.phone) {
      const smsCode = this.generateCode();
      await this.prisma.verificationCode.create({
        data: {
          userId: user.id,
          kind: 'PHONE',
          code: smsCode,
          expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        },
      });
      this.logger.log(`[DEV SMS] Phone verification for ${input.phone}: ${smsCode}`);
    }

    return { id: user.id, email: user.email };
  }

  async verifyCode(userId: string, kind: 'EMAIL' | 'PHONE', code: string) {
    const record = await this.prisma.verificationCode.findFirst({
      where: { userId, kind, consumedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    });
    if (!record || record.code !== code) {
      throw new BadRequestException('Invalid or expired code');
    }
    await this.prisma.verificationCode.update({
      where: { id: record.id },
      data: { consumedAt: new Date() },
    });
    if (kind === 'EMAIL') {
      await this.prisma.user.update({
        where: { id: userId },
        data: { emailVerifiedAt: new Date() },
      });
    } else {
      await this.prisma.user.update({
        where: { id: userId },
        data: { phoneVerifiedAt: new Date() },
      });
    }
    return { ok: true };
  }

  async resendCode(userId: string, kind: 'EMAIL' | 'PHONE') {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    const code = this.generateCode();
    await this.prisma.verificationCode.create({
      data: {
        userId,
        kind,
        code,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      },
    });
    if (kind === 'EMAIL') {
      await this.mail.sendVerification(user.email, code);
    } else {
      this.logger.log(`[DEV SMS] Phone verification for ${user.phone ?? '(no phone)'}: ${code}`);
    }
    return { ok: true };
  }

  // ─── login ───────────────────────────────────────────────────────────────
  async login(
    identifier: string,
    password: string,
    meta: { ipAddress?: string; userAgent?: string },
  ): Promise<AuthTokens & { user: Pick<User, 'id' | 'email' | 'role' | 'fullName' | 'avatarUrl'> }> {
    const user = await this.prisma.user.findFirst({
      where: { OR: [{ email: identifier }, { phone: identifier }] },
    });
    if (!user || !user.passwordHash) throw new UnauthorizedException('Invalid credentials');
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    const tokens = await this.signTokens(user);
    await this.createSession(user.id, tokens.refreshToken, meta);
    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        fullName: user.fullName,
        avatarUrl: user.avatarUrl,
      },
    };
  }

  // ─── refresh ─────────────────────────────────────────────────────────────
  async refresh(refreshToken: string, meta: { ipAddress?: string; userAgent?: string }) {
    let payload: JwtPayload & { type?: string };
    try {
      payload = await this.jwt.verifyAsync(refreshToken, {
        secret: this.config.get<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
    if (payload.type !== 'refresh') throw new UnauthorizedException('Invalid refresh token');

    const tokenHash = this.hash(refreshToken);
    const session = await this.prisma.session.findFirst({
      where: { refreshTokenHash: tokenHash, revokedAt: null, expiresAt: { gt: new Date() } },
    });
    if (!session) throw new UnauthorizedException('Session not found or expired');

    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) throw new UnauthorizedException('User not found');

    const tokens = await this.signTokens(user);
    await this.prisma.session.update({
      where: { id: session.id },
      data: { revokedAt: new Date() },
    });
    await this.prisma.session.create({
      data: {
        userId: user.id,
        deviceId: session.deviceId,
        refreshTokenHash: this.hash(tokens.refreshToken),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        ipAddress: meta.ipAddress ?? null,
        userAgent: meta.userAgent ?? null,
      },
    });
    return tokens;
  }

  // ─── logout ──────────────────────────────────────────────────────────────
  async logout(refreshToken: string) {
    if (!refreshToken) return { ok: true };
    const tokenHash = this.hash(refreshToken);
    await this.prisma.session.updateMany({
      where: { refreshTokenHash: tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { ok: true };
  }

  async logoutAll(userId: string) {
    await this.prisma.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { ok: true };
  }

  // ─── password ────────────────────────────────────────────────────────────
  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) return { ok: true };
    const raw = crypto.randomBytes(32).toString('hex');
    await this.prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: this.hash(raw),
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    });
    await this.mail.sendPasswordReset(user.email, raw);
    return { ok: true };
  }

  async resetPassword(token: string, newPassword: string) {
    const tokenHash = this.hash(token);
    const record = await this.prisma.passwordResetToken.findUnique({ where: { tokenHash } });
    if (!record || record.consumedAt || record.expiresAt < new Date()) {
      throw new BadRequestException('Invalid or expired token');
    }
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await this.prisma.user.update({ where: { id: record.userId }, data: { passwordHash } });
    await this.prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { consumedAt: new Date() },
    });
    await this.prisma.session.updateMany({
      where: { userId: record.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { ok: true };
  }

  async changePassword(userId: string, oldPassword: string, newPassword: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.passwordHash) throw new UnauthorizedException('Invalid');
    const ok = await bcrypt.compare(oldPassword, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Old password is incorrect');
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await this.prisma.user.update({ where: { id: userId }, data: { passwordHash } });
    return { ok: true };
  }

  // ─── google oauth ────────────────────────────────────────────────────────
  async loginWithGoogle(
    profile: { email: string; name?: string; picture?: string; providerId: string },
    meta: { ipAddress?: string; userAgent?: string },
  ): Promise<AuthTokens & { user: Pick<User, 'id' | 'email' | 'role'> }> {
    let user = await this.prisma.user.findUnique({ where: { email: profile.email } });
    if (!user) {
      user = await this.prisma.user.create({
        data: {
          email: profile.email,
          fullName: profile.name ?? null,
          avatarUrl: profile.picture ?? null,
          provider: 'GOOGLE',
          providerId: profile.providerId,
          emailVerifiedAt: new Date(),
        },
      });
    }
    const tokens = await this.signTokens(user);
    await this.createSession(user.id, tokens.refreshToken, meta);
    return { ...tokens, user: { id: user.id, email: user.email, role: user.role } };
  }
}

import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request, Response } from 'express';
import { ConfigService } from '@nestjs/config';

import { AuthService } from './auth.service';
import {
  ChangePasswordDto,
  ForgotPasswordDto,
  LoginDto,
  RefreshDto,
  RegisterDto,
  ResendCodeDto,
  ResetPasswordDto,
  VerifyCodeDto,
} from './dto/auth.dto';
import { Public } from '../common/decorators/public.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';

const REFRESH_COOKIE = 'mocco_refresh';

function setRefreshCookie(res: Response, token: string, isProd: boolean) {
  res.cookie(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
}

function clearRefreshCookie(res: Response) {
  res.clearCookie(REFRESH_COOKIE, { path: '/' });
}

function readMeta(req: Request) {
  return {
    ipAddress: (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ?? req.ip,
    userAgent: req.headers['user-agent'] as string | undefined,
  };
}

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService,
  ) {}

  private get isProd() {
    return this.config.get<string>('NODE_ENV') === 'production';
  }

  // ─── register ────────────────────────────────────────────────────────────
  @Public()
  @Post('register')
  async register(@Body() dto: RegisterDto) {
    if (dto.password !== dto.passwordConfirm) {
      throw new BadRequestException('Passwords do not match');
    }
    return this.auth.register({
      email: dto.email,
      phone: dto.phone,
      password: dto.password,
      fullName: dto.fullName,
    });
  }

  @Post('verify')
  async verify(@CurrentUser() user: AuthUser, @Body() dto: VerifyCodeDto) {
    return this.auth.verifyCode(user.id, dto.kind, dto.code);
  }

  @Post('resend-code')
  async resend(@CurrentUser() user: AuthUser, @Body() dto: ResendCodeDto) {
    return this.auth.resendCode(user.id, dto.kind);
  }

  // ─── login ───────────────────────────────────────────────────────────────
  @Public()
  @HttpCode(HttpStatus.OK)
  @Post('login')
  async login(@Body() dto: LoginDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.login(dto.identifier, dto.password, readMeta(req));
    setRefreshCookie(res, result.refreshToken, this.isProd);
    return { accessToken: result.accessToken, user: result.user };
  }

  // ─── refresh ─────────────────────────────────────────────────────────────
  @Public()
  @HttpCode(HttpStatus.OK)
  @Post('refresh')
  async refresh(
    @Body() body: RefreshDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const cookieToken = (req.cookies?.[REFRESH_COOKIE] as string | undefined) ?? body.refreshToken;
    if (!cookieToken) throw new UnauthorizedException('No refresh token');
    const tokens = await this.auth.refresh(cookieToken, readMeta(req));
    setRefreshCookie(res, tokens.refreshToken, this.isProd);
    return { accessToken: tokens.accessToken };
  }

  // ─── logout ──────────────────────────────────────────────────────────────
  @Public()
  @HttpCode(HttpStatus.OK)
  @Post('logout')
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = req.cookies?.[REFRESH_COOKIE] as string | undefined;
    await this.auth.logout(token ?? '');
    clearRefreshCookie(res);
    return { ok: true };
  }

  @Post('logout-all')
  async logoutAll(@CurrentUser() user: AuthUser, @Res({ passthrough: true }) res: Response) {
    await this.auth.logoutAll(user.id);
    clearRefreshCookie(res);
    return { ok: true };
  }

  // ─── password ────────────────────────────────────────────────────────────
  @Public()
  @HttpCode(HttpStatus.OK)
  @Post('forgot-password')
  async forgot(@Body() dto: ForgotPasswordDto) {
    return this.auth.forgotPassword(dto.email);
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @Post('reset-password')
  async reset(@Body() dto: ResetPasswordDto) {
    return this.auth.resetPassword(dto.token, dto.newPassword);
  }

  @Post('change-password')
  async change(@CurrentUser() user: AuthUser, @Body() dto: ChangePasswordDto) {
    return this.auth.changePassword(user.id, dto.oldPassword, dto.newPassword);
  }

  // ─── google oauth ────────────────────────────────────────────────────────
  @Public()
  @UseGuards(AuthGuard('google'))
  @Get('google')
  googleStart() {
    // redirected by passport
  }

  @Public()
  @UseGuards(AuthGuard('google'))
  @Get('google/callback')
  async googleCallback(@Req() req: Request, @Res() res: Response) {
    const profile = req.user as {
      email: string;
      name?: string;
      picture?: string;
      providerId: string;
    };
    const result = await this.auth.loginWithGoogle(profile, readMeta(req));
    setRefreshCookie(res, result.refreshToken, this.isProd);
    const siteUrl = this.config.get<string>('NEXT_PUBLIC_SITE_URL', 'http://localhost:3000');
    res.redirect(`${siteUrl}/auth/oauth-success?token=${encodeURIComponent(result.accessToken)}`);
  }
}

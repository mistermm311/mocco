import { Body, Controller, Headers, HttpCode, Post, Req } from '@nestjs/common';
import { IsEnum } from 'class-validator';
import type { Request } from 'express';
import { BillingInterval, PlanCode } from '@prisma/client';
import { Public } from '../common/decorators/public.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { PaymentsService } from './payments.service';

class CreateCheckoutDto {
  @IsEnum(PlanCode) planCode!: PlanCode;
  @IsEnum(BillingInterval) interval!: BillingInterval;
}

@Controller('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @HttpCode(200)
  @Post('checkout')
  checkout(@CurrentUser() user: AuthUser, @Body() dto: CreateCheckoutDto) {
    return this.payments.createCheckout(user.id, dto.planCode, dto.interval);
  }

  @HttpCode(200)
  @Post('cancel')
  cancel(@CurrentUser() user: AuthUser) {
    return this.payments.cancel(user.id);
  }

  @HttpCode(200)
  @Post('resume')
  resume(@CurrentUser() user: AuthUser) {
    return this.payments.resume(user.id);
  }

  @Public()
  @HttpCode(200)
  @Post('webhook')
  webhook(@Req() req: Request, @Headers('stripe-signature') signature: string) {
    const raw = (req as Request & { body: Buffer }).body as Buffer;
    return this.payments.handleWebhook(raw, signature);
  }
}

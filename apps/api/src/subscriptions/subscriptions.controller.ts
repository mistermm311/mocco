import { Controller, Get } from '@nestjs/common';
import { Public } from '../common/decorators/public.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { SubscriptionsService } from './subscriptions.service';

@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private readonly subs: SubscriptionsService) {}

  @Public()
  @Get('plans')
  plans() {
    return this.subs.listPlans();
  }

  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return this.subs.mySubscription(user.id);
  }

  @Get('payments')
  payments(@CurrentUser() user: AuthUser) {
    return this.subs.paymentHistory(user.id);
  }
}

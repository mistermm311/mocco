import { Controller, Get } from '@nestjs/common';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { RecommendationsService } from './recommendations.service';

@Controller('recommendations')
export class RecommendationsController {
  constructor(private readonly recs: RecommendationsService) {}

  @Get()
  forMe(@CurrentUser() user: AuthUser) {
    return this.recs.forUser(user.id);
  }
}

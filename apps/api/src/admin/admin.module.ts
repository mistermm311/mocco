import { Module } from '@nestjs/common';
import { AdminCatalogService } from './admin-catalog.service';
import { AdminCatalogController } from './admin-catalog.controller';
import { AdminUsersController } from './admin-users.controller';
import { AdminAnalyticsController } from './admin-analytics.controller';
import { AdminAnalyticsService } from './admin-analytics.service';

@Module({
  providers: [AdminCatalogService, AdminAnalyticsService],
  controllers: [AdminCatalogController, AdminUsersController, AdminAnalyticsController],
})
export class AdminModule {}

import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { WatchService } from './watch.service';

class ProgressDto {
  @IsString() titleId!: string;
  @IsOptional() @IsString() episodeId?: string;
  @Type(() => Number) @IsInt() @Min(0) positionSec!: number;
  @Type(() => Number) @IsInt() @Min(0) durationSec!: number;
}

class IdDto {
  @IsString() titleId!: string;
}

@Controller('watch')
export class WatchController {
  constructor(private readonly watch: WatchService) {}

  @Post('progress')
  progress(@CurrentUser() user: AuthUser, @Body() dto: ProgressDto) {
    return this.watch.progress(user.id, dto);
  }

  @Get('continue')
  continueWatching(@CurrentUser() user: AuthUser) {
    return this.watch.continueWatching(user.id);
  }

  @Get('history')
  history(
    @CurrentUser() user: AuthUser,
    @Query('page') page = '1',
    @Query('pageSize') pageSize = '24',
  ) {
    return this.watch.history(user.id, Number(page), Number(pageSize));
  }

  @Post('favorite/toggle')
  toggleFav(@CurrentUser() user: AuthUser, @Body() dto: IdDto) {
    return this.watch.toggleFavorite(user.id, dto.titleId);
  }

  @Get('favorites')
  favorites(@CurrentUser() user: AuthUser) {
    return this.watch.listFavorites(user.id);
  }

  @Post('watchlist/toggle')
  toggleList(@CurrentUser() user: AuthUser, @Body() dto: IdDto) {
    return this.watch.toggleWatchlist(user.id, dto.titleId);
  }

  @Get('watchlist')
  watchlist(@CurrentUser() user: AuthUser) {
    return this.watch.listWatchlist(user.id);
  }

  @Get('status/:titleId')
  status(@CurrentUser() user: AuthUser, @Param('titleId') titleId: string) {
    return this.watch.statusFor(user.id, titleId);
  }
}

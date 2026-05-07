import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { IsArray, IsString } from 'class-validator';
import { Public } from '../common/decorators/public.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { SeriesService } from './series.service';

class EpisodeProgressDto {
  @IsArray()
  @IsString({ each: true })
  episodeIds!: string[];
}

@Controller('series')
export class SeriesController {
  constructor(private readonly series: SeriesService) {}

  @Public()
  @Get(':slug/seasons')
  seasons(@Param('slug') slug: string) {
    return this.series.listSeasons(slug);
  }

  @Post('episode-progress')
  episodeProgress(@CurrentUser() user: AuthUser, @Body() dto: EpisodeProgressDto) {
    return this.series.getEpisodeProgress(user.id, dto.episodeIds);
  }
}

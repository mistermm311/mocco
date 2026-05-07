import { Controller, Get, Param, Query } from '@nestjs/common';
import { TitleCategory } from '@prisma/client';
import { Public } from '../common/decorators/public.decorator';
import { CatalogService } from './catalog.service';
import { ListTitlesDto } from './dto/list-titles.dto';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { UseGuards } from '@nestjs/common';
import { OptionalJwtAuthGuard } from '../common/guards/optional-jwt.guard';

@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Public()
  @Get('titles')
  list(@Query() q: ListTitlesDto) {
    return this.catalog.list(q);
  }

  @Public()
  @Get('featured')
  featured() {
    return this.catalog.featured();
  }

  @Public()
  @Get('new')
  newReleases() {
    return this.catalog.newReleases();
  }

  @Public()
  @Get('top-rated')
  topRated() {
    return this.catalog.topRated();
  }

  @Public()
  @Get('trending')
  trending() {
    return this.catalog.trending();
  }

  @Public()
  @Get('genres')
  genres() {
    return this.catalog.genres();
  }

  @Public()
  @Get('category/:category')
  byCategory(@Param('category') category: TitleCategory) {
    return this.catalog.byCategory(category);
  }

  @Public()
  @Get('titles/:slug')
  detail(@Param('slug') slug: string) {
    return this.catalog.detail(slug);
  }

  @Public()
  @Get('titles/:slug/similar')
  similar(@Param('slug') slug: string) {
    return this.catalog.similar(slug);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Public()
  @Get('titles/:slug/stream')
  stream(
    @Param('slug') slug: string,
    @Query('episodeId') episodeId: string | undefined,
    @CurrentUser() user: AuthUser | null,
  ) {
    return this.catalog.getStreamSource(user?.id ?? null, slug, episodeId);
  }
}

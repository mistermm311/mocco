import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { TitleCategory, TitleType, UserRole } from '@prisma/client';

import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { AdminCatalogService } from './admin-catalog.service';

class CreateTitleDto {
  @IsEnum(TitleType) type!: TitleType;
  @IsEnum(TitleCategory) category!: TitleCategory;
  @IsString() slug!: string;
  @IsString() title!: string;
  @IsOptional() @IsString() originalTitle?: string;
  @IsString() description!: string;
  @IsOptional() @IsString() posterUrl?: string;
  @IsOptional() @IsString() backdropUrl?: string;
  @IsOptional() @IsString() trailerUrl?: string;
  @IsOptional() @IsString() hlsUrl?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) duration?: number;
  @Type(() => Number) @IsInt() releaseYear!: number;
  @IsOptional() @IsString() country?: string;
  @IsOptional() @IsString() ageRating?: string;
  @IsOptional() @IsString() director?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) cast?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) genreSlugs?: string[];
  @IsOptional() @IsBoolean() isFeatured?: boolean;
  @IsOptional() @IsBoolean() isPublished?: boolean;
}

class UpdateTitleDto {
  @IsOptional() @IsEnum(TitleType) type?: TitleType;
  @IsOptional() @IsEnum(TitleCategory) category?: TitleCategory;
  @IsOptional() @IsString() slug?: string;
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() originalTitle?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() posterUrl?: string;
  @IsOptional() @IsString() backdropUrl?: string;
  @IsOptional() @IsString() trailerUrl?: string;
  @IsOptional() @IsString() hlsUrl?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) duration?: number;
  @IsOptional() @Type(() => Number) @IsInt() releaseYear?: number;
  @IsOptional() @IsString() country?: string;
  @IsOptional() @IsString() ageRating?: string;
  @IsOptional() @IsString() director?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) cast?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) genreSlugs?: string[];
  @IsOptional() @IsBoolean() isFeatured?: boolean;
  @IsOptional() @IsBoolean() isPublished?: boolean;
}

class CreateSeasonDto {
  @IsString() titleId!: string;
  @Type(() => Number) @IsInt() @Min(1) number!: number;
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() posterUrl?: string;
  @IsOptional() @Type(() => Number) @IsInt() releaseYear?: number;
}

class CreateEpisodeDto {
  @IsString() seasonId!: string;
  @Type(() => Number) @IsInt() @Min(1) number!: number;
  @IsString() name!: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() thumbnailUrl?: string;
  @IsOptional() @IsString() hlsUrl?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) duration?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) introStart?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) introEnd?: number;
}

@UseGuards(RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin/catalog')
export class AdminCatalogController {
  constructor(private readonly svc: AdminCatalogService) {}

  @Get('titles')
  list(@Query('page') page = '1', @Query('pageSize') pageSize = '30') {
    return this.svc.listTitles(Number(page), Number(pageSize));
  }

  @Get('titles/:id')
  one(@Param('id') id: string) {
    return this.svc.getTitle(id);
  }

  @Post('titles')
  create(@Body() dto: CreateTitleDto) {
    return this.svc.createTitle(dto);
  }

  @Patch('titles/:id')
  update(@Param('id') id: string, @Body() dto: UpdateTitleDto) {
    return this.svc.updateTitle(id, dto);
  }

  @Delete('titles/:id')
  remove(@Param('id') id: string) {
    return this.svc.deleteTitle(id);
  }

  @Post('seasons')
  createSeason(@Body() dto: CreateSeasonDto) {
    return this.svc.createSeason(dto);
  }

  @Delete('seasons/:id')
  deleteSeason(@Param('id') id: string) {
    return this.svc.deleteSeason(id);
  }

  @Post('episodes')
  createEpisode(@Body() dto: CreateEpisodeDto) {
    return this.svc.createEpisode(dto);
  }

  @Delete('episodes/:id')
  deleteEpisode(@Param('id') id: string) {
    return this.svc.deleteEpisode(id);
  }
}

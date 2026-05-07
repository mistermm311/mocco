import { IsArray, IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { TitleCategory, TitleType } from '@prisma/client';
import { PaginationDto } from '../../common/dto/pagination.dto';

export class ListTitlesDto extends PaginationDto {
  @IsOptional() @IsString() q?: string;
  @IsOptional() @IsEnum(TitleType) type?: TitleType;
  @IsOptional() @IsEnum(TitleCategory) category?: TitleCategory;
  @IsOptional() @IsString() country?: string;
  @IsOptional() @Type(() => Number) @IsInt() yearFrom?: number;
  @IsOptional() @Type(() => Number) @IsInt() yearTo?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(10) ratingFrom?: number;
  @IsOptional() @Type(() => Number) @IsInt() durationMax?: number; // minutes
  @IsOptional() @IsArray() @IsString({ each: true }) genres?: string[]; // slugs
  @IsOptional()
  @IsEnum(['newest', 'rating', 'popular', 'title'])
  sort?: 'newest' | 'rating' | 'popular' | 'title';
}

import { Body, Controller, Delete, Get, Param, Post, Query } from '@nestjs/common';
import { IsInt, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import { Type } from 'class-transformer';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { ReviewsService } from './reviews.service';

class CreateReviewDto {
  @IsString() titleId!: string;
  @Type(() => Number) @IsInt() @Min(1) @Max(10) rating!: number;
  @IsString() @MinLength(3) @MaxLength(2000) text!: string;
}

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  @Public()
  @Get(':titleId')
  list(
    @Param('titleId') titleId: string,
    @Query('page') page = '1',
    @Query('pageSize') pageSize = '20',
  ) {
    return this.reviews.list(titleId, Number(page), Number(pageSize));
  }

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateReviewDto) {
    return this.reviews.upsert(user.id, dto.titleId, dto.rating, dto.text);
  }

  @Delete(':id')
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.reviews.remove(user.id, id);
  }
}

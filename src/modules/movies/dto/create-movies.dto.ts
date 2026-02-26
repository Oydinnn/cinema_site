// "title": "Qasoskorlar: Abadiyat Jangi",
// "slug": "qasoskorlar-abadiyat-jangi",
// "poster_url": "https://example.com/posters/infinity-war.jpg",
// "release_year": 2018,
// "rating": 8.5,
// "subscription_type": "free",
// "categories": ["Action", "Adventure", "Sci-Fi"]
import { IsString, IsOptional, IsInt, IsNumber, IsEnum, IsArray, IsUUID, Min, Max, IsPositive } from 'class-validator';
import { SubscriptionType } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateMovieDto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty()
  @IsString()
  slug: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional()
  @IsInt()
  @IsOptional()
  releaseYear?: number;

  @ApiPropertyOptional()
  @IsInt()
  @IsPositive()
  @IsOptional()
  durationMinutes?: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  posterUrl?: string;

  @ApiPropertyOptional()
  @IsNumber()
  @Min(0)
  @Max(10)
  @IsOptional()
  rating?: number;

  @ApiProperty()
  @IsEnum(SubscriptionType)
  subscriptionType: SubscriptionType;

  @ApiPropertyOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  @IsOptional()
  categoryIds?: string[];

  @ApiPropertyOptional()
  @IsArray()
  @IsOptional()
  fileUrls?: string[];
}

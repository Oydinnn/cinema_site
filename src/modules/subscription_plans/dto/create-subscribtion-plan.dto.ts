import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsBoolean, IsOptional, IsObject, Length, Min } from 'class-validator';

export class CreateSubscriptionPlanDto {

  @ApiProperty()
  @IsString()
  @Length(1, 50)
  name: string;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty()
  @IsNumber()
  durationDays: number;

  @ApiProperty()
  @IsObject()
  features: Record<string, any>;

  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
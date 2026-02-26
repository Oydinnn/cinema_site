import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, Length } from "class-validator";

export class CreateCategoryDto {

  @ApiProperty()
  @IsString()
  @Length(1, 50)
  name: string;

  @ApiProperty()
  @IsString()
  @Length(1, 50)
  slug: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;
}



import { IsOptional, IsBoolean,} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateMyOwnSubscriptionDto {

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  autoRenew?: boolean;

}



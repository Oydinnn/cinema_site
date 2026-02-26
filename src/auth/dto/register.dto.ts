import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, Matches, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty({ message: 'Username bo‘sh bo‘lmasligi kerak' })
  @Matches(/^[a-zA-Z0-9_]{3,50}$/, {
    message: 'Username faqat harf, raqam va _ dan iborat bo‘lishi kerak (3-50 belgi)'
  })
  username: string;



  @ApiProperty()
  @IsEmail({}, { message: 'To‘g‘ri email kiriting' })
  @IsNotEmpty()
  email: string;


  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MinLength(8, { message: 'Parol kamida 8 belgidan iborat bo‘lishi kerak' })
  password: string;
}
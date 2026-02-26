import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Req,
  UnauthorizedException,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { ApiBearerAuth, ApiBody, ApiConsumes } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { Authguard } from 'src/common/guards/jwt-auth.guard';
import { UpdateUserDto } from './dto/update-user.dto';
import { unlink } from 'fs/promises';
import { PrismaService } from 'src/core/database/prisma.service';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private prisma: PrismaService,
  ) {}



  // register
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        username: { type: 'string' },
        email: { type: 'string' },
        password: { type: 'string' },
        avatar: { type: 'string', format: 'binary' },
      },
      required: ['username', 'email', 'password', 'avatar'],
    },
  })
  @UseInterceptors(
    FileInterceptor('avatar', {
      storage: diskStorage({
        destination: './src/uploads/avatars',
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + extname(file.originalname);
          cb(null, uniqueSuffix);
        },
      }),
      fileFilter: (req, file, cb) => {
        const allowed = ['image/jpeg', 'image/png', 'image/jpg'];
        if (!allowed.includes(file.mimetype)) {
          return cb(
            new BadRequestException('Faqat JPG, JPEG, PNG qabul qilinadi'),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  @Post('register')
  async register(
    @Body() payload: RegisterDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('Avatar fayli talab qilinadi');
    }
    return this.authService.userRegister(payload, file.filename);
  }






// login
  @Post('login')
  async login(@Body() payload: LoginDto) {
    return this.authService.login(payload);
  }




// getMe
  @ApiBearerAuth()
  @Get('me')
  @UseGuards(Authguard)
  getMe(@Req() req: Request) {
    // console.log(req['user']);
    return this.authService.getMe(req['user']);
  }






@ApiBearerAuth()
@Patch('me')
@UseGuards(Authguard) 
@ApiConsumes('multipart/form-data')
@ApiBody({
  schema: {
    type: 'object',
    properties: {
      username: { type: 'string' },
      email: { type: 'string' },
      password: { type: 'string' },
      avatar: { type: 'string', format: 'binary' },
    },
  },
})
@UseInterceptors(
  FileInterceptor('avatar', {
    storage: diskStorage({
      destination: './src/uploads/avatars',
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + extname(file.originalname);
        cb(null, uniqueSuffix);
      },
    }),
    fileFilter: (req, file, cb) => {
      const allowed = ['image/jpeg', 'image/png', 'image/jpg'];
      if (!allowed.includes(file.mimetype)) {
        return cb(new BadRequestException('Faqat JPG, JPEG, PNG'), false);
      }
      cb(null, true);
    },
  }),
)
async updateMe(
  @Req() req: Request,
  @Body() payload: UpdateUserDto,
  @UploadedFile() file?: Express.Multer.File,
) {
  const userId = req['user'].sub;

  if (!userId) {
    throw new UnauthorizedException('Foydalanuvchi identifikatori topilmadi');
  }

  let newAvatarUrl: string | undefined;

  if (file) {
    newAvatarUrl = `/uploads/avatars/${file.filename}`;

    const current = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { avatarUrl: true },
    });

    if (current?.avatarUrl) {
      const oldPath = `.${current.avatarUrl}`;
      try {
        await unlink(oldPath);
      } catch {} 
    }
  }
  

  return this.authService.updateMe(userId, payload, file);
}
}

import {
  ConflictException,
  Injectable,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { PrismaService } from 'src/core/database/prisma.service';
import { LoginDto } from './dto/login.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Prisma } from '@prisma/client';
import { unlink } from 'fs/promises';


@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async userRegister(payload: RegisterDto, filename: string) {
    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: payload.email }, { username: payload.username }],
      },
    });

    if (existingUser) {
      throw new ConflictException('Bu email yoki username allaqachon band');
    }

    const hashedPassword = await bcrypt.hash(payload.password, 10);

    const user = await this.prisma.user.create({
      data: {
        username: payload.username,
        email: payload.email,
        passwordHash: hashedPassword,
        avatarUrl: `src/uploads/avatars/${filename}`,
        role: 'user',
      },
    });

    const token = { id: user.id, username: user.username, role: user.role };

    const accessToken = this.jwtService.sign(token, { expiresIn: '15h' });
    const refreshToken = this.jwtService.sign(token, { expiresIn: '7d' });

    return {
      message: 'Ro‘yxatdan muvaffaqiyatli o‘tdingiz',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        avatarUrl: user.avatarUrl,
        role: user.role,
      },
      accessToken,
      refreshToken,
    };
  }



  async login(payload: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: payload.email },
    });

    if (!user) {
      throw new UnauthorizedException('Email yoki parol noto‘g‘ri');
    }

    const passwordValid = await bcrypt.compare(
      payload.password,
      user.passwordHash,
    );

    if (!passwordValid) {
      throw new UnauthorizedException('Email yoki parol noto‘g‘ri');
    }

    const token = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(token, { expiresIn: '15h' });

    return {
      success: true,
      message: 'Muvaffaqiyatli kirildi',
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
      },
    };
  }



  async getMe(currentUser: { sub: string }) {
    return this.prisma.user.findUnique({
      where: { id: currentUser.sub },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
      },
    });
  }

  

  async updateMe(userId: string, payload: UpdateUserDto, file?: Express.Multer.File) {

    if (!userId) {
      throw new UnauthorizedException('Foydalanuvchi identifikatori topilmadi');
    }

    if (payload.email || payload.username) {
      const conditions: Prisma.UserWhereInput[] = [];

      if (payload.email) conditions.push({ email: payload.email });
      if (payload.username) conditions.push({ username: payload.username });

      const existing = await this.prisma.user.findFirst({
        where: {
          OR: conditions,
          NOT: { id: userId },
        },
      });

      if (existing) {
        throw new ConflictException('Bu email yoki username allaqachon band');
      }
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

    const data: Prisma.UserUpdateInput = {};

    if (payload.username) data.username = payload.username;
    if (payload.email)    data.email    = payload.email;
    if (payload.password) data.passwordHash = await bcrypt.hash(payload.password, 10);
    if (newAvatarUrl)     data.avatarUrl = newAvatarUrl;

    if (Object.keys(data).length === 0) {
      throw new BadRequestException('Yangilash uchun ma‘lumot kiritilmagan');
    }

    return this.prisma.user.update({
      where: { id: userId },
      data,
      select: { id: true, username: true, email: true, avatarUrl: true, role: true },
    });
  }
}

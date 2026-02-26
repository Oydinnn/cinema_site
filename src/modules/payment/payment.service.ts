import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PaginationDto } from 'src/auth/dto/pagination.dto';
import { PrismaService } from 'src/core/database/prisma.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { Role } from '@prisma/client';
import { UpdatePaymentDto } from './dto/update-payment.dto';

@Injectable()
export class PaymentService {
  constructor(private prisma: PrismaService) {}

  async getAllPayments(pagination: PaginationDto) {
    const { page = 1, limit = 10 } = pagination;

    const payments = await this.prisma.payment.findMany({
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
    });

    return {
      success: true,
      data: payments,
    };
  }

  async getMyPayments(userId: string, pagination: PaginationDto) {
    const { page = 1, limit = 10 } = pagination;

    const payments = await this.prisma.payment.findMany({
      where: {
        userSubscription: {
          userId: userId,
        },
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
    });

    return {
      success: true,
      data: payments,
    };
  }

  async createPayment(
    payload: CreatePaymentDto,
    currentUser: { sub: string; role: Role },
  ) {
    const subscription = await this.prisma.userSubscription.findFirst({
      where: { userId: currentUser.sub },
      select: { id: true },
    });

    if (currentUser.role === Role.user && !subscription) {
      throw new NotFoundException('Subscription not found');
    }

    const payment = await this.prisma.payment.create({
      data: {
        userSubscription: {
          connect: { id: subscription?.id },
        },
        amount: payload.amount,
        paymentMethod: payload.paymentMethod,
        paymentDetails: payload.paymentDetails,
        status: payload.status ?? 'completed',
      },
      include: {
        userSubscription: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                role: true,
              },
            },
            plan: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    return {
      success: true,
      data: {
        id: payment.id,
        amount: payment.amount,
        status: payment.status,
        paymentMethod: payment.paymentMethod,
        createdAt: payment.createdAt,
        user: payment.userSubscription.user,
        plan: payment.userSubscription.plan,
      },
    };
  }

  async updatePayment(id: string, payload: UpdatePaymentDto) {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
    });

    if (!payment) {
      throw new NotFoundException(`ID: ${id} bo'lgan to'lov topilmadi`);
    }

    return this.prisma.payment.update({
      where: { id },
      data: {
        ...(payload.status !== undefined && { status: payload.status }),
        ...(payload.amount !== undefined && { amount: payload.amount }),
        ...(payload.paymentMethod !== undefined && { paymentMethod: payload.paymentMethod }),
        ...(payload.paymentDetails !== undefined && { paymentDetails: payload.paymentDetails }),

      },
    });
  }

  async deletePayment(id: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
    });

    if (!payment) {
      throw new NotFoundException('paymenttopilmadi');
    }

    await this.prisma.payment.delete({
      where: { id },
    });

    return {
      success: true,
      message: 'payment deleted',
    };
  }
}

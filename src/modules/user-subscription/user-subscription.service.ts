import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PaginationDto } from 'src/auth/dto/pagination.dto';
import { PrismaService } from 'src/core/database/prisma.service';
import { CreateUserSubscriptionDto } from './dto/create-userSubscription.dto';
import { UpdateUserSubscriptionDto } from './dto/update-userSubscription.dto';
import { UpdateMyOwnSubscriptionDto } from './dto/update-MyOwnrSubscription.dto';

@Injectable()
export class UserSubscriptionService {
  constructor(private prisma: PrismaService) { }

  async getAllUserSubscription(pagination: PaginationDto) {
    const { page = 1, limit = 10 } = pagination;
    const userSubscription = await this.prisma.userSubscription.findMany({
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      success: true,
      data: userSubscription,
    };
  }


  async getUserSubscriptionsByUser(userId: string, pagination: PaginationDto) {
    const { page = 1, limit = 10 } = pagination;

    return this.prisma.userSubscription.findMany({
      where: { userId },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        plan: {
          select: { 
            id: true, 
            name: true, 
            price: true, 
            durationDays: true }
        }
      },
      orderBy: { startDate: 'desc' },
    });
  }



  async createUserSubscription(
    payload: CreateUserSubscriptionDto,
    userId: string,
  ) {
    const exist = await this.prisma.userSubscription.findFirst({
      where: { 
        userId, status: 'active' 
      },
    });

    if (exist)
      throw new ConflictException('Active subscription already exists');

    const subscription = await this.prisma.userSubscription.create({
      data: {
        user: { connect: { id: userId } },
        plan: { connect: { id: payload.planId } },
        startDate: new Date(),
        status: 'pending_payment',
        autoRenew: payload.autoRenew ?? false,
      },
      include: {
        user: { select: { 
          id: true, 
          username: true, 
          email: true, 
          role: true 
        } },
        plan: {
          select: { 
            id: true, 
            name: true, 
            price: true, 
            durationDays: true 
          },
        },
      },
    });

    return { success: true, data: subscription };
  }



  async updateMySubscription(
    subscriptionId: string,
    userId: string,
    payload: UpdateMyOwnSubscriptionDto,
    ) {

    const subscription = await this.prisma.userSubscription.findUnique({
      where: { id: subscriptionId },
    });

    if (!subscription || subscription.userId !== userId) {
      throw new ForbiddenException('You cannot update this subscription');
    }

    const updated = await this.prisma.userSubscription.update({
      where: { id: subscriptionId },
      data: {
        autoRenew: payload.autoRenew ?? subscription.autoRenew,
      },
      include: {
          user: { select: { 
            id: true, 
            username: true, 
            email: true, 
            role: true 
          } },
          plan: {
            select: { 
              id: true, 
              name: true, 
              price: true, 
              durationDays: true 
            },
          },
        },
    });

    return { success: true, data: updated };
  }



  async updateUserSubscription(
    id: string,
    payload: UpdateUserSubscriptionDto,
  ) {
    const userSubscription = await this.prisma.userSubscription.findUnique({
      where: { id },
    });

    if (!userSubscription) {
      throw new NotFoundException('userSubscription topilmadi');
    }

    const subs = await this.prisma.userSubscription.update({
      where: { id },
        data: {
          ...(payload.status !== undefined && { status: payload.status }),
          ...(payload.autoRenew !== undefined && { autoRenew: payload.autoRenew}),
          ...(payload.endDate !== undefined && { endDate: payload.endDate}),
        },
        include: {
        user: { select: { 
          id: true, 
          username: true, 
          email: true, 
          role: true 
        } },
        plan: {
          select: { 
            id: true, 
            name: true, 
            price: true, 
            durationDays: true 
          },
        },
      },
    });

    return {
      success: true,
      message: 'userSubscription updated',
    };
  }

  async deleteUserSubscription(id: string) {
    const userSubscription = await this.prisma.userSubscription.findUnique({
      where: { id },
    });

    if (!userSubscription) {
      throw new NotFoundException('userSubscription topilmadi');
    }

    await this.prisma.userSubscription.delete({
      where: { id },
    });

    return {
      success: true,
      message: 'userSubscription deleted',
    };
  }
}

import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PaginationDto } from 'src/auth/dto/pagination.dto';
import { PrismaService } from 'src/core/database/prisma.service';
import { CreateSubscriptionPlanDto } from './dto/create-subscribtion-plan.dto';
import { UpdateCategoryDto } from '../categories/dto/update_category.dto.';
import { UpdateSubscriptionPlanDto } from './dto/update-subscribtion-plan.dto';

@Injectable()
export class SubscriptionPlansService {
  constructor(private prisma: PrismaService) {}

  async getAllSubscriptionPlans(pagination: PaginationDto) {
    const { page = 1, limit = 10 } = pagination;
    const subscriptionPlans = await this.prisma.subscriptionPlan.findMany({
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      success: true,
      data: subscriptionPlans,
    };
  }

  async createSubscriptionPlans(payload: CreateSubscriptionPlanDto) {
    const existSubscriptionPlans = await this.prisma.subscriptionPlan.findFirst(
      {
        where: {
          name: payload.name,
        },
      },
    );

    if (existSubscriptionPlans)
      throw new ConflictException('SubscriptionPlans already exists');

    await this.prisma.subscriptionPlan.create({
      data: payload,
    });

    return {
      success: true,
      message: 'SubscriptionPlans created',
    };
  }

  async updateSubscriptionPlans(
    id: string,
    payload: UpdateSubscriptionPlanDto,
  ) {
    const subscriptionPlans = await this.prisma.subscriptionPlan.findUnique({
      where: { id },
    });

    if (!subscriptionPlans) {
      throw new NotFoundException('SubscriptionPlans topilmadi');
    }

    const subs = await this.prisma.subscriptionPlan.update({
      where: { id },
        data: {
          ...(payload.name !== undefined && { name: payload.name }),
          ...(payload.price !== undefined && { price: payload.price }),
          ...(payload.durationDays !== undefined && { durationDays: payload.durationDays }),
          ...(payload.features !== undefined && { features: payload.features }),
          ...(payload.isActive !== undefined && { isActive: payload.isActive }),
        },
    });

    return {
      success: true,
      message: 'SubscriptionPlans updated',
    };
  }

  async deleteSubscriptionPlans(id: string) {
    const subscriptionPlans = await this.prisma.subscriptionPlan.findUnique({
      where: { id },
    });

    if (!subscriptionPlans) {
      throw new NotFoundException('SubscriptionPlans topilmadi');
    }

    await this.prisma.subscriptionPlan.delete({
      where: { id },
    });

    return {
      success: true,
      message: 'SubscriptionPlans deleted',
    };
  }
}

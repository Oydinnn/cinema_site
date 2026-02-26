import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import { CreateCategoryDto } from './dto/create_category.dto';
import { PaginationDto } from 'src/auth/dto/pagination.dto';
import { UpdateCategoryDto } from './dto/update_category.dto.';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}


   async getAllCategories(pagination: PaginationDto){
    const { page = 1, limit = 10} = pagination
    const categories = await this.prisma.category.findMany({
      skip: (page - 1) * limit,
      take: limit
    })

    return {
      success: true,
      data: categories
    }
  }




  async createCategory(payload: CreateCategoryDto) {
    const existCategory = await this.prisma.category.findFirst({
      where: { 
        name: payload.name 
      }
    });

    if (existCategory) throw new ConflictException('Category already exists');
    await this.prisma.category.create({
      data: payload,
    });

    return {
      success: true,
      message: 'Category created',
    };
  }


   async updateCategory(id: string, payload: UpdateCategoryDto) {
    const category = await this.prisma.category.findUnique({
      where: { slug: payload.slug},
    });

    if (!category) {
      throw new NotFoundException('Category topilmadi');
    }

    return this.prisma.category.update({
      where: { slug: payload.slug},
      data: {
        ...(payload.name !== undefined && { name: payload.name }),
        ...(payload.description !== undefined && { description: payload.description }),
      },
    });
  }

  async deleteCategory(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id},
    });

    if (!category) {
      throw new NotFoundException('category topilmadi');
    }

    await this.prisma.category.delete({
      where: { id },
    });

    return {
      success: true,
      message: 'category deleted',
    };
  }

}

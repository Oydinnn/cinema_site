import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Authguard } from 'src/common/guards/jwt-auth.guard';
import { RoleGuard } from 'src/common/guards/role.guard';
import { Roles } from 'src/common/decorators/role';
import { PaginationDto } from 'src/auth/dto/pagination.dto';
import { CreateCategoryDto } from './dto/create_category.dto';
import { UpdateCategoryDto } from './dto/update_category.dto.';

@ApiBearerAuth()
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  


  @Get("all")
  getAllCategories(
    @Query() pagination: PaginationDto
  ) {    
    return this.categoriesService.getAllCategories(pagination);
  }





  @ApiOperation({
    summary: `${Role.superadmin}, ${Role.admin}`,
  })
  @UseGuards(Authguard, RoleGuard)
  @Roles(Role.superadmin, Role.admin)
  @Post()
  createCategory(@Body() payload: CreateCategoryDto) {
    return this.categoriesService.createCategory(payload);
  }





  UPDATE
   @ApiOperation({
    summary: `${Role.superadmin}, ${Role.admin}`,
  })
  @UseGuards(Authguard, RoleGuard)
  @Roles(Role.superadmin, Role.admin)
  @Patch('category/:id')
  updateCategory(
    @Param('id') id: string,
    @Body() payload: UpdateCategoryDto,
  ) {
    return this.categoriesService.updateCategory(id, payload);
  }




  // DELETE
   @ApiOperation({
    summary: `${Role.superadmin}, ${Role.admin}`,
  })
  @UseGuards(Authguard, RoleGuard)
  @Roles(Role.superadmin, Role.admin)
  @Delete('category/:id')
  deleteCategory(@Param('id') id: string) {
    return this.categoriesService.deleteCategory(id);
  }
}


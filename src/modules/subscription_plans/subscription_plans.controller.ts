import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { SubscriptionPlansService } from './subscription_plans.service';
import { PaginationDto } from 'src/auth/dto/pagination.dto';
import { Role } from '@prisma/client';
import { Authguard } from 'src/common/guards/jwt-auth.guard';
import { RoleGuard } from 'src/common/guards/role.guard';
import { Roles } from 'src/common/decorators/role';
import { CreateSubscriptionPlanDto } from './dto/create-subscribtion-plan.dto';
import { UpdateSubscriptionPlanDto } from './dto/update-subscribtion-plan.dto';

@ApiBearerAuth()
@Controller('subscription-plans')
export class SubscriptionPlansController {
  constructor(private readonly subscriptionPlansService: SubscriptionPlansService) {}

  


  @Get("all")
  getAllSubscriptionPlans(
    @Query() pagination: PaginationDto
  ) {    
    return this.subscriptionPlansService.getAllSubscriptionPlans(pagination);
  }





  @ApiOperation({
    summary: `${Role.superadmin}, ${Role.admin}`,
  })
  @UseGuards(Authguard, RoleGuard)
  @Roles(Role.superadmin, Role.admin)
  @Post()
  createSubscriptionPlans(@Body() payload: CreateSubscriptionPlanDto) {
    return this.subscriptionPlansService.createSubscriptionPlans(payload);
  }





  // UPDATE
   @ApiOperation({
    summary: `${Role.superadmin}, ${Role.admin}`,
  })
  @UseGuards(Authguard, RoleGuard)
  @Roles(Role.superadmin, Role.admin)
  @Patch('subscriptionPlans/:id')
  updateSubscriptionPlans(
    @Param('id') id: string,
    @Body() payload: UpdateSubscriptionPlanDto,
  ) {
    return this.subscriptionPlansService.updateSubscriptionPlans(id, payload);
  }




  // DELETE
   @ApiOperation({
    summary: `${Role.superadmin}, ${Role.admin}`,
  })
  @UseGuards(Authguard, RoleGuard)
  @Roles(Role.superadmin, Role.admin)
  @Delete('subscriptionPlans/:id')
  deleteSubscriptionPlans(@Param('id') id: string) {
    return this.subscriptionPlansService.deleteSubscriptionPlans(id);
  }
}
import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { UserSubscriptionService } from './user-subscription.service';
import { PaginationDto } from 'src/auth/dto/pagination.dto';
import { Role } from '@prisma/client';
import { Authguard } from 'src/common/guards/jwt-auth.guard';
import { RoleGuard } from 'src/common/guards/role.guard';
import { Roles } from 'src/common/decorators/role';
import { CreateUserSubscriptionDto } from './dto/create-userSubscription.dto';
import { UpdateUserSubscriptionDto } from './dto/update-userSubscription.dto';
import { UpdateMyOwnSubscriptionDto } from './dto/update-MyOwnrSubscription.dto';

@ApiBearerAuth()
@Controller('user-subscription')
export class UserSubscriptionController {
  constructor(
    private readonly userSubscriptionService: UserSubscriptionService,
  ) {}

  // hammanikini get qilish
  @ApiOperation({
    summary: `${Role.superadmin}, ${Role.admin}`,
  })
  @UseGuards(Authguard, RoleGuard)
  @Roles(Role.superadmin, Role.admin)
  @Get('all')
  getAllUserSubscription(@Query() pagination: PaginationDto) {
    return this.userSubscriptionService.getAllUserSubscription(pagination);
  }

  // user faqat o'zinikini get qilishi

  @ApiOperation({ summary: `${Role.user}`})
  @UseGuards(Authguard, RoleGuard)
  @Roles(Role.user)
  @Get('me')
  getMySubscriptions(
    @Req() req: Request, 
    @Query() pagination: PaginationDto
  ) {
    const userId = req['user'].id;
    return this.userSubscriptionService.getUserSubscriptionsByUser(
      userId,
      pagination,
    );
  }

  @ApiOperation({
    summary: `${Role.user}, ${Role.admin}, ${Role.superadmin}`,
    description: 'agar user post qilsa userId tokendan olinadi, user uzi kiritishi shart emas',
  })
  @UseGuards(Authguard, RoleGuard)
  @Roles(Role.user, Role.admin, Role.superadmin)
  @Post()
  createUserSubscription(
    @Body() payload: CreateUserSubscriptionDto,
    @Req() req: Request,
  ) {
    const userRole = req['user']?.role;
    let userId: string;

    if (userRole === Role.user) {
      userId = req['user']?.sub;
      if (!userId)
        throw new UnauthorizedException('User ID not found in token');
    } else {
      if (!payload.userId)
        throw new BadRequestException('User ID required for admin');
      userId = payload.userId;
    }
    // console.log(userId);
    
    return this.userSubscriptionService.createUserSubscription(payload, userId);
  }

  // UPDATE user o'zi faqat renewni update qiloladi
  @ApiOperation({
    summary: `${Role.user}`,
    description: 'Update own subscription (autoRenew only)',
  })
  @Patch('me/:id')
  @UseGuards(Authguard, RoleGuard)
  @Roles(Role.user)
  updateMySubscription(
    @Param('id') subscriptionId: string,
    @Body() payload: UpdateMyOwnSubscriptionDto,
    @Req() req: Request,
  ) {
    const userId = req['user'].sub;
    return this.userSubscriptionService.updateMySubscription(
      subscriptionId,
      userId,
      payload,
    );
  }

  // Admin va Superadmin barcha subscriptionlarni yangilashi mumkin
  @ApiOperation({ summary: `${Role.superadmin}, ${Role.admin}` })
  @UseGuards(Authguard, RoleGuard)
  @Roles(Role.admin, Role.superadmin)
  @Patch(':id')
  updateUserSubscription(
    @Param('id') id: string,
    @Body() payload: UpdateUserSubscriptionDto,
  ) {
    return this.userSubscriptionService.updateUserSubscription(id, payload);
  }

  // DELETE
  @ApiOperation({
    summary: `${Role.superadmin}, ${Role.admin}`,
  })
  @UseGuards(Authguard, RoleGuard)
  @Roles(Role.superadmin, Role.admin)
  @Delete('userSubscription/:id')
  deleteUserSubscription(@Param('id') id: string) {
    return this.userSubscriptionService.deleteUserSubscription(id);
  }
}

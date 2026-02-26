import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Authguard } from 'src/common/guards/jwt-auth.guard';
import { RoleGuard } from 'src/common/guards/role.guard';
import { Roles } from 'src/common/decorators/role';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { PaginationDto } from 'src/auth/dto/pagination.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';

@ApiBearerAuth()
@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  // get
  @ApiOperation({
    summary: `${Role.superadmin}, ${Role.admin}`,
  })
  @UseGuards(Authguard, RoleGuard)
  @Roles(Role.superadmin, Role.admin)
  @Get()
  getAllPayments(@Query() pagination: PaginationDto) {
    return this.paymentService.getAllPayments(pagination);
  }

  // get onle me
  @ApiOperation({
    summary: `${Role.user}`,
  })
  @UseGuards(Authguard, RoleGuard)
  @Roles(Role.user)
  @Get('me')
  getMyPayments(
    @Req() req: Request, 
    @Query() pagination: PaginationDto
  ) {
    const userId = req['user'].id;
    return this.paymentService.getMyPayments(userId, pagination);
  }


  // post
  @ApiOperation({
    summary: `${Role.superadmin}, ${Role.admin}, ${Role.user}`,
    description: 'agar user post qilsa userSubscriptionId tokendan olinadi, user uzi kiritishi shart emas'
  })
  @UseGuards(Authguard, RoleGuard)
  @Roles(Role.superadmin, Role.admin, Role.user)
  @Post()
  createPayment(
    @Body() payload: CreatePaymentDto, 
    @Req() req: Request
  ) {
    // console.log(req.user);

    return this.paymentService.createPayment(payload, req['user'])
  }



  // UPDATE
   @ApiOperation({
    summary: `${Role.superadmin}, ${Role.admin}`,
  })
  @UseGuards(Authguard, RoleGuard)
  @Roles(Role.superadmin, Role.admin)
  @Patch('payment/:id')
  updatePayment(
    @Param('id') id: string,
    @Body() payload: UpdatePaymentDto,

  ) {
    return this.paymentService.updatePayment(id, payload);
  }

  // DELETE
   @ApiOperation({
    summary: `${Role.superadmin}, ${Role.admin}`,
  })
  @UseGuards(Authguard, RoleGuard)
  @Roles(Role.superadmin, Role.admin)
  @Delete('payment/:id')
  deletePayment(@Param('id') id: string) {
    return this.paymentService.deletePayment(id);
  }
}

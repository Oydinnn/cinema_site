import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from 'src/common/decorators/role';
import { Authguard } from 'src/common/guards/jwt-auth.guard';
import { RoleGuard } from 'src/common/guards/role.guard';
import { UsersService } from './users.service';

@ApiBearerAuth()
@Controller('users')
export class UserController{
  constructor(private readonly userService: UsersService){}



// GET ALL users
  @ApiOperation({
    summary:`${Role.superadmin}`
  })
  @UseGuards(Authguard,RoleGuard)
  @Roles(Role.superadmin)
  @Get("user/all")
  getAllAdmins(){
    return this.userService.getAllAdmins()
  }




//   // GET ALL USERS

//   @ApiOperation({
//     summary:`${Role.SUPERADMIN}`
//   })
//   @UseGuards(Authguard,RoleGuard)
//   @Roles(Role.SUPERADMIN)
//   @Get("users/all")
//   getAllUsers(){
//     return this.userService.getAllUsers()
//   }


// // POST ADMIN
//    @ApiOperation({
//     summary:`${Role.SUPERADMIN}, ${Role.ADMIN}`
//   })
//   @UseGuards(Authguard, RoleGuard)
//   @Roles(Role.SUPERADMIN, Role.ADMIN)
//   @Post('admin')
//   createAdmin(@Body() payload: CreateAdminDto){
//     return this.userService.createAdmin(payload)
//   }



// // UPDATE ADMIN
// @ApiOperation({
//   summary: `${Role.SUPERADMIN}, ${Role.ADMIN}`
// })
// @UseGuards(Authguard, RoleGuard)
// @Roles(Role.SUPERADMIN, Role.ADMIN)
// @Patch('admin/:id')
// updateAdmin(
//   @Param('id', ParseIntPipe) id: number,
//   @Body() payload: UpdateAdminDto,
// ) {
//   return this.userService.updateAdmin(id, payload);
// }

// // DELETE ADMIN 
// @ApiOperation({
//   summary: `${Role.SUPERADMIN}`
// })
// @UseGuards(Authguard, RoleGuard)
// @Roles(Role.SUPERADMIN)
// @Delete('admin/:id')
// deleteAdmin(
//   @Param('id', ParseIntPipe) id: number,
// ) {
//   return this.userService.deleteAdmin(id);
// }
 
}

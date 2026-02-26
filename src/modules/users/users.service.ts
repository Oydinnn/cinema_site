import { Injectable } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from 'src/core/database/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService){}


  async getAllAdmins(){
    const users = await this.prisma.user.findMany({
      where: {
        role: Role.user
      },
      select: {
        id: true,
        username: true, 
        email: true,
        role: true,
        avatarUrl:true
      }
    })
    return {
      success: true,
      data: users
    }
  }



//   async getAllUsers(){
//     const users = await this.prisma.user.findMany({
//       select: {
//         id: true,
//         first_name: true, 
//         last_name: true,
//         email: true,
//         phone: true,
//         photo: true,
//         role: true
//       }
//     })
//     return {
//       success: true,
//       data: users
//     }
//   }



//   async createAdmin(payload: CreateAdminDto){
//     const adminExists = await this.prisma.user.findFirst({
//       where: {
//         OR: [
//           {phone: payload.phone},
//           {email: payload.email}
//         ]
//       }
//     })
    
//     if(adminExists) throw new ConflictException()
//       const hashPass = await bcrypt.hash(payload.password, 10)
//     await this.prisma.user.create({
//       data: {
//         // first_name: payload.first_name,
//         // last_name: payload.last_name,
//         // phone: payload.phone,
//         // email: payload.email,
//         ...payload,
//         role: "ADMIN",
//         password: hashPass
//       }
//     })

//     return{
//       success: true,
//       message: "create admin successfully"
//     }
//   }


//   async updateAdmin(id: number, payload: UpdateAdminDto) {
//   const admin = await this.prisma.user.findUnique({
//     where: { id },
//   });

//   if (!admin) {
//     throw new NotFoundException('Admin topilmadi');
//   }

//   return this.prisma.user.update({
//     where: { id },
//     data: {
//       first_name: payload.first_name,
//       last_name: payload.last_name,
//       email: payload.email,
//       phone: payload.phone,
//       address: payload.address,
//     },
//   });
//   }



//   async deleteAdmin(id: number) {

//   const admin = await this.prisma.user.findUnique({
//     where: { id },
//   });

//   if (!admin) {
//     throw new NotFoundException('Admin topilmadi');
//   }
  
//   await this.prisma.user.delete({
//     where: { id },
//   });

//   return {
//     success: true,
//     message: 'deleted'
//   }
// }
}

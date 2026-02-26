import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";

@Injectable()
export class Authguard implements CanActivate{
  constructor(private jwtService: JwtService){}
  async canActivate(context: ExecutionContext):Promise<boolean>{
    try {
      const req = context.switchToHttp().getRequest()
      let token = req.headers.authorization
      // console.log(token);
      
      if(!token) throw new UnauthorizedException()
      
      token = token.split(" ")[1]

      let user = await this.jwtService.verify(token)
      req['user'] = user
      // console.log(user);

      return true
    } catch (error) {
      throw new UnauthorizedException()
    }
  }
}






// import {
//   CanActivate,
//   ExecutionContext,
//   Injectable,
//   UnauthorizedException,
// } from '@nestjs/common';
// import { JwtService } from '@nestjs/jwt';

// @Injectable()
// export class Authguard implements CanActivate {
//   constructor(private jwtService: JwtService) {}

//   async canActivate(context: ExecutionContext): Promise<boolean> {
//     const request = context.switchToHttp().getRequest();
//     const authHeader = request.headers.authorization;
//     console.log(request.headers.authorization);
    

//     if (!authHeader) {
//       throw new UnauthorizedException('Token topilmadi');
//     }

//     const [scheme, token] = authHeader.split(' ');
//     if (scheme !== 'Bearer' || !token) {
//       throw new UnauthorizedException('Noto‘g‘ri token formati');
//     }

//     try {
//       const payload = await this.jwtService.verifyAsync(token);
//       request.user = payload;
//       return true;
//     } catch (error) {
//       throw new UnauthorizedException('Token yaroqsiz yoki muddati o‘tgan');
//     }
//   }
// }
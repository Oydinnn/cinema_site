import { Module } from '@nestjs/common';
import { join } from 'path';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { UsersModule } from './modules/users/users.module';
import { PrismaModule } from './core/database/prisma.module';
import { AuthModule } from './auth/auth.module';
import { MoviesController } from './modules/movies/movies.controller';
import { MoviesModule } from './modules/movies/movies.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { SubscriptionPlansModule } from './modules/subscription_plans/subscription_plans.module';
import { UserSubscriptionService } from './modules/user-subscription/user-subscription.service';
import { UserSubscriptionModule } from './modules/user-subscription/user-subscription.module';
import { PaymentController } from './modules/payment/payment.controller';
import { PaymentModule } from './modules/payment/payment.module';

@Module({
  imports: [
    ConfigModule.forRoot({ 
      isGlobal: true 
    }),
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'src', 'uploads'),
      serveRoot: '/files',
    }),
    AuthModule,
    UsersModule,
    MoviesModule,
    CategoriesModule,
    SubscriptionPlansModule,
    UserSubscriptionModule,
    PaymentModule,
    // PrismaModule,
  ],
  controllers: [MoviesController, PaymentController],
  providers: [UserSubscriptionService],
  // controllers: [],
  // providers: []
})
export class AppModule {}

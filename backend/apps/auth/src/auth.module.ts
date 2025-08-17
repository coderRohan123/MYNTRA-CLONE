import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { User } from './entities/user.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import { Role } from './entities/role.entity';
import { UserRole } from './entities/user-role.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST || '127.0.0.1',
      port: parseInt(process.env.DB_PORT || '3306', 10),
      username: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '124242',
      database: process.env.AUTH_DB_NAME || 'authdb',
      entities: [User, RefreshToken, Role, UserRole],
      synchronize: false, // Set to false in production
    }),
    TypeOrmModule.forFeature([User, RefreshToken, Role, UserRole]),
  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}

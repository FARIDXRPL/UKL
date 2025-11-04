// src/users/users.module.ts
import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { PrismaService } from '../prisma/prisma.service';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [JwtModule.register({})], // JwtModule di-import supaya JwtService bisa di-inject
  controllers: [UsersController],
  providers: [UsersService, PrismaService],
})
export class UsersModule {}

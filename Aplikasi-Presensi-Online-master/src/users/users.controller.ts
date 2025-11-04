// src/users/users.controller.ts
import { Controller, Post, Body, Put, Param, Get, UseGuards, ParseIntPipe } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { JwtService } from '@nestjs/jwt';

@Controller('api/users')
export class UsersController {
  constructor(private usersService: UsersService, private jwtService: JwtService) {}

  // Create user (open or admin-only depending policy)
  @Post()
  async create(@Body() body: { username: string; password: string; role?: string }) {
    return this.usersService.create(body);
  }

  // Update user (protected)
  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() body: { username?: string; password?: string; role?: string }) {
    return this.usersService.update(id, body);
  }

  // Get user (protected)
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findOne(id);
  }
}

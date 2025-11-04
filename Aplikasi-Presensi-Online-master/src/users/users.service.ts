// src/users/users.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  // Create user (for admin or API)
  async create(data: { username: string; password: string; role?: string; name?: string }) {
    const existing = await this.prisma.user.findUnique({ where: { username: data.username } });
    if (existing) {
      return { status: 'error', message: 'Username sudah digunakan' };
    }
    const hashed = await bcrypt.hash(data.password, 10);
    const user = await this.prisma.user.create({
      data: {
        username: data.username,
        password: hashed,
        role: data.role ?? 'user',
      },
    });
    // jangan kembalikan password di response
    const { password, ...safe } = user as any;
    return { status: 'success', message: 'User dibuat', user: safe };
  }

  // Update user by id
  async update(id: number, data: { username?: string; password?: string; role?: string }) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User tidak ditemukan');

    const updateData: any = {};
    if (data.username) updateData.username = data.username;
    if (data.role) updateData.role = data.role;
    if (data.password) updateData.password = await bcrypt.hash(data.password, 10);

    const updated = await this.prisma.user.update({
      where: { id },
      data: updateData,
    });

    const { password, ...safe } = updated as any;
    return { status: 'success', message: 'User diperbarui', user: safe };
  }

  // Find user by id
  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User tidak ditemukan');
    const { password, ...safe } = user as any;
    return { status: 'success', user: safe };
  }
}

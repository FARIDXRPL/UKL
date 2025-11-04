import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  // REGISTER
  async register(username: string, password: string) {
    const existingUser = await this.prisma.user.findUnique({
      where: { username },
    });

    if (existingUser) {
      return { status: 'error', message: 'Username sudah digunakan' };
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await this.prisma.user.create({
      data: { username, password: hashed },
    });

    return { message: 'User berhasil dibuat', user };
  }

  // LOGIN
  async login(username: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      return { status: 'error', message: 'User tidak ditemukan' };
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return { status: 'error', message: 'Password salah' };
    }

    const token = this.jwt.sign({ userId: user.id, username: user.username });

    return {
      status: 'success',
      message: 'Login berhasil',
      token,
    };
  }
}
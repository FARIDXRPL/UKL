import { Controller, Post, Get, Body, Param, UseGuards, ParseIntPipe } from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('api/attendance')
export class AttendanceController {
  constructor(private attendanceService: AttendanceService) {}

  // Catat presensi
  @UseGuards(JwtAuthGuard)
  @Post()
  async record(
    @Body() body: { user_id: number; date: string; time: string; status: string },
  ) {
    return this.attendanceService.recordAttendance(body);
  }

  // Ambil riwayat presensi
  @UseGuards(JwtAuthGuard)
  @Get('history/:user_id')
  async history(@Param('user_id', ParseIntPipe) user_id: number) {
    return this.attendanceService.getHistory(user_id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('summary/:user_id')
  async getSummary(@Param('user_id', ParseIntPipe) user_id: number) {
    return this.attendanceService.getSummary(user_id);
  }

  @Post('analysis')
  getAttendanceAnalysis(@Body() body: any) {
    return this.attendanceService.getAttendanceAnalysis(body);
}

}

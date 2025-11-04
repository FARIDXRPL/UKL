import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AttendanceService {
  constructor(private prisma: PrismaService) {}

    // pencatatan presensi
  async recordAttendance(data: { user_id: number; date: string; time: string; status: string }) {
    // Pastikan user ada
    const user = await this.prisma.user.findUnique({ where: { id: data.user_id } });
    if (!user) throw new NotFoundException('User tidak ditemukan');

    // Simpan presensi
    const attendance = await this.prisma.attendance.create({
      data: {
        user_id: data.user_id,
        date: data.date,
        time: data.time,
        status: data.status,
      },
    });

    return {
      status: 'success',
      message: 'Presensi berhasil dicatat',
      data: {
        attendance_id: attendance.attendance_id,
        user_id: attendance.user_id,
        date: attendance.date,
        time: attendance.time,
        status: attendance.status,
      },
    };
  }

  //riwayat presensi
  async getHistory(user_id: number) {
    // Pastikan user ada
    const user = await this.prisma.user.findUnique({ where: { id: user_id } });
    if (!user) throw new NotFoundException('User tidak ditemukan');

    // Ambil semua data presensi
    const records = await this.prisma.attendance.findMany({
      where: { user_id },
      orderBy: { date: 'desc' },
    });

    return {
      status: 'success',
      data: records.map((r) => ({
        attendance_id: r.attendance_id,
        date: r.date,
        time: r.time,
        status: r.status,
      })),
    };
  }

  // summary kehadiran
  async getSummary(user_id: number) {
    // Pastikan user ada
    const user = await this.prisma.user.findUnique({ where: { id: user_id } });
    if (!user) throw new NotFoundException('User tidak ditemukan');

    // Ambil semua presensi user
    const records = await this.prisma.attendance.findMany({
      where: { user_id },
    });

    // Hitung jumlah setiap status
    const counts = { hadir: 0, izin: 0, sakit: 0, alpa: 0 };
    records.forEach((r) => {
      const status = r.status.toLowerCase();
      if (counts[status] !== undefined) counts[status]++;
    });

    const total = records.length;
    const persentase_hadir = total > 0 ? (counts.hadir / total) * 100 : 0;

    return {
      status: 'success',
      data: {
        user_id,
        hadir: counts.hadir,
        izin: counts.izin,
        sakit: counts.sakit,
        alpa: counts.alpa,
        total,
        persentase_hadir: parseFloat(persentase_hadir.toFixed(2)),
      },
    };
  }

  // analisis kehadiran per periode (kelas/jabatan)
  async getAttendanceAnalysis(body: { start_date: string; end_date: string; group_by: string }) {
    const { start_date, end_date, group_by } = body;

    if (!['kelas', 'jabatan'].includes(group_by)) {
      throw new BadRequestException('Parameter group_by harus "kelas" atau "jabatan"');
    }

    // Ambil semua user yang punya nilai group_by
    const users = await this.prisma.user.findMany({
      where: {
        NOT: { [group_by]: null },
      },
    });

    const grouped: Record<string, any> = {};

    // Kelompokkan user berdasarkan group_by (kelas/jabatan)
    for (const user of users) {
      const groupValue = user[group_by] || 'Tidak diketahui';

      if (!grouped[groupValue]) {
        grouped[groupValue] = {
          group: groupValue,
          total_users: 0,
          total_attendance: { hadir: 0, izin: 0, sakit: 0, alpa: 0 },
        };
      }

      grouped[groupValue].total_users++;

      // Ambil presensi user sesuai periode
      const attendances = await this.prisma.attendance.findMany({
        where: {
          user_id: user.id,
          date: {
            gte: start_date,
            lte: end_date,
          },
        },
      });

      // Hitung presensi berdasarkan status
      attendances.forEach((a) => {
        const status = a.status.toLowerCase();
        if (grouped[groupValue].total_attendance[status] !== undefined) {
          grouped[groupValue].total_attendance[status]++;
        }
      });
    }

    // Hitung persentase tiap group
    const grouped_analysis = Object.values(grouped).map((g: {
      group: string;
      total_users: number;
      total_attendance: { hadir: number; izin: number; sakit: number; alpa: number };
    }) => {
      const total = Object.values(g.total_attendance).reduce((a: number, b: number) => a + b, 0);
      const hadir_percentage = total > 0 ? (g.total_attendance.hadir / total) * 100 : 0;
      const izin_percentage = total > 0 ? (g.total_attendance.izin / total) * 100 : 0;
      const sakit_percentage = total > 0 ? (g.total_attendance.sakit / total) * 100 : 0;
      const alpa_percentage = total > 0 ? (g.total_attendance.alpa / total) * 100 : 0;

      return {
        group: g.group,
        total_users: g.total_users,
        attendance_rate: {
          hadir_percentage: parseFloat(hadir_percentage.toFixed(2)),
          izin_percentage: parseFloat(izin_percentage.toFixed(2)),
          sakit_percentage: parseFloat(sakit_percentage.toFixed(2)),
          alpa_percentage: parseFloat(alpa_percentage.toFixed(2)),
        },
        total_attendance: g.total_attendance,
      };
    });

    return {
      status: 'success',
      data: {
        analysis_period: {
          start_date,
          end_date,
        },
        grouped_analysis,
      },
    };
  }
}

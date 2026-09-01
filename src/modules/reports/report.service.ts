import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Report } from './entities/report.entity';
import { CreateReportDto } from './dto/create-report.dto';
import { ResponseHelper } from '../../comon/helpers/response.helper';
import { ReportExportFormat, TicketStatus } from '../../comon/enum';
import { Ticket } from '../tickets/entities/ticket.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class ReportService {
  constructor(
    @InjectRepository(Report)
    private readonly repo: Repository<Report>,
    @InjectRepository(Ticket)
    private readonly ticketRepo: Repository<Ticket>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  // ─── Analytics ─────────────────────────────────────────────────────────────

  async getAnalytics(periodDays = 30) {
    const now = new Date();
    const periodStart = new Date(now);
    periodStart.setDate(periodStart.getDate() - periodDays);
    periodStart.setHours(0, 0, 0, 0);

    // 1. Resolved tickets in period
    const resolvedTickets = await this.ticketRepo
      .createQueryBuilder('t')
      .where('t.created_at >= :start', { start: periodStart })
      .andWhere('t.status IN (:...statuses)', {
        statuses: [TicketStatus.RESOLVED, TicketStatus.CLOSED],
      })
      .getMany();

    // 2. Avg resolution time (hours)
    const resolutionHours = resolvedTickets
      .map((t) => {
        const end = t.resolvedAt || t.closedAt || t.updatedAt;
        if (!end || !t.createdAt) return null;
        return (end.getTime() - t.createdAt.getTime()) / 3_600_000;
      })
      .filter((h): h is number => h !== null && h >= 0);

    const avgResolutionHours =
      resolutionHours.length > 0
        ? parseFloat(
            (resolutionHours.reduce((s, h) => s + h, 0) / resolutionHours.length).toFixed(1),
          )
        : null;

    // 3. All tickets in period (for SLA + volume)
    const allPeriodTickets = await this.ticketRepo
      .createQueryBuilder('t')
      .where('t.created_at >= :start', { start: periodStart })
      .getMany();

    //SLA compliance & CSAT Rating
    const getSlaDueAt = (t: Ticket): Date | null => {
      if (t.slaDueAt) return new Date(t.slaDueAt);
      if (!t.createdAt) return null;
      const hoursMap: Record<string, number> = {
        CRITICAL: 2,
        HIGH: 4,
        MEDIUM: 24,
        LOW: 48,
      };
      const hours = hoursMap[(t.priority || 'MEDIUM').toUpperCase()] || 24;
      return new Date(t.createdAt.getTime() + hours * 3_600_000);
    };

    const slaTickets = allPeriodTickets
      .map((t) => ({ ticket: t, dueAt: getSlaDueAt(t) }))
      .filter((item): item is { ticket: Ticket; dueAt: Date } => item.dueAt !== null);

    const slaMet = slaTickets.filter(({ ticket, dueAt }) => {
      const resolved = ticket.resolvedAt || ticket.closedAt;
      return resolved && resolved <= dueAt;
    }).length;

    const slaCompliance =
      slaTickets.length > 0 ? Math.round((slaMet / slaTickets.length) * 100) : 100;

    const ratedTickets = allPeriodTickets.filter(
      (t) => t.rating !== null && t.rating !== undefined && t.rating > 0,
    );
    const avgRating =
      ratedTickets.length > 0
        ? parseFloat((ratedTickets.reduce((s, t) => s + t.rating, 0) / ratedTickets.length).toFixed(1))
        : null;

    //Volume trends — compressed into 4 weekly buckets
    const volumeMap = new Map<string, { newTickets: number; resolved: number }>();
    for (let d = 0; d < periodDays; d++) {
      const day = new Date(periodStart);
      day.setDate(day.getDate() + d);
      volumeMap.set(day.toISOString().slice(0, 10), { newTickets: 0, resolved: 0 });
    }
    for (const t of allPeriodTickets) {
      const key = (t.createdAt as Date)?.toISOString().slice(0, 10);
      if (key && volumeMap.has(key)) volumeMap.get(key)!.newTickets++;
    }
    for (const t of resolvedTickets) {
      const end = t.resolvedAt || t.closedAt;
      const key = end?.toISOString().slice(0, 10);
      if (key && volumeMap.has(key)) volumeMap.get(key)!.resolved++;
    }
    const allDays = Array.from(volumeMap.entries()).sort(([a], [b]) => a.localeCompare(b));
    const weekSize = Math.ceil(allDays.length / 4);
    const volumeWeeks = Array.from({ length: 4 }, (_, wi) => {
      const slice = allDays.slice(wi * weekSize, (wi + 1) * weekSize);
      return {
        week: `W${wi + 1}`,
        newTickets: slice.reduce((s, [, v]) => s + v.newTickets, 0),
        resolved: slice.reduce((s, [, v]) => s + v.resolved, 0),
      };
    });

    // Category breakdown
    const ticketsWithCategory = await this.ticketRepo
      .createQueryBuilder('t')
      .leftJoinAndSelect('t.category', 'cat')
      .where('t.created_at >= :start', { start: periodStart })
      .getMany();

    const catMap = new Map<string, number>();
    for (const t of ticketsWithCategory) {
      const label = t.category?.name || 'Uncategorized';
      catMap.set(label, (catMap.get(label) ?? 0) + 1);
    }
    const totalCatTickets = ticketsWithCategory.length;
    const CATEGORY_COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];
    const categories = Array.from(catMap.entries())
      .sort(([, a], [, b]) => b - a)
      .map(([label, count], i) => ({
        label,
        percent: totalCatTickets > 0 ? Math.round((count / totalCatTickets) * 100) : 0,
        color: CATEGORY_COLORS[i % CATEGORY_COLORS.length],
      }));

    // Top contributors (agents)
    const agents = await this.userRepo
      .createQueryBuilder('u')
      .leftJoinAndSelect('u.role', 'role')
      .where('role.name IS NOT NULL')
      .andWhere('LOWER(role.name) NOT LIKE :cust', { cust: '%customer%' })
      .andWhere('LOWER(role.name) != :usr', { usr: 'user' })
      .andWhere('LOWER(u.fullName) NOT LIKE :custName', { custName: '%customer%' })
      .getMany();

    const agentTickets = await this.ticketRepo
      .createQueryBuilder('t')
      .where('t.created_at >= :start', { start: periodStart })
      .andWhere('t.assigned_agent_id IS NOT NULL')
      .getMany();

    const contributors = agents
      .map((agent, i) => {
        const assigned = agentTickets.filter((t) => t.assignedAgentId === agent.id);
        const resolved = assigned.filter(
          (t) => t.status === TicketStatus.RESOLVED || t.status === TicketStatus.CLOSED,
        ).length;
        const agentSlaTickets = assigned
          .map((t) => ({ ticket: t, dueAt: getSlaDueAt(t) }))
          .filter((x): x is { ticket: Ticket; dueAt: Date } => x.dueAt !== null);

        const agentSlaMet = agentSlaTickets.filter(({ ticket, dueAt }) => {
          const end = ticket.resolvedAt || ticket.closedAt;
          return end && end <= dueAt;
        }).length;

        const slaMetPercent =
          agentSlaTickets.length > 0
            ? Math.round((agentSlaMet / agentSlaTickets.length) * 100)
            : 100;

        const agentRated = assigned.filter((t) => t.rating !== null && t.rating !== undefined && t.rating > 0);
        const agentAvgRating =
          agentRated.length > 0
            ? parseFloat((agentRated.reduce((s, t) => s + t.rating, 0) / agentRated.length).toFixed(1))
            : null;

        const initials = (agent.fullName ?? '??')
          .split(' ')
          .map((w) => w[0])
          .join('')
          .slice(0, 2)
          .toUpperCase();

        return {
          id: agent.id,
          name: agent.fullName,
          initials,
          avatarColor: [
            'bg-primary-container text-on-primary-container',
            'bg-secondary-container text-on-secondary-container',
            'bg-tertiary-container text-on-tertiary-container',
          ][i % 3],
          role: (agent.role as any)?.name ?? 'Agent',
          resolved,
          rating: agentAvgRating ? `${agentAvgRating}` : null,
          slaMet: assigned.length > 0 ? `${slaMetPercent}%` : '—',
          slaColor:
            assigned.length > 0
              ? 'bg-green-100 text-green-700'
              : 'bg-surface-container text-secondary',
        };
      })
      .sort((a, b) => b.resolved - a.resolved);

    // 8. Performance bars
    const responseRate =
      allPeriodTickets.length > 0
        ? Math.round(
            (allPeriodTickets.filter((t) => t.firstResponseAt).length /
              allPeriodTickets.length) *
              100,
          )
        : 0;

    const teamAvgResolved =
      contributors.length > 0
        ? contributors.reduce((s, c) => s + c.resolved, 0) / contributors.length
        : 0;

    const csatPercent = avgRating ? Math.round((avgRating / 5) * 100) : 0;

    const performance = [
      {
        metric: 'Resolution',
        teamAvgHeight: Math.min(100, teamAvgResolved > 0 ? 70 : 0),
        myHeight: Math.min(100, teamAvgResolved > 0 ? 60 : 0),
      },
      {
        metric: 'Response',
        teamAvgHeight: responseRate,
        myHeight: responseRate,
      },
      { metric: 'CSAT', teamAvgHeight: csatPercent, myHeight: csatPercent },
      {
        metric: 'SLA',
        teamAvgHeight: slaCompliance ?? 0,
        myHeight: slaCompliance ?? 0,
      },
    ];

    return ResponseHelper.success('Analytics retrieved', {
      resolvedCount: resolvedTickets.length,
      avgResolutionHours,
      slaCompliance,
      avgRating,
      ratedCount: ratedTickets.length,
      slaTicketCount: slaTickets.length,
      resolutionSampleCount: resolutionHours.length,
      totalTickets: allPeriodTickets.length,
      volumeWeeks,
      categories,
      contributors,
      performance,
    });
  }

  // ─── CRUD ──────────────────────────────────────────────────────────────────

  async create(dto: CreateReportDto) {
    const { generatedById, ...rest } = dto;
    const entity = this.repo.create({ ...rest, generatedById });
    const saved = await this.repo.save(entity);
    return ResponseHelper.success('Report generated successfully', saved);
  }

  async findAll() {
    const reports = await this.repo.find({ order: { createdAt: 'DESC' } });
    return ResponseHelper.success('Reports retrieved successfully', reports);
  }

  async findOne(id: string) {
    const entity = await this.repo.findOne({ where: { id } as any });
    if (!entity) throw new NotFoundException(`Report with id ${id} not found`);
    return ResponseHelper.success('Report retrieved successfully', entity);
  }

  async download(id: string) {
    const report = await this.repo.findOne({ where: { id } as any });
    if (!report) throw new NotFoundException(`Report with id ${id} not found`);

    let fileContent = '';
    let mimeType = 'text/plain';

    if (report.exportFormat === ReportExportFormat.CSV) {
      fileContent = 'col1,col2\nval1,val2';
      mimeType = 'text/csv';
    } else if (report.exportFormat === ReportExportFormat.PDF) {
      fileContent = '%PDF-1.4\n...mock pdf...';
      mimeType = 'application/pdf';
    }

    return {
      buffer: Buffer.from(fileContent, 'utf-8'),
      mimeType,
      fileName: `report_${report.id}.${report.exportFormat.toLowerCase()}`,
    };
  }
}

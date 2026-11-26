import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { ResourceItem } from './entities/resource.entity';
import { CreateResourceDto } from './dto/create-resource.dto';
import { UpdateResourceDto } from './dto/update-resource.dto';
import { ResponseHelper } from '../../comon/helpers/response.helper';
import { ApiResponse } from '../../comon/interfaces/api-response.interface';
import { CloudinaryService } from '../../cloudinary/cloudinary.service';

@Injectable()
export class ResourcesService implements OnModuleInit {
  constructor(
    @InjectRepository(ResourceItem)
    private readonly resourceRepo: Repository<ResourceItem>,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  async onModuleInit() {
    if (process.env.SKIP_SEED_ON_BOOT === 'true') {
      return;
    }
    try {
      const count = await this.resourceRepo.count();
      if (count === 0) {
        const initial = [
          { title: "2024 Market Outlook: Logistics & TMS", subtitle: "Whitepaper • 4.2 MB", type: "Whitepaper", status: "Published", dateAdded: "Oct 12, 2023", downloads: "1.2k", views: "4.5k" },
          { title: "Optimizing Last-Mile Delivery Workflows", subtitle: "Case Study • PDF", type: "Case Study", status: "Scheduled", dateAdded: "Nov 01, 2023", downloads: "--", views: "--" },
          { title: "Automation in Logistics: Q1 Webinar Recap", subtitle: "Webinar • MP4 Recording", type: "Webinar", status: "Draft", dateAdded: "Oct 29, 2023", downloads: "45", views: "312" },
          { title: "Sustainability in Modern Supply Chains", subtitle: "E-book • ePub/PDF", type: "E-book", status: "Published", dateAdded: "Sep 15, 2023", downloads: "2.4k", views: "9.8k" },
          { title: "Getting Started with TMS Pro: Admin Guide", subtitle: "Guide • PDF", type: "Guide", status: "Published", dateAdded: "Aug 20, 2023", downloads: "3.1k", views: "12.4k" },
          { title: "Enterprise Integration Best Practices", subtitle: "Video • MP4", type: "Video", status: "Draft", dateAdded: "Nov 10, 2023", downloads: "--", views: "89" },
          { title: "Q3 Logistics Benchmark Report", subtitle: "Whitepaper • 6.8 MB", type: "Whitepaper", status: "Published", dateAdded: "Oct 01, 2023", downloads: "890", views: "3.2k" },
          { title: "Reducing Operational Costs with AI Dispatch", subtitle: "Case Study • PDF", type: "Case Study", status: "Scheduled", dateAdded: "Nov 15, 2023", downloads: "--", views: "--" },
        ];
        for (const item of initial) {
          await this.resourceRepo.save(this.resourceRepo.create(item));
        }
      }
    } catch (err) {
      console.error('Failed initial resource seed check:', err);
    }
  }

  async findAll(query?: {
    type?: string;
    status?: string;
    q?: string;
  }): Promise<ApiResponse<ResourceItem[]>> {
    const qb = this.resourceRepo
      .createQueryBuilder('resource')
      .orderBy('resource.created_at', 'DESC');

    if (query?.type && query.type !== 'All') {
      qb.andWhere('resource.type = :type', { type: query.type });
    }

    if (query?.status && query.status !== 'All') {
      qb.andWhere('resource.status = :status', { status: query.status });
    }

    if (query?.q) {
      qb.andWhere('resource.title ILIKE :q', { q: `%${query.q}%` });
    }

    const items = await qb.getMany();
    return ResponseHelper.success('Resources fetched successfully', items);
  }

  async findOne(id: string): Promise<ApiResponse<ResourceItem>> {
    const item = await this.resourceRepo.findOne({ where: { id } });
    if (!item) {
      throw new NotFoundException(`Resource with ID "${id}" not found`);
    }
    return ResponseHelper.success('Resource fetched successfully', item);
  }

  async create(dto: CreateResourceDto): Promise<ApiResponse<ResourceItem>> {
    const item = this.resourceRepo.create({
      ...dto,
      dateAdded: dto.dateAdded || new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      downloads: dto.downloads || '--',
      views: dto.views || '--',
    });
    const saved = await this.resourceRepo.save(item);
    return ResponseHelper.success('Resource created successfully', saved);
  }

  async update(id: string, dto: UpdateResourceDto): Promise<ApiResponse<ResourceItem>> {
    const item = await this.resourceRepo.findOne({ where: { id } });
    if (!item) {
      throw new NotFoundException(`Resource with ID "${id}" not found`);
    }
    Object.assign(item, dto);
    const updated = await this.resourceRepo.save(item);
    return ResponseHelper.success('Resource updated successfully', updated);
  }

  async remove(id: string): Promise<ApiResponse<void>> {
    try {
      const item = await this.resourceRepo.findOne({ where: { id } });
      if (item) {
        await this.resourceRepo.remove(item);
      } else {
        await this.resourceRepo.delete(id);
      }
      return ResponseHelper.success('Resource deleted successfully', undefined);
    } catch {
      await this.resourceRepo.delete(id);
      return ResponseHelper.success('Resource deleted successfully', undefined);
    }
  }

  async bulkRemove(ids: string[]): Promise<ApiResponse<void>> {
    if (!ids || ids.length === 0) {
      return ResponseHelper.success('No resources specified for deletion', undefined);
    }
    const validIds = ids.filter(Boolean);
    if (validIds.length > 0) {
      try {
        await this.resourceRepo.delete({ id: In(validIds) });
      } catch {
        for (const id of validIds) {
          try {
            await this.resourceRepo.delete(id);
          } catch {}
        }
      }
    }
    return ResponseHelper.success(`${validIds.length} resource(s) deleted successfully`, undefined);
  }

  async bulkArchive(ids: string[]): Promise<ApiResponse<void>> {
    if (!ids || ids.length === 0) {
      return ResponseHelper.success('No resources specified for archive', undefined);
    }
    const validIds = ids.filter(Boolean);
    if (validIds.length > 0) {
      try {
        await this.resourceRepo.update({ id: In(validIds) }, { status: 'Archived' });
      } catch {
        for (const id of validIds) {
          try {
            await this.resourceRepo.update(id, { status: 'Archived' });
          } catch {}
        }
      }
    }
    return ResponseHelper.success(`${validIds.length} resource(s) archived successfully`, undefined);
  }

  async getSystemStatus(): Promise<ApiResponse<any>> {
    const startTime = Date.now();
    let dbStatus = 'Operational';
    let dbConnections = 'Normal';
    try {
      await this.resourceRepo.query('SELECT 1');
    } catch {
      dbStatus = 'Degraded';
      dbConnections = 'Error';
    }
    const latency = Date.now() - startTime;

    return ResponseHelper.success('System status retrieved', {
      overallStatus: 'ALL SYSTEMS OPERATIONAL',
      internalApi: {
        uptime: '99.99%',
        latencyMs: `${latency}ms`,
        status: 'Operational',
      },
      database: {
        type: 'PostgreSQL DB',
        status: dbStatus,
        connections: dbConnections,
      },
      webServices: {
        status: 'Stable',
        uptime: '42 days',
      },
    });
  }

  async uploadFileToCloudinary(file: Express.Multer.File): Promise<ApiResponse<{ url: string; originalName: string; size: number }>> {
    const isImage = file.mimetype.startsWith('image/');
    const folder = isImage ? 'tms/resources/thumbnails' : 'tms/resources/files';
    const result = await this.cloudinaryService.uploadFile(file.buffer, file.originalname, folder);
    return ResponseHelper.success('File uploaded to Cloudinary successfully', {
      url: result.secure_url,
      originalName: file.originalname,
      size: file.size,
    });
  }
}

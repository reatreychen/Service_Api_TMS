"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const report_entity_1 = require("./entities/report.entity");
const response_helper_1 = require("../../comon/helpers/response.helper");
const enum_1 = require("../../comon/enum");
let ReportService = class ReportService {
    constructor(repo) {
        this.repo = repo;
    }
    async create(dto) {
        const { generatedById, ...rest } = dto;
        const entity = this.repo.create({
            ...rest,
            generatedById: generatedById,
        });
        const saved = await this.repo.save(entity);
        return response_helper_1.ResponseHelper.success('Report generated successfully', saved);
    }
    async findAll() {
        const reports = await this.repo.find({ order: { createdAt: 'DESC' } });
        return response_helper_1.ResponseHelper.success('Reports retrieved successfully', reports);
    }
    async findOne(id) {
        const entity = await this.repo.findOne({ where: { id } });
        if (!entity) {
            throw new common_1.NotFoundException(`Report with id ${id} not found`);
        }
        return response_helper_1.ResponseHelper.success('Report retrieved successfully', entity);
    }
    async download(id) {
        const report = await this.repo.findOne({ where: { id } });
        if (!report) {
            throw new common_1.NotFoundException(`Report with id ${id} not found`);
        }
        let fileContent = '';
        let mimeType = 'text/plain';
        if (report.exportFormat === enum_1.ReportExportFormat.CSV) {
            fileContent = 'col1,col2\nval1,val2';
            mimeType = 'text/csv';
        }
        else if (report.exportFormat === enum_1.ReportExportFormat.PDF) {
            fileContent = '%PDF-1.4\n...mock pdf...';
            mimeType = 'application/pdf';
        }
        const buffer = Buffer.from(fileContent, 'utf-8');
        return {
            buffer,
            mimeType,
            fileName: `report_${report.id}.${report.exportFormat.toLowerCase()}`
        };
    }
};
exports.ReportService = ReportService;
exports.ReportService = ReportService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(report_entity_1.Report)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], ReportService);
//# sourceMappingURL=report.service.js.map
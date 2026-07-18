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
var TicketAttachmentService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketAttachmentService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const ticket_attachment_entity_1 = require("./entities/ticket-attachment.entity");
const cloudinary_service_1 = require("../../cloudinary/cloudinary.service");
const response_helper_1 = require("../../comon/helpers/response.helper");
let TicketAttachmentService = TicketAttachmentService_1 = class TicketAttachmentService {
    constructor(repo, cloudinaryService) {
        this.repo = repo;
        this.cloudinaryService = cloudinaryService;
        this.logger = new common_1.Logger(TicketAttachmentService_1.name);
    }
    async upload(file, ticketId, uploadedById) {
        let cloudResult;
        try {
            cloudResult = await this.cloudinaryService.uploadFile(file.buffer, file.originalname, 'tms/attachments');
        }
        catch (error) {
            this.logger.error(`Cloudinary upload failed: ${error.message}`);
            throw new common_1.BadRequestException('File upload to Cloudinary failed');
        }
        const dto = {
            ticketId,
            uploadedById,
            fileName: file.originalname,
            fileType: file.mimetype,
            fileSize: file.size,
            fileUrl: cloudResult.secure_url,
            cloudinaryPublicId: cloudResult.public_id,
        };
        try {
            const entity = this.repo.create(dto);
            const saved = await this.repo.save(entity);
            return response_helper_1.ResponseHelper.success('File uploaded successfully', saved);
        }
        catch (error) {
            await this.cloudinaryService
                .deleteFile(cloudResult.public_id)
                .catch(() => { });
            this.logger.error(`Failed to save attachment record: ${error.message}`);
            throw new common_1.BadRequestException('Could not save attachment record');
        }
    }
    async findByTicket(ticketId) {
        const attachments = await this.repo.find({
            where: { ticketId },
            relations: ['uploadedBy'],
            order: { createdAt: 'ASC' },
        });
        return response_helper_1.ResponseHelper.success('Attachments fetched successfully', attachments);
    }
    async findAll() {
        const [data, total] = await this.repo.findAndCount({
            relations: ['uploadedBy'],
            order: { createdAt: 'DESC' },
        });
        return response_helper_1.ResponseHelper.success('Attachments fetched successfully', { data, meta: { total } });
    }
    async findOne(id) {
        const entity = await this.repo.findOne({
            where: { id },
            relations: ['uploadedBy', 'ticket'],
        });
        if (!entity) {
            throw new common_1.NotFoundException(`Attachment ${id} not found`);
        }
        return response_helper_1.ResponseHelper.success('Attachment fetched successfully', entity);
    }
    async remove(id) {
        const entityRes = await this.findOne(id);
        const entity = entityRes.data;
        if (entity.cloudinaryPublicId) {
            await this.cloudinaryService
                .deleteFile(entity.cloudinaryPublicId)
                .catch((err) => this.logger.warn(`Cloudinary delete failed for ${entity.cloudinaryPublicId}: ${err.message}`));
        }
        await this.repo.delete(id);
    }
};
exports.TicketAttachmentService = TicketAttachmentService;
exports.TicketAttachmentService = TicketAttachmentService = TicketAttachmentService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(ticket_attachment_entity_1.TicketAttachment)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        cloudinary_service_1.CloudinaryService])
], TicketAttachmentService);
//# sourceMappingURL=ticket-attachment.service.js.map
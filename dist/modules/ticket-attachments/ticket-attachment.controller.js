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
exports.TicketAttachmentController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const swagger_1 = require("@nestjs/swagger");
const multer_1 = require("multer");
const ticket_attachment_service_1 = require("./ticket-attachment.service");
const ticket_attachment_entity_1 = require("./entities/ticket-attachment.entity");
let TicketAttachmentController = class TicketAttachmentController {
    constructor(service) {
        this.service = service;
    }
    upload(file, ticketId, uploadedById) {
        if (!file) {
            throw new common_1.BadRequestException('No file provided');
        }
        return this.service.upload(file, ticketId, uploadedById);
    }
    findAll() {
        return this.service.findAll();
    }
    findByTicket(ticketId) {
        return this.service.findByTicket(ticketId);
    }
    findOne(id) {
        return this.service.findOne(id);
    }
    remove(id) {
        return this.service.remove(id);
    }
};
exports.TicketAttachmentController = TicketAttachmentController;
__decorate([
    (0, common_1.Post)('upload'),
    (0, swagger_1.ApiOperation)({ summary: 'Upload a file attachment for a ticket (stored on Cloudinary)' }),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiBody)({
        schema: {
            type: 'object',
            required: ['file'],
            properties: {
                file: { type: 'string', format: 'binary' },
            },
        },
    }),
    (0, swagger_1.ApiCreatedResponse)({ type: ticket_attachment_entity_1.TicketAttachment }),
    (0, swagger_1.ApiQuery)({ name: 'ticketId', required: true, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'uploadedById', required: true, type: String }),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', {
        storage: (0, multer_1.memoryStorage)(),
        limits: { fileSize: 10 * 1024 * 1024 },
    })),
    __param(0, (0, common_1.UploadedFile)()),
    __param(1, (0, common_1.Query)('ticketId', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Query)('uploadedById', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], TicketAttachmentController.prototype, "upload", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List all attachments across all tickets' }),
    (0, swagger_1.ApiOkResponse)({ type: [ticket_attachment_entity_1.TicketAttachment] }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TicketAttachmentController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('ticket/:ticketId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all attachments for a specific ticket' }),
    (0, swagger_1.ApiOkResponse)({ type: [ticket_attachment_entity_1.TicketAttachment] }),
    __param(0, (0, common_1.Param)('ticketId', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TicketAttachmentController.prototype, "findByTicket", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get a single attachment by ID' }),
    (0, swagger_1.ApiOkResponse)({ type: ticket_attachment_entity_1.TicketAttachment }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TicketAttachmentController.prototype, "findOne", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete an attachment — removes file from Cloudinary and DB record' }),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], TicketAttachmentController.prototype, "remove", null);
exports.TicketAttachmentController = TicketAttachmentController = __decorate([
    (0, swagger_1.ApiTags)('Ticket-attachments'),
    (0, common_1.Controller)('ticket-attachments'),
    __metadata("design:paramtypes", [ticket_attachment_service_1.TicketAttachmentService])
], TicketAttachmentController);
//# sourceMappingURL=ticket-attachment.controller.js.map
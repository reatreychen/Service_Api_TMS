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
exports.UserService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("./entities/user.entity");
const bcrypt = require("bcrypt");
const response_helper_1 = require("../../comon/helpers/response.helper");
const MAX_FAILED_ATTEMPTS = 5;
let UserService = class UserService {
    constructor(userRepo) {
        this.userRepo = userRepo;
    }
    sanitize(user) {
        const { passwordHash, ...safe } = user;
        return safe;
    }
    async create(dto) {
        const existing = await this.userRepo.findOne({
            where: { email: dto.email }
        });
        if (existing) {
            throw new common_1.ConflictException(`User with email ${dto.email} already exists`);
        }
        const { password, ...rest } = dto;
        const passwordHash = await bcrypt.hash(password, 10);
        const user = this.userRepo.create({ ...rest, passwordHash });
        const saved = await this.userRepo.save(user);
        return response_helper_1.ResponseHelper.success('User created successfully', this.sanitize(saved));
    }
    async findAll() {
        const users = await this.userRepo.find();
        const safeUsers = users.map((u) => this.sanitize(u));
        return response_helper_1.ResponseHelper.success('Users retrieved successfully', safeUsers);
    }
    async findOne(id) {
        const user = await this.userRepo.findOne({ where: { id } });
        if (!user) {
            throw new common_1.NotFoundException(`User with id ${id} not found`);
        }
        return response_helper_1.ResponseHelper.success('User fetched successfully', this.sanitize(user));
    }
    async findByEmail(email) {
        return this.userRepo.findOne({ where: { email } });
    }
    async update(id, dto) {
        const user = await this.userRepo.findOne({ where: { id } });
        if (!user) {
            throw new common_1.NotFoundException(`User with id ${id} not found`);
        }
        Object.assign(user, dto);
        const saved = await this.userRepo.save(user);
        return response_helper_1.ResponseHelper.success('User updated successfully', this.sanitize(saved));
    }
    async remove(id) {
        const user = await this.userRepo.findOne({ where: { id } });
        if (!user) {
            throw new common_1.NotFoundException(`User with id ${id} not found`);
        }
        await this.userRepo.remove(user);
        return response_helper_1.ResponseHelper.success('User deleted successfully', null);
    }
    async changePassword(id, dto) {
        const user = await this.userRepo.findOne({ where: { id } });
        if (!user) {
            throw new common_1.NotFoundException(`User with id ${id} not found`);
        }
        const matches = await bcrypt.compare(dto.currentPassword, user.passwordHash || '');
        if (!matches) {
            throw new common_1.UnauthorizedException('Current password is incorrect');
        }
        user.passwordHash = await bcrypt.hash(dto.newPassword, 10);
        await this.userRepo.save(user);
        return response_helper_1.ResponseHelper.success('Password changed successfully', null);
    }
    async validateCredentials(email, password) {
        const user = await this.findByEmail(email);
        if (!user)
            return null;
        if (user.accountLocked) {
            throw new common_1.UnauthorizedException('Account is locked. Contact an administrator.');
        }
        const matches = await bcrypt.compare(password, user.passwordHash || '');
        if (!matches) {
            await this.registerFailedLogin(user);
            return null;
        }
        if (user.failedLoginAttempts > 0) {
            user.failedLoginAttempts = 0;
            await this.userRepo.save(user);
        }
        return user;
    }
    async registerFailedLogin(user) {
        user.failedLoginAttempts += 1;
        if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
            user.accountLocked = true;
        }
        await this.userRepo.save(user);
    }
};
exports.UserService = UserService;
exports.UserService = UserService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], UserService);
//# sourceMappingURL=user.service.js.map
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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const jwt_1 = require("@nestjs/jwt");
const bcrypt = require("bcrypt");
const user_entity_1 = require("../users/entities/user.entity");
const response_helper_1 = require("../../comon/helpers/response.helper");
const MAX_FAILED_ATTEMPTS = 5;
let AuthService = class AuthService {
    constructor(userRepo, jwtService) {
        this.userRepo = userRepo;
        this.jwtService = jwtService;
    }
    sanitize(user) {
        const { passwordHash, ...safe } = user;
        return safe;
    }
    async generateTokens(user) {
        const payload = { sub: user.id, email: user.email, roleId: user.roleId };
        const accessToken = await this.jwtService.signAsync(payload, {
            secret: process.env.SECRET_KEY_ACCESS_TOKEN,
            expiresIn: (process.env.ACCESS_TOKEN_EXPIRES_IN ?? '15m'),
        });
        const refreshToken = await this.jwtService.signAsync(payload, {
            secret: process.env.SECRET_KEY_REFRESH_TOKEN,
            expiresIn: (process.env.REFRESH_TOKEN_EXPIRES_IN ?? '7d'),
        });
        return { accessToken, refreshToken };
    }
    async register(dto) {
        const existing = await this.userRepo.findOne({ where: { email: dto.email } });
        if (existing) {
            throw new common_1.ConflictException('Email already in use');
        }
        const { password, ...rest } = dto;
        const passwordHash = await bcrypt.hash(password, 10);
        const user = this.userRepo.create({ ...rest, passwordHash });
        const saved = await this.userRepo.save(user);
        const fullUser = (await this.userRepo.findOne({
            where: { id: saved.id },
            relations: ['role', 'department'],
        })) || saved;
        const tokens = await this.generateTokens(fullUser);
        return response_helper_1.ResponseHelper.success('Registration successful', {
            user: this.sanitize(fullUser),
            ...tokens,
        });
    }
    async login(dto) {
        const user = await this.userRepo.findOne({
            where: { email: dto.email },
            relations: ['role', 'department'],
        });
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        if (user.accountLocked) {
            throw new common_1.UnauthorizedException('Account is locked. Contact an administrator.');
        }
        if (!user.passwordHash) {
            throw new common_1.UnauthorizedException('This account uses Google sign-in. Please log in with Google.');
        }
        const matches = await bcrypt.compare(dto.password, user.passwordHash);
        if (!matches) {
            user.failedLoginAttempts += 1;
            if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
                user.accountLocked = true;
            }
            await this.userRepo.save(user);
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        if (user.failedLoginAttempts > 0) {
            user.failedLoginAttempts = 0;
            await this.userRepo.save(user);
        }
        const tokens = await this.generateTokens(user);
        return response_helper_1.ResponseHelper.success('Login successful', {
            user: this.sanitize(user),
            ...tokens,
        });
    }
    async validateGoogleUser(profile) {
        let user = await this.userRepo.findOne({ where: { email: profile.email } });
        if (!user) {
            user = this.userRepo.create({
                email: profile.email,
                fullName: profile.fullName,
                profileImage: profile.profileImage,
                googleId: profile.googleId,
                passwordHash: null,
                isActive: true,
            });
            user = await this.userRepo.save(user);
        }
        else if (!user.googleId) {
            user.googleId = profile.googleId;
            user = await this.userRepo.save(user);
        }
        if (user.accountLocked) {
            throw new common_1.UnauthorizedException('Account is locked. Contact an administrator.');
        }
        const tokens = await this.generateTokens(user);
        return response_helper_1.ResponseHelper.success('Google login successful', {
            user: this.sanitize(user),
            ...tokens,
        });
    }
    async refreshTokens(userId) {
        const user = await this.userRepo.findOne({ where: { id: userId } });
        if (!user) {
            throw new common_1.UnauthorizedException('User not found');
        }
        const tokens = await this.generateTokens(user);
        return response_helper_1.ResponseHelper.success('Token refreshed successfully', tokens);
    }
    async getProfile(userId) {
        const user = await this.userRepo.findOne({
            where: { id: userId },
            relations: ['department', 'role'],
        });
        if (!user) {
            throw new common_1.UnauthorizedException('User not found');
        }
        return response_helper_1.ResponseHelper.success('Profile fetched successfully', this.sanitize(user));
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map
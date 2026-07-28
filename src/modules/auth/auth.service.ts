import {
    Injectable,
    UnauthorizedException,
    ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from '../users/entities/user.entity';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import {ApiResponse} from "../../comon/interfaces/api-response.interface";
import {ResponseHelper} from "../../comon/helpers/response.helper";

const MAX_FAILED_ATTEMPTS = 5;

interface GoogleProfile {
    googleId: string;
    email: string;
    fullName: string;
    profileImage?: string;
}

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private readonly userRepo: Repository<User>,
        private readonly jwtService: JwtService,
    ) {}

    private sanitize(user: User) {
        const { passwordHash, ...safe } = user;
        return safe;
    }

    private async generateTokens(user: User) {
        const payload = { sub: user.id, email: user.email, roleId: user.roleId };

        const accessToken = await this.jwtService.signAsync(payload, {
            secret: process.env.SECRET_KEY_ACCESS_TOKEN as string,
            expiresIn: (process.env.ACCESS_TOKEN_EXPIRES_IN ?? '15m') as any,
        });

        const refreshToken = await this.jwtService.signAsync(payload, {
            secret: process.env.SECRET_KEY_REFRESH_TOKEN as string,
            expiresIn: (process.env.REFRESH_TOKEN_EXPIRES_IN ?? '7d') as any,
        });

        return { accessToken, refreshToken };
    }

    async register(dto: CreateUserDto): Promise<ApiResponse<any>> {
        const existing = await this.userRepo.findOne({ where: { email: dto.email } });
        if (existing) {
            throw new ConflictException('Email already in use');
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

        return ResponseHelper.success('Registration successful', {
            user: this.sanitize(fullUser),
            ...tokens,
        });
    }

    async login(dto: LoginDto): Promise<ApiResponse<any>> {
        const user = await this.userRepo.findOne({
            where: { email: dto.email },
            relations: ['role', 'department'],
        });
        if (!user) {
            throw new UnauthorizedException('Invalid email or password');
        }

        if (user.accountLocked) {
            throw new UnauthorizedException('Account is locked. Contact an administrator.');
        }

        if (!user.passwordHash) {
            throw new UnauthorizedException(
                'This account uses Google sign-in. Please log in with Google.',
            );
        }

        const matches = await bcrypt.compare(dto.password, user.passwordHash);
        if (!matches) {
            user.failedLoginAttempts += 1;
            if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
                user.accountLocked = true;
            }
            await this.userRepo.save(user);
            throw new UnauthorizedException('Invalid email or password');
        }

        if (user.failedLoginAttempts > 0) {
            user.failedLoginAttempts = 0;
            await this.userRepo.save(user);
        }

        const tokens = await this.generateTokens(user);

        return ResponseHelper.success('Login successful', {
            user: this.sanitize(user),
            ...tokens,
        });
    }

    async validateGoogleUser(profile: GoogleProfile): Promise<ApiResponse<any>> {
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
        } else if (!user.googleId) {
            // Existing email/password account signing in with Google for the first time
            user.googleId = profile.googleId;
            user = await this.userRepo.save(user);
        }

        if (user.accountLocked) {
            throw new UnauthorizedException('Account is locked. Contact an administrator.');
        }

        const tokens = await this.generateTokens(user);

        return ResponseHelper.success('Google login successful', {
            user: this.sanitize(user),
            ...tokens,
        });
    }

    async refreshTokens(userId: string): Promise<ApiResponse<any>> {
        const user = await this.userRepo.findOne({ where: { id: userId } });
        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        const tokens = await this.generateTokens(user);

        return ResponseHelper.success('Token refreshed successfully', tokens);
    }

    async getProfile(userId: string): Promise<ApiResponse<any>> {
        const user = await this.userRepo.findOne({
            where: { id: userId },
            relations: ['department', 'role'],
        });
        if (!user) {
            throw new UnauthorizedException('User not found');
        }
        return ResponseHelper.success('Profile fetched successfully', this.sanitize(user));
    }
}
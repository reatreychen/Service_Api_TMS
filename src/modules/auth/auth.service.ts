import {
    Injectable,
    UnauthorizedException,
    ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { User } from '../users/entities/user.entity';
import { Role } from '../roles/entities/role.entity';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import {ApiResponse} from "../../comon/interfaces/api-response.interface";
import {ResponseHelper} from "../../comon/helpers/response.helper";
import {TelegramService} from "../telegram/telegram.service";

const MAX_FAILED_ATTEMPTS = 3;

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
        @InjectRepository(Role)
        private readonly roleRepo: Repository<Role>,
        private readonly jwtService: JwtService,
        private readonly telegramService: TelegramService,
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

    private async getDefaultRoleId(): Promise<string | undefined> {
        const defaultRole = await this.roleRepo.findOne({ where: { name: 'User' } });
        return defaultRole?.id;
    }

    async register(dto: CreateUserDto): Promise<ApiResponse<any>> {
        const existing = await this.userRepo.findOne({ where: { email: dto.email } });
        if (existing) {
            throw new ConflictException('Email already in use');
        }

        const { password, ...rest } = dto;
        const passwordHash = await bcrypt.hash(password, 10);

        // Auto-assign the default 'User' role if no roleId provided
        const roleId = dto.roleId ?? (await this.getDefaultRoleId());

        const user = this.userRepo.create({ ...rest, passwordHash, roleId });
        const saved = await this.userRepo.save(user);

        const fullUser = (await this.userRepo.findOne({
            where: { id: saved.id },
            relations: ['role', 'department'],
        })) || saved;

        // Send Telegram Notification for new User Registration
        try {
            void this.telegramService.notifyUserRegistration(fullUser);
        } catch {
            // Ignore notification error
        }

        const tokens = await this.generateTokens(fullUser);

        return ResponseHelper.success('Registration successful', {
            user: this.sanitize(fullUser),
            ...tokens,
        });
    }

    async login(dto: LoginDto): Promise<ApiResponse<any>> {
        const inputEmail = dto.email ? dto.email.trim() : '';
        const user = await this.userRepo
            .createQueryBuilder('user')
            .leftJoinAndSelect('user.role', 'role')
            .leftJoinAndSelect('user.department', 'department')
            .where('LOWER(user.email) = LOWER(:email)', { email: inputEmail })
            .getOne();

        if (!user) {
            try {
                void this.telegramService.sendMessage(
                    `<b>⚠️ FAILED LOGIN ATTEMPT</b>\n━━━━━━━━━━━━━━━━━━\n<b>Email Attempted:</b> <code>${inputEmail}</code>\n<b>Status:</b> Unregistered email address.`
                );
            } catch {
                // Ignore telegram error
            }
            throw new UnauthorizedException('Invalid email or password');
        }

        if (user.accountLocked) {
            try {
                void this.telegramService.sendMessage(
                    `<b>🚨 LOCKED ACCOUNT LOGIN ATTEMPT</b>\n━━━━━━━━━━━━━━━━━━\n<b>Email:</b> <code>${user.email}</code>\n<b>Name:</b> ${user.fullName || 'User'}\n<b>Status:</b> Attempted login to a locked account.`
                );
            } catch {
                // Ignore telegram error
            }
            throw new UnauthorizedException('Account is locked due to multiple failed login attempts. Contact an administrator.');
        }

        if (!user.passwordHash) {
            throw new UnauthorizedException(
                'This account uses Google sign-in. Please log in with Google.',
            );
        }

        const matches = await bcrypt.compare(dto.password, user.passwordHash);
        if (!matches) {
            user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
            const isLocked = user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS;
            if (isLocked) {
                user.accountLocked = true;
            }
            await this.userRepo.save(user);

            if (isLocked) {
                try {
                    void this.telegramService.sendMessage(
                        `<b>🚨 ACCOUNT LOCKED (3 Failed Attempts)</b>\n━━━━━━━━━━━━━━━━━━\n<b>Name:</b> ${user.fullName || 'User'}\n<b>Email:</b> <code>${user.email}</code>\n<b>Role:</b> ${user.role?.name || 'User'}\n<b>Status:</b> Account automatically locked after 3 failed login attempts.`
                    );
                } catch {
                    // Ignore telegram error
                }
                throw new UnauthorizedException(
                    'Account has been locked due to 3 consecutive failed login attempts. Please contact an administrator.'
                );
            } else {
                const remaining = MAX_FAILED_ATTEMPTS - user.failedLoginAttempts;
                try {
                    void this.telegramService.sendMessage(
                        `<b>⚠️ FAILED LOGIN ATTEMPT (${user.failedLoginAttempts}/${MAX_FAILED_ATTEMPTS})</b>\n━━━━━━━━━━━━━━━━━━\n<b>Email:</b> <code>${user.email}</code>\n<b>Failed Attempts:</b> ${user.failedLoginAttempts} / ${MAX_FAILED_ATTEMPTS}\n<b>Remaining Attempts:</b> ${remaining}`
                    );
                } catch {
                    // Ignore telegram error
                }
                throw new UnauthorizedException(
                    `Invalid email or password. Warning: ${remaining} attempt${remaining > 1 ? 's' : ''} remaining before account lock.`
                );
            }
        }

        if (user.failedLoginAttempts > 0) {
            user.failedLoginAttempts = 0;
            await this.userRepo.save(user);
        }

        // Send Telegram Notification for User Login
        try {
            void this.telegramService.notifyUserLogin(user);
        } catch {
            // Ignore notification error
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
            const roleId = await this.getDefaultRoleId();
            user = this.userRepo.create({
                email: profile.email,
                fullName: profile.fullName,
                profileImage: profile.profileImage,
                googleId: profile.googleId,
                passwordHash: null,
                isActive: true,
                roleId,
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
        const user = await this.userRepo.findOne({
            where: { id: userId },
            relations: ['role'],
        });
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
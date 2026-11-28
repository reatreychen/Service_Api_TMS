import {
    Controller,
    Post,
    Body,
    Get,
    Req,
    Res,
    UseGuards,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { JwtRefreshGuard } from './guards/jwt-refresh.guard';
import { GoogleAuthGuard } from './guards/google-auth.guard';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService,
        private readonly configService: ConfigService,
    ) {}

    @Post('register')
    @ApiOperation({ summary: 'Register a new user with email/password' })
    register(@Body() dto: CreateUserDto) {
        return this.authService.register(dto);
    }

    @Post('login')
    @ApiOperation({ summary: 'Login with email/password' })
    login(@Body() dto: LoginDto) {
        return this.authService.login(dto);
    }

    @Post('refresh')
    @UseGuards(JwtRefreshGuard)
    @ApiOperation({ summary: 'Refresh access token using refresh token' })
    refresh(@Req() req: Request, @Body() _dto: RefreshTokenDto) {
        const userId = (req.user as any).userId;
        return this.authService.refreshTokens(userId);
    }

    @Get('profile')
    @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Get the current authenticated user' })
    getProfile(@Req() req: Request) {
        const userId = (req.user as any).userId;
        return this.authService.getProfile(userId);
    }

    @Get('google')
    @UseGuards(GoogleAuthGuard)
    @ApiOperation({ summary: 'Redirect to Google OAuth consent screen' })
    googleAuth() {
        // Guard redirects to Google; no body needed
    }

    @Get('google/callback')
    @UseGuards(GoogleAuthGuard)
    @ApiOperation({ summary: 'Google OAuth callback' })
    async googleCallback(@Req() req: Request, @Res() res: Response) {
        const result = await this.authService.validateGoogleUser(req.user as any);

        const { accessToken, refreshToken } = result.data;
        const rawFrontendUrl =
            this.configService.get<string>('FRONTEND_URL') ||
            process.env.FRONTEND_URL ||
            'http://localhost:3000';
        const frontendUrl = rawFrontendUrl.trim().replace(/\/+$/, '');
        const redirectUrl = `${frontendUrl}/oauth-callback?accessToken=${encodeURIComponent(accessToken)}&refreshToken=${encodeURIComponent(refreshToken)}`;

        return res.redirect(redirectUrl);
    }
}
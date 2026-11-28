import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';

function resolveGoogleCallbackUrl(configService: ConfigService): string {
    const raw = (
        configService.get<string>('GOOGLE_CALLBACK_URL') ||
        process.env.GOOGLE_CALLBACK_URL ||
        'http://localhost:8000/api/v1/auth/google/callback'
    ).trim();

    if (/^https?:\/\//i.test(raw)) {
        return raw;
    }

    // Ensure relative callback paths resolve from domain root (never relative to /api/v1/auth/)
    return `/${raw.replace(/^\/+/, '')}`;
}

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
    constructor(private readonly configService: ConfigService) {
        super({
            clientID:
                configService.get<string>('GOOGLE_CLIENT_ID') ||
                process.env.GOOGLE_CLIENT_ID ||
                'google-oauth-not-configured',
            clientSecret:
                configService.get<string>('GOOGLE_CLIENT_SECRET') ||
                process.env.GOOGLE_CLIENT_SECRET ||
                'google-oauth-not-configured',
            callbackURL: resolveGoogleCallbackUrl(configService),
            proxy: true,
            scope: ['email', 'profile'],
        });
    }

    async validate(
        accessToken: string,
        refreshToken: string,
        profile: any,
        done: VerifyCallback,
    ): Promise<void> {
        const { id, name, emails, photos } = profile;

        const user = {
            googleId: id,
            email: emails?.[0]?.value,
            fullName: `${name?.givenName ?? ''} ${name?.familyName ?? ''}`.trim(),
            profileImage: photos?.[0]?.value,
        };

        done(null, user);
    }
}
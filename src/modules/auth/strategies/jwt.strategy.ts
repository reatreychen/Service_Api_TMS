import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

export interface JwtPayload {
    sub: string;
    email: string;
    roleId?: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
    constructor() {
        const secretOrKey =
            process.env.SECRET_KEY_ACCESS_TOKEN || process.env.JWT_SECRET;
        if (!secretOrKey) {
            throw new Error(
                'Missing SECRET_KEY_ACCESS_TOKEN environment variable (configure it in Netlify Environment Variables or .env)',
            );
        }
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey,
        });
    }

    async validate(payload: JwtPayload) {
        return { id: payload.sub, userId: payload.sub, email: payload.email, roleId: payload.roleId };
    }
}
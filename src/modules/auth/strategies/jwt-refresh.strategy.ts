import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Request } from 'express';
import { JwtPayload } from './jwt.strategy';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
    constructor() {
        const secretOrKey = process.env.SECRET_KEY_REFRESH_TOKEN;
        if (!secretOrKey) {
            throw new Error(
                'Missing SECRET_KEY_REFRESH_TOKEN environment variable (configure it in Netlify Environment Variables or .env)',
            );
        }
        super({
            jwtFromRequest : ExtractJwt.fromBodyField('refreshToken'),
            ignoreExpiration: false,
            secretOrKey,
            passReqToCallback : true,
        });
    }

    async validate(req : Request , payload : JwtPayload){
        const refreshToken = req.body?.refreshToken;
        return { userId: payload.sub, email: payload.email, refreshToken };
    }
}
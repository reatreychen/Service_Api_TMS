import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Request } from 'express';
import { JwtPayload } from './jwt.strategy';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
    constructor() {
        super({
            jwtFromRequest : ExtractJwt.fromBodyField('refreshToken'),
            ignoreExpiration: false,
            secretOrKey: process.env.SECRET_KEY_REFRESH_TOKEN as string,
            passReqToCallback : true,
        });
    }

    async validate(req : Request , payload : JwtPayload){
        const refreshToken = req.body?.refreshToken;
        return { userId: payload.sub, email: payload.email, refreshToken };
    }
}
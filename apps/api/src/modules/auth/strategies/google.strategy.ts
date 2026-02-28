import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(
    config: ConfigService,
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {
    super({
      clientID: config.get('GOOGLE_CLIENT_ID'),
      clientSecret: config.get('GOOGLE_CLIENT_SECRET'),
      callbackURL: config.get('GOOGLE_CALLBACK_URL'),
      scope: ['email', 'profile'],
    });
  }

  async validate(accessToken: string, refreshToken: string, profile: any) {
    const { emails, displayName, photos, id } = profile;
    const email = emails[0].value;

    let user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      const workspace = await this.prisma.workspace.create({
        data: { name: `${displayName}'s Workspace` },
      });
      user = await this.prisma.user.create({
        data: {
          email,
          name: displayName,
          avatar: photos[0]?.value,
          googleId: id,
          googleRefreshToken: refreshToken,
          workspaceId: workspace.id,
          role: 'owner',
        },
      });
    } else {
      // Update refresh token if changed
      if (refreshToken) {
        user = await this.prisma.user.update({
          where: { id: user.id },
          data: { googleRefreshToken: refreshToken },
        });
      }
    }

    const token = this.jwt.sign({ sub: user.id, email: user.email });
    return { accessToken: token };
  }
}

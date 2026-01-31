import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';

@Injectable()
export class LibreNmsGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();

    const token = req.headers['x-librenms-token'] as string | undefined;
    const expected = process.env.LIBRENMS_TOKEN;

    //console.log('[LibreNMS] incoming token:', token);
    //console.log('[LibreNMS] expected token:', expected);

    if (!token || !expected || token !== expected) {
      throw new UnauthorizedException('Invalid LibreNMS token');
    }

    return true;
  }
}

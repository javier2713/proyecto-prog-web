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

    const token = req.headers['x-librenms-token'];

    if (!token || token !== process.env.LIBRENMS_TOKEN) {
      throw new UnauthorizedException('Invalid LibreNMS token');
    }

    return true;
  }
}

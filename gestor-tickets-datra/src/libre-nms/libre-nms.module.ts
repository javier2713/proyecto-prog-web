import { Module } from '@nestjs/common';

import { LibreNmsController } from './libre-nms.controller';
import { LibreNmsService } from './libre-nms.service';

import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [LibreNmsController],
  providers: [LibreNmsService],
})
export class LibreNmsModule {}

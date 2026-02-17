import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { DbConnectionService } from '../bootstrap/db-connection.service';

@Module({
  providers: [PrismaService, DbConnectionService],
  exports: [PrismaService],
})
export class PrismaModule {}

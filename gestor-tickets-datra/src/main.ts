import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule } from '@nestjs/swagger';
import { swaggerDocument } from '../docs-swagger/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ======================================================
  // SWAGGER / OPENAPI DOCUMENTATION
  // ======================================================
  SwaggerModule.setup('api-docs', app, swaggerDocument, {
    swaggerOptions: {
      persistAuthorization: true,
      displayOperationId: true,
      defaultModelsExpandDepth: 1,
    },
  });

  app.enableCors({
    origin: process.env.CORS_ORIGIN,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-librenms-token'],
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  const PORT = process.env.PORT || 3000;
  await app.listen(PORT);
  console.log(` API disponible en http://localhost:${PORT}`);
  console.log(` Documentación Swagger en http://localhost:${PORT}/api-docs`);
}

void bootstrap();

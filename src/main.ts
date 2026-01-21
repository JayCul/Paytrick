import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.enableCors();

  // Swagger / OpenAPI setup
  const config = new DocumentBuilder()
    .setTitle('Paytrick - Built using x402 Payment Protocol')
    .setDescription(
      'API documentation for Paytrick<br>' +
        'Created by JayCul<br>' +
        'January 2026',
    )
    .setVersion('1.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'JWT', // name the security scheme so controllers can reference it
    )
    .addSecurityRequirements('JWT')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.API_PORT || 3001;
  await app.listen(port);
  console.log(`x402 Payment Protocol server running on port ${port}`);
}

bootstrap();

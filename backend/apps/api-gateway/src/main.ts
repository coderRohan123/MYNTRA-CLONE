import { NestFactory } from '@nestjs/core';
import { ApiGatewayModule } from './api-gateway.module';
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from '@nestjs/common';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const status =
      exception instanceof HttpException ? exception.getStatus() : 500;
    // Try to extract a meaningful message
    const message =
      exception?.message ||
      exception?.error ||
      (Array.isArray(exception) && exception[0]?.message) ||
      'Internal server error';
    response.status(status).json({ statusCode: status, message });
  }
}

async function bootstrap() {
  const app = await NestFactory.create(ApiGatewayModule);
  app.enableCors({
    origin: (origin, callback) => {
      if (!origin || origin === 'http://localhost:3000') {
        // Allow requests with no origin (Postman, curl) and your frontend
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  });
  app.useGlobalFilters(new AllExceptionsFilter());
  await app.listen(process.env.port ?? 3001);
}
bootstrap();

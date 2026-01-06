import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  BadRequestException,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(BadRequestException)
export class BadRequestExceptionFilter implements ExceptionFilter {
  catch(exception: BadRequestException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();

    const errors: any = exception.getResponse();
    const logError = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      error: errors.message,
      detail: 'Bad Request',
      path: request.url,
    };
    console.log(logError);
    response.status(status).json(logError);
  }
}

import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx   = host.switchToHttp();
    const res   = ctx.getResponse();
    const req   = ctx.getRequest();

    const isHttp = exception instanceof HttpException;
    const status = isHttp ? (exception as HttpException).getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const resp   = isHttp ? (exception as HttpException).getResponse() : null;

    const message = (resp as any)?.message ?? (resp as any) ?? (exception as any)?.message ?? 'Internal Server Error';

    res.status(status).json({
      ok: false,
      code: status,
      path: req.url,
      timestamp: new Date().toISOString(),
      message,
      
    });
  }
}

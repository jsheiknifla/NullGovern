import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';

/**
 * TenantInterceptor
 * Injects tenantId from the authenticated user into the request body
 * and query parameters so downstream services automatically filter by tenant.
 */
@Injectable()
export class TenantInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (user?.tenantId) {
      // Inject tenantId into body for create/update operations
      if (request.body && typeof request.body === 'object') {
        request.body.tenantId = user.tenantId;
      }

      // Attach to query so repositories can filter
      if (!request.query) {
        request.query = {};
      }
      request.query.tenantId = user.tenantId;
    }

    return next.handle();
  }
}

import { Controller, Get, Query, UseGuards, UseInterceptors } from '@nestjs/common';
import { SearchService } from './search.service';
import { CurrentUser } from '../common/decorators';
import { PermissionsGuard } from '../common/guards';
import { TenantInterceptor } from '../common/interceptors';
import type { AuthenticatedUser } from '../common/interfaces';

@Controller('api/v1/search')
@UseInterceptors(TenantInterceptor)
@UseGuards(PermissionsGuard)
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  search(
    @CurrentUser() user: AuthenticatedUser,
    @Query('q') q: string,
    @Query('modules') modules?: string,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    return this.searchService.search({
      q: q ?? '',
      tenantId: user.tenantId,
      modules: modules ? modules.split(',') : undefined,
      page: Number(page),
      limit: Number(limit),
    });
  }
}

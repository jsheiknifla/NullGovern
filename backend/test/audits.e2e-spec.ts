import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AuditsModule } from '../src/audits/audits.module';
import { PermissionsGuard } from '../src/common/guards';

describe('Audits E2E & Integration Scenarios (e2e)', () => {
  let app: INestApplication;

  const mockUser = {
    userId: 'user-e2e-123',
    tenantId: 'tenant-e2e-456',
    permissions: ['Audit.View', 'Audit.Create', 'Audit.Update', 'Audit.Delete', 'Audit.Export'],
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AuditsModule],
    })
      .overrideGuard(PermissionsGuard)
      .useValue({
        canActivate: (context: { switchToHttp: () => { getRequest: () => Record<string, unknown> } }) => {
          const req = context.switchToHttp().getRequest();
          req.user = mockUser;
          return true;
        },
      })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  describe('/api/v1/audits (CRUD & Workflow Integration)', () => {
    it('GET /api/v1/audits - should return paginated list of audits', () => {
      return request(app.getHttpServer())
        .get('/api/v1/audits')
        .expect(200);
    });

    it('POST /api/v1/audits - should reject invalid payload (missing title)', () => {
      return request(app.getHttpServer())
        .post('/api/v1/audits')
        .send({ description: 'No Title' })
        .expect(400);
    });

    it('GET /api/v1/audits/dashboard/stats - should return audit dashboard metrics', () => {
      return request(app.getHttpServer())
        .get('/api/v1/audits/dashboard/stats')
        .expect(200);
    });

    it('GET /api/v1/audits/export - should export CSV header', () => {
      return request(app.getHttpServer())
        .get('/api/v1/audits/export')
        .expect(200)
        .expect('Content-Type', /text\/csv/);
    });
  });
});

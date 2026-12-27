import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { UsersService } from '../users/users.service';
import { OrganizationsService } from '../organizations/organizations.service';
import { RbacService } from '../rbac/rbac.service';
import { RefreshToken, PasswordReset } from './entities/auth.entity';
import {
  RegisterDto,
  LoginDto,
  RefreshTokenDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  VerifyEmailDto,
} from './dto/auth.dto';
import { JwtPayload } from '../common/interfaces';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly orgsService: OrganizationsService,
    private readonly rbacService: RbacService,
    private readonly jwtService: JwtService,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepo: Repository<RefreshToken>,
    @InjectRepository(PasswordReset)
    private readonly passwordResetRepo: Repository<PasswordReset>,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) throw new BadRequestException('Email already registered');

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const org = await this.orgsService.create({
      name: dto.organizationName,
      contactEmail: dto.email,
    });

    const user = await this.usersService.create(
      { ...dto, password: passwordHash },
      org.id,
    );

    const adminRole = await this.rbacService.createRole(org.id, 'Admin', 'Organization Administrator');
    await this.rbacService.seedDefaultPermissions(org.id, adminRole.id);
    await this.orgsService.addUserToOrg(user.id, org.id, adminRole.id);

    const verificationToken = crypto.randomBytes(32).toString('hex');
    await this.usersService.setVerificationToken(user.id, verificationToken);

    // TODO: send verification email via NotificationService
    const { passwordHash: _, ...result } = user as any;
    return { message: 'Registration successful. Please verify your email.', user: result };
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isMatch) throw new UnauthorizedException('Invalid credentials');

    if (!user.isActive) throw new UnauthorizedException('Account is inactive');

    await this.usersService.updateLastLogin(user.id);
    return this.generateTokens(user);
  }

  async refresh(dto: RefreshTokenDto) {
    const record = await this.refreshTokenRepo.findOne({
      where: { token: dto.refreshToken, revoked: false },
    });

    if (!record || record.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const user = await this.usersService.findByIdGlobal(record.userId);
    if (!user?.isActive) throw new UnauthorizedException('User inactive');

    record.revoked = true;
    await this.refreshTokenRepo.save(record);

    return this.generateTokens(user);
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.usersService.findByEmail(dto.email);
    // Always return success to prevent email enumeration
    if (!user) return { message: 'If that email exists, a reset link has been sent.' };

    const token = crypto.randomBytes(32).toString('hex');
    const reset = this.passwordResetRepo.create({
      userId: user.id,
      token,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
    });
    await this.passwordResetRepo.save(reset);

    // TODO: send email via NotificationService
    return { message: 'If that email exists, a reset link has been sent.' };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const record = await this.passwordResetRepo.findOne({
      where: { token: dto.token, used: false },
    });

    if (!record || record.expiresAt < new Date()) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, 12);
    await this.usersService.updatePassword(record.userId, passwordHash);

    record.used = true;
    await this.passwordResetRepo.save(record);

    // Revoke all refresh tokens for security
    await this.refreshTokenRepo.update({ userId: record.userId }, { revoked: true });

    return { message: 'Password reset successful' };
  }

  async verifyEmail(dto: VerifyEmailDto) {
    const user = await this.usersService.findByVerificationToken(dto.token);
    if (!user) throw new BadRequestException('Invalid verification token');

    await this.usersService.markEmailVerified(user.id);
    return { message: 'Email verified successfully' };
  }

  async logout(refreshToken: string) {
    await this.refreshTokenRepo.update({ token: refreshToken }, { revoked: true });
    return { message: 'Logged out successfully' };
  }

  private async generateTokens(user: any) {
    const userOrgs = await this.orgsService.getUserOrgs(user.id);
    const currentOrg = userOrgs.find((uo) => uo.orgId === user.tenantId) ?? userOrgs[0];

    let roles: string[] = [];
    let permissions: string[] = [];

    if (currentOrg) {
      const role = await this.rbacService.findRoleById(currentOrg.roleId, currentOrg.orgId);
      if (role) {
        roles = [role.name];
        permissions = await this.rbacService.resolvePermissions([role.id], user.id, currentOrg.orgId);
      }
    }

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      tenantId: currentOrg?.orgId ?? user.tenantId,
      roles,
      permissions,
    };

    const accessToken = this.jwtService.sign(payload, { expiresIn: '15m' });
    const refreshToken = crypto.randomBytes(64).toString('hex');

    await this.refreshTokenRepo.save(
      this.refreshTokenRepo.create({
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      }),
    );

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        tenantId: payload.tenantId,
        emailVerified: user.emailVerified,
      },
    };
  }
}

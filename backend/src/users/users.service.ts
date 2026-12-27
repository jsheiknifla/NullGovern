import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';
import { PaginationDto, PaginatedResponseDto } from '../common/dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async create(dto: CreateUserDto, tenantId: string, createdBy?: string): Promise<User> {
    const user = this.userRepo.create({
      ...dto,
      passwordHash: dto.password,
      tenantId,
      createdBy,
    });
    return this.userRepo.save(user);
  }

  async findAll(tenantId: string, pagination: PaginationDto): Promise<PaginatedResponseDto<User>> {
    const { page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'DESC', search } = pagination;

    const qb = this.userRepo
      .createQueryBuilder('user')
      .where('user.tenantId = :tenantId', { tenantId });

    if (search) {
      qb.andWhere(
        '(user.firstName ILIKE :s OR user.lastName ILIKE :s OR user.email ILIKE :s)',
        { s: `%${search}%` },
      );
    }

    qb.orderBy(`user.${sortBy}`, sortOrder as 'ASC' | 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();
    return new PaginatedResponseDto(data, total, page, limit);
  }

  async findById(id: string, tenantId: string): Promise<User> {
    const user = await this.userRepo.findOne({ where: { id, tenantId } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findByIdGlobal(id: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { email } });
  }

  async findByVerificationToken(token: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { emailVerificationToken: token } });
  }

  async update(id: string, tenantId: string, dto: UpdateUserDto, updatedBy: string): Promise<User> {
    const user = await this.findById(id, tenantId);
    Object.assign(user, dto, { updatedBy });
    return this.userRepo.save(user);
  }

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await this.userRepo.update(id, { passwordHash });
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.userRepo.update(id, { lastLoginAt: new Date() });
  }

  async setVerificationToken(id: string, token: string): Promise<void> {
    await this.userRepo.update(id, { emailVerificationToken: token });
  }

  async markEmailVerified(id: string): Promise<void> {
    await this.userRepo.update(id, { emailVerified: true, emailVerificationToken: null as any });
  }

  async softDelete(id: string, tenantId: string): Promise<void> {
    const user = await this.findById(id, tenantId);
    await this.userRepo.softRemove(user);
  }
}

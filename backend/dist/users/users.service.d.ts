import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';
import { PaginationDto, PaginatedResponseDto } from '../common/dto';
export declare class UsersService {
    private readonly userRepo;
    constructor(userRepo: Repository<User>);
    create(dto: CreateUserDto, tenantId: string, createdBy?: string): Promise<User>;
    findAll(tenantId: string, pagination: PaginationDto): Promise<PaginatedResponseDto<User>>;
    findById(id: string, tenantId: string): Promise<User>;
    findByIdGlobal(id: string): Promise<User | null>;
    findByEmail(email: string): Promise<User | null>;
    findByVerificationToken(token: string): Promise<User | null>;
    update(id: string, tenantId: string, dto: UpdateUserDto, updatedBy: string): Promise<User>;
    updatePassword(id: string, passwordHash: string): Promise<void>;
    updateLastLogin(id: string): Promise<void>;
    setVerificationToken(id: string, token: string): Promise<void>;
    markEmailVerified(id: string): Promise<void>;
    softDelete(id: string, tenantId: string): Promise<void>;
}

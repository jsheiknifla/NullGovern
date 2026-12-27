import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/user.dto';
import { PaginationDto } from '../common/dto';
import type { AuthenticatedUser } from '../common/interfaces';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    findAll(user: AuthenticatedUser, pagination: PaginationDto): Promise<import("../common/dto").PaginatedResponseDto<import("./entities/user.entity").User>>;
    getProfile(user: AuthenticatedUser): Promise<import("./entities/user.entity").User>;
    findOne(id: string, user: AuthenticatedUser): Promise<import("./entities/user.entity").User>;
    updateProfile(user: AuthenticatedUser, dto: UpdateUserDto): Promise<import("./entities/user.entity").User>;
    update(id: string, user: AuthenticatedUser, dto: UpdateUserDto): Promise<import("./entities/user.entity").User>;
    remove(id: string, user: AuthenticatedUser): Promise<void>;
}

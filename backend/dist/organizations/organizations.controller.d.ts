import { OrganizationsService } from './organizations.service';
import { UpdateOrganizationDto } from './dto/organization.dto';
import type { AuthenticatedUser } from '../common/interfaces';
export declare class OrganizationsController {
    private readonly orgsService;
    constructor(orgsService: OrganizationsService);
    getCurrent(user: AuthenticatedUser): Promise<import("./entities/organization.entity").Organization>;
    updateCurrent(user: AuthenticatedUser, dto: UpdateOrganizationDto): Promise<import("./entities/organization.entity").Organization>;
    getMembers(user: AuthenticatedUser): Promise<import("./entities/user-organization.entity").UserOrganization[]>;
    findOne(id: string): Promise<import("./entities/organization.entity").Organization>;
}

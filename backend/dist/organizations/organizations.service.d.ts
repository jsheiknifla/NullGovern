import { Repository } from 'typeorm';
import { Organization } from './entities/organization.entity';
import { UserOrganization } from './entities/user-organization.entity';
import { CreateOrganizationDto, UpdateOrganizationDto } from './dto/organization.dto';
export declare class OrganizationsService {
    private readonly orgRepo;
    private readonly userOrgRepo;
    constructor(orgRepo: Repository<Organization>, userOrgRepo: Repository<UserOrganization>);
    create(dto: CreateOrganizationDto): Promise<Organization>;
    findById(id: string): Promise<Organization>;
    update(id: string, dto: UpdateOrganizationDto): Promise<Organization>;
    addUserToOrg(userId: string, orgId: string, roleId: string): Promise<UserOrganization>;
    getUserOrgs(userId: string): Promise<UserOrganization[]>;
    getOrgMembers(orgId: string): Promise<UserOrganization[]>;
    removeUserFromOrg(userId: string, orgId: string): Promise<void>;
}

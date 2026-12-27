import { User } from '../../users/entities/user.entity';
import { Organization } from './organization.entity';
export declare class UserOrganization {
    id: string;
    userId: string;
    orgId: string;
    roleId: string;
    user: User;
    organization: Organization;
}

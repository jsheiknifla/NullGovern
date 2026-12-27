import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization } from './entities/organization.entity';
import { UserOrganization } from './entities/user-organization.entity';
import { CreateOrganizationDto, UpdateOrganizationDto } from './dto/organization.dto';

@Injectable()
export class OrganizationsService {
  constructor(
    @InjectRepository(Organization)
    private readonly orgRepo: Repository<Organization>,
    @InjectRepository(UserOrganization)
    private readonly userOrgRepo: Repository<UserOrganization>,
  ) {}

  async create(dto: CreateOrganizationDto): Promise<Organization> {
    const org = this.orgRepo.create(dto);
    return this.orgRepo.save(org);
  }

  async findById(id: string): Promise<Organization> {
    const org = await this.orgRepo.findOne({ where: { id } });
    if (!org) throw new NotFoundException('Organization not found');
    return org;
  }

  async update(id: string, dto: UpdateOrganizationDto): Promise<Organization> {
    const org = await this.findById(id);
    Object.assign(org, dto);
    return this.orgRepo.save(org);
  }

  async addUserToOrg(userId: string, orgId: string, roleId: string): Promise<UserOrganization> {
    const mapping = this.userOrgRepo.create({ userId, orgId, roleId });
    return this.userOrgRepo.save(mapping);
  }

  async getUserOrgs(userId: string): Promise<UserOrganization[]> {
    return this.userOrgRepo.find({
      where: { userId },
      relations: ['organization'],
    });
  }

  async getOrgMembers(orgId: string): Promise<UserOrganization[]> {
    return this.userOrgRepo.find({
      where: { orgId },
      relations: ['user'],
    });
  }

  async removeUserFromOrg(userId: string, orgId: string): Promise<void> {
    await this.userOrgRepo.delete({ userId, orgId });
  }
}

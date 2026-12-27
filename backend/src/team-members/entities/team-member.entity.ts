import { Entity, Column } from 'typeorm';
import { TenantAwareEntity } from '../../common/entities/base.entity';

export enum EmploymentStatus {
  ACTIVE = 'active',
  ON_LEAVE = 'on_leave',
  SUSPENDED = 'suspended',
  TERMINATED = 'terminated',
}

export enum AvailabilityStatus {
  AVAILABLE = 'Available',
  BUSY = 'Busy',
  OUT_OF_OFFICE = 'Out of Office',
}

export enum EmploymentType {
  FULL_TIME = 'Full Time',
  PART_TIME = 'Part Time',
  INTERN = 'Intern',
  VOLUNTEER = 'Volunteer',
  CONTRACT = 'Contract',
}

@Entity('team_members')
export class TeamMember extends TenantAwareEntity {
  @Column({ type: 'varchar', length: 20, unique: true })
  employeeId: string; // e.g., NG-EMP-0001, unique per tenant

  @Column({ type: 'varchar', length: 50 })
  firstName: string;

  @Column({ type: 'varchar', length: 50 })
  lastName: string;

  @Column({ type: 'varchar', length: 150 })
  email: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  phone: string;

  @Column({ type: 'varchar', length: 100 })
  department: string;

  @Column({ type: 'varchar', length: 100 })
  position: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  orgRole: string;

  @Column({ type: 'timestamptz', nullable: true })
  joiningDate: Date;

  @Column({
    type: 'enum',
    enum: EmploymentStatus,
    default: EmploymentStatus.ACTIVE,
  })
  employmentStatus: EmploymentStatus;

  @Column({
    type: 'enum',
    enum: EmploymentType,
    nullable: true,
  })
  employmentType: EmploymentType;

  @Column({ type: 'varchar', length: 1000, nullable: true })
  profilePhotoUrl: string; // URL to local upload folder uploads/profile/{tenantId}/

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  emergencyContactName: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  emergencyContactPhone: string;

  @Column({ type: 'json', nullable: true })
  skills: any; // stored as JSON array of strings

  @Column({ type: 'enum', enum: AvailabilityStatus, nullable: true })
  availabilityStatus: AvailabilityStatus;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;
}

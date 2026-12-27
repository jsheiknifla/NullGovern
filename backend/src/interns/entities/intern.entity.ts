import { Entity, Column } from 'typeorm';
import { TenantAwareEntity } from '../../common/entities/base.entity';

export enum InternshipStatus {
  ACTIVE = 'active',
  COMPLETED = 'completed',
  ON_HOLD = 'on_hold',
  TERMINATED = 'terminated',
}

export enum CertificateStatus {
  PENDING = 'pending',
  GENERATED = 'generated',
  ISSUED = 'issued',
}

@Entity('interns')
export class Intern extends TenantAwareEntity {
  @Column({ length: 100 })
  internName: string;

  @Column({ length: 50, nullable: true })
  employeeId: string;

  @Column({ length: 100, unique: true })
  email: string;

  @Column({ length: 20, nullable: true })
  phone: string;

  @Column({ length: 150, nullable: true })
  college: string;

  @Column({ length: 100 })
  department: string;

  @Column({ length: 100, nullable: true })
  mentor: string;

  @Column({ length: 100, nullable: true })
  internshipRole: string;

  @Column({ type: 'date', nullable: true })
  startDate: string;

  @Column({ type: 'date', nullable: true })
  endDate: string;

  @Column({ length: 50, nullable: true })
  duration: string;

  @Column({ type: 'float', default: 0 })
  attendancePercentage: number;

  @Column({ type: 'float', default: 0 })
  progressPercentage: number;

  @Column({ type: 'enum', enum: CertificateStatus, default: CertificateStatus.PENDING })
  certificateStatus: CertificateStatus;

  @Column({ type: 'enum', enum: InternshipStatus, default: InternshipStatus.ACTIVE })
  internshipStatus: InternshipStatus;

  @Column({ type: 'text', nullable: true })
  remarks: string;
}

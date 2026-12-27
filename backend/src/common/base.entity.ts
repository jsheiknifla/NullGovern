import { PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from 'typeorm';

export abstract class BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: true })
  createdBy: string; // user id

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @Column({ nullable: true })
  updatedBy: string;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;

  @Column({ nullable: true })
  status: string;

  @Column({ nullable: true })
  approvalStatus: string;

  @Column({ default: 1 })
  version: number;

  @Column('simple-array', { nullable: true })
  comments: string[];

  @Column('json', { nullable: true })
  attachments: any;

  @DeleteDateColumn()
  deletedAt?: Date; // Soft delete
}
